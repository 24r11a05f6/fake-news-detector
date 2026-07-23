"""
VerifyAI — Fake News Detector
Flask application with NLP-powered fake news detection.
"""

from flask import Flask, render_template, request, jsonify
import re
import math
import string
import os
import io
import base64
from PIL import Image

# Try to import pytesseract for OCR
try:
    import pytesseract
    # Common Windows Tesseract install paths
    tesseract_paths = [
        r'C:\Program Files\Tesseract-OCR\tesseract.exe',
        r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
        os.path.join('C:\\Users', os.getenv('USERNAME', ''), 'AppData', 'Local', 'Tesseract-OCR', 'tesseract.exe'),
    ]
    for path in tesseract_paths:
        if os.path.exists(path):
            pytesseract.pytesseract.tesseract_cmd = path
            break
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False

app = Flask(__name__)

# Ensure uploads folder exists
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max

# ============================================================
#  NLP DICTIONARIES & PATTERNS
# ============================================================

POSITIVE_WORDS = {
    'good', 'great', 'excellent', 'wonderful', 'amazing', 'fantastic', 'positive', 'happy',
    'love', 'beautiful', 'best', 'brilliant', 'outstanding', 'perfect', 'impressive', 'remarkable',
    'success', 'successful', 'benefit', 'beneficial', 'advantage', 'improve', 'improvement',
    'effective', 'efficient', 'innovative', 'progress', 'achievement', 'accomplish', 'advance',
    'agree', 'approval', 'approve', 'celebrate', 'confident', 'courage', 'delight', 'enjoy',
    'enthusiasm', 'excited', 'fortunate', 'generous', 'genuine', 'grateful', 'harmony', 'honest',
    'hope', 'hopeful', 'inspire', 'joy', 'kind', 'logical', 'meaningful', 'noble', 'optimistic',
    'peaceful', 'pleasant', 'proud', 'reliable', 'respect', 'safe', 'secure', 'sincere',
    'solution', 'strength', 'support', 'thoughtful', 'triumph', 'trust', 'truth', 'valuable',
    'victory', 'warm', 'welcome', 'wise', 'worthy', 'constructive', 'cooperative', 'discover',
    'encourage', 'fair', 'growth', 'health', 'prosper', 'recommend', 'resolve', 'thrive',
    'praised', 'commended', 'notable', 'exceptional', 'superior', 'favorable', 'promising'
}

NEGATIVE_WORDS = {
    'bad', 'terrible', 'horrible', 'awful', 'worst', 'hate', 'angry', 'fear', 'danger',
    'dangerous', 'fail', 'failure', 'disaster', 'crisis', 'threat', 'destroy', 'destruction',
    'death', 'die', 'kill', 'attack', 'violent', 'violence', 'war', 'conflict', 'corrupt',
    'corruption', 'scandal', 'fraud', 'fake', 'lie', 'deceive', 'manipulate', 'exploit',
    'abuse', 'suffer', 'pain', 'tragic', 'tragedy', 'victim', 'crime', 'criminal', 'illegal',
    'toxic', 'poison', 'harm', 'harmful', 'damage', 'collapse', 'crash', 'panic', 'chaos',
    'terror', 'terrorism', 'alarming', 'devastating', 'horrifying', 'nightmare', 'outrage',
    'rage', 'scam', 'shame', 'shock', 'shocking', 'sinister', 'suspicious', 'ugly',
    'unacceptable', 'unfair', 'unfortunate', 'vicious', 'warning', 'wicked', 'wrong',
    'betray', 'blame', 'brutal', 'catastrophe', 'condemn', 'conspiracy', 'cruel', 'deficit',
    'desperate', 'doom', 'dread', 'epidemic', 'evil', 'expose', 'greed', 'guilty', 'hostile',
    'injustice', 'miserable', 'oppression', 'reckless', 'reject', 'ruthless', 'sabotage'
}

