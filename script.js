/* Tefy's Happy Birthday Interactive Script 🐧💖 */

document.addEventListener('DOMContentLoaded', () => {
  initParticlesCanvas();
  initAudioSystem();
  initEnvelopeModal();
  initCakeSection();
  initReasonsSection();
  initGiftSection();
});

/* -------------------------------------------------------------
 * 1. Background Floating Particles (Hearts & Snowflakes)
 * ------------------------------------------------------------- */
function initParticlesCanvas() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = 28;

  const heartSvg = '❤️';
  const starSvg = '✨';
  const snowSvg = '❄️';
  const icons = [heartSvg, heartSvg, starSvg, snowSvg, '🌸', '💕'];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 16 + 12,
      speedY: Math.random() * 0.8 + 0.3,
      speedX: Math.sin(Math.random() * Math.PI) * 0.5,
      icon: icons[Math.floor(Math.random() * icons.length)],
      opacity: Math.random() * 0.6 + 0.4,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 0.5,
    });
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.font = `${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.icon, 0, 0);
      ctx.restore();

      p.y -= p.speedY;
      p.x += Math.sin(p.y / 30) * 0.5;
      p.rotation += p.rotSpeed;

      if (p.y < -30) {
        p.y = height + 30;
        p.x = Math.random() * width;
      }
    });

    requestAnimationFrame(render);
  }

  render();
}

/* -------------------------------------------------------------
 * 2. Web Audio API Synth Music & Sound FX
 * ------------------------------------------------------------- */
let audioCtx = null;
let isMusicPlaying = false;
let melodyInterval = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function initAudioSystem() {
  const toggleBtn = document.getElementById('music-toggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    if (isMusicPlaying) {
      stopPastelMelody();
      toggleBtn.classList.remove('playing');
      toggleBtn.innerHTML = '🎵';
      isMusicPlaying = false;
    } else {
      startPastelMelody();
      toggleBtn.classList.add('playing');
      toggleBtn.innerHTML = '🎶';
      isMusicPlaying = true;
    }
  });
}

// Simple cute birthday tune (Happy Birthday notes in pentatonic/sweet synth)
const melodyNotes = [
  261.63, 261.63, 293.66, 261.63, 349.23, 329.63, // Happy birthday to you
  261.63, 261.63, 293.66, 261.63, 392.00, 349.23, // Happy birthday to you
  261.63, 261.63, 523.25, 440.00, 349.23, 329.63, 293.66, // Happy birthday dear Tefy
  466.16, 466.16, 440.00, 349.23, 392.00, 349.23  // Happy birthday to you
];

function playNote(freq, duration = 0.35, type = 'sine') {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.log('Audio note play error', e);
  }
}

function playSparkleSound() {
  const notes = [523.25, 659.25, 783.99, 1046.50];
  notes.forEach((f, index) => {
    setTimeout(() => playNote(f, 0.25, 'triangle'), index * 70);
  });
}

function startPastelMelody() {
  let noteIdx = 0;
  playSparkleSound();

  melodyInterval = setInterval(() => {
    const freq = melodyNotes[noteIdx];
    playNote(freq, 0.4, 'sine');
    // Add a gentle harmony
    if (noteIdx % 2 === 0) {
      playNote(freq * 0.5, 0.5, 'triangle');
    }
    noteIdx = (noteIdx + 1) % melodyNotes.length;
  }, 450);
}

function stopPastelMelody() {
  if (melodyInterval) {
    clearInterval(melodyInterval);
    melodyInterval = null;
  }
}

/* -------------------------------------------------------------
 * 3. Entrance Envelope Modal
 * ------------------------------------------------------------- */
function initEnvelopeModal() {
  const envelopeModal = document.getElementById('envelope-modal');
  const envelopeBtn = document.getElementById('envelope-btn');

  if (envelopeBtn && envelopeModal) {
    envelopeBtn.addEventListener('click', () => {
      // Trigger Audio & Confetti
      getAudioContext();
      playSparkleSound();
      triggerConfetti();

      // Start music automatically if desired
      const toggleBtn = document.getElementById('music-toggle');
      if (toggleBtn && !isMusicPlaying) {
        startPastelMelody();
        toggleBtn.classList.add('playing');
        toggleBtn.innerHTML = '🎶';
        isMusicPlaying = true;
      }

      envelopeModal.classList.add('hidden');
    });
  }
}

/* -------------------------------------------------------------
 * 4. Interactive Cake Candle Blow
 * ------------------------------------------------------------- */
function initCakeSection() {
  const cakeBtn = document.getElementById('wish-btn');
  const cakeContainer = document.getElementById('cake-container');
  const flames = document.querySelectorAll('.candle-flame');
  const wishMsg = document.getElementById('wish-modal-msg');

  let isBlown = false;

  function blowCandles() {
    if (isBlown) return;
    isBlown = true;

    // Extinguish flames
    flames.forEach((flame) => {
      flame.classList.add('out');
      // Create smoke effect
      createSmoke(flame);
    });

    playSparkleSound();
    triggerConfetti();

    if (wishMsg) {
      wishMsg.style.display = 'block';
    }

    if (cakeBtn) {
      cakeBtn.innerHTML = '✨ ¡Deseo Concedido, Tefy! 💕';
      cakeBtn.style.background = 'linear-gradient(135deg, #70A6FF, #FF70A6)';
    }
  }

  if (cakeBtn) cakeBtn.addEventListener('click', blowCandles);
  if (cakeContainer) cakeContainer.addEventListener('click', blowCandles);
}

function createSmoke(flameEl) {
  const rect = flameEl.getBoundingClientRect();
  const cakeSection = document.querySelector('.interactive-cake-container');
  if (!cakeSection) return;

  for (let i = 0; i < 3; i++) {
    const smoke = document.createElement('div');
    smoke.className = 'smoke-particle';
    smoke.style.left = `${Math.random() * 20 + 90}px`;
    cakeSection.appendChild(smoke);
    setTimeout(() => smoke.remove(), 1500);
  }
}

/* -------------------------------------------------------------
 * 5. Reasons Why Tefy Is Special (Interactive Accordion)
 * ------------------------------------------------------------- */
function initReasonsSection() {
  const cards = document.querySelectorAll('.reason-card');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const wasRevealed = card.classList.contains('revealed');
      cards.forEach((c) => c.classList.remove('revealed'));
      if (!wasRevealed) {
        card.classList.add('revealed');
        playNote(523.25, 0.15, 'triangle');
      }
    });
  });
}

/* -------------------------------------------------------------
 * 7. Gift Box Surprise
 * ------------------------------------------------------------- */
function initGiftSection() {
  const giftBox = document.getElementById('gift-box');
  const giftModal = document.getElementById('gift-modal-card');

  if (giftBox && giftModal) {
    giftBox.addEventListener('click', () => {
      giftModal.classList.toggle('active');
      playSparkleSound();
      triggerConfetti(50);
    });
  }
}

/* -------------------------------------------------------------
 * 8. Cute Pastel Confetti Explosion
 * ------------------------------------------------------------- */
function triggerConfetti(count = 40) {
  const colors = ['#FF477E', '#FF85A1', '#FFD6E0', '#70A6FF', '#FFB703', '#FFF'];
  const confettiContainer = document.body;

  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.top = '-20px';
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.width = `${Math.random() * 8 + 6}px`;
    confetti.style.height = `${Math.random() * 12 + 8}px`;
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
    confetti.style.zIndex = '999';
    confetti.style.pointerEvents = 'none';
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

    confettiContainer.appendChild(confetti);

    const fallDuration = Math.random() * 2.5 + 1.8;
    const horizontalMove = (Math.random() - 0.5) * 200;

    confetti.animate(
      [
        { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${horizontalMove}px, 105vh) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ],
      {
        duration: fallDuration * 1000,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        fill: 'forwards'
      }
    );

    setTimeout(() => confetti.remove(), fallDuration * 1000);
  }
}
