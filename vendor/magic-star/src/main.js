import './fonts.css'; // Games Hub: Fredoka bundled here (was @fontsource/fredoka)
import './style.css';
import { askHub, inHub, onHub, sendHub } from './hub.js';
import { Game } from './game/Game.js';
import { Input } from './game/Input.js';
import { Sfx } from './game/Audio.js';
import { CHARACTERS } from './game/characters.js';
import { LEVELS, THEMES } from './game/levels.js';
import { loadProgress, saveProgress, recordLevelResult, totalHighScore, resetProgress } from './game/storage.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

const progress = loadProgress();
const sfx = new Sfx(progress.muted);
const input = new Input();
input.bindTouch($('#touch'));

// Show the on-screen buttons on touch devices (and as soon as anyone touches the screen).
// Games Hub: in the hub the Hub and Goals buttons show, and Reset Progress hides (the save is the pupil's, on the server).
if (inHub()) document.body.classList.add('in-hub');
/** Games Hub: what a right Level bonus adds to the score (shared/magicstar/config.ts LEVEL_BONUS_PERCENT). */
const LEVEL_BONUS = 0.2;

const coarse = window.matchMedia('(pointer: coarse)').matches;
if (coarse || navigator.maxTouchPoints > 0) document.body.classList.add('touch-enabled');
window.addEventListener('touchstart', () => document.body.classList.add('touch-enabled'), { once: true, passive: true });

// ---------- screens ----------
const SCREENS = ['home', 'characters', 'levels'];
const MODALS = ['pause', 'complete', 'gameover', 'howto', 'settings'];

function openScreen(name) {
  SCREENS.forEach((s) => $(`#screen-${s}`).classList.toggle('is-open', s === name));
  MODALS.forEach((m) => $(`#screen-${m}`).classList.remove('is-open'));
  if (name === 'home') $('#high-score').textContent = totalHighScore().toLocaleString();
  if (name === 'characters') renderCharacters();
  if (name === 'levels') renderLevels();
  // Games Hub: with twenty worlds the list scrolls, so it opens at the furthest world the pupil has open.
  if (name === 'levels') {
    const newest = $$('#level-list .level-card:not([disabled])').pop();
    newest?.focus({ preventScroll: true });
    newest?.scrollIntoView({ block: 'center' });
    return;
  }
  const first = $(`#screen-${name} .btn, #screen-${name} .card`);
  first?.focus({ preventScroll: true });
}

function closeScreens() {
  SCREENS.forEach((s) => $(`#screen-${s}`).classList.remove('is-open'));
}

function openModal(name) {
  $(`#screen-${name}`).classList.add('is-open');
  $(`#screen-${name} .btn-play, #screen-${name} .btn`)?.focus({ preventScroll: true });
}

function closeModal(name) {
  $(`#screen-${name}`).classList.remove('is-open');
}

// ---------- character select ----------
function renderCharacters() {
  const list = $('#character-list');
  list.innerHTML = '';
  const heroes = loadProgress().heroes;
  CHARACTERS.forEach((c) => {
    // Games Hub: every hero after Explorer needs one right maths answer.
    const locked = c.id !== 'explorer' && !heroes.includes(c.id);
    const btn = document.createElement('button');
    btn.className = locked ? 'card card-locked' : 'card';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(game.characterId === c.id));
    btn.setAttribute('aria-label', locked ? `${c.name}, locked: answer a maths question to unlock` : c.name);
    btn.style.background = game.characterId === c.id ? `linear-gradient(#fff, ${c.color}33)` : '';
    btn.innerHTML = `${locked ? '<span class="card-lock" aria-hidden="true">🔒</span>' : ''}<span class="card-emoji" aria-hidden="true">${c.emoji}</span><span class="card-name">${c.name}</span><span class="card-blurb">${locked ? 'Answer to unlock' : c.blurb}</span>`;
    btn.addEventListener('click', async () => {
      sfx.unlock();
      sfx.play('click');
      if (locked) {
        if (!(await askHub('hero'))) return;
        saveProgress({ heroes: [...loadProgress().heroes, c.id] });
        sfx.play('star');
        toast(`${c.emoji} ${c.name} unlocked!`);
      }
      game.setCharacter(c.id);
      saveProgress({ character: c.id });
      renderCharacters();
      list.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
    });
    list.appendChild(btn);
  });
}

