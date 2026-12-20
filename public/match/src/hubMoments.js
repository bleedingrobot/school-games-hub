// Games Hub maths moments (not in the original Musical Match Saga). Each one asks the hub for a maths question (made
// and marked by the hub's server from the pupil's own maths ladder); only a right answer gives the reward:
//   rescue  out of moves: 5 more moves (the original "Keep Going" offer, once a level)
//   clock   out of time: more seconds (once a level attempt)
//   lucky   the Power note button: one tile becomes a "clear all" note (once a level attempt)
//   bonus   the encore bonus on the level-complete card: +20% of the level's score (once a level)
//   combo   a combo pops: its points again and one more move (up to 3 a level attempt, 3 moves apart)
// Opened on its own (not in the hub) every ask says yes, so the game plays as before.
import { HUB, ask } from './hub.js';
import { gameState, isZenMode } from './gameState.js';
import { SPECIAL_TYPES, TIMER_MODES } from './constants.js';
import { getTileData, setTileData } from './board.js';
import { announce, formatScore } from './utils.js';
import { saveHighScore, saveLevelStart } from './storage.js';
import { updateMovesDisplay, updateScoreDisplay, updateTotalScoreDisplay } from './ui.js';
import { autoSaveProgress } from './gameController.js';
import * as dom from './domElements.js';

const powerBtn = () => document.getElementById('powerNoteBtn');
const encoreBtns = () => Array.from(document.querySelectorAll('.hub-encore-btn'));

// The hub sends its numbers with the save (shared/match/config.ts); read when used, as they arrive after this loads.
const moreTimeSeconds = () => Number(HUB.config.moreTimeSeconds) || 30;
const bonusPercent = () => Number(HUB.config.bonusPercent) || 20;

let asking = false;

/** A new level attempt: the power note and more time can be won again. */
export function resetMoments() {
  gameState.powerNoteUsed = false;
  gameState.moreTimeUsed = false;
  gameState.encoreUsed = false;
  gameState.comboAsks = 0;
  gameState.movesSinceCombo = COMBO_GAP;
  refreshPowerBtn();
  encoreBtns().forEach((b) => { b.disabled = false; b.classList.remove('hidden'); });
}

/** The Power note button shows during a level (not in Zen mode or the tutorial) until it has been used. */
export function refreshPowerBtn() {
  const b = powerBtn();
  if (!b) {return;}
  const show = !isZenMode() && gameState.mode === 'levels' && !gameState.powerNoteUsed && !gameState.levelComplete;
  b.classList.toggle('hidden', !show);
  b.disabled = asking;
}

/** Combo questions a level attempt, and the moves between two of them, so play isn't stopped too often. */
const COMBO_ASKS = 3;
const COMBO_GAP = 3;

/**
 * A combo popped (after the swap settles, unless it won the level): a maths question, at most COMBO_ASKS a level attempt
 * and COMBO_GAP moves apart. A right answer adds the combo's points again and one more move.
 */
export async function askCombo(level, bonus) {
  if (asking || isZenMode() || gameState.levelComplete || (gameState.comboAsks || 0) >= COMBO_ASKS || gameState.movesSinceCombo < COMBO_GAP) {return;}
  gameState.comboAsks = (gameState.comboAsks || 0) + 1;
  gameState.movesSinceCombo = 0;
  asking = true;
  refreshPowerBtn();
  const was = pauseClock();
  let ok = false;
  try {
    ok = await ask('combo', { name: `x${level}` });
  } finally {
    asking = false;
    if (was && !gameState.levelComplete) {gameState.timerActive = true;}
    refreshPowerBtn();
  }
  if (!ok || gameState.levelComplete) {return;}
  gameState.score += bonus;
  gameState.totalScore += bonus;
  gameState.movesLeft += 1;
  if (dom.scoreDisplay) {updateScoreDisplay(dom.scoreDisplay, gameState.score);}
  if (dom.totalScoreDisplay) {updateTotalScoreDisplay(dom.totalScoreDisplay, gameState.totalScore);}
  if (dom.movesDisplay) {updateMovesDisplay(dom.movesDisplay, gameState.movesLeft);}
  autoSaveProgress();
  announce(`Combo bonus: ${formatScore(bonus)} more points and one more move.`);
}