CLICKBAIT_PHRASES = [
    "you won't believe", "you wont believe", "shocking", "mind-blowing", "mind blowing",
    "breaking", "must see", "must read", "what happens next", "doctors hate",
    "one weird trick", "this changes everything", "you need to know", "never guess",
    "incredible", "unbelievable", "jaw-dropping", "jaw dropping", "insane",
    "goes viral", "gone wrong", "epic fail", "can't stop laughing", "will make you cry",
    "secret revealed", "they don't want you", "they dont want you", "exposed",
    "the truth about", "what they're hiding", "before it's deleted", "act now",
    "share before", "everyone needs to see", "you'll never guess", "changed forever",
    "will blow your mind", "is dead", "is over", "just happened", "caught on camera",
    "this is why", "the real reason", "finally revealed", "nobody is talking about"
]

CITATION_PHRASES = [
    'according to', 'study shows', 'study found', 'researchers found', 'research shows',
    'researchers at', 'scientists at', 'published in', 'data shows', 'data suggests',
    'evidence suggests', 'report by', 'reported by', 'survey found', 'analysis shows',
    'study published', 'peer-reviewed', 'peer reviewed', 'journal', 'university',
    'institute', 'professor', 'dr.', 'official statement', 'press release'
]

VAGUE_SOURCE_PHRASES = [
    'sources say', 'many people say', 'experts claim', 'some say', 'people are saying',
    'everybody knows', 'it is known', 'insiders say', 'rumors suggest', 'reportedly',
    'allegedly', 'sources close to', 'unnamed sources', 'anonymous sources',
    'industry insiders', 'many believe', 'some experts'
]

ABSOLUTIST_WORDS = [
    'always', 'never', 'everyone', 'nobody', 'everything', 'nothing',
    'all', 'none', 'every', 'entire', 'completely', 'totally', 'absolutely',
    'definitely', 'certainly', 'undoubtedly', 'guaranteed', 'proven', 'impossible'
]

EMOTIONAL_MANIPULATION = [
    'outraged', 'furious', 'devastating', 'horrifying', 'terrifying', 'heartbreaking',
    'disgusting', 'sickening', 'infuriating', 'enraged', 'livid', 'appalling',
    'despicable', 'abhorrent', 'repulsive', 'nightmare', 'catastrophic'
]

CONSPIRACY_PHRASES = [
    "they don't want you to know", "they dont want you to know",
    "mainstream media won't tell you", "mainstream media wont tell you",
    "wake up", "open your eyes", "sheeple", "deep state", "cover-up",
    "cover up", "hidden agenda", "new world order", "puppet masters",
    "controlled opposition", "false flag", "big pharma", "what they're hiding",
    "the truth they hide", "silenced", "censored", "suppressed"
]

URGENCY_PHRASES = [
    "act now", "before it's too late", "before its too late", "share before deleted",
    "share now", "spread the word", "time is running out", "don't wait",
    "urgent", "breaking news", "this just in", "developing story",
    "limited time", "share before they", "forward this to everyone"
]


# ============================================================
#  NLP ANALYSIS FUNCTIONS
# ============================================================

def count_syllables(word):
    """Count syllables in a word using a heuristic approach."""
    word = word.lower().strip()
    if len(word) <= 3:
        return 1
    # Remove trailing silent-e patterns
    word = re.sub(r'(?:[^laeiouy]es|ed|[^laeiouy]e)$', '', word)
    word = re.sub(r'^y', '', word)
    matches = re.findall(r'[aeiouy]{1,2}', word)
    return max(len(matches), 1)


def analyze_sentiment(text):
    """Analyze sentiment using positive/negative word dictionaries."""
    words = re.findall(r'\b[a-z]+\b', text.lower())
    pos_count = 0
    neg_count = 0
    found_positive = []
    found_negative = []

    for word in words:
        if word in POSITIVE_WORDS:
            pos_count += 1
            if word not in found_positive:
                found_positive.append(word)
        if word in NEGATIVE_WORDS:
            neg_count += 1
            if word not in found_negative:
                found_negative.append(word)

    total = pos_count + neg_count
    if total == 0:
        score = 50
        label = 'Neutral'
    else:
        ratio = pos_count / total
        score = round(ratio * 100)
        if score > 65:
            label = 'Positive'
        elif score < 35:
            label = 'Negative'
        else:
            label = 'Neutral'

    extremity = abs(score - 50) * 2

    return {
        'score': score,
        'label': label,
        'extremity': min(extremity, 100),
        'pos_count': pos_count,
        'neg_count': neg_count,
        'found_positive': found_positive[:5],
        'found_negative': found_negative[:5]
    }