// ---------- level select ----------
function renderLevels() {
  const p = loadProgress();
  const list = $('#level-list');
  list.innerHTML = '';
  LEVELS.forEach((lvl) => {
    const theme = THEMES[lvl.theme];
    const locked = lvl.id > p.unlocked;
    const best = p.best[lvl.id];
    const btn = document.createElement('button');
    btn.className = 'level-card';
    btn.disabled = locked;
    btn.style.background = `linear-gradient(160deg, ${theme.skyTop}, ${theme.skyBottom})`;
    const stars = best ? `<b class="gold">${'★'.repeat(best.stars)}</b>${'☆'.repeat(3 - best.stars)}` : '☆☆☆';
    btn.innerHTML = `
      ${locked ? '<span class="level-lock" aria-hidden="true">🔒</span>' : ''}
      <span class="level-num">${lvl.id}</span>
      <span class="level-name">${lvl.name}</span>
      <span class="level-stars" aria-hidden="true">${stars}</span>
      <span class="level-best">${best ? `Best: ${best.score.toLocaleString()}` : locked ? 'Locked' : 'New!'}</span>`;
    btn.setAttribute('aria-label', `Level ${lvl.id}, ${lvl.name}${locked ? ', locked' : best ? `, best ${best.stars} stars` : ''}`);
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('click');
      startLevel(lvl.id);
    });
    list.appendChild(btn);
  });
}

function startLevel(id) {
  closeScreens();
  MODALS.forEach((m) => closeModal(m));
  game.startLevel(id);
}

// ---------- HUD ----------
let lastScore = -1;
let lastStars = -1;
let toastTimer = null;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.remove('show');
  void el.offsetWidth; // restart the animation
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1500);
}

function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

const ui = {
  onLevelStart(level) {
    $('#hud-level-name').textContent = `${level.id}. ${level.name}`;
    lastScore = lastStars = -1;
    toast(`${level.name}!`);
  },
  onHud({ score, stars, totalStars, hearts, progress: prog, powers }) {
    if (score !== lastScore) {
      $('#hud-score').textContent = score.toLocaleString();
      if (lastScore >= 0) bump($('#hud-score').parentElement);
      lastScore = score;
    }
    if (stars !== lastStars) {
      $('#hud-stars').textContent = `${stars}/${totalStars}`;
      if (lastStars >= 0) bump($('#hud-stars').parentElement);
      lastStars = stars;
    }
    $('#hud-hearts').textContent = '❤️'.repeat(Math.max(0, hearts)) + '🤍'.repeat(Math.max(0, 3 - hearts));
    $('#hud-hearts').setAttribute('aria-label', `${hearts} hearts left`);
    const pct = Math.round(prog * 100);
    $('#hud-progress').style.width = `${pct}%`;
    $('.progress').setAttribute('aria-valuenow', String(pct));
    $('#hud-powers').innerHTML = powers.map((p) => `<span class="power">${p.emoji} ${p.label} ${Math.ceil(p.left)}s</span>`).join('');
  },
  onCollect() {},
  onPowerup(p) {
    toast(`${p.emoji} ${p.label}!`);
  },
  onCheckpoint() {
    toast('🚩 Checkpoint!');
  },
  onHurt(hearts) {
    bump($('#hud-hearts'));
    if (hearts > 0) toast(hearts === 1 ? 'Careful! 💖' : 'Oops! 💫');
  },
  onPause() {
    openModal('pause');
  },
  onResume() {
    closeModal('pause');
  },
  requestResume() {
    game.resume();
  },
  onGameOver({ stars }) {
    $('#oops-stars').textContent = String(stars);
    setTimeout(() => openModal('gameover'), 500);
  },
  async onComplete({ level, score: raw, stars, totalStars, rating }) {
    // Games Hub: a Level bonus question before the results: a right answer adds 20% to the score.
    let score = raw;
    if (inHub() && raw > 0 && (await askHub('bonus'))) {
      score = raw + Math.round(raw * LEVEL_BONUS);
      toast(`🌟 Level bonus! +${score - raw}`);
    }
    const before = loadProgress().best[level.id]?.score || 0;
    recordLevelResult(level.id, score, rating, LEVELS.length);
    $('#result-score').textContent = score.toLocaleString();
    $('#result-stars').textContent = `${stars}/${totalStars}`;
    $('#new-best').hidden = score <= before;
    const ratingEl = $('#rating');
    ratingEl.innerHTML = [1, 2, 3].map(() => '<span>⭐</span>').join('');
    ratingEl.setAttribute('aria-label', `${rating} out of 3 stars`);
    [...ratingEl.children].forEach((s, i) => {
      if (i < rating) setTimeout(() => s.classList.add('on'), 250 + i * 300);
    });
    $('#reward').textContent = rating === 3 ? 'Superstar! You found almost every star! 🌈' : rating === 2 ? 'Great job! Can you find even more stars? ✨' : 'You did it! Try again to collect more stars! 💫';
    const next = LEVELS.find((l) => l.id === level.id + 1);
    const btnNext = $('#btn-next');
    btnNext.textContent = next ? 'Next Level →' : '🏰 All levels done! Play again';
    btnNext.dataset.next = next ? String(next.id) : '1';
    openModal('complete');
  },
};