// Pauses the clock while a question is open; gives back whether it was running.
function pauseClock() {
  const was = gameState.timerActive && !gameState.levelComplete;
  gameState.timerActive = false;
  return was;
}

/** Out of moves: true after a right answer (the caller adds the moves). */
export async function askKeepGoing() {
  if (asking) {return false;}
  asking = true;
  try {
    return await ask('rescue');
  } finally {
    asking = false;
  }
}

/**
 * The clock ran out with moves left: once a level attempt, a right answer gives more seconds (twice as many on Extra
 * time) and play goes on. Returns true if it took over (the caller must not end the level now).
 */
export function offerMoreTime(restartTimer, lose) {
  if (gameState.moreTimeUsed || isZenMode() || gameState.levelComplete || gameState.timerMode === 'off' || gameState.movesLeft <= 0) {
    return false;
  }
  gameState.moreTimeUsed = true;
  gameState.timerActive = false;
  asking = true;
  refreshPowerBtn();
  ask('clock').then((ok) => {
    asking = false;
    refreshPowerBtn();
    if (gameState.levelComplete) {return;}
    if (!ok) {
      lose();
      return;
    }
    const factor = (TIMER_MODES[gameState.timerMode] || TIMER_MODES.normal).factor || 1;
    gameState.timer = moreTimeSeconds() * factor;
    gameState.timerActive = true;
    restartTimer();
    announce(`${gameState.timer} more seconds. Keep playing.`);
  });
  return true;
}

/** The Power note button: a right answer turns one instrument into a "clear all" note. */
export async function usePowerNote() {
  if (asking || gameState.powerNoteUsed || gameState.levelComplete || gameState.isResolving || isZenMode()) {return;}
  gameState.powerNoteUsed = true;
  asking = true;
  refreshPowerBtn();
  const was = pauseClock();
  let ok = false;
  try {
    ok = await ask('lucky');
  } finally {
    asking = false;
    if (was && !gameState.levelComplete) {gameState.timerActive = true;}
    refreshPowerBtn();
  }
  if (!ok || gameState.levelComplete) {return;}
  const cells = Array.from(dom.gameBoard.querySelectorAll('.cell')).filter((c) => {
    const t = getTileData(c);
    return t.symbol && !t.special;
  });
  if (!cells.length) {return;}
  const cell = cells[Math.floor(Math.random() * cells.length)];
  setTileData(cell, { symbol: getTileData(cell).symbol, special: SPECIAL_TYPES.COLOR_BOMB });
  cell.classList.add('hub-power-pop');
  setTimeout(() => cell.classList.remove('hub-power-pop'), 1200);
  announce('A power note landed on the board. Swap it with an instrument to clear them all.');
}

/** The encore bonus on the level-complete (or final) card: a right answer adds bonusPercent() of the level's score. */
export async function useEncore(scoreLine) {
  if (asking || gameState.encoreUsed) {return;}
  gameState.encoreUsed = true;
  asking = true;
  encoreBtns().forEach((b) => { b.disabled = true; });
  let ok = false;
  try {
    ok = await ask('bonus');
  } finally {
    asking = false;
  }
  encoreBtns().forEach((b) => b.classList.add('hidden'));
  if (!ok) {return;}
  const extra = Math.max(1, Math.round(((Number(gameState.lastLevelScore) || 0) * bonusPercent()) / 100));
  gameState.totalScore += extra;
  if (gameState.score > 0) {gameState.score += extra;}
  saveHighScore(gameState.totalScore);
  // The next level starts from the saved total, so the bonus goes into the saved game too.
  const les = gameState.levelEndSave;
  if (les) {
    les.totalScore = gameState.totalScore;
    saveLevelStart(les.level, les.lives, les.totalScore, gameState.timerMode, { keepGoingUsed: les.keepGoingUsed === true, bestScoreAtStart: les.bestScoreAtStart });
  }
  if (dom.scoreDisplay) {updateScoreDisplay(dom.scoreDisplay, gameState.score);}
  if (dom.totalScoreDisplay) {updateTotalScoreDisplay(dom.totalScoreDisplay, gameState.totalScore);}
  if (scoreLine) {scoreLine.textContent = `Encore! +${formatScore(extra)} · Total: ${formatScore(gameState.totalScore)}`;}
  announce(`Encore bonus: ${formatScore(extra)} more points.`);
}