def analyze_clickbait(text):
    """Detect clickbait patterns, excessive caps, punctuation, and emojis."""
    lower_text = text.lower()
    found_phrases = []
    phrase_score = 0

    for phrase in CLICKBAIT_PHRASES:
        if phrase in lower_text:
            found_phrases.append(phrase)
            phrase_score += 15

    # Excessive capitalization
    letters = re.findall(r'[a-zA-Z]', text)
    upper_letters = re.findall(r'[A-Z]', text)
    caps_ratio = len(upper_letters) / len(letters) * 100 if letters else 0
    caps_score = min((caps_ratio - 30) * 2, 30) if caps_ratio > 30 else 0

    # Excessive punctuation
    exclamations = text.count('!')
    questions = text.count('?')
    excessive_punct = exclamations + questions
    punct_score = min(excessive_punct * 3, 25)

    # Emoji detection
    emoji_pattern = re.compile(
        "[\U0001F600-\U0001F64F\U0001F300-\U0001F5FF\U0001F680-\U0001F6FF"
        "\U0001F1E0-\U0001F1FF\U00002600-\U000026FF\U00002700-\U000027BF"
        "\U0001F900-\U0001F9FF\U0001FA00-\U0001FA6F\U0001FA70-\U0001FAFF]+",
        flags=re.UNICODE
    )
    emoji_count = len(emoji_pattern.findall(text))
    emoji_score = min(emoji_count * 5, 15)

    total_score = min(phrase_score + caps_score + punct_score + emoji_score, 100)

    return {
        'score': round(total_score),
        'found_phrases': found_phrases[:5],
        'caps_ratio': round(caps_ratio),
        'excessive_punct': excessive_punct,
        'emoji_count': emoji_count
    }


def analyze_credibility(text):
    """Analyze source credibility, citations, statistics, and structure."""
    lower_text = text.lower()
    score = 50
    findings = []

    # Source citations
    citation_count = sum(1 for p in CITATION_PHRASES if p in lower_text)
    if citation_count >= 3:
        score += 20
        findings.append({'type': 'green', 'text': f'Contains {citation_count} source citations'})
    elif citation_count >= 1:
        score += 10
        findings.append({'type': 'green', 'text': f'Contains {citation_count} source citation(s)'})
    else:
        score -= 15
        findings.append({'type': 'red', 'text': 'No source citations found'})

    # Vague sources
    vague_count = sum(1 for p in VAGUE_SOURCE_PHRASES if p in lower_text)
    if vague_count > 0:
        score -= vague_count * 8
        findings.append({'type': 'red', 'text': f'Uses {vague_count} vague/anonymous source reference(s)'})

    # Specific numbers/statistics
    number_matches = re.findall(
        r'\d+(?:\.\d+)?(?:%|percent|billion|million|thousand|degrees|celsius|fahrenheit)?',
        text, re.IGNORECASE
    )
    if len(number_matches) >= 3:
        score += 12
        findings.append({'type': 'green', 'text': f'Contains {len(number_matches)} specific statistics/numbers'})
    elif len(number_matches) == 0:
        score -= 8
        findings.append({'type': 'yellow', 'text': 'No specific statistics or numbers found'})

    # Dates
    date_patterns = re.findall(
        r'\b(?:january|february|march|april|may|june|july|august|september|october|november|december|20\d{2}|19\d{2})\b',
        text, re.IGNORECASE
    )
    if date_patterns:
        score += 8
        findings.append({'type': 'green', 'text': 'Contains specific dates or time references'})

    # Proper nouns
    proper_nouns = re.findall(r'(?<=[.!?]\s)[A-Z][a-z]+|(?<=\s)[A-Z][a-z]{2,}', text)
    if len(proper_nouns) >= 3:
        score += 8
        findings.append({'type': 'green', 'text': 'References specific people, organizations, or places'})

    # Paragraph structure
    paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
    if len(paragraphs) >= 3:
        score += 8
        findings.append({'type': 'green', 'text': 'Well-structured with multiple paragraphs'})
    elif len(paragraphs) == 1:
        score -= 5
        findings.append({'type': 'yellow', 'text': 'Single block of text with no paragraph breaks'})

    return {
        'score': max(0, min(100, round(score))),
        'citation_count': citation_count,
        'vague_count': vague_count,
        'number_count': len(number_matches),
        'findings': findings
    }


