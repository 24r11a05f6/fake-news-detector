document.addEventListener('DOMContentLoaded', () => {
  // ===== Particle Background =====
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouseX = 0, mouseY = 0;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.hue = Math.random() > 0.5 ? 190 : 270; // cyan or purple
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${this.opacity})`;
      ctx.fill();
    }
  }

  function initParticles() {
    const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }
  initParticles();

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 212, 255, ${0.08 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawLines();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // ===== Navbar Scroll Effect =====
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // ===== Mobile Menu =====
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // ===== Smooth Scroll =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ===== Scroll Reveal =====
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  // ===== Character Count =====
  const newsInput = document.getElementById('newsInput');
  const charCount = document.getElementById('charCount');
  newsInput.addEventListener('input', () => {
    const len = newsInput.value.length;
    charCount.textContent = `${len} characters`;
    charCount.style.color = len < 50 ? 'rgba(255,255,255,0.4)' : '#2ed573';
  });

  // ===== Sample Texts =====
  const sampleTexts = {
    real: `A new study published in the journal Nature Climate Change has found that global temperatures have risen by 1.2 degrees Celsius since pre-industrial times. The research, conducted by scientists at NASA's Goddard Institute for Space Studies and Columbia University, analyzed temperature data from over 26,000 weather stations worldwide.

According to Dr. James Hansen, the lead researcher, "The data clearly shows a consistent warming trend that correlates with increased greenhouse gas emissions." The study also found that the Arctic is warming at nearly four times the global average rate.

The findings are consistent with previous reports from the Intergovernmental Panel on Climate Change (IPCC) and highlight the urgency of reducing carbon emissions. Experts recommend transitioning to renewable energy sources and implementing carbon capture technologies to mitigate further warming.`,

    fake: `BREAKING!!! You WON'T BELIEVE What Scientists Just Found!!! They Don't Want You To Know THIS!!!!

EXPOSED: The TRUTH about climate change that the mainstream media is HIDING from you! A brave whistleblower has come forward with SHOCKING evidence that proves EVERYTHING we've been told is a LIE!!!

Sources say that MILLIONS of people are being DECEIVED and the government is covering it up!! Share this NOW before they DELETE it!! Everyone NEEDS to see this!! Scientists are BAFFLED and the elites are PANICKING!!!

This changes EVERYTHING!! Wake up people!! They're trying to control us and nobody is talking about it!! ACT NOW before it's too late!!! 🚨🚨🚨`,

    suspicious: `Researchers claim to have discovered a groundbreaking new treatment that could revolutionize medicine. The treatment, which hasn't been peer-reviewed yet, reportedly showed amazing results in early trials.

Many experts believe this could be the most important medical breakthrough in decades, though some critics have raised concerns. Sources close to the research team say the results are promising but more studies are needed.

The pharmaceutical company behind the research has seen its stock price surge by 200% following the announcement. Industry insiders suggest this could reshape the entire healthcare landscape, but official regulatory bodies have not yet commented on the findings.`
  };

  document.querySelectorAll('.sample-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      newsInput.value = sampleTexts[type];
      newsInput.dispatchEvent(new Event('input'));
      newsInput.focus();
      showToast(`✅ Loaded ${type} news sample`, 'success');
    });
  });

  // ===== Toast Notification =====
  function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ===== NLP Analysis Engine =====

  // --- Sentiment Analysis ---
  const positiveWords = [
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
    'encourage', 'fair', 'growth', 'health', 'prosper', 'recommend', 'resolve', 'thrive'
  ];

  const negativeWords = [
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
  ];

  function analyzeSentiment(text) {
    const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
    let posCount = 0, negCount = 0;
    const foundPositive = [], foundNegative = [];

    words.forEach(word => {
      if (positiveWords.includes(word)) {
        posCount++;
        if (!foundPositive.includes(word)) foundPositive.push(word);
      }
      if (negativeWords.includes(word)) {
        negCount++;
        if (!foundNegative.includes(word)) foundNegative.push(word);
      }
    });

    const total = posCount + negCount;
    let score, label;
    if (total === 0) {
      score = 50;
      label = 'Neutral';
    } else {
      const ratio = posCount / total;
      score = Math.round(ratio * 100);
      if (score > 65) label = 'Positive';
      else if (score < 35) label = 'Negative';
      else label = 'Neutral';
    }

    // Extreme sentiment (both very positive or very negative) is a flag
    const extremity = Math.abs(score - 50) * 2;

    return { score, label, extremity, posCount, negCount, foundPositive, foundNegative };
  }

  // --- Clickbait Detection ---
  const clickbaitPhrases = [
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
  ];

  function analyzeClickbait(text) {
    const lowerText = text.toLowerCase();
    const foundPhrases = [];
    let phraseScore = 0;

    clickbaitPhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) {
        foundPhrases.push(phrase);
        phraseScore += 15;
      }
    });

    // Excessive capitalization
    const letters = text.match(/[a-zA-Z]/g) || [];
    const upperLetters = text.match(/[A-Z]/g) || [];
    const capsRatio = letters.length > 0 ? upperLetters.length / letters.length : 0;
    const capsScore = capsRatio > 0.3 ? Math.min((capsRatio - 0.3) * 200, 30) : 0;

    // Excessive punctuation
    const exclamations = (text.match(/!/g) || []).length;
    const questions = (text.match(/\?/g) || []).length;
    const excessivePunct = exclamations + questions;
    const punctScore = Math.min(excessivePunct * 3, 25);

    // Emoji detection
    const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}]/gu;
    const emojiCount = (text.match(emojiRegex) || []).length;
    const emojiScore = Math.min(emojiCount * 5, 15);

    const totalScore = Math.min(phraseScore + capsScore + punctScore + emojiScore, 100);

    return {
      score: Math.round(totalScore),
      foundPhrases,
      capsRatio: Math.round(capsRatio * 100),
      excessivePunct,
      emojiCount,
      details: {
        phraseScore: Math.round(phraseScore),
        capsScore: Math.round(capsScore),
        punctScore: Math.round(punctScore),
        emojiScore: Math.round(emojiScore)
      }
    };
  }

  // --- Credibility Analysis ---
  const citationPhrases = [
    'according to', 'study shows', 'study found', 'researchers found', 'research shows',
    'researchers at', 'scientists at', 'published in', 'data shows', 'data suggests',
    'evidence suggests', 'report by', 'reported by', 'survey found', 'analysis shows',
    'study published', 'peer-reviewed', 'peer reviewed', 'journal', 'university',
    'institute', 'professor', 'dr.', 'expert', 'official statement', 'press release'
  ];

  const vagueSourcePhrases = [
    'sources say', 'many people say', 'experts claim', 'some say', 'people are saying',
    'everybody knows', 'it is known', 'insiders say', 'rumors suggest', 'reportedly',
    'allegedly', 'sources close to', 'unnamed sources', 'anonymous sources',
    'industry insiders', 'many believe', 'some experts'
  ];

  function analyzeCredibility(text) {
    const lowerText = text.toLowerCase();
    let score = 50; // Start neutral
    const findings = [];

    // Check for citations
    let citationCount = 0;
    citationPhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) citationCount++;
    });
    if (citationCount >= 3) {
      score += 20;
      findings.push({ type: 'green', text: `Contains ${citationCount} source citations` });
    } else if (citationCount >= 1) {
      score += 10;
      findings.push({ type: 'green', text: `Contains ${citationCount} source citation(s)` });
    } else {
      score -= 15;
      findings.push({ type: 'red', text: 'No source citations found' });
    }

    // Check for vague sources
    let vagueCount = 0;
    vagueSourcePhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) vagueCount++;
    });
    if (vagueCount > 0) {
      score -= vagueCount * 8;
      findings.push({ type: 'red', text: `Uses ${vagueCount} vague/anonymous source reference(s)` });
    }

    // Check for specific numbers/statistics
    const numberMatches = text.match(/\d+(\.\d+)?(%|percent|billion|million|thousand|degrees|celsius|fahrenheit)?/g) || [];
    if (numberMatches.length >= 3) {
      score += 12;
      findings.push({ type: 'green', text: `Contains ${numberMatches.length} specific statistics/numbers` });
    } else if (numberMatches.length === 0) {
      score -= 8;
      findings.push({ type: 'yellow', text: 'No specific statistics or numbers found' });
    }

    // Check for dates
    const datePatterns = text.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|20\d{2}|19\d{2})\b/gi) || [];
    if (datePatterns.length > 0) {
      score += 8;
      findings.push({ type: 'green', text: 'Contains specific dates or time references' });
    }

    // Check for proper nouns (capitalized words not at start of sentence)
    const properNouns = text.match(/(?<=[.!?]\s+|\n)[A-Z][a-z]+|(?<=\s)[A-Z][a-z]{2,}/g) || [];
    if (properNouns.length >= 3) {
      score += 8;
      findings.push({ type: 'green', text: 'References specific people, organizations, or places' });
    }

    // Check paragraph structure
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    if (paragraphs.length >= 3) {
      score += 8;
      findings.push({ type: 'green', text: 'Well-structured with multiple paragraphs' });
    } else if (paragraphs.length === 1) {
      score -= 5;
      findings.push({ type: 'yellow', text: 'Single block of text with no paragraph breaks' });
    }

    return {
      score: Math.max(0, Math.min(100, Math.round(score))),
      citationCount,
      vagueCount,
      numberCount: numberMatches.length,
      findings
    };
  }

  // --- Readability Analysis ---
  function analyzeReadability(text) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.match(/\b[a-zA-Z]+\b/g) || [];
    const syllableCount = words.reduce((total, word) => total + countSyllables(word), 0);

    const sentenceCount = Math.max(sentences.length, 1);
    const wordCount = Math.max(words.length, 1);
    const avgSentenceLength = wordCount / sentenceCount;
    const avgSyllables = syllableCount / wordCount;

    // Flesch Reading Ease
    const fleschScore = 206.835 - (1.015 * avgSentenceLength) - (84.6 * avgSyllables);
    const normalizedScore = Math.max(0, Math.min(100, Math.round(fleschScore)));

    let level;
    if (normalizedScore >= 80) level = 'Easy';
    else if (normalizedScore >= 60) level = 'Standard';
    else if (normalizedScore >= 40) level = 'Moderate';
    else if (normalizedScore >= 20) level = 'Difficult';
    else level = 'Very Difficult';

    // For fake news scoring: extreme readability (very easy or very difficult) can be a flag
    const readabilityFlag = normalizedScore > 85 || normalizedScore < 25;

    return {
      score: normalizedScore,
      level,
      avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
      avgSyllables: Math.round(avgSyllables * 10) / 10,
      wordCount,
      sentenceCount,
      readabilityFlag
    };
  }

  function countSyllables(word) {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const matches = word.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
  }

  // --- Linguistic Red Flags ---
  const absolutistWords = [
    'always', 'never', 'everyone', 'nobody', 'everything', 'nothing',
    'all', 'none', 'every', 'entire', 'completely', 'totally', 'absolutely',
    'definitely', 'certainly', 'undoubtedly', 'guaranteed', 'proven', 'impossible'
  ];

  const emotionalManipulation = [
    'outraged', 'furious', 'devastating', 'horrifying', 'terrifying', 'heartbreaking',
    'disgusting', 'sickening', 'infuriating', 'enraged', 'livid', 'appalling',
    'despicable', 'abhorrent', 'repulsive', 'nightmare', 'catastrophic'
  ];

  const conspiracyPhrases = [
    "they don't want you to know", "they dont want you to know",
    "mainstream media won't tell you", "mainstream media wont tell you",
    "wake up", "open your eyes", "sheeple", "deep state", "cover-up",
    "cover up", "conspiracy", "hidden agenda", "new world order", "puppet masters",
    "controlled opposition", "false flag", "big pharma", "what they're hiding",
    "the truth they hide", "silenced", "censored", "suppressed"
  ];

  const urgencyPhrases = [
    "act now", "before it's too late", "before its too late", "share before deleted",
    "share now", "spread the word", "time is running out", "don't wait",
    "urgent", "breaking news", "this just in", "developing story",
    "limited time", "share before they", "forward this to everyone"
  ];

  function analyzeLinguisticFlags(text) {
    const lowerText = text.toLowerCase();
    const words = lowerText.match(/\b[a-z]+\b/g) || [];
    const flags = [];
    let flagScore = 0;

    // Absolutist language
    let absolutistCount = 0;
    absolutistWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) absolutistCount += matches.length;
    });
    if (absolutistCount >= 3) {
      flagScore += 15;
      flags.push({ type: 'red', text: `Uses ${absolutistCount} absolutist terms (always, never, everyone, etc.)` });
    }

    // Emotional manipulation
    let emotionalCount = 0;
    emotionalManipulation.forEach(word => {
      if (lowerText.includes(word)) emotionalCount++;
    });
    if (emotionalCount >= 2) {
      flagScore += 15;
      flags.push({ type: 'red', text: `Contains ${emotionalCount} emotionally manipulative words` });
    }

    // Conspiracy phrases
    let conspiracyCount = 0;
    conspiracyPhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) conspiracyCount++;
    });
    if (conspiracyCount > 0) {
      flagScore += conspiracyCount * 20;
      flags.push({ type: 'red', text: `Contains ${conspiracyCount} conspiracy theory phrase(s)` });
    }

    // Urgency phrases
    let urgencyCount = 0;
    urgencyPhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) urgencyCount++;
    });
    if (urgencyCount > 0) {
      flagScore += urgencyCount * 12;
      flags.push({ type: 'red', text: `Contains ${urgencyCount} urgency/pressure phrase(s)` });
    }

    // ALL CAPS words (more than 3 letters)
    const allCapsWords = text.match(/\b[A-Z]{4,}\b/g) || [];
    if (allCapsWords.length >= 3) {
      flagScore += 10;
      flags.push({ type: 'yellow', text: `Uses ${allCapsWords.length} ALL-CAPS words for emphasis` });
    }

    return {
      score: Math.min(flagScore, 100),
      flags,
      absolutistCount,
      emotionalCount,
      conspiracyCount,
      urgencyCount,
      allCapsCount: allCapsWords.length
    };
  }

  // ===== Overall Verdict =====
  function calculateVerdict(sentiment, clickbait, credibility, linguisticFlags, readability) {
    // Invert scores where higher = more suspicious
    const sentimentRisk = sentiment.extremity; // 0-100, higher = more extreme
    const clickbaitRisk = clickbait.score; // 0-100, higher = more clickbaity
    const credibilityScore = credibility.score; // 0-100, higher = more credible
    const flagRisk = linguisticFlags.score; // 0-100, higher = more flags
    const readabilityRisk = readability.readabilityFlag ? 20 : 0;

    // Weighted composite: higher = more likely REAL
    const compositeScore = Math.round(
      (100 - clickbaitRisk) * 0.25 +
      credibilityScore * 0.30 +
      (100 - sentimentRisk) * 0.20 +
      (100 - flagRisk) * 0.15 +
      (100 - readabilityRisk) * 0.10
    );

    const finalScore = Math.max(0, Math.min(100, compositeScore));

    let verdict, description, className;
    if (finalScore > 70) {
      verdict = 'LIKELY REAL';
      description = 'This text exhibits characteristics of credible journalism. It contains proper sourcing, balanced language, and factual presentation.';
      className = 'real';
    } else if (finalScore > 40) {
      verdict = 'SUSPICIOUS';
      description = 'This text contains some red flags that warrant further verification. Check sources and cross-reference the claims before sharing.';
      className = 'suspicious';
    } else {
      verdict = 'LIKELY FAKE';
      description = 'This text exhibits multiple characteristics commonly found in misinformation. It uses manipulative language, lacks credible sources, and relies on emotional triggers.';
      className = 'fake';
    }

    return { score: finalScore, verdict, description, className };
  }

  // ===== Animated Counter =====
  function animateCounter(element, target, duration = 1000) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.round(start + (target - start) * eased);
      element.textContent = current;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ===== Update Circular Progress =====
  function updateCircularProgress(element, value, color) {
    const angle = (value / 100) * 360;
    element.style.background = `conic-gradient(${color} ${angle}deg, rgba(255, 255, 255, 0.1) ${angle}deg)`;
  }

  // ===== Analyze Button Handler =====
  const analyzeBtn = document.getElementById('analyzeBtn');
  const resultsSection = document.getElementById('resultsSection');

  analyzeBtn.addEventListener('click', () => {
    const text = newsInput.value.trim();

    // Validation
    if (text.length < 50) {
      showToast('⚠️ Please enter at least 50 characters for accurate analysis', 'error');
      newsInput.focus();
      return;
    }

    // Loading state
    analyzeBtn.classList.add('loading');

    // Simulate processing
    setTimeout(() => {
      // Run analysis
      console.log('=== Starting NLP Analysis ===');

      const sentiment = analyzeSentiment(text);
      console.log('Sentiment:', sentiment);

      const clickbait = analyzeClickbait(text);
      console.log('Clickbait:', clickbait);

      const credibility = analyzeCredibility(text);
      console.log('Credibility:', credibility);

      const readability = analyzeReadability(text);
      console.log('Readability:', readability);

      const linguisticFlags = analyzeLinguisticFlags(text);
      console.log('Linguistic Flags:', linguisticFlags);

      const verdict = calculateVerdict(sentiment, clickbait, credibility, linguisticFlags, readability);
      console.log('Verdict:', verdict);
      console.log('=== Analysis Complete ===');

      // Remove loading
      analyzeBtn.classList.remove('loading');

      // Show results
      resultsSection.classList.add('visible');

      // Update verdict
      const verdictText = document.getElementById('verdictText');
      const verdictDescription = document.getElementById('verdictDescription');
      const verdictCard = document.querySelector('.verdict-card');
      const verdictIcon = document.querySelector('.verdict-icon');

      verdictText.textContent = verdict.verdict;
      verdictText.className = verdict.className;
      verdictDescription.textContent = verdict.description;
      verdictCard.className = `verdict-card ${verdict.className}`;

      if (verdict.className === 'real') verdictIcon.textContent = '✅';
      else if (verdict.className === 'fake') verdictIcon.textContent = '🚨';
      else verdictIcon.textContent = '⚠️';

      // Update confidence gauge
      const confidenceValue = document.getElementById('confidenceValue');
      const confidenceGauge = document.getElementById('confidenceGauge');
      animateCounter(confidenceValue, verdict.score, 1200);
      const gaugeAngle = (verdict.score / 100) * 180;
      const gaugeColor = verdict.className === 'real' ? '#2ed573' : verdict.className === 'fake' ? '#ff4757' : '#ffa502';
      setTimeout(() => {
        confidenceGauge.style.background = `conic-gradient(${gaugeColor} 0deg, ${gaugeColor} ${gaugeAngle}deg, rgba(255,255,255,0.1) ${gaugeAngle}deg, rgba(255,255,255,0.1) 180deg, transparent 180deg)`;
      }, 100);

      // Update metrics
      // Sentiment (show how balanced: 100 = perfectly balanced, lower = more extreme)
      const sentimentDisplay = 100 - sentiment.extremity;
      animateCounter(document.getElementById('sentimentScore'), sentimentDisplay, 1000);
      updateCircularProgress(document.getElementById('sentimentProgress'), sentimentDisplay, '#7c3aed');
      document.getElementById('sentimentLabel').textContent = sentiment.label;

      // Clickbait (inverted: 100 = no clickbait)
      const clickbaitDisplay = 100 - clickbait.score;
      animateCounter(document.getElementById('clickbaitScore'), clickbaitDisplay, 1000);
      updateCircularProgress(document.getElementById('clickbaitProgress'), clickbaitDisplay, clickbaitDisplay > 60 ? '#2ed573' : clickbaitDisplay > 30 ? '#ffa502' : '#ff4757');
      document.getElementById('clickbaitLabel').textContent = clickbaitDisplay > 70 ? 'Clean' : clickbaitDisplay > 40 ? 'Some Issues' : 'High Clickbait';

      // Credibility
      animateCounter(document.getElementById('credibilityScore'), credibility.score, 1000);
      updateCircularProgress(document.getElementById('credibilityProgress'), credibility.score, credibility.score > 60 ? '#2ed573' : credibility.score > 30 ? '#ffa502' : '#ff4757');
      document.getElementById('credibilityLabel').textContent = credibility.score > 70 ? 'High' : credibility.score > 40 ? 'Moderate' : 'Low';

      // Readability
      animateCounter(document.getElementById('readabilityScore'), readability.score, 1000);
      updateCircularProgress(document.getElementById('readabilityProgress'), readability.score, '#00d4ff');
      document.getElementById('readabilityLabel').textContent = readability.level;

      // Detailed findings
      const findingsList = document.getElementById('detailedFindings');
      findingsList.innerHTML = '';

      // Combine all findings
      const allFindings = [];

      // From credibility
      credibility.findings.forEach(f => allFindings.push(f));

      // From linguistic flags
      linguisticFlags.flags.forEach(f => allFindings.push(f));

      // From clickbait
      if (clickbait.foundPhrases.length > 0) {
        allFindings.push({ type: 'red', text: `Clickbait phrases detected: "${clickbait.foundPhrases.slice(0, 3).join('", "')}"` });
      }
      if (clickbait.capsRatio > 30) {
        allFindings.push({ type: 'yellow', text: `${clickbait.capsRatio}% of text is capitalized (unusual for credible news)` });
      }
      if (clickbait.excessivePunct > 5) {
        allFindings.push({ type: 'yellow', text: `Excessive punctuation detected (${clickbait.excessivePunct} exclamation/question marks)` });
      }

      // Sentiment findings
      if (sentiment.extremity > 60) {
        allFindings.push({ type: 'red', text: `Extreme ${sentiment.label.toLowerCase()} sentiment detected — credible news tends to be balanced` });
      } else if (sentiment.extremity < 20) {
        allFindings.push({ type: 'green', text: 'Balanced emotional tone consistent with factual reporting' });
      }

      // Readability findings
      allFindings.push({ type: 'green', text: `Readability: ${readability.level} (Flesch score: ${readability.score}). Average ${readability.avgSentenceLength} words per sentence.` });

      // Word count
      allFindings.push({ type: readability.wordCount > 50 ? 'green' : 'yellow', text: `Text contains ${readability.wordCount} words across ${readability.sentenceCount} sentences` });

      // Render findings
      allFindings.forEach(finding => {
        const li = document.createElement('li');
        li.className = `${finding.type}-flag`;
        const icon = finding.type === 'green' ? '✅' : finding.type === 'red' ? '🚩' : '⚠️';
        li.innerHTML = `<span class="finding-icon">${icon}</span><span>${finding.text}</span>`;
        findingsList.appendChild(li);
      });

      // Scroll to results
      setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);

    }, 1500);
  });

  // ===== Keyboard Shortcut =====
  newsInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      analyzeBtn.click();
    }
  });

  console.log('🔍 Fake News Detector initialized');
});
