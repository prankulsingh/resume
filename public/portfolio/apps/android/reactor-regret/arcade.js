'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 740px)');
const menu = $('.menu');
const nav = $('#nav');
function toggleNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
function sizeNav() {
  menu.hidden = !phone.matches;
  toggleNav(false);
}
$('.bar').classList.add('enhanced');
sizeNav();
phone.addEventListener('change', sizeNav);
menu.onclick = e => {
  const open = !nav.classList.contains('open');
  toggleNav(open);
  if (open && e.detail === 0) $('a', nav).focus();
};
nav.addEventListener('focusout', e => {
  if (!nav.contains(e.relatedTarget) && e.relatedTarget !== menu) toggleNav(false);
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});

function showAccess() {
  if (location.hash === '#access-info') $('#access-info').open = true;
}
showAccess();
window.addEventListener('hashchange', showAccess);
$('#access').addEventListener('click', () => { $('#access-info').open = true; });

// Short, locally generated button sounds. The visual cue always works with sound off.
const sound = $('.sound');
let audio;
let audible = false;
if (window.AudioContext) sound.hidden = false;
function clickSound(frequency = 380) {
  if (!audible) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'square';
  osc.frequency.value = frequency;
  const now = audio.currentTime;
  gain.gain.setValueAtTime(.034, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .075);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + .08);
}
sound.onclick = () => {
  audio ??= new AudioContext();
  audible = !audible;
  if (audible && audio.state === 'suspended') audio.resume();
  sound.setAttribute('aria-pressed', String(audible));
  $('span', sound).textContent = audible ? 'Sound on' : 'Sound off';
  clickSound();
};

// A single TV Static trial. Use the first visible animation frame as the cue.
const tv = $('#test');
const scores = $('.scores');
const canvas = $('canvas', tv);
const ctx = canvas.getContext('2d', {alpha: false});
const noise = ctx.createImageData(canvas.width, canvas.height);
let best = Infinity;
let timer, frame, cueTime, downTime;
function drawStatic() {
  if (tv.dataset.state !== 'live') return;
  for (let i = 0; i < noise.data.length; i += 4) {
    const gray = Math.floor(55 + Math.random() * 200);
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = gray;
    noise.data[i + 3] = 255;
  }
  ctx.putImageData(noise, 0, 0);
  if (!reducedMotion.matches) frame = requestAnimationFrame(drawStatic);
}
function showTest(state, line, action, description) {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  tv.dataset.state = state;
  $('.readout', tv).textContent = line;
  $('.start', tv).textContent = action;
  tv.setAttribute('aria-label', description);
  scores.textContent = isFinite(best) ? 'Best this visit · ' + best + ' ms' : '';
}
function miss(text) {
  showTest('miss', text, 'Try again', text + ' Play again');
}
function startTest() {
  showTest('waiting', 'Wait...', 'Tap on static', 'Wait for static');
  clickSound();
  timer = setTimeout(() => {
    frame = requestAnimationFrame(() => {
      showTest('live', '', '', 'Static! Tap the TV now');
      drawStatic();
      cueTime = performance.now();
      timer = setTimeout(() => miss('Missed!'), 5500);
    });
  }, 1700 + Math.random() * 3000);
}
tv.disabled = false;
tv.addEventListener('pointerdown', () => { downTime = performance.now(); });
tv.addEventListener('click', e => {
  const tap = e.detail && downTime ? downTime : performance.now();
  downTime = null;
  switch (tv.dataset.state) {
    case 'waiting':
      miss('Too soon!');
      clickSound(110);
      break;
    case 'live': {
      if (tap < cueTime) {
        miss('Too soon!');
        break;
      }
      const result = Math.round(tap - cueTime);
      best = Math.min(best, result);
      showTest('score', result + ' ms', 'Play again', result + ' milliseconds. Play again');
      clickSound(750);
      break;
    }
    default:
      startTest();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ['waiting', 'live'].includes(tv.dataset.state)) {
    showTest('idle', '', 'Press start', 'Play TV Static. Tap when the TV turns on.');
  }
});

// Every thumbnail also has a direct link if JavaScript or dialog support is absent.
const strip = $('#pictures');
const shots = Array.from(strip.querySelectorAll('a'));
const controls = $('.controls');
const viewer = $('#viewer');
let current;
function updateButtons() {
  controls.hidden = strip.scrollWidth <= strip.clientWidth + 1;
  $('.prev', controls).disabled = strip.scrollLeft <= 1;
  $('.next', controls).disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
}
function advance(direction) {
  const stride = shots[1].offsetLeft - shots[0].offsetLeft;
  const visible = Math.round(strip.clientWidth / stride);
  strip.scrollBy({left: direction * visible * stride, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  clickSound();
}
$('.prev', controls).onclick = () => advance(-1);
$('.next', controls).onclick = () => advance(1);
strip.addEventListener('scroll', updateButtons, {passive:true});
new ResizeObserver(updateButtons).observe(strip);
updateButtons();
function showImage(index) {
  current = (index + shots.length) % shots.length;
  const shot = shots[current];
  $('img', viewer).src = shot.href;
  $('img', viewer).alt = $('img', shot).alt;
  $('#caption').textContent = shot.textContent + '  ·  ' + (current + 1) + '/' + shots.length;
}
shots.forEach((shot, index) => {
  shot.onclick = e => {
    if (!viewer.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    showImage(index);
    viewer.showModal();
  };
});
$('.close', viewer).onclick = () => viewer.close();
$('.prev', viewer).onclick = () => showImage(current - 1);
$('.next', viewer).onclick = () => showImage(current + 1);
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') showImage(current - 1);
  if (e.key === 'ArrowRight') showImage(current + 1);
};
let touchX, touchY;
viewer.ontouchstart = e => {
  touchX = e.touches[0].clientX;
  touchY = e.touches[0].clientY;
};
viewer.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > Math.max(48, Math.abs(dy))) showImage(current + (dx < 0 ? 1 : -1));
};