def analyze_readability(text):
    """Calculate readability using Flesch-Kincaid formula."""
    sentences = [s.strip() for s in re.split(r'[.!?]+', text) if s.strip()]
    words = re.findall(r'\b[a-zA-Z]+\b', text)

    sentence_count = max(len(sentences), 1)
    word_count = max(len(words), 1)
    syllable_count = sum(count_syllables(w) for w in words)

    avg_sentence_length = word_count / sentence_count
    avg_syllables = syllable_count / word_count

    # Flesch Reading Ease
    flesch_score = 206.835 - (1.015 * avg_sentence_length) - (84.6 * avg_syllables)
    normalized_score = max(0, min(100, round(flesch_score)))

    if normalized_score >= 80:
        level = 'Easy'
    elif normalized_score >= 60:
        level = 'Standard'
    elif normalized_score >= 40:
        level = 'Moderate'
    elif normalized_score >= 20:
        level = 'Difficult'
    else:
        level = 'Very Difficult'

    readability_flag = normalized_score > 85 or normalized_score < 25

    return {
        'score': normalized_score,
        'level': level,
        'avg_sentence_length': round(avg_sentence_length, 1),
        'avg_syllables': round(avg_syllables, 1),
        'word_count': word_count,
        'sentence_count': sentence_count,
        'readability_flag': readability_flag
    }


def analyze_linguistic_flags(text):
    """Detect absolutist language, emotional manipulation, conspiracy & urgency phrases."""
    lower_text = text.lower()
    flags = []
    flag_score = 0

    # Absolutist language
    absolutist_count = 0
    for word in ABSOLUTIST_WORDS:
        matches = re.findall(rf'\b{re.escape(word)}\b', text, re.IGNORECASE)
        absolutist_count += len(matches)
    if absolutist_count >= 3:
        flag_score += 15
        flags.append({'type': 'red', 'text': f'Uses {absolutist_count} absolutist terms (always, never, everyone, etc.)'})

    # Emotional manipulation
    emotional_count = sum(1 for w in EMOTIONAL_MANIPULATION if w in lower_text)
    if emotional_count >= 2:
        flag_score += 15
        flags.append({'type': 'red', 'text': f'Contains {emotional_count} emotionally manipulative words'})

    # Conspiracy phrases
    conspiracy_count = sum(1 for p in CONSPIRACY_PHRASES if p in lower_text)
    if conspiracy_count > 0:
        flag_score += conspiracy_count * 20
        flags.append({'type': 'red', 'text': f'Contains {conspiracy_count} conspiracy theory phrase(s)'})

    # Urgency phrases
    urgency_count = sum(1 for p in URGENCY_PHRASES if p in lower_text)
    if urgency_count > 0:
        flag_score += urgency_count * 12
        flags.append({'type': 'red', 'text': f'Contains {urgency_count} urgency/pressure phrase(s)'})

    # ALL CAPS words
    all_caps = re.findall(r'\b[A-Z]{4,}\b', text)
    if len(all_caps) >= 3:
        flag_score += 10
        flags.append({'type': 'yellow', 'text': f'Uses {len(all_caps)} ALL-CAPS words for emphasis'})

    return {
        'score': min(flag_score, 100),
        'flags': flags,
        'absolutist_count': absolutist_count,
        'emotional_count': emotional_count,
        'conspiracy_count': conspiracy_count,
        'urgency_count': urgency_count,
        'all_caps_count': len(all_caps)
    }