// ---------- settings ----------
function refreshSettings() {
  const p = loadProgress();
  $$('.sound-toggle').forEach((b) => (b.textContent = p.muted ? '🔇 Sound: Off' : '🔊 Sound: On'));
  $('#quality-toggle').textContent = p.quality === 'high' ? '✨ Graphics: High' : '⚡ Graphics: Fast';
}

// ---------- boot ----------
if (!hasWebGL()) {
  $('#loading').innerHTML = '<div class="loading-star">😢</div><p>Your browser needs WebGL to play.<br>Please try Chrome, Edge or Safari.</p>';
  throw new Error('WebGL not supported');
}

const game = new Game($('#game'), { ui, sfx, input, quality: progress.quality, characterId: progress.character });
document.body.dataset.state = 'menu';
refreshSettings();
openScreen('home');

let lastModal = null;
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  sfx.unlock();
  sfx.play('click');
  const action = btn.dataset.action;
  switch (action) {
    case 'play':
      openScreen('characters');
      break;
    case 'to-levels':
      openScreen('levels');
      break;
    case 'to-characters':
      openScreen('characters');
      break;
    case 'home':
      game.backToMenu();
      openScreen('home');
      break;
    case 'howto':
    case 'settings':
      lastModal = action;
      openModal(action);
      break;
    case 'close-modal':
      if (lastModal) closeModal(lastModal);
      lastModal = null;
      break;
    case 'pause':
      game.pause();
      break;
    case 'resume':
      game.resume();
      break;
    case 'restart':
      MODALS.forEach((m) => closeModal(m));
      game.restartLevel();
      break;
    case 'next-level':
      startLevel(Number(btn.dataset.next || 1));
      break;
    case 'toggle-sound': {
      const muted = !loadProgress().muted;
      saveProgress({ muted });
      sfx.setMuted(muted);
      sendHub({ type: 'sound', on: !muted }); // Games Hub: one sound switch for the hub and the game
      refreshSettings();
      break;
    }
    case 'toggle-quality': {
      const quality = loadProgress().quality === 'high' ? 'low' : 'high';
      saveProgress({ quality });
      game.setQuality(quality);
      refreshSettings();
      break;
    }
    case 'reset-progress':
      if (window.confirm('Start over? This clears your stars and unlocked levels.')) {
        resetProgress();
        refreshSettings();
        $('#high-score').textContent = '0';
        toast('Fresh start! 🌱');
      }
      break;
    // Games Hub: the home screen's Hub and Goals buttons, and the gold maths buttons in a level.
    case 'hub-home':
      sendHub({ type: 'home' });
      break;
    case 'hub-goals':
      sendHub({ type: 'goals' });
      break;
    case 'hub-power':
      game.askPower();
      break;
    case 'hub-heal':
      game.askHeal();
      break;
    default:
      break;
  }
});

// Escape closes How to Play / Settings; any key unlocks audio.
window.addEventListener('keydown', (e) => {
  sfx.unlock();
  if (e.code === 'Digit1') game.askPower(); // Games Hub
  if (e.code === 'Digit2') game.askHeal();
  if (e.code === 'Escape' && lastModal) {
    closeModal(lastModal);
    lastModal = null;
  }
});

// Pause automatically when the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) game.pause();
});

// Games Hub: the bridge (src/hub.js).
onHub({
  pause: (on) => game.setHubHold(on),
  sound: (on) => {
    saveProgress({ muted: !on });
    sfx.setMuted(!on);
    refreshSettings();
  },
});
sendHub({ type: 'ready' });

// A small hook for automated tests (only with ?test in the URL).
// Games Hub: also when the hub page's own browser tests set sessionStorage magicstar-test (no effect on anything that counts).
if (new URLSearchParams(location.search).has('test') || sessionStorage.getItem('magicstar-test')) {
  window.__msa = { game, LEVELS, startLevel, openScreen, ui };
}
