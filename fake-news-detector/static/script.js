document.addEventListener('DOMContentLoaded', () => {

  // ===== Particle Background =====
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.hue = Math.random() > 0.5 ? 190 : 270;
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

  const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
  for (let i = 0; i < count; i++) particles.push(new Particle());

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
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
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // ===== Navbar Scroll =====
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // ===== Mobile Menu =====
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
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
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('active');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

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

  // ===== Toast =====
  function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ===== Animated Counter =====
  function animateCounter(element, target, duration = 1000) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  function updateCircularProgress(element, value, color) {
    const angle = (value / 100) * 360;
    element.style.background = `conic-gradient(${color} ${angle}deg, rgba(255, 255, 255, 0.1) ${angle}deg)`;
  }

  // ===== Analyze Button — Calls Python Backend =====
  const analyzeBtn = document.getElementById('analyzeBtn');
  const resultsSection = document.getElementById('resultsSection');

  analyzeBtn.addEventListener('click', async () => {
    const text = newsInput.value.trim();

    if (text.length < 50) {
      showToast('⚠️ Please enter at least 50 characters for accurate analysis', 'error');
      newsInput.focus();
      return;
    }

    // Loading state
    analyzeBtn.classList.add('loading');

    try {
      // Send text to Python Flask backend
      const response = await fetch('/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Analysis failed');
      }

      const data = await response.json();
      console.log('=== Python NLP Analysis Results ===', data);

      // Remove loading
      analyzeBtn.classList.remove('loading');

      // Show results
      resultsSection.classList.add('visible');

      // Update verdict
      const verdictText = document.getElementById('verdictText');
      const verdictDescription = document.getElementById('verdictDescription');
      const verdictCard = document.querySelector('.verdict-card');
      const verdictIcon = document.querySelector('.verdict-icon');

      verdictText.textContent = data.verdict.verdict;
      verdictText.className = data.verdict.class_name;
      verdictDescription.textContent = data.verdict.description;
      verdictCard.className = `verdict-card ${data.verdict.class_name}`;

      if (data.verdict.class_name === 'real') verdictIcon.textContent = '✅';
      else if (data.verdict.class_name === 'fake') verdictIcon.textContent = '🚨';
      else verdictIcon.textContent = '⚠️';

      // Confidence gauge
      const confidenceValue = document.getElementById('confidenceValue');
      const confidenceGauge = document.getElementById('confidenceGauge');
      animateCounter(confidenceValue, data.verdict.score, 1200);
      const gaugeAngle = (data.verdict.score / 100) * 180;
      const gaugeColor = data.verdict.class_name === 'real' ? '#2ed573' :
                         data.verdict.class_name === 'fake' ? '#ff4757' : '#ffa502';
      setTimeout(() => {
        confidenceGauge.style.background = `conic-gradient(${gaugeColor} 0deg, ${gaugeColor} ${gaugeAngle}deg, rgba(255,255,255,0.1) ${gaugeAngle}deg, rgba(255,255,255,0.1) 180deg, transparent 180deg)`;
      }, 100);

      // Metrics
      const m = data.metrics;

      animateCounter(document.getElementById('sentimentScore'), m.sentiment.score, 1000);
      updateCircularProgress(document.getElementById('sentimentProgress'), m.sentiment.score, '#7c3aed');
      document.getElementById('sentimentLabel').textContent = m.sentiment.label;

      animateCounter(document.getElementById('clickbaitScore'), m.clickbait.score, 1000);
      const cbColor = m.clickbait.score > 60 ? '#2ed573' : m.clickbait.score > 30 ? '#ffa502' : '#ff4757';
      updateCircularProgress(document.getElementById('clickbaitProgress'), m.clickbait.score, cbColor);
      document.getElementById('clickbaitLabel').textContent = m.clickbait.label;

      animateCounter(document.getElementById('credibilityScore'), m.credibility.score, 1000);
      const crColor = m.credibility.score > 60 ? '#2ed573' : m.credibility.score > 30 ? '#ffa502' : '#ff4757';
      updateCircularProgress(document.getElementById('credibilityProgress'), m.credibility.score, crColor);
      document.getElementById('credibilityLabel').textContent = m.credibility.label;

      animateCounter(document.getElementById('readabilityScore'), m.readability.score, 1000);
      updateCircularProgress(document.getElementById('readabilityProgress'), m.readability.score, '#00d4ff');
      document.getElementById('readabilityLabel').textContent = m.readability.label;

      // Detailed findings
      const findingsList = document.getElementById('detailedFindings');
      findingsList.innerHTML = '';
      data.findings.forEach(finding => {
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

    } catch (error) {
      analyzeBtn.classList.remove('loading');
      showToast(`❌ ${error.message}`, 'error');
      console.error('Analysis error:', error);
    }
  });

  // Ctrl+Enter shortcut
  newsInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') analyzeBtn.click();
  });

  // ===== Image Upload =====
  const uploadArea = document.getElementById('uploadArea');
  const imageInput = document.getElementById('imageInput');
  const uploadContent = document.getElementById('uploadContent');
  const uploadPreview = document.getElementById('uploadPreview');
  const uploadLoading = document.getElementById('uploadLoading');
  const previewImage = document.getElementById('previewImage');
  const extractedInfo = document.getElementById('extractedInfo');
  const removeImage = document.getElementById('removeImage');

  // Click to browse
  uploadArea.addEventListener('click', (e) => {
    if (e.target.id === 'removeImage') return;
    imageInput.click();
  });

  // Drag and drop events
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      handleImageUpload(files[0]);
    } else {
      showToast('Please drop an image file (PNG, JPG, etc.)', 'error');
    }
  });

  // File input change
  imageInput.addEventListener('change', () => {
    if (imageInput.files.length > 0) {
      handleImageUpload(imageInput.files[0]);
    }
  });

  // Remove image
  removeImage.addEventListener('click', (e) => {
    e.stopPropagation();
    uploadContent.style.display = '';
    uploadPreview.style.display = 'none';
    imageInput.value = '';
    previewImage.src = '';
  });

  // Handle image upload — send to Python backend for OCR
  async function handleImageUpload(file) {
    // Show loading
    uploadContent.style.display = 'none';
    uploadPreview.style.display = 'none';
    uploadLoading.style.display = 'flex';

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/upload-image', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      uploadLoading.style.display = 'none';

      if (!response.ok) {
        uploadContent.style.display = '';
        if (data.install_instructions) {
          showToast('Tesseract OCR not installed. Check console for instructions.', 'error');
          console.log('=== Tesseract OCR Installation ===');
          console.log(data.install_instructions);
        } else {
          showToast(data.error || 'Failed to process image', 'error');
        }
        return;
      }

      // Show preview
      previewImage.src = data.preview;
      extractedInfo.textContent = `Extracted ${data.word_count} words (${data.char_count} chars)`;
      uploadPreview.style.display = 'flex';

      // Fill textarea with extracted text
      newsInput.value = data.extracted_text;
      newsInput.dispatchEvent(new Event('input'));

      showToast(`Extracted ${data.word_count} words from image`, 'success');

    } catch (error) {
      uploadLoading.style.display = 'none';
      uploadContent.style.display = '';
      showToast('Failed to upload image. Check server is running.', 'error');
      console.error('Upload error:', error);
    }
  }

  console.log('VerifyAI - Python NLP Fake News Detector initialized');
});
