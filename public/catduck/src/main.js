// Boot and the browser loop: canvas setup, fixed-step updates, input wiring, and (Games Hub) the menu: Play, the
// "Lucky start" and "New ball" maths moments, the rescue ball and the pond bonus. The game itself lives in simulate.js.

import { TABLE_WIDTH, TABLE_HEIGHT } from './table.js';
import { STEP, createGame, startGame, stepGame, endGame, rescueBall } from './simulate.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { unlockAudio, playSound, setMuted } from './audio.js';
import { HUB, ask, load, ready, store } from './hub.js';
import { SKINS, skinOf } from './skins.js';

const SCALE = 2;
const LUCKY_SECONDS = () => Math.max(5, +HUB.config.luckySeconds || 30);
const BONUS_PERCENT = () => Math.max(1, +HUB.config.bonusPercent || 20);

const canvas = document.getElementById('game');
canvas.width = TABLE_WIDTH * SCALE;
canvas.height = TABLE_HEIGHT * SCALE;
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);

const game = createGame();

// ---- the pupil's save: best score, games played, balls tried (on the hub's server; on its own, this browser) ----
function readTried() {
  try {
    const o = JSON.parse(load('catduck-tried') || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}
let tried = {};
const unlocked = (s) => game.best >= s.best;
const hasTried = (s) => s.best === 0 || !HUB.on || tried[s.id] === 1;

function render() {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  draw(ctx, game);
}

// ---- the menu ----
let busy = false;
let lucky = false;
let bonusDone = false;

function setStatus(text) {
  $('status').textContent = text;
}

function renderBalls() {
  const row = $('balls');
  row.textContent = '';
  for (const s of SKINS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ball' + (game.skin === s.id ? ' on' : '') + (unlocked(s) ? '' : ' locked');
    b.style.background = `radial-gradient(circle at 35% 30%, ${s.stops[0]}, ${s.stops[1]} 50%, ${s.stops[2]})`;
    b.title = unlocked(s) ? s.name : `${s.name}: score ${s.best.toLocaleString('en-NZ')} to unlock`;
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', game.skin === s.id ? 'true' : 'false');
    if (!unlocked(s)) b.textContent = '🔒';
    else if (!hasTried(s)) b.textContent = '✨';
    b.onclick = () => pickBall(s, b);
    row.appendChild(b);
  }
  const next = SKINS.find((s) => !unlocked(s));
  $('ballNote').textContent = next
    ? `Next ball at ${next.best.toLocaleString('en-NZ')} points.`
    : 'You have every ball!';
}

function pickBall(s, el) {
  if (busy) return;
  if (!unlocked(s)) {
    note(`Score ${s.best.toLocaleString('en-NZ')} in one game to unlock the ${s.name.toLowerCase()}.`);
    return;
  }
  const wear = () => {
    game.skin = s.id;
    store('catduck-ball', s.id);
    renderBalls();
  };
  if (hasTried(s)) {
    wear();
    return;
  }
  busy = true;
  el.disabled = true;
  ask('wear', { name: s.name }).then((ok) => {
    busy = false;
    el.disabled = false;
    if (!ok) {
      note(`Not this time. Tap the ${s.name.toLowerCase()} to try again.`);
      return;
    }
    tried[s.id] = 1;
    store('catduck-tried', JSON.stringify(tried), true);
    playSound('target');
    wear();
  });
}

let noteT = 0;
function note(text) {
  const n = $('menuNote');
  n.textContent = text;
  n.hidden = false;
  clearTimeout(noteT);
  noteT = setTimeout(() => {
    n.hidden = true;
  }, 3200);
}

function showMenu() {
  const over = game.screen === 'gameover';
  $('menu').hidden = false;
  $('rescue').hidden = true;
  $('best').textContent = game.best > 0 ? `Best: ${game.best.toLocaleString('en-NZ')}` : '';
  $('bonus').hidden = !over || bonusDone || !HUB.on || game.score.score <= 0;
  $('bonus').textContent = `Pond bonus: +${BONUS_PERCENT()}% score`;
  $('lucky').hidden = !HUB.on || lucky;
  $('luckyOn').hidden = !lucky;
  $('play').textContent = over ? 'Play again' : 'Play';
  renderBalls();
  $('play').focus({ preventScroll: true });
}

function hideMenus() {
  $('menu').hidden = true;
  $('rescue').hidden = true;
}

function play() {
  if (busy) return;
  unlockAudio();
  hideMenus();
  bonusDone = false;
  startGame(game, { lucky, luckySeconds: LUCKY_SECONDS() });
  lucky = false;
  store('catduck-games', String((parseInt(load('catduck-games') || '0', 10) || 0) + 1));
  playSound('click');
  setStatus('Game on. Three balls.');
}

$('play').onclick = play;

$('lucky').onclick = () => {
  if (busy) return;
  busy = true;
  $('lucky').disabled = true;
  ask('lucky').then((ok) => {
    busy = false;
    $('lucky').disabled = false;
    if (!ok) {
      note('Not this time. Tap Lucky start to try another question.');
      return;
    }
    lucky = true;
    playSound('rollover');
    showMenu();
  });
};

$('bonus').onclick = () => {
  if (busy || bonusDone) return;
  busy = true;
  $('bonus').disabled = true;
  ask('bonus').then((ok) => {
    busy = false;
    $('bonus').disabled = false;
    bonusDone = true;
    if (ok) {
      const extra = Math.round((game.score.score * BONUS_PERCENT()) / 100);
      game.score.score += extra;
      if (game.score.score > game.best) game.best = game.score.score;
      game.score.best = game.best;
      keepBest();
      playSound('fanfare');
      note(`Pond bonus! +${extra.toLocaleString('en-NZ')} points.`);
    } else note('No bonus this time. There’s another after your next game.');
    showMenu();
  });
};

$('rescueYes').onclick = () => {
  if (busy) return;
  busy = true;
  $('rescueYes').disabled = true;
  ask('rescue').then((ok) => {
    busy = false;
    $('rescueYes').disabled = false;
    if (ok) {
      hideMenus();
      rescueBall(game);
      playSound('launch');
    } else {
      endGame(game);
    }
  });
};
$('rescueNo').onclick = () => {
  if (busy) return;
  endGame(game);
};

function keepBest() {
  const kept = parseInt(load('catduck-best') || '0', 10) || 0;
  if (game.best > kept) store('catduck-best', String(game.best), true);
}

game.hooks.onRescue = () => {
  $('menu').hidden = true;
  $('rescue').hidden = false;
  $('rescueYes').focus({ preventScroll: true });
  setStatus('Last ball gone. Answer a maths question for a rescue ball?');
};
game.hooks.onOver = () => {
  keepBest();
  playSound('gameover');
  setStatus(`Game over. ${game.score.score} points.`);
  showMenu();
};

attachInput(canvas, {
  onLeft: (down) => {
    unlockAudio();
    game.input.left = down;
  },
  onRight: (down) => {
    unlockAudio();
    game.input.right = down;
  },
  onPlunger: () => game.screen === 'playing' && game.ball.state === 'plunger',
  onSpaceDown: () => {
    unlockAudio();
    if (game.screen === 'playing') game.input.space = true;
  },
  onSpaceUp: () => {
    game.input.space = false;
  },
  onEnter: () => {
    if ((game.screen === 'title' || game.screen === 'gameover') && document.activeElement?.tagName !== 'BUTTON') play();
  },
});

HUB.onMute = (on) => setMuted(on);

ready(() => {
  game.best = parseInt(load('catduck-best') || '0', 10) || 0;
  tried = readTried();
  const ball = skinOf(load('catduck-ball'));
  game.skin = unlocked(ball) && hasTried(ball) ? ball.id : 'silver';
  game.rescueOffer = HUB.on;
  setMuted(HUB.muted);
  showMenu();

  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += elapsed;
    let n = 0;
    while (acc >= STEP && n < 16) {
      stepGame(game, STEP);
      acc -= STEP;
      n += 1;
    }
    if (n === 16) acc = 0; // dropped too far behind: skip ahead, never spiral
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