def calculate_verdict(sentiment, clickbait, credibility, linguistic_flags, readability):
    """Combine all scores with weighted average to produce final verdict."""
    sentiment_risk = sentiment['extremity']
    clickbait_risk = clickbait['score']
    credibility_score = credibility['score']
    flag_risk = linguistic_flags['score']
    readability_risk = 20 if readability['readability_flag'] else 0

    composite_score = round(
        (100 - clickbait_risk) * 0.25 +
        credibility_score * 0.30 +
        (100 - sentiment_risk) * 0.20 +
        (100 - flag_risk) * 0.15 +
        (100 - readability_risk) * 0.10
    )

    final_score = max(0, min(100, composite_score))

    if final_score > 70:
        verdict = 'LIKELY REAL'
        description = ('This text exhibits characteristics of credible journalism. '
                       'It contains proper sourcing, balanced language, and factual presentation.')
        class_name = 'real'
    elif final_score > 40:
        verdict = 'SUSPICIOUS'
        description = ('This text contains some red flags that warrant further verification. '
                       'Check sources and cross-reference the claims before sharing.')
        class_name = 'suspicious'
    else:
        verdict = 'LIKELY FAKE'
        description = ('This text exhibits multiple characteristics commonly found in misinformation. '
                       'It uses manipulative language, lacks credible sources, and relies on emotional triggers.')
        class_name = 'fake'

    return {
        'score': final_score,
        'verdict': verdict,
        'description': description,
        'class_name': class_name
    }


# ============================================================
#  FLASK ROUTES
# ============================================================

@app.route('/')
def index():
    """Render the main page."""
    return render_template('index.html')


@app.route('/analyze', methods=['POST'])
def analyze():
    """API endpoint to analyze text for fake news indicators."""
    data = request.get_json()
    text = data.get('text', '').strip()

    if len(text) < 50:
        return jsonify({'error': 'Please enter at least 50 characters for accurate analysis.'}), 400

    # Run all NLP analysis modules
    sentiment = analyze_sentiment(text)
    clickbait = analyze_clickbait(text)
    credibility = analyze_credibility(text)
    readability = analyze_readability(text)
    linguistic_flags = analyze_linguistic_flags(text)
    verdict = calculate_verdict(sentiment, clickbait, credibility, linguistic_flags, readability)

    # Build detailed findings
    all_findings = []

    # Credibility findings
    all_findings.extend(credibility['findings'])

    # Linguistic flag findings
    all_findings.extend(linguistic_flags['flags'])

    # Clickbait findings
    if clickbait['found_phrases']:
        phrases_str = '", "'.join(clickbait['found_phrases'][:3])
        all_findings.append({'type': 'red', 'text': f'Clickbait phrases detected: "{phrases_str}"'})
    if clickbait['caps_ratio'] > 30:
        all_findings.append({'type': 'yellow', 'text': f'{clickbait["caps_ratio"]}% of text is capitalized (unusual for credible news)'})
    if clickbait['excessive_punct'] > 5:
        all_findings.append({'type': 'yellow', 'text': f'Excessive punctuation detected ({clickbait["excessive_punct"]} exclamation/question marks)'})

    # Sentiment findings
    if sentiment['extremity'] > 60:
        all_findings.append({'type': 'red', 'text': f'Extreme {sentiment["label"].lower()} sentiment — credible news tends to be balanced'})
    elif sentiment['extremity'] < 20:
        all_findings.append({'type': 'green', 'text': 'Balanced emotional tone consistent with factual reporting'})

    # Readability findings
    all_findings.append({
        'type': 'green',
        'text': f'Readability: {readability["level"]} (Flesch score: {readability["score"]}). '
                f'Average {readability["avg_sentence_length"]} words per sentence.'
    })
    flag_type = 'green' if readability['word_count'] > 50 else 'yellow'
    all_findings.append({
        'type': flag_type,
        'text': f'Text contains {readability["word_count"]} words across {readability["sentence_count"]} sentences'
    })

    # Metric display values
    sentiment_display = 100 - sentiment['extremity']
    clickbait_display = 100 - clickbait['score']

    # Metric labels
    clickbait_label = 'Clean' if clickbait_display > 70 else ('Some Issues' if clickbait_display > 40 else 'High Clickbait')
    credibility_label = 'High' if credibility['score'] > 70 else ('Moderate' if credibility['score'] > 40 else 'Low')

    return jsonify({
        'verdict': verdict,
        'metrics': {
            'sentiment': {
                'score': sentiment_display,
                'label': sentiment['label']
            },
            'clickbait': {
                'score': clickbait_display,
                'label': clickbait_label
            },
            'credibility': {
                'score': credibility['score'],
                'label': credibility_label
            },
            'readability': {
                'score': readability['score'],
                'label': readability['level']
            }
        },
        'findings': all_findings,
        'raw': {
            'sentiment': sentiment,
            'clickbait': clickbait,
            'credibility': credibility,
            'readability': readability,
            'linguistic_flags': linguistic_flags
        }
    })


