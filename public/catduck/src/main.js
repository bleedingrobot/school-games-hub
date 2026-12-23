// Boot and the browser loop: canvas setup, fixed-step updates, input wiring, and (Games Hub) the menu: Play, the
// "Lucky start" and "New ball" maths moments, the rescue ball and the pond bonus. The game itself lives in simulate.js.

import { TABLE_WIDTH, TABLE_HEIGHT } from './table.js';
import { STEP, createGame, startGame, stepGame, endGame, rescueBall, endlessSave } from './simulate.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { unlockAudio, playSound, setMuted } from './audio.js';
import { HUB, ask, load, ready, store, sendLevel } from './hub.js';
import { TABLES, TABLE_IDS, tableOf } from './tables.js';
import { SKINS, skinOf } from './skins.js';

const SCALE = 2;
const LUCKY_SECONDS = () => Math.max(5, +HUB.config.luckySeconds || 30);
const BONUS_PERCENT = () => Math.max(1, +HUB.config.bonusPercent || 20);

const canvas = document.getElementById('game');
canvas.width = TABLE_WIDTH * SCALE;
canvas.height = TABLE_HEIGHT * SCALE;
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);

const game = createGame('pond');

// ---- Games Hub: the six tables, their ten levels each (two a day, kept on the hub's server) and Endless mode ----
const fmt = (n) => Number(n).toLocaleString('en-NZ');
const LEVELS = () => +HUB.config.levelsCount || 10;
const PER_DAY = () => +HUB.config.levelsPerDay || 2;
const targetsOf = (id) => (HUB.config.targets && Array.isArray(HUB.config.targets[id]) ? HUB.config.targets[id] : tableOf(id).targets10);
function levelsOf(id) {
  const all = HUB.on ? HUB.config.levels : readLocalLevels();
  const row = all && all[id];
  return { cleared: Math.max(0, Math.min(LEVELS(), +(row && row.cleared) || 0)), today: Math.max(0, +(row && row.today) || 0) };
}
function readLocalLevels() {
  try {
    const o = JSON.parse(load('catduck-levels') || '{}');
    return o && typeof o === 'object' ? o : {};
  } catch {
    return {};
  }
}
function readEndless() {
  try {
    const o = JSON.parse(load('catduck-endless') || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}
let endlessBest = {};
let tableId = 'pond';

function setTable(id) {
  tableId = TABLES[id] ? id : 'pond';
  game.tableId = tableId;
  store('catduck-table', tableId);
  if (game.screen !== 'playing') {
    // Show the chosen table behind the menu.
    startGame(game, { table: tableId });
    game.screen = 'title';
  }
}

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
  const over = game.screen === 'gameover' || game.screen === 'cleared';
  const t = tableOf(tableId);
  const lv = levelsOf(tableId);
  const done = lv.cleared >= LEVELS();
  const capped = !done && HUB.on && lv.today >= PER_DAY();
  $('menu').hidden = false;
  $('rescue').hidden = true;
  $('endlessAsk').hidden = true;
  $('cleared').hidden = true;
  $('tableName').textContent = t.name;
  $('tableNum').textContent = `Table ${TABLE_IDS.indexOf(tableId) + 1} of ${TABLE_IDS.length}`;
  if (done) {
    const eb = +endlessBest[tableId] || 0;
    $('levelLine').textContent = `All ${LEVELS()} levels cleared! Endless mode is open.` + (eb > 0 ? ` Endless best: ${fmt(eb)}.` : '');
  } else {
    const target = targetsOf(tableId)[lv.cleared];
    $('levelLine').textContent = capped
      ? `Level ${lv.cleared + 1} opens tomorrow (${PER_DAY()} levels a day on each table). Free play, or try another table!`
      : `Level ${lv.cleared + 1} of ${LEVELS()}: score ${fmt(target)} to clear it.`;
  }
  $('dots').textContent = Array.from({ length: LEVELS() }, (_, i) => (i < lv.cleared ? '★' : '☆')).join('');
  $('dots').setAttribute('aria-label', `${lv.cleared} of ${LEVELS()} levels cleared`);
  $('best').textContent = game.best > 0 ? `Best score: ${fmt(game.best)}` : '';
  $('bonus').hidden = !over || bonusDone || !HUB.on || game.score.score <= 0 || game.mode === 'endless' || game.screen === 'cleared';
  $('bonus').innerHTML = `✨ ${t.bonus[0]}${t.bonus.slice(1).toLowerCase()} bonus: +${BONUS_PERCENT()}% score!<small>Answer a maths question</small>`;
  $('lucky').hidden = !HUB.on || lucky;
  $('luckyOn').hidden = !lucky;
  // (James 20 Dec 2026: the offer is big and glowing, skipping it is small) Play/Free play shrink while an offer is unclaimed.
  $('menu').classList.toggle('offer-waiting', !$('bonus').hidden);
  $('play').textContent = done ? '♾️ Endless' : capped ? 'Free play' : over && game.mode === 'level' && game.screen !== 'cleared' ? `Try level ${lv.cleared + 1} again` : `Play level ${lv.cleared + 1}`;
  $('free').hidden = !done;
  renderBalls();
  $('play').focus({ preventScroll: true });
}

function hideMenus() {
  $('menu').hidden = true;
  $('rescue').hidden = true;
  $('endlessAsk').hidden = true;
  $('cleared').hidden = true;
}

function play(mode) {
  if (busy) return;
  const lv = levelsOf(tableId);
  const done = lv.cleared >= LEVELS();
  if (!mode) mode = done ? 'endless' : HUB.on && lv.today >= PER_DAY() ? 'free' : 'level';
  unlockAudio();
  hideMenus();
  bonusDone = false;
  const level = lv.cleared + 1;
  startGame(game, { table: tableId, mode, level, target: mode === 'level' ? targetsOf(tableId)[lv.cleared] : 0, lucky, luckySeconds: LUCKY_SECONDS() });
  lucky = false;
  store('catduck-games', String((parseInt(load('catduck-games') || '0', 10) || 0) + 1));
  playSound('click');
  setStatus(
    mode === 'level' ? `Level ${level}. Score ${fmt(game.target)} to clear it.` : mode === 'endless' ? 'Endless mode. A right answer brings back each lost ball.' : 'Free play. Three balls.',
  );
}

$('play').onclick = () => play();
$('free').onclick = () => play('free');
$('prevTable').onclick = () => {
  if (busy) return;
  setTable(TABLE_IDS[(TABLE_IDS.indexOf(tableId) + TABLE_IDS.length - 1) % TABLE_IDS.length]);
  playSound('click');
  showMenu();
};
$('nextTable').onclick = () => {
  if (busy) return;
  setTable(TABLE_IDS[(TABLE_IDS.indexOf(tableId) + 1) % TABLE_IDS.length]);
  playSound('click');
  showMenu();
};
$('clearedOk').onclick = () => showMenu();
$('endlessYes').onclick = () => {
  if (busy) return;
  busy = true;
  $('endlessYes').disabled = true;
  ask('endless').then((ok) => {
    busy = false;
    $('endlessYes').disabled = false;
    if (ok) {
      hideMenus();
      endlessSave(game);
      playSound('launch');
    } else endGame(game);
  });
};
$('endlessNo').onclick = () => {
  if (!busy) endGame(game);
};

/** A level's target was reached (in play, or by the bonus after the game): the hub's server keeps it. */
function levelCleared() {
  const level = game.level;
  const table = tableId;
  const score = game.score.score;
  hideMenus();
  busy = true;
  setStatus(`Level ${level} cleared!`);
  $('clearedTitle').textContent = `Level ${level} cleared!`;
  $('clearedLine').textContent = 'Saving…';
  $('clearedOk').disabled = true;
  $('cleared').hidden = false;
  sendLevel(table, level, score).then((r) => {
    busy = false;
    $('clearedOk').disabled = false;
    if (!HUB.on) {
      const all = readLocalLevels();
      all[table] = { cleared: Math.max(level, +(all[table] && all[table].cleared) || 0), today: 0 };
      store('catduck-levels', JSON.stringify(all), true);
    }
    const lv = levelsOf(table);
    if (!r.ok) {
      $('clearedLine').textContent = r.why || 'That level couldn’t be saved this time.';
    } else if (lv.cleared >= LEVELS()) {
      $('clearedLine').textContent = `You cleared every level of ${tableOf(table).name}! Endless mode is open.`;
    } else if (HUB.on && lv.today >= PER_DAY()) {
      $('clearedLine').textContent = `That’s ${PER_DAY()} levels today on this table. Level ${lv.cleared + 1} opens tomorrow, or try another table!`;
    } else {
      $('clearedLine').textContent = `Next: level ${lv.cleared + 1}, score ${fmt(targetsOf(table)[lv.cleared])}.`;
    }
    $('clearedOk').focus({ preventScroll: true });
  });
}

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
    if (ok === null) { showMenu(); return; } // "Not now": the button stays
    bonusDone = true;
    if (ok) {
      const extra = Math.round((game.score.score * BONUS_PERCENT()) / 100);
      game.score.score += extra;
      if (game.score.score > game.best) game.best = game.score.score;
      game.score.best = game.best;
      keepBest();
      playSound('fanfare');
      if (game.mode === 'level' && game.target > 0 && game.score.score >= game.target) {
        game.screen = 'cleared';
        levelCleared();
        return;
      }
      note(`Bonus! +${extra.toLocaleString('en-NZ')} points.`);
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
game.hooks.onCleared = () => {
  keepBest();
  levelCleared();
};
game.hooks.onEndless = () => {
  $('menu').hidden = true;
  $('endlessAsk').hidden = false;
  $('endlessYes').focus({ preventScroll: true });
  setStatus('Ball gone. Answer a maths question to keep going?');
};
game.hooks.onOver = () => {
  keepBest();
  if (game.mode === 'endless' && game.score.score > (+endlessBest[tableId] || 0)) {
    endlessBest[tableId] = game.score.score;
    store('catduck-endless', JSON.stringify(endlessBest), true);
  }
  playSound('gameover');
  setStatus(`Game over. ${game.score.score} points.`);
  showMenu();
  const mine = game.score;
  autoOffer(() => (game.screen === 'gameover' && game.score === mine && !busy && !$('menu').hidden && !$('bonus').hidden ? $('bonus') : null));
};
// After a win the gold reward's question opens by itself, at most one every 2 minutes (James, 23 Dec 2026).
const AUTO_OFFER_GAP_MS = 120_000;
let offeredAt = -Infinity;
/** `pick` gives the gold button, or nothing if the pupil has left the card, used it, or something else is up. */
function autoOffer(pick) {
  setTimeout(() => {
    const b = pick();
    if (!b || document.hidden || Date.now() - offeredAt < AUTO_OFFER_GAP_MS) return;
    offeredAt = Date.now();
    b.click();
  }, 1000);
}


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
HUB.onLevels = () => {
  if (!$('menu').hidden) showMenu();
};

ready(() => {
  game.best = parseInt(load('catduck-best') || '0', 10) || 0;
  tried = readTried();
  const ball = skinOf(load('catduck-ball'));
  game.skin = unlocked(ball) && hasTried(ball) ? ball.id : 'silver';
  game.rescueOffer = HUB.on;
  endlessBest = readEndless();
  setTable(load('catduck-table') || 'pond');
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
