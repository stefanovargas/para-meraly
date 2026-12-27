const cards = [...document.querySelectorAll('.card')];
const counter = document.getElementById('counter');
const progress = document.getElementById('progress');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const musicToggle = document.getElementById('musicToggle');
const bgMusic = document.getElementById('bgMusic');
const snow = document.getElementById('snow');

let index = 0;
let startX = 0;
let userPaused = false;

for (let i = 0; i < 24; i++) {
  const flake = document.createElement('span');
  flake.className = 'flake';
  const size = 2 + Math.random() * 4;
  flake.style.width = `${size}px`;
  flake.style.height = `${size}px`;
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.opacity = (0.3 + Math.random() * 0.6).toFixed(2);
  flake.style.animationDuration = `${7 + Math.random() * 8}s`;
  flake.style.animationDelay = `-${Math.random() * 10}s`;
  snow.appendChild(flake);
}

cards.forEach((_, i) => {
  const dot = document.createElement('span');
  if (i === 0) dot.classList.add('done');
  progress.appendChild(dot);
});

const dots = [...progress.children];

function syncMusicButton() {
  if (!musicToggle || !bgMusic) return;
  musicToggle.textContent = bgMusic.paused ? '♪ Pienso en ti' : '⏸ Pausar';
}

async function startMusic(force = false) {
  if (!bgMusic) return;
  if (userPaused && !force) return;
  try {
    bgMusic.volume = 0.45;
    await bgMusic.play();
    userPaused = false;
  } catch {
    // El navegador espera el primer toque/clic del usuario
  }
  syncMusicButton();
}

function render() {
  cards.forEach((card, i) => card.classList.toggle('active', i === index));
  dots.forEach((dot, i) => dot.classList.toggle('done', i <= index));
  counter.textContent = `${index + 1} / ${cards.length}`;
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === cards.length - 1;
}

prevBtn.addEventListener('click', () => {
  if (index > 0) {
    index--;
    render();
  }
});

nextBtn.addEventListener('click', () => {
  if (index < cards.length - 1) {
    index++;
    render();
  }
});

const deck = document.getElementById('deck');
deck.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
deck.addEventListener('touchend', (e) => {
  const diff = e.changedTouches[0].clientX - startX;
  if (diff < -50 && index < cards.length - 1) {
    index++;
    render();
  } else if (diff > 50 && index > 0) {
    index--;
    render();
  }
});

musicToggle?.addEventListener('click', async (e) => {
  e.stopPropagation();
  if (!bgMusic) return;
  if (bgMusic.paused) {
    await startMusic(true);
  } else {
    bgMusic.pause();
    userPaused = true;
    syncMusicButton();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  render();
  startMusic();
});

document.addEventListener('pointerdown', () => {
  if (bgMusic && bgMusic.paused && !userPaused) {
    startMusic();
  }
}, { once: true });