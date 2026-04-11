/* ═══════════════════════════════════════════════
   HAPPY BIRTHDAY SURPRISE — script.js
   All interactivity, animations, and features
═══════════════════════════════════════════════ */

'use strict';

// ════════════════════════════════════════
//  GLOBAL STATE
// ════════════════════════════════════════
let herName         = 'My Love';
let currentSlide    = 0;
let isTransitioning = false;
let candlesBlown    = 0;
let allBlown        = false;
let fwActive        = false;
let songPlaying     = false;
let audioCtx        = null;
let giftOpened      = false;

// Lazy-init flags
let micInited      = false;
let lanternInited  = false;
let scratchInited  = false;
let roseInited     = false;
let reasonsBuilt   = false;
let constInited    = false;
let bottleInited   = false;

const slides = document.querySelectorAll('.slide');
const TOTAL  = slides.length;

// ════════════════════════════════════════
//  AURORA — shifts colour per slide
// ════════════════════════════════════════
const AURORA_COLORS = [
  ['#6b0a8844', '#c0003b33', '#c9a84c22'], // 0  name
  ['#8b002644', '#c9a84c33', '#6b0a8822'], // 1  envelope
  ['#c0003b44', '#c9a84c44', '#8b002633'], // 2  greeting
  ['#04001888', '#0a031855', '#1a006633'], // 3  constellation
  ['#20051033', '#c0003b33', '#c9a84c22'], // 4  cake
  ['#1a001044', '#c9a84c33', '#8b002633'], // 5  gift
  ['#0a031855', '#c9a84c33', '#1a003344'], // 6  lanterns
  ['#1a021033', '#c0003b22', '#c9a84c22'], // 7  reasons
  ['#1a021033', '#c9a84c33', '#8b002622'], // 8  scratch
  ['#1e051033', '#c0003b33', '#c9a84c22'], // 9  letter
  ['#1a021033', '#c0003b44', '#c9a84c22'], // 10 bouquet
  ['#04000844', '#c9a84c44', '#c0003b44'], // 11 finale
];

function setAurora(idx) {
  const cols   = AURORA_COLORS[idx] || AURORA_COLORS[0];
  const layers = document.querySelectorAll('.aurora-layer');
  const grads  = [
    `radial-gradient(ellipse, ${cols[0]}, transparent 60%)`,
    `radial-gradient(ellipse, ${cols[1]}, transparent 60%)`,
    `radial-gradient(ellipse, ${cols[2]}, transparent 60%)`,
  ];
  layers.forEach((l, i) => { l.style.background = grads[i]; l.style.opacity = '1'; });
}

// ════════════════════════════════════════
//  GLITTER CURSOR  (desktop only)
// ════════════════════════════════════════
const isTouchDevice = window.matchMedia('(hover: none)').matches;

if (!isTouchDevice) {
  const glCv  = document.getElementById('glitter-canvas');
  const glCtx = glCv.getContext('2d');
  const curEl = document.getElementById('cursor');
  const glitters = [];

  const resizeGl = () => { glCv.width = window.innerWidth; glCv.height = window.innerHeight; };
  resizeGl();
  window.addEventListener('resize', resizeGl);

  document.addEventListener('mousemove', e => {
    curEl.style.left = e.clientX + 'px';
    curEl.style.top  = e.clientY + 'px';
    if (Math.random() > .5) {
      glitters.push({
        x: e.clientX, y: e.clientY,
        vx: (Math.random() - .5) * 3,
        vy: (Math.random() - 1)  * 3,
        life: 1,
        size: Math.random() * 4 + 1,
        col: `hsl(${Math.random() * 60 + 20}, 100%, ${Math.random() * 30 + 65}%)`,
      });
    }
  });

  (function glitterLoop() {
    glCtx.clearRect(0, 0, glCv.width, glCv.height);
    for (let i = glitters.length - 1; i >= 0; i--) {
      const g = glitters[i];
      g.x += g.vx; g.y += g.vy; g.vy += .08; g.life -= .035;
      if (g.life <= 0) { glitters.splice(i, 1); continue; }
      glCtx.save();
      glCtx.globalAlpha = g.life;
      glCtx.fillStyle   = g.col;
      glCtx.shadowColor = g.col;
      glCtx.shadowBlur  = 6;
      glCtx.beginPath(); glCtx.arc(g.x, g.y, g.size, 0, Math.PI * 2); glCtx.fill();
      glCtx.restore();
    }
    requestAnimationFrame(glitterLoop);
  })();
}