@app.route('/upload-image', methods=['POST'])
def upload_image():
    """API endpoint to extract text from an uploaded image using OCR."""
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided.'}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected.'}), 400

    # Check file extension
    allowed_extensions = {'.png', '.jpg', '.jpeg', '.bmp', '.gif', '.tiff', '.webp'}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_extensions:
        return jsonify({'error': f'Unsupported file type: {ext}. Use PNG, JPG, BMP, GIF, TIFF, or WebP.'}), 400

    try:
        # Read image
        image = Image.open(file.stream)

        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')

        if not OCR_AVAILABLE:
            return jsonify({
                'error': 'Tesseract OCR is not installed. Please install it from: https://github.com/UB-Mannheim/tesseract/wiki',
                'install_instructions': (
                    '1. Download Tesseract installer from: https://github.com/UB-Mannheim/tesseract/wiki\n'
                    '2. Run the installer\n'
                    '3. Restart the Flask server\n'
                    '4. Try uploading the image again'
                )
            }), 503

        # Perform OCR
        extracted_text = pytesseract.image_to_string(image)
        extracted_text = extracted_text.strip()

        if len(extracted_text) < 10:
            return jsonify({
                'error': 'Could not extract enough text from the image. Try a clearer image with more visible text.',
                'extracted_text': extracted_text
            }), 422

        # Create a thumbnail for preview (base64)
        thumb = image.copy()
        thumb.thumbnail((400, 400))
        buffer = io.BytesIO()
        thumb.save(buffer, format='JPEG', quality=75)
        thumb_b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')

        return jsonify({
            'extracted_text': extracted_text,
            'char_count': len(extracted_text),
            'word_count': len(extracted_text.split()),
            'preview': f'data:image/jpeg;base64,{thumb_b64}'
        })

    except Exception as e:
        return jsonify({'error': f'Failed to process image: {str(e)}'}), 500


@app.route('/ocr-status')
def ocr_status():
    """Check if OCR is available."""
    return jsonify({'ocr_available': OCR_AVAILABLE})


# ============================================================
#  RUN SERVER
# ============================================================

if __name__ == '__main__':
    import webbrowser
    import threading

    print("\n[*] VerifyAI - Fake News Detector")
    print("[*] Opening http://127.0.0.1:5000 in your browser...")
    print(f"[*] OCR (Image Upload): {'Available' if OCR_AVAILABLE else 'Not available - install Tesseract OCR'}\n")

    # Auto-open browser only once (Flask debug mode restarts twice)
    if os.environ.get('WERKZEUG_RUN_MAIN') != 'true':
        threading.Timer(1.5, lambda: webbrowser.open('http://127.0.0.1:5000')).start()

    app.run(debug=True, port=5000)
