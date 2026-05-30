/* ═══════════════════════════════════════════════════════
   GEORGE & GINA — 2° ANIVERSARIO
   Lógica principal · Cuenta regresiva · Desbloqueo
═══════════════════════════════════════════════════════ */

'use strict';

// ── CONFIGURACIÓN ──────────────────────────────────────
const ANNIVERSARY = { month: 8, day: 18 };

// Total de fotos en /images/
const TOTAL_PHOTOS = 34;

// ── ESTADO ─────────────────────────────────────────────
let galleryIndex   = 0;
let phraseIndex    = 0;
let musicPlaying   = false;
let countdownTimer = null;

// ── FRASES ROTATIVAS (pantalla de espera) ──────────────
const waitingPhrases = [
  "💙 El amor verdadero espera con paciencia...",
  "💜 Dios tiene algo hermoso preparado para ustedes",
  "💙 Cada segundo que pasa, el amor crece más",
  "🙏 En Sus manos está el tiempo perfecto",
  "💜 Pronto llegará ese día tan especial",
  "💙 El Señor bendice a quienes esperan en Él",
  "💜 Dos corazones unidos por Dios, para siempre"
];

// ── INICIALIZACIÓN ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initCursor();
  buildGallery();
  initPhraseIndicator();
  initWelcomeParticles();
  // La app arranca cuando el usuario toca "Entrar" (enterApp)
});

// ── PANTALLA DE BIENVENIDA ─────────────────────────────
function initWelcomeParticles() {
  const container = document.getElementById('welcome-particles');
  if (!container) return;
  const emojis = ['💙', '💜', '✨', '⭐', '💙', '💜'];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('span');
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const size  = Math.random() * 1 + 0.7;
    const delay = Math.random() * 5;
    const dur   = Math.random() * 4 + 4;
    p.style.cssText = `
      position: absolute;
      font-size: ${size}rem;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: 0;
      animation: welcomeFloat ${dur}s ease ${delay}s infinite;
      pointer-events: none;
    `;
    container.appendChild(p);
  }
  if (!document.getElementById('wf-style')) {
    const s = document.createElement('style');
    s.id = 'wf-style';
    s.textContent = `
      @keyframes welcomeFloat {
        0%   { opacity: 0; transform: translateY(0) scale(0.8); }
        20%  { opacity: 0.7; }
        80%  { opacity: 0.5; }
        100% { opacity: 0; transform: translateY(-100px) scale(1.1); }
      }
    `;
    document.head.appendChild(s);
  }
}

function enterApp() {
  // 1. Arrancar música — aquí el usuario ya interactuó, el navegador lo permite
  const audio = document.getElementById('bg-music');
  if (audio) {
    audio.volume = 0.45;
    audio.play().then(() => {
      musicPlaying = true;
      document.getElementById('music-icon').textContent = '🎵';
    }).catch(() => {});
  }

  // 2. Animar salida de la pantalla de bienvenida
  const ws = document.getElementById('welcome-screen');
  ws.classList.add('leaving');

  // 3. Después de la transición, iniciar la app
  setTimeout(() => {
    ws.style.display = 'none';
    initTouchHearts();
    initGallerySwipe();
    checkDateAndRender();
  }, 900);
}

// ── LÓGICA PRINCIPAL DE FECHA ──────────────────────────
function getAnniversaryDate() {
  // 🔧 MODO PRUEBA: cuenta regresiva de 30 segundos desde ahora
  // ⚠️ Cambiar TEST_MODE a false para volver al 18 de agosto real
  const TEST_MODE = false;

  if (TEST_MODE) {
    return new Date(Date.now() + 30 * 1000); // 30 segundos desde ahora
  }

  const year = new Date().getFullYear();
  return new Date(year, ANNIVERSARY.month - 1, ANNIVERSARY.day, 0, 0, 0, 0);
}

function checkDateAndRender() {
  const now    = new Date();
  const target = getAnniversaryDate();
  const diff   = target - now;

  if (diff > 0) {
    showCountdownScreen();
    startCountdown(target);
    startRotatingPhrases();
  } else {
    showUnlockedScreen(false);
  }
}

// ── PANTALLA CUENTA REGRESIVA ──────────────────────────
function showCountdownScreen() {
  document.getElementById('screen-countdown').classList.remove('hidden');
  document.getElementById('screen-unlocked').classList.add('hidden');
}

function startCountdown(target) {
  updateCountdown(target);
  countdownTimer = setInterval(() => {
    const diff = target - new Date();
    if (diff <= 0) {
      clearInterval(countdownTimer);
      triggerUnlockAnimation();
      return;
    }
    updateCountdown(target);
  }, 1000);
}