// ════════════════════════════════════════
//  STARS
// ════════════════════════════════════════
const stEl = document.getElementById('stars');
for (let i = 0; i < 180; i++) {
  const s  = document.createElement('div');
  s.className = 'star';
  const sz = Math.random() * 2.5 + .5;
  s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${sz}px;height:${sz}px;--d:${Math.random()*3+2}s;--delay:-${Math.random()*5}s;`;
  stEl.appendChild(s);
}

// ════════════════════════════════════════
//  PETALS (ambient)
// ════════════════════════════════════════
const petEl = document.getElementById('petals');
['🌸','🌺','🌹','💐','🌷','✨','💫'].forEach(e => {
  for (let i = 0; i < 2; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.textContent = e;
    p.style.cssText = `left:${Math.random()*100}%;font-size:${Math.random()*1.2+.8}rem;--fd:${Math.random()*10+7}s;--fdelay:-${Math.random()*16}s;`;
    petEl.appendChild(p);
  }
});

// ════════════════════════════════════════
//  BUTTERFLIES
// ════════════════════════════════════════
const bfEl    = document.getElementById('butterflies');
const bfEmoji = ['🦋','🦋','🦋','🌸'];
for (let i = 0; i < 6; i++) {
  const b  = document.createElement('div');
  b.className = 'butterfly';
  b.textContent = bfEmoji[Math.floor(Math.random() * bfEmoji.length)];
  const sx = Math.random() * 80 + 10;
  const sy = Math.random() * 80 + 10;
  b.style.cssText = `
    left:${sx}%;top:${sy}%;
    font-size:${Math.random()*1+1.1}rem;
    opacity:.6;
    --bfd:${Math.random()*8+10}s;
    --bfdelay:-${Math.random()*10}s;
    --bfx1:${(Math.random()-.5)*30}vw;--bfy1:${(Math.random()-.5)*20}vh;
    --bfx2:${(Math.random()-.5)*40}vw;--bfy2:${(Math.random()-.5)*25}vh;
    --bfx3:${(Math.random()-.5)*25}vw;--bfy3:${(Math.random()-.5)*20}vh;
  `;
  bfEl.appendChild(b);
}

// ════════════════════════════════════════
//  RIBBON UNWRAP TRANSITION
// ════════════════════════════════════════
function showRibbon(cb) {
  const ov = document.getElementById('ribbon-overlay');
  ov.classList.add('show');
  setTimeout(() => {
    ov.classList.remove('show');
    setTimeout(cb, 400);
  }, 1100);
}

// ════════════════════════════════════════
//  SLIDE ENGINE
// ════════════════════════════════════════
function goTo(idx) {
  if (isTransitioning || idx < 0 || idx >= TOTAL || idx === currentSlide) return;
  isTransitioning = true;

  const cur = slides[currentSlide];
  const nxt = slides[idx];

  spawnRipple(window.innerWidth / 2, window.innerHeight / 2);
  burstHearts(window.innerWidth / 2, window.innerHeight / 2, 4);

  cur.classList.add('exit-up');
  cur.classList.remove('active');

  // Reset stagger items so they re-animate on entry
  nxt.querySelectorAll('.sci').forEach(el => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(22px)';
  });

  showRibbon(() => {
    cur.classList.remove('exit-up');
    nxt.classList.add('active');
    nxt.querySelectorAll('.sci').forEach(el => {
      el.style.opacity   = '';
      el.style.transform = '';
    });
    currentSlide = idx;
    setAurora(idx);
    updateUI();
    onEnter(idx);
    setTimeout(() => (isTransitioning = false), 1600);
  });
}

function next() {
  if (currentSlide > 1 && currentSlide < TOTAL - 1) goTo(currentSlide + 1);
}

function spawnRipple(x, y) {
  const r = document.createElement('div');
  r.className = 'ripple';
  r.style.left = x + 'px';
  r.style.top  = y + 'px';
  document.body.appendChild(r);
  setTimeout(() => r.remove(), 900);
}

function updateUI() {
  const btn  = document.getElementById('next-btn');
  const hide = currentSlide === 0 || currentSlide === 1 || currentSlide === TOTAL - 1;
  btn.classList.toggle('hidden', hide);

  if (!hide) {
    const labels = ['','','✦ Next ✦','✦ Continue ✦','✦ Continue ✦','✦ Next ✦','✦ Continue ✦','✦ Continue ✦','✦ Next ✦','✦ Continue ✦','✦ Finale ✦',''];
    btn.textContent = labels[currentSlide] || '✦ Continue ✦';
  }

  const dots = document.getElementById('dots');
  if (currentSlide <= 1) { dots.style.opacity = '0'; return; }
  dots.style.opacity = '1';
  dots.textContent = Array.from({ length: TOTAL - 2 }, (_, i) =>
    i === (currentSlide - 2) ? '◆' : '◇'
  ).join(' ');
}

// ── Click / tap anywhere to advance ──
document.addEventListener('click', e => {
  const skip = e.target.closest(
    '.candle, #envelope-el, #name-btn, #release-btn, #music-btn, #song-btn, .name-input, #next-btn, .scratch-wrap, .action-btn, #gift-wrap'
  );
  if (!skip && currentSlide > 1 && currentSlide < TOTAL - 1) {
    next();
  } else if (!skip) {
    burstHearts(e.clientX, e.clientY, 5);
  }
});

// Touch swipe up to advance
let touchStartY = 0;
document.addEventListener('touchstart', e => { touchStartY = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => {
  const dy = touchStartY - e.changedTouches[0].clientY;
  if (dy > 60 && currentSlide > 1 && currentSlide < TOTAL - 1) next();
}, { passive: true });

document.getElementById('next-btn').addEventListener('click', e => { e.stopPropagation(); next(); });

// ════════════════════════════════════════
//  ON SLIDE ENTER — lazy init
// ════════════════════════════════════════
function onEnter(i) {
  if (i === 2)                              startTypewriter();
  if (i === 2)                              spawnNamePetals();
  if (i === 3 && !constInited)             { constInited  = true; initConstellation(); }
  if (i === 4 && !micInited)               { micInited    = true; initMic(); }
  if (i === 6 && !lanternInited)           { lanternInited = true; initLanterns(); }
  if (i === 7 && !reasonsBuilt)            { reasonsBuilt = true; buildReasons(); }
  if (i === 8 && !scratchInited)           { scratchInited = true; initScratch(); }
  if (i === 10 && !roseInited)             { roseInited   = true; setTimeout(initRose, 300); }
  if (i === TOTAL - 1) {
    startFireworks();
    launchConfetti();
    if (!bottleInited) { bottleInited = true; initBottle(); }
  }
}

// ════════════════════════════════════════
//  NAME INPUT
// ════════════════════════════════════════
document.getElementById('name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') startWithName();
});

document.getElementById('name-btn').addEventListener('click', e => {
  e.stopPropagation();
  startWithName();
});

function startWithName() {
  const v = document.getElementById('name-input').value.trim();
  if (v) herName = v;
  // Update all name placeholders
  ['name-display', 'letter-name', 'reasons-name', 'bouquet-name-span', 'const-name', 'final-name-span'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = herName;
  });
  goTo(1);
}

// ════════════════════════════════════════
//  ENVELOPE
// ════════════════════════════════════════
document.getElementById('envelope-el').addEventListener('click', e => {
  e.stopPropagation();
  burstHearts(window.innerWidth / 2, window.innerHeight / 2, 22);
  goTo(2);
});

// ════════════════════════════════════════
//  TYPEWRITER EFFECT
// ════════════════════════════════════════
function startTypewriter() {
  const el   = document.getElementById('typewriter-text');
  const text = '"On this day, the universe gave me the most precious gift — the chance to know you."';
  el.textContent = '';
  el.style.borderRight = '2px solid var(--gold)';
  let i = 0;
  const iv = setInterval(() => {
    if (i < text.length) { el.textContent += text[i++]; }
    else {
      clearInterval(iv);
      setTimeout(() => { el.style.borderRight = 'none'; }, 1500);
    }
  }, 38);
}

// ════════════════════════════════════════
//  NAME PETALS — shower on greeting slide
// ════════════════════════════════════════
function spawnNamePetals() {
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'name-petal';
      p.textContent = ['🌸','🌺','🌹','🌷','💐','✨'][Math.floor(Math.random() * 6)];
      p.style.cssText = `left:${Math.random()*100}%;top:-30px;--fd:${Math.random()*3+2}s;--fdelay:0s;`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 5000);
    }, i * 120);
  }
}

// ════════════════════════════════════════
//  CONSTELLATION — draws herName in stars
// ════════════════════════════════════════
function initConstellation() {
  const cv  = document.getElementById('const-canvas');
  const ctx = cv.getContext('2d');
  cv.width  = cv.offsetWidth;
  cv.height = cv.offsetHeight;
  const W = cv.width, H = cv.height;

  // Render name onto offscreen canvas to sample star positions
  const off  = document.createElement('canvas');
  off.width  = W; off.height = 100;
  const octx = off.getContext('2d');
  octx.fillStyle  = 'white';
  octx.font       = `bold ${Math.min(90, W / Math.max(herName.length, 1) * 1.2)}px 'Great Vibes', cursive`;
  octx.textAlign  = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(herName, W / 2, 50);

  const imgData = octx.getImageData(0, 0, W, 100).data;
  const pts = [];
  for (let x = 0; x < W; x += 6) {
    for (let y = 0; y < 100; y += 6) {
      const idx = (y * W + x) * 4;
      if (imgData[idx + 3] > 128 && Math.random() > .45) {
        pts.push({ x, y: y + H / 2 - 50, twinkle: Math.random() });
      }
    }
  }

  const bgStars = Array.from({ length: 120 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: Math.random() * 1.5 + .3, t: Math.random() * Math.PI * 2,
  }));

  let ss = { x: -50, y: Math.random() * H * .4, active: false };
  setInterval(() => { ss = { x: -50, y: Math.random() * H * .4, active: true }; }, 5000);

  let drawn = 0, t = 0;

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    t += .02;

    // Background stars
    bgStars.forEach(s => {
      s.t += .01;
      const a = .3 + Math.sin(s.t) * .2;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'white';
      ctx.shadowColor = 'white'; ctx.shadowBlur = 4;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Shooting star
    if (ss.active) {
      ss.x += 8;
      ctx.save(); ctx.globalAlpha = .7;
      const g = ctx.createLinearGradient(ss.x - 60, ss.y, ss.x, ss.y);
      g.addColorStop(0, 'transparent'); g.addColorStop(1, '#fff8c0');
      ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ss.x - 60, ss.y); ctx.lineTo(ss.x, ss.y); ctx.stroke();
      ctx.restore();
      if (ss.x > W + 100) ss.active = false;
    }

    // Grow constellation
    if (drawn < pts.length && Math.floor(t * 2) > drawn) drawn++;

    // Connecting lines
    ctx.save(); ctx.strokeStyle = 'rgba(201,168,76,.15)'; ctx.lineWidth = .8;
    for (let i = 0; i < drawn; i++) {
      for (let j = i + 1; j < drawn; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 22) {
          ctx.globalAlpha = .15 * (1 - dist / 22);
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Name stars
    for (let i = 0; i < drawn; i++) {
      const p = pts[i];
      const flick = .7 + Math.sin(t * 3 + p.twinkle * 10) * .3;
      ctx.save(); ctx.globalAlpha = flick;
      ctx.fillStyle = '#ffe8a0'; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(loop);
  })();
}

// ════════════════════════════════════════
//  GIFT BOX
// ════════════════════════════════════════
document.getElementById('gift-wrap').addEventListener('click', e => {
  e.stopPropagation();
  openGift();
});

function openGift() {
  if (giftOpened) return;
  giftOpened = true;
  document.getElementById('gift-wrap').classList.add('opened');
  document.getElementById('gift-hint').style.opacity = '0';
  const msg = document.getElementById('gift-msg');
  msg.textContent = 'Inside this box is my heart — it has always been yours 💖';
  msg.classList.add('visible');
  burstHearts(window.innerWidth / 2, window.innerHeight * .45, 25);
  launchConfetti();
  initAudio();
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    setTimeout(() => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.15, audioCtx.currentTime);
      g.gain.linearRampToValueAtTime(0, audioCtx.currentTime + .7);
      o.start(); o.stop(audioCtx.currentTime + .7);
    }, i * 180);
  });
}

// ════════════════════════════════════════
//  HEART BURSTS
// ════════════════════════════════════════
function burstHearts(x, y, n) {
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div');
    h.className = 'heart-burst';
    h.textContent = ['❤','💕','💖','💗','💓','✨','🌸','🦋'][Math.floor(Math.random() * 8)];
    const a = (Math.random() * 360) * Math.PI / 180;
    const d = Math.random() * 130 + 40;
    h.style.cssText = `left:${x}px;top:${y}px;--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px;font-size:${Math.random()*1.3+.7}rem;`;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1000);
  }
}

// ════════════════════════════════════════
//  HAPPY BIRTHDAY SONG
// ════════════════════════════════════════
function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

// Notes: [frequency, beat-duration]  (1 beat = 0.32s)
const HBD = [
  [392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
  [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
  [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,2],
  [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2],
];

function playHappyBirthday() {
  initAudio();
  if (songPlaying) return;
  songPlaying = true;
  document.getElementById('song-btn').textContent = '🎵 Playing… 🎂';

  const bpm = .32;
  let t = audioCtx.currentTime + .1;

  HBD.forEach(([f, d]) => {
    // Main tone
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    const fl = audioCtx.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = 2200;
    o.connect(fl); fl.connect(g); g.connect(audioCtx.destination);
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.18, t + .04);
    g.gain.linearRampToValueAtTime(.12, t + d * bpm * .7);
    g.gain.linearRampToValueAtTime(0, t + d * bpm - .03);
    o.start(t); o.stop(t + d * bpm);

    // Harmony
    const o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o2.type = 'sine'; o2.frequency.setValueAtTime(f * 1.25, t);
    g2.gain.setValueAtTime(0, t);
    g2.gain.linearRampToValueAtTime(.06, t + .04);
    g2.gain.linearRampToValueAtTime(0, t + d * bpm - .03);
    o2.connect(g2); g2.connect(audioCtx.destination);
    o2.start(t); o2.stop(t + d * bpm);

    t += d * bpm;
  });

  const total = HBD.reduce((s, [, d]) => s + d, 0) * bpm * 1000 + 200;
  setTimeout(() => {
    songPlaying = false;
    document.getElementById('song-btn').textContent = '🎵 Play Again 🎂';
    launchConfetti();
    for (let i = 0; i < 10; i++) setTimeout(launchFirework, i * 120);
  }, total);
}

document.getElementById('song-btn').addEventListener('click', e => {
  e.stopPropagation();
  burstHearts(window.innerWidth / 2, window.innerHeight * .4, 12);
  playHappyBirthday();
});

document.getElementById('music-btn').addEventListener('click', e => {
  e.stopPropagation();
  initAudio();
  playHappyBirthday();
});

// ════════════════════════════════════════
//  CANDLES — click/tap to blow
// ════════════════════════════════════════
document.querySelectorAll('.candle').forEach(candle => {
  candle.addEventListener('click', e => {
    e.stopPropagation();
    blowCandle(parseInt(candle.dataset.index));
  });
});

function blowCandle(i) {
  const flame = document.getElementById('flame' + i);
  const smoke = document.getElementById('smoke' + i);
  if (flame.classList.contains('out')) return;
  flame.classList.add('out');
  smoke.classList.add('show');
  candlesBlown++;
  burstHearts(window.innerWidth / 2, window.innerHeight * .35, 4);
  if (candlesBlown >= 5) allCandlesBlown();
}

function allCandlesBlown() {
  if (allBlown) return;
  allBlown = true;
  document.getElementById('confetti-msg').classList.add('show');
  launchConfetti();
  for (let i = 0; i < 8; i++) setTimeout(launchFirework, i * 150);
  initAudio();
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    setTimeout(() => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.15, audioCtx.currentTime);
      g.gain.linearRampToValueAtTime(0, audioCtx.currentTime + .6);
      o.start(); o.stop(audioCtx.currentTime + .6);
    }, i * 180);
  });
}

// ════════════════════════════════════════
//  MICROPHONE — blow to extinguish flames
// ════════════════════════════════════════
function initMic() {
  if (!navigator.mediaDevices) return;
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      const ac  = new AudioContext();
      const src = ac.createMediaStreamSource(stream);
      const an  = ac.createAnalyser();
      an.fftSize = 256;
      src.connect(an);
      const data = new Uint8Array(an.fftSize);
      document.getElementById('mic-status').textContent = 'Microphone: listening 🎤';
      document.getElementById('mic-status').classList.add('active');
      let last = 0;
      (function check() {
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += Math.abs(data[i] - 128);
        if (sum / data.length > 18 && Date.now() - last > 600) {
          last = Date.now();
          const unblown = [0,1,2,3,4].filter(i => !document.getElementById('flame' + i).classList.contains('out'));
          if (unblown.length) blowCandle(unblown[0]);
        }
        requestAnimationFrame(check);
      })();
    })
    .catch(() => {
      document.getElementById('mic-status').textContent = '(Mic unavailable — tap candles)';
    });
}

// ════════════════════════════════════════
//  CONFETTI
// ════════════════════════════════════════
function launchConfetti() {
  const cols = ['#e8405a','#c9a84c','#f7b8c4','#a855f7','#22c55e','#06b6d4','#ff6b6b'];
  for (let i = 0; i < 120; i++) {
    setTimeout(() => {
      const c = document.createElement('div');
      c.className = 'conf';
      c.style.cssText = `
        left:${Math.random()*100}vw;top:-20px;
        background:${cols[Math.floor(Math.random()*cols.length)]};
        border-radius:${Math.random()>.5?'50%':'2px'};
        width:${Math.random()*10+5}px;height:${Math.random()*10+5}px;
        --cd:${Math.random()*3+2}s;--cdelay:0s;
        --cx:${(Math.random()-.5)*40}vw;--csx:${(Math.random()-.5)*60}vw;
        opacity:1;
      `;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 5000);
    }, i * 30);
  }
}

// ════════════════════════════════════════
//  FLOATING LANTERNS
// ════════════════════════════════════════
function initLanterns() {
  const cv  = document.getElementById('lantern-canvas');
  const ctx = cv.getContext('2d');
  const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; };
  resize(); window.addEventListener('resize', resize);

  class Lantern {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x     = Math.random() * cv.width;
      this.y     = init ? Math.random() * cv.height : cv.height + 80;
      this.vy    = -(Math.random() * .6 + .4);
      this.vx    = (Math.random() - .5) * .3;
      this.size  = Math.random() * 25 + 18;
      this.alpha = Math.random() * .6 + .4;
      this.hue   = Math.random() * 60 + 10;
      this.sw    = Math.random() * 2;
      this.ss    = Math.random() * .02 + .01;
      this.age   = 0;
    }
    update() {
      this.y += this.vy;
      this.x += this.vx + Math.sin(this.age * this.ss) * this.sw * .1;
      this.age++;
      if (this.y < -100) this.reset();
    }
    draw() {
      ctx.save(); ctx.globalAlpha = this.alpha;
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2.5);
      g.addColorStop(0, `hsla(${this.hue},100%,75%,.5)`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `hsl(${this.hue},90%,60%)`;
      ctx.beginPath(); ctx.ellipse(this.x, this.y, this.size * .55, this.size * .75, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,180,.9)';
      ctx.beginPath(); ctx.ellipse(this.x, this.y, this.size * .3, this.size * .45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `hsla(${this.hue},60%,40%,.6)`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(this.x, this.y + this.size * .75); ctx.lineTo(this.x, this.y + this.size * 1.2); ctx.stroke();
      ctx.restore();
    }
  }

  const ls = Array.from({ length: 12 }, () => new Lantern());
  (function loop() { ctx.clearRect(0, 0, cv.width, cv.height); ls.forEach(l => { l.update(); l.draw(); }); requestAnimationFrame(loop); })();

  document.getElementById('release-btn').addEventListener('click', e => {
    e.stopPropagation();
    const l = new Lantern(); l.reset(); l.y = cv.height + 80; ls.push(l);
    burstHearts(window.innerWidth / 2, window.innerHeight * .6, 8);
  });
}

// ════════════════════════════════════════
//  REASONS I ADORE YOU
// ════════════════════════════════════════
const REASONS_DATA = [
  { icon: '😊', text: 'Because your smile could light up the darkest room and my whole world with it.' },
  { icon: '💫', text: 'Because you make ordinary moments feel extraordinary just by being in them.' },
  { icon: '🌹', text: 'Because your kindness is rare — the kind that makes the world softer for everyone.' },
  { icon: '✨', text: 'Because the way your eyes light up when you talk about what you love is unforgettable.' },
  { icon: '🎶', text: "Because your laughter is the most beautiful sound I've ever been lucky enough to hear." },
  { icon: '🌙', text: 'Because even on my hardest days, the thought of you makes everything brighter.' },
  { icon: '💐', text: 'Because you are effortlessly beautiful — inside and out, in every single way.' },
  { icon: '🦋', text: 'Because being around you feels like freedom, warmth, and home — all at once.' },
];

function buildReasons() {
  const grid = document.getElementById('reasons-grid');
  REASONS_DATA.forEach((r, i) => {
    const c = document.createElement('div');
    c.className = 'reason-card';
    c.innerHTML = `<div class="reason-num">${i + 1}</div><div class="reason-icon">${r.icon}</div><div class="reason-text">${r.text}</div>`;
    c.addEventListener('mousemove', e => {
      const rect = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width  * 100) + '%');
      c.style.setProperty('--my', ((e.clientY - rect.top)  / rect.height * 100) + '%');
    });
    grid.appendChild(c);
    setTimeout(() => c.classList.add('vis'), 80 + i * 90);
  });
}

// ════════════════════════════════════════
//  SCRATCH CARD
// ════════════════════════════════════════
function initScratch() {
  const cv  = document.getElementById('scratch-canvas');
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;

  // Draw gold foil surface
  const grd = ctx.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0,   '#c9a84c');
  grd.addColorStop(.4,  '#e8d08a');
  grd.addColorStop(.7,  '#c9a84c');
  grd.addColorStop(1,   '#a07830');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

  // Texture
  ctx.fillStyle = 'rgba(0,0,0,.15)';
  for (let i = 0; i < W; i += 16) for (let j = 0; j < H; j += 16) ctx.fillRect(i, j, 8, 8);

  // Label
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.font = 'bold 16px serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ Scratch to reveal ✦', W / 2, H / 2 + 6);

  let sc = false;

  function scratch(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
    updatePct();
  }

  function getPos(e) {
    const rect = cv.getBoundingClientRect();
    const src  = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * (W / rect.width),
      y: (src.clientY - rect.top)  * (H / rect.height),
    };
  }

  function updatePct() {
    const d = ctx.getImageData(0, 0, W, H).data;
    let t = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 128) t++;
    const pct = Math.round(t / (W * H) * 100);
    document.getElementById('scratch-pct').textContent = pct + '% revealed';
    if (pct > 60) { cv.style.pointerEvents = 'none'; burstHearts(window.innerWidth / 2, window.innerHeight * .5, 15); }
  }

  cv.addEventListener('mousedown',  e => { sc = true; const p = getPos(e); scratch(p.x, p.y); });
  cv.addEventListener('mousemove',  e => { if (sc) { const p = getPos(e); scratch(p.x, p.y); } });
  cv.addEventListener('mouseup',    () => (sc = false));
  cv.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); const p = getPos(e); scratch(p.x, p.y); }, { passive: false });
  cv.addEventListener('touchmove',  e => { e.stopPropagation(); e.preventDefault(); const p = getPos(e); scratch(p.x, p.y); }, { passive: false });
}

// ════════════════════════════════════════
//  ROSE BOUQUET
// ════════════════════════════════════════
function initRose() {
  const cv = document.getElementById('rose-canvas');
  const W  = cv.offsetWidth;
  cv.width = W; cv.height = W;
  const ctx = cv.getContext('2d');
  const cx = W / 2, cy = W / 2 + W * .08;

  function petal(x, y, w, h, rot, col, sh) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = sh || col; ctx.shadowBlur = 10;
    const g = ctx.createRadialGradient(0, -h*.3, h*.05, 0, 0, h*.9);
    g.addColorStop(0, '#fff0f4'); g.addColorStop(.3, col); g.addColorStop(1, sh || col);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -h/2, w/2, h/2, 0, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function rose(x, y, sz, hue, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const p = [`hsl(${hue},85%,55%)`,`hsl(${hue},80%,48%)`,`hsl(${hue},75%,42%)`,`hsl(${hue},90%,60%)`];
    for (let i = 0; i < 5; i++) { const a=(i/5)*Math.PI*2; petal(Math.cos(a)*sz*.42,Math.sin(a)*sz*.42,sz*.5,sz*.65,a,p[1],p[2]); }
    for (let i = 0; i < 5; i++) { const a=(i/5)*Math.PI*2+Math.PI/5; petal(Math.cos(a)*sz*.28,Math.sin(a)*sz*.28,sz*.38,sz*.52,a,p[0],p[1]); }
    for (let i = 0; i < 4; i++) { const a=(i/4)*Math.PI*2; petal(Math.cos(a)*sz*.14,Math.sin(a)*sz*.14,sz*.25,sz*.35,a,p[3],p[0]); }
    const cg = ctx.createRadialGradient(0,0,0,0,0,sz*.18);
    cg.addColorStop(0,`hsl(${hue},95%,72%)`); cg.addColorStop(1,`hsl(${hue},80%,45%)`);
    ctx.fillStyle = cg; ctx.shadowColor = `hsl(${hue},90%,60%)`; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(0,0,sz*.18,0,Math.PI*2); ctx.fill(); ctx.restore();
  }

  function stem(x1, y1, x2, y2, cpx, cpy) {
    ctx.save(); ctx.strokeStyle = '#2d6e2d'; ctx.lineWidth = W*.015;
    ctx.shadowColor = '#1a3d1a'; ctx.shadowBlur = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cpx,cpy,x2,y2); ctx.stroke(); ctx.restore();
  }

  function leaf(x, y, sz, rot) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
    const lg = ctx.createLinearGradient(0,-sz,0,sz);
    lg.addColorStop(0,'#56ab2f'); lg.addColorStop(1,'#1a6b00');
    ctx.fillStyle = lg; ctx.shadowColor = '#1a3d1a'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.ellipse(0,0,sz*.38,sz,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  }

  function ribbon() {
    ctx.save();
    const bx = cx, by = cy + W*.3;
    const rg = ctx.createLinearGradient(bx-W*.12, by, bx+W*.12, by);
    rg.addColorStop(0,'#c0003b'); rg.addColorStop(.5,'#ff6b9d'); rg.addColorStop(1,'#c0003b');
    ctx.fillStyle = rg; ctx.shadowColor = '#8b0026'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(bx-W*.075,by-W*.03,W*.1,W*.04,-.5,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx+W*.075,by-W*.03,W*.1,W*.04,.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ff4477'; ctx.beginPath(); ctx.arc(bx,by,W*.025,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#c0003b'; ctx.lineWidth = W*.017; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx-W*.02,by+W*.01); ctx.quadraticCurveTo(bx-W*.07,by+W*.08,bx-W*.04,by+W*.14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx+W*.02,by+W*.01); ctx.quadraticCurveTo(bx+W*.07,by+W*.08,bx+W*.04,by+W*.14); ctx.stroke();
    ctx.restore();
  }

  const roses = [
    {x:cx,       y:cy-W*.12, sz:W*.13, h:350, r:0},
    {x:cx-W*.14, y:cy,       sz:W*.11, h:340, r:.3},
    {x:cx+W*.14, y:cy,       sz:W*.11, h:355, r:-.3},
    {x:cx-W*.08, y:cy-W*.22, sz:W*.09, h:345, r:.15},
    {x:cx+W*.08, y:cy-W*.22, sz:W*.09, h:358, r:-.15},
    {x:cx,       y:cy+W*.05, sz:W*.10, h:352, r:.05},
    {x:cx-W*.2,  y:cy-.05*W, sz:W*.08, h:338, r:.4},
    {x:cx+W*.2,  y:cy-.05*W, sz:W*.08, h:360, r:-.4},
  ];

  const bg = ctx.createRadialGradient(cx,cy,0,cx,cy,W*.5);
  bg.addColorStop(0,'rgba(139,0,38,.08)'); bg.addColorStop(1,'transparent');
  ctx.fillStyle = bg; ctx.fillRect(0,0,W,W);

  roses.forEach(r => stem(r.x, r.y+r.sz*.4, cx, cy+W*.28, r.x+(cx-r.x)*.5, cy+W*.1));
  [{x:cx-W*.1,y:cy+W*.15,s:W*.07,r:-.6},{x:cx+W*.12,y:cy+W*.12,s:W*.065,r:.7},{x:cx-W*.17,y:cy+W*.08,s:W*.055,r:-1.1},{x:cx+W*.18,y:cy+W*.06,s:W*.055,r:1.2}]
    .forEach(l => leaf(l.x, l.y, l.s, l.r));
  roses.slice().reverse().forEach(r => rose(r.x, r.y, r.sz, r.h, r.r));
  ribbon();

  [{x:cx-W*.28,y:cy-W*.22},{x:cx+W*.3,y:cy-W*.18},{x:cx-W*.15,y:cy-W*.35},{x:cx+W*.2,y:cy-W*.32}]
    .forEach(sp => {
      ctx.save(); ctx.fillStyle = '#ffd700'; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 10;
      ctx.font = `${W*.04}px serif`; ctx.fillText('✦', sp.x, sp.y); ctx.restore();
    });

  let ph = 0;
  (function anim() { cv.style.transform = `translateY(${Math.sin(ph)*7}px)`; ph += .025; requestAnimationFrame(anim); })();
  burstHearts(window.innerWidth / 2, window.innerHeight * .4, 18);
}

// ════════════════════════════════════════
//  MESSAGE IN A BOTTLE (finale)
// ════════════════════════════════════════
function initBottle() {
  const cv  = document.getElementById('bottle-canvas');
  const ctx = cv.getContext('2d');
  cv.width  = cv.offsetWidth;
  cv.height = cv.offsetHeight;
  const W = cv.width, H = cv.height;

  let t = 0;
  let bottleX = W + 120, bottleY = H * .68;
  let scrollOpened = false, scrollAnim = 0;

  const waves = Array.from({ length: 4 }, (_, i) => ({
    offset: Math.random() * Math.PI * 2,
    speed:  .4 + i * .15,
    amp:    8 + i * 4,
    y:      H * .6 + i * 18,
    alpha:  .12 + i * .05,
  }));

  function drawBottle(x, y) {
    ctx.save(); ctx.translate(x, y);
    // Body
    const bg = ctx.createLinearGradient(-22,0,22,0);
    bg.addColorStop(0,'#5dade2'); bg.addColorStop(.5,'#aed6f1'); bg.addColorStop(1,'#5dade2');
    ctx.fillStyle = bg; ctx.globalAlpha = .82;
    ctx.beginPath(); ctx.moveTo(-18,0); ctx.bezierCurveTo(-22,20,-22,70,-14,90); ctx.lineTo(14,90); ctx.bezierCurveTo(22,70,22,20,18,0); ctx.closePath(); ctx.fill();
    // Neck
    ctx.beginPath(); ctx.moveTo(-10,-28); ctx.lineTo(-14,0); ctx.lineTo(14,0); ctx.lineTo(10,-28); ctx.closePath(); ctx.fill();
    // Cork
    ctx.fillStyle = '#b8860b'; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.roundRect(-9,-34,18,10,3); ctx.fill();
    // Shine
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.ellipse(-6,35,4,28,-.3,0,Math.PI*2); ctx.fill();
    // Scroll inside (before opening)
    if (!scrollOpened) {
      ctx.fillStyle = '#ffe8a0'; ctx.globalAlpha = .7;
      ctx.beginPath(); ctx.roundRect(-8,20,16,40,3); ctx.fill();
    }
    ctx.restore();
  }

  function drawScroll(progress) {
    if (progress <= 0) return;
    const sx = W / 2, sy = H * .2;
    const sw = Math.min(360, W * .75) * progress;
    const sh = Math.min(240, H * .4)  * progress;

    ctx.save(); ctx.globalAlpha = progress;
    const pg = ctx.createLinearGradient(sx-sw/2, sy, sx+sw/2, sy+sh);
    pg.addColorStop(0,'#fdf6e3'); pg.addColorStop(1,'#f0e0b0');
    ctx.fillStyle = pg; ctx.shadowColor = '#c9a84c88'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.roundRect(sx-sw/2, sy, sw, sh, 8); ctx.fill();

    // Border
    ctx.strokeStyle = '#c9a84c66'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(sx-sw/2+6, sy+6, sw-12, sh-12, 4); ctx.stroke();

    if (progress > .6) {
      ctx.globalAlpha = progress;
      const fs1 = Math.min(32, sw * .1);
      ctx.font = `${fs1}px 'Great Vibes', cursive`;
      ctx.fillStyle = '#c0003b'; ctx.textAlign = 'center';
      ctx.fillText(`Happy Birthday, ${herName}`, sx, sy + sh * .28);

      const fs2 = Math.min(16, sw * .045);
      ctx.font = `italic ${fs2}px 'Cormorant Garamond', serif`;
      ctx.fillStyle = '#5a3020';
      ctx.fillText('"Every wave carries my love to you"', sx, sy + sh * .52);

      const fs3 = Math.min(26, sw * .08);
      ctx.font = `${fs3}px 'Great Vibes', cursive`;
      ctx.fillStyle = '#c9a84c';
      ctx.fillText('With all my heart ♥', sx, sy + sh * .78);
    }

    // Scroll roll ends
    ctx.fillStyle = '#e8d498'; ctx.globalAlpha = progress * .8;
    ctx.beginPath(); ctx.ellipse(sx-sw/2, sy+sh/2, 8, sh/2, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx+sw/2, sy+sh/2, 8, sh/2, 0, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    t += .016;

    // Ocean waves
    waves.forEach(w => {
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) ctx.lineTo(x, w.y + Math.sin(x * .012 + t * w.speed + w.offset) * w.amp);
      ctx.lineTo(W, H); ctx.closePath();
      ctx.fillStyle = `rgba(30,80,160,${w.alpha})`; ctx.fill(); ctx.restore();
    });

    // Star reflections
    for (let i = 0; i < 8; i++) {
      const rx = (i / 8) * W + Math.sin(t + i) * 10;
      const ry = H * .65 + i * 5;
      ctx.save(); ctx.globalAlpha = .15 + Math.sin(t * 2 + i) * .08;
      ctx.fillStyle = '#ffe8a0'; ctx.beginPath(); ctx.arc(rx, ry, 1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Bottle sails in
    if (bottleX > W * .45) {
      bottleX -= 1.2;
    } else if (!scrollOpened) {
      scrollOpened = true;
      setTimeout(() => { if (bottleInited) burstHearts(W * .45, H * .65, 12); }, 200);
    }

    if (scrollOpened && scrollAnim < 1) scrollAnim = Math.min(1, scrollAnim + .012);

    drawBottle(bottleX, bottleY + Math.sin(t * 1.8) * 6);
    drawScroll(scrollAnim);
    requestAnimationFrame(loop);
  })();
}

// ════════════════════════════════════════
//  FIREWORKS
// ════════════════════════════════════════
const fwCv  = document.getElementById('fw-canvas');
const fwCtx = fwCv.getContext('2d');
const rsFW  = () => { fwCv.width = window.innerWidth; fwCv.height = window.innerHeight; };
rsFW(); window.addEventListener('resize', rsFW);

class FWParticle {
  constructor(x, y, col) {
    this.x = x; this.y = y; this.col = col;
    const a = Math.random() * Math.PI * 2, s = Math.random() * 6 + 2;
    this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s;
    this.al = 1; this.dec = 1 / (Math.random() * 60 + 40);
    this.sz = Math.random() * 3 + 1; this.g = .08;
  }
  update() { this.x += this.vx; this.y += this.vy; this.vy += this.g; this.vx *= .98; this.al -= this.dec; }
  draw() {
    fwCtx.save(); fwCtx.globalAlpha = Math.max(0, this.al);
    fwCtx.fillStyle = this.col; fwCtx.shadowColor = this.col; fwCtx.shadowBlur = 8;
    fwCtx.beginPath(); fwCtx.arc(this.x, this.y, this.sz, 0, Math.PI * 2); fwCtx.fill();
    fwCtx.restore();
  }
}

let particles = [];
const FW_COLORS = ['#ff6b9d','#ffd700','#c9a84c','#ff4477','#c77dff','#7ee8fa','#ff9f43','#ff6348','#eccc68'];

function launchFirework() {
  const x   = Math.random() * fwCv.width  * .8 + fwCv.width  * .1;
  const y   = Math.random() * fwCv.height * .5 + 50;
  const col = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
  for (let i = 0; i < 90; i++) particles.push(new FWParticle(x, y, col));
}

function fwLoop() {
  if (!fwActive) return;
  fwCtx.fillStyle = 'rgba(4,0,10,.15)';
  fwCtx.fillRect(0, 0, fwCv.width, fwCv.height);
  particles = particles.filter(p => p.al > 0);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(fwLoop);
}

function startFireworks() {
  if (fwActive) return;
  fwActive = true; fwLoop();
  let c = 0;
  const iv = setInterval(() => {
    launchFirework();
    if (Math.random() > .5) launchFirework();
    c++;
    if (c > 25) { clearInterval(iv); setInterval(launchFirework, 2500); }
  }, 380);
}

// ════════════════════════════════════════
//  INITIALISE
// ════════════════════════════════════════
setAurora(0);
updateUI();
