const cover = document.getElementById('cover');
const app = document.getElementById('app');
const openBook = document.getElementById('openBook');
const sheets = [...document.querySelectorAll('.sheet')];
const deck = document.getElementById('deck');
const counter = document.getElementById('counter');
const dotsWrap = document.getElementById('dots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const musicToggle = document.getElementById('musicToggle');
const bgMusic = document.getElementById('bgMusic');
const snow = document.getElementById('snow');
const sparks = document.getElementById('sparks');
const revealBox = document.getElementById('revealBox');
const revealBtn = document.getElementById('revealBtn');

let idx = 0;
let startX = 0;
let moved = false;
let dragging = false;

for (let i = 0; i < 18; i++) {
  const f = document.createElement('span');
  f.className = 'flake';
  const s = 2 + Math.random() * 3.5;
  f.style.width = `${s}px`;
  f.style.height = `${s}px`;
  f.style.left = `${Math.random() * 100}%`;
  f.style.opacity = (0.18 + Math.random() * 0.45).toFixed(2);
  f.style.animationDuration = `${8 + Math.random() * 8}s`;
  f.style.animationDelay = `-${Math.random() * 10}s`;
  snow.appendChild(f);
}

sheets.forEach(() => dotsWrap.appendChild(document.createElement('span')));
const dots = [...dotsWrap.children];

const cuteIcons = ['♡', '✦', '❄', '🎀', '💜'];

function burst(x, y) {
  for (let i = 0; i < 9; i++) {
    const sp = document.createElement('span');
    sp.className = 'spark';
    sp.textContent = cuteIcons[Math.floor(Math.random() * cuteIcons.length)];
    const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.4;
    const dist = 28 + Math.random() * 42;
    sp.style.left = `${x}px`;
    sp.style.top = `${y}px`;
    sp.style.color = i % 2 === 0 ? '#f5a3d8' : '#e6be6a';
    sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    sparks.appendChild(sp);
    setTimeout(() => sp.remove(), 900);
  }
}

function syncAudio() {
  if (!bgMusic || !musicToggle) return;
  const playing = !bgMusic.paused;
  musicToggle.textContent = playing ? '⏸ Pausar' : '♪ Pienso en ti';
  musicToggle.classList.toggle('on', playing);
}

async function playAudio() {
  if (!bgMusic) return;
  try {
    bgMusic.volume = 0.45;
    await bgMusic.play();
  } catch {}
  syncAudio();
}

function render() {
  sheets.forEach((s, i) => {
    s.classList.toggle('active', i === idx);
    s.querySelector('.flip-card')?.classList.remove('flipped');
  });
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  counter.textContent = `${idx + 1} / ${sheets.length}`;
  prevBtn.disabled = idx === 0;
  nextBtn.disabled = idx === sheets.length - 1;
}

openBook.addEventListener('click', (e) => {
  burst(e.clientX, e.clientY);
  setTimeout(() => {
    cover.hidden = true;
    app.hidden = false;
    playAudio();
  }, 200);
});

document.querySelectorAll('.flip-card').forEach((card) => {
  card.addEventListener('click', (e) => {
    if (!moved) {
      card.classList.toggle('flipped');
      burst(e.clientX, e.clientY);
    }
  });
});

revealBtn?.addEventListener('click', (e) => {
  revealBox.classList.add('revealed');
  burst(e.clientX, e.clientY);
});

musicToggle.addEventListener('click', async () => {
  if (!bgMusic) return;
  if (bgMusic.paused) await playAudio();
  else bgMusic.pause();
  syncAudio();
});

prevBtn.addEventListener('click', () => { if (idx > 0) { idx--; render(); } });
nextBtn.addEventListener('click', () => { if (idx < sheets.length - 1) { idx++; render(); } });

function onStart(x) { dragging = true; moved = false; startX = x; }
function onMove(x) {
  if (!dragging) return;
  const diff = x - startX;
  if (Math.abs(diff) > 10) moved = true;
  const clamped = Math.max(-90, Math.min(90, diff));
  sheets[idx].style.transform = `translateX(${clamped * 0.35}px) rotate(${clamped * 0.03}deg)`;
}
function onEnd(x) {
  if (!dragging) return;
  dragging = false;
  const diff = x - startX;
  sheets[idx].style.transform = '';
  if (diff < -50 && idx < sheets.length - 1) { idx++; render(); }
  else if (diff > 50 && idx > 0) { idx--; render(); }
}

deck.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
deck.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
deck.addEventListener('touchend', (e) => onEnd(e.changedTouches[0].clientX));
deck.addEventListener('mousedown', (e) => onStart(e.clientX));
window.addEventListener('mousemove', (e) => onMove(e.clientX));
window.addEventListener('mouseup', (e) => { if (dragging) onEnd(e.clientX); });

bgMusic?.addEventListener('play', syncAudio);
bgMusic?.addEventListener('pause', syncAudio);
render();