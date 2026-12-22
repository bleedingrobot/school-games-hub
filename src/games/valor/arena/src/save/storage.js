// One save a pupil, kept by the hub (hub.js): `valor.save` is the game, `valor.board` the numbers the leaderboards read.
import { keep, kept } from '../hub.js';
import { createNewSave, sanitizeSave } from './schema.js';

const countStars = (stars = []) => stars.filter(Boolean).length;

export function boardOf(save) {
  const records = Object.values(save.bosses);
  return {
    rush: save.tally.rush,
    beaten: save.tally.beaten,
    stars: records.reduce((sum, r) => sum + countStars(r.stars) + countStars(r.hard?.stars), 0),
    ...(save.tally.golem ? { golem: save.tally.golem } : {}),
  };
}

export function loadSave(now = Date.now()) {
  try {
    const text = kept('save');
    if (text) {
      const result = sanitizeSave(JSON.parse(text), now);
      if (result.ok) return result.save;
    }
  } catch { /* An unreadable save starts again. */ }
  return createNewSave(now);
}

export function storeSave(save) {
  keep('save', JSON.stringify(save));
  keep('board', JSON.stringify(boardOf(save)));
}