function updateCountdown(target) {
  const diff         = Math.max(0, target - new Date());
  const totalSeconds = Math.floor(diff / 1000);
  setEl('days',    pad(Math.floor(totalSeconds / 86400)));
  setEl('hours',   pad(Math.floor((totalSeconds % 86400) / 3600)));
  setEl('minutes', pad(Math.floor((totalSeconds % 3600) / 60)));
  setEl('seconds', pad(totalSeconds % 60));
}

function pad(n) { return String(n).padStart(2, '0'); }
function setEl(id, val) { const e = document.getElementById(id); if (e) e.textContent = val; }

// ── FRASES ROTATIVAS ───────────────────────────────────
function startRotatingPhrases() {
  const el = document.getElementById('rotating-phrase');
  if (!el) return;
  let i = 0;
  el.textContent = waitingPhrases[0];
  setInterval(() => {
    el.style.opacity = '0';
    setTimeout(() => {
      i = (i + 1) % waitingPhrases.length;
      el.textContent = waitingPhrases[i];
      el.style.opacity = '0.75';
    }, 800);
  }, 4000);
}

// ── ANIMACIÓN DE DESBLOQUEO ────────────────────────────
function triggerUnlockAnimation() {
  const overlay = document.getElementById('unlock-overlay');
  overlay.classList.remove('hidden');
  spawnOverlayParticles();

  // Duración del overlay: 5s (coincide con la animación CSS)
  setTimeout(() => {
    overlay.classList.add('hidden');
    showUnlockedScreen(true);
  }, 5000);
}

// Partículas flotantes dentro del overlay
function spawnOverlayParticles() {
  const container = document.getElementById('unlock-particles');
  if (!container) return;
  const emojis = ['💙', '💜', '✨', '💙', '💜', '⭐', '💙'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.cssText = `
      position: absolute;
      font-size: ${Math.random() * 1.2 + 0.8}rem;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: 0;
      animation: overlayParticle ${Math.random() * 2 + 2}s ease ${Math.random() * 1.5}s forwards;
      pointer-events: none;
    `;
    container.appendChild(p);
  }

  // Inyectar keyframe si no existe
  if (!document.getElementById('overlay-particle-style')) {
    const style = document.createElement('style');
    style.id = 'overlay-particle-style';
    style.textContent = `
      @keyframes overlayParticle {
        0%   { opacity: 0; transform: translateY(0) scale(0.5); }
        30%  { opacity: 0.9; }
        100% { opacity: 0; transform: translateY(-120px) scale(1.2); }
      }
    `;
    document.head.appendChild(style);
  }
}

// ── PANTALLA DESBLOQUEADA ──────────────────────────────
function showUnlockedScreen(skipAnimation) {
  document.getElementById('screen-countdown').classList.add('hidden');
  document.getElementById('screen-unlocked').classList.remove('hidden');

  if (skipAnimation) {
    triggerCelebrationParticles();
  } else {
    // Llegamos directamente (día o después) — mostrar animación
    const overlay = document.getElementById('unlock-overlay');
    overlay.classList.remove('hidden');
    spawnOverlayParticles();
    setTimeout(() => {
      overlay.classList.add('hidden');
      triggerCelebrationParticles();
    }, 5000);
  }
}

// ── MÚSICA ─────────────────────────────────────────────
function toggleMusic() {
  const audio = document.getElementById('bg-music');
  const icon  = document.getElementById('music-icon');
  if (!audio) return;

  if (musicPlaying) {
    audio.pause();
    icon.textContent = '🔇';
    musicPlaying = false;
  } else {
    audio.play().catch(() => {});
    icon.textContent = '🎵';
    musicPlaying = true;
  }
}

// ── GALERÍA — construir 34 fotos dinámicamente ─────────
function buildGallery() {
  const track  = document.getElementById('gallery-track');
  const dotsEl = document.getElementById('gallery-dots');
  if (!track || !dotsEl) return;

  track.innerHTML = '';
  dotsEl.innerHTML = '';

  for (let i = 1; i <= TOTAL_PHOTOS; i++) {
    const src = `image/foto ${i}.jpg`;

    // Slide
    const slide = document.createElement('div');
    slide.className = 'gallery-slide';

    // Contenedor interno
    const inner = document.createElement('div');
    inner.className = 'gallery-slide-inner';

    // Fondo difuminado (misma imagen)
    const bg = document.createElement('div');
    bg.className = 'gallery-bg';
    bg.style.backgroundImage = `url('${src}')`;

    // Foto real encima
    const img = document.createElement('img');
    img.src     = src;
    img.alt     = `George y Gina - Recuerdo ${i}`;
    img.loading = 'lazy';

    inner.appendChild(bg);
    inner.appendChild(img);
    slide.appendChild(inner);
    track.appendChild(slide);

    // Dot
    const dot = document.createElement('div');
    dot.className = 'gallery-dot' + (i === 1 ? ' active' : '');
    dot.onclick = () => goToPhoto(i - 1);
    dotsEl.appendChild(dot);
  }
}

function goToPhoto(index) {
  const track  = document.getElementById('gallery-track');
  const dotsEl = document.getElementById('gallery-dots');
  if (!track) return;

  const count  = track.querySelectorAll('.gallery-slide').length;
  galleryIndex = Math.max(0, Math.min(index, count - 1));
  track.style.transform = `translateX(-${galleryIndex * 100}%)`;

  if (dotsEl) {
    dotsEl.querySelectorAll('.gallery-dot').forEach((d, i) => {
      d.classList.toggle('active', i === galleryIndex);
    });
  }
}

function prevPhoto() {
  const count = document.getElementById('gallery-track').querySelectorAll('.gallery-slide').length;
  goToPhoto((galleryIndex - 1 + count) % count);
}

function nextPhoto() {
  const count = document.getElementById('gallery-track').querySelectorAll('.gallery-slide').length;
  goToPhoto((galleryIndex + 1) % count);
}

function initGallerySwipe() {
  const frame = document.querySelector('.gallery-frame');
  if (!frame) return;
  let startX = 0;
  frame.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  frame.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? nextPhoto() : prevPhoto();
  }, { passive: true });
}

// ── FRASES BÍBLICAS ────────────────────────────────────
function initPhraseIndicator() { updatePhraseIndicator(); }

function updatePhraseIndicator() {
  const cards = document.querySelectorAll('.phrase-card');
  const el    = document.getElementById('phrase-indicator');
  if (el) el.textContent = `${phraseIndex + 1} / ${cards.length}`;
}

function goToPhrase(index) {
  const cards = document.querySelectorAll('.phrase-card');
  if (!cards.length) return;
  cards[phraseIndex].classList.remove('active-phrase');
  phraseIndex = (index + cards.length) % cards.length;
  cards[phraseIndex].classList.add('active-phrase');
  updatePhraseIndicator();
}

function prevPhrase() { goToPhrase(phraseIndex - 1); }
function nextPhrase() { goToPhrase(phraseIndex + 1); }

// ── MODAL ORACIÓN ──────────────────────────────────────
function openPrayer() {
  document.getElementById('prayer-modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function closePrayer() {
  document.getElementById('prayer-modal').classList.add('hidden');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePrayer(); });

// ── CORAZONES AL TOCAR ─────────────────────────────────
function initTouchHearts() {
  document.addEventListener('click', spawnHeart);
  document.addEventListener('touchstart', e => {
    Array.from(e.touches).forEach(t => spawnHeart({ clientX: t.clientX, clientY: t.clientY }));
  }, { passive: true });
}

function spawnHeart(e) {
  const opts = ['💙', '💜', '💙', '💜', '✨'];
  const h = document.createElement('div');
  h.className = 'heart-burst';
  h.textContent = opts[Math.floor(Math.random() * opts.length)];
  h.style.left = (e.clientX - 12) + 'px';
  h.style.top  = (e.clientY - 12) + 'px';
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 1200);
}

function initCursor() {
  if (!window.matchMedia('(hover: hover)').matches) return;
  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  const trail = document.createElement('div');
  trail.className = 'custom-cursor-trail';
  document.body.appendChild(cursor);
  document.body.appendChild(trail);

  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
    setTimeout(() => {
      trail.style.left = e.clientX + 'px';
      trail.style.top  = e.clientY + 'px';
    }, 80);
  });
}

// ── PARTÍCULAS DE FONDO ────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles() {
    const count = Math.min(60, Math.floor((W * H) / 18000));
    particles = Array.from({ length: count }, () => ({
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 2.5 + 0.5,
      vx:    (Math.random() - 0.5) * 0.3,
      vy:    -(Math.random() * 0.4 + 0.1),
      alpha: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? '#a8c4f8' : '#c9a8f0'
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      p.alpha += (Math.random() - 0.5) * 0.01;
      p.alpha = Math.max(0.05, Math.min(0.6, p.alpha));
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
}

// ── PARTÍCULAS DE CELEBRACIÓN ──────────────────────────
function triggerCelebrationParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const bursts = Array.from({ length: 50 }, () => ({
    x:     W / 2 + (Math.random() - 0.5) * W * 0.7,
    y:     H / 2 + (Math.random() - 0.5) * H * 0.5,
    vx:    (Math.random() - 0.5) * 5,
    vy:    (Math.random() - 0.5) * 5 - 2,
    r:     Math.random() * 5 + 2,
    alpha: 1,
    color: Math.random() > 0.5 ? '#a8c4f8' : '#c9a8f0'
  }));

  let frame = 0;
  function animateBurst() {
    bursts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.06; p.alpha -= 0.012;
    });
    ctx.globalAlpha = 1;
    if (++frame < 140) requestAnimationFrame(animateBurst);
  }
  animateBurst();
}
