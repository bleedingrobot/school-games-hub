/** Who lines up in a race and how hard they try. No page needed. */
import { rivalUpgrades, statsFor } from './dock.js';
import { RIVALS } from './league.js';

/** How fast the front rival is in the first race, next to its boat's own top speed. */
const PACE = 0.965;

/** Rivals ease off after each time this pupil has missed out on the race. */
export const easeFor = (losses) => Math.max(0.72, 1 - 0.055 * losses);
/** How little rivals wait and how much they hurry (Race's `tough`). */
export const toughFor = (i, losses) => Math.max(0, Math.min(1, 0.15 + i * 0.045 - losses * 0.18));

/** Rival `key` in cup race `e`, `n` places down the grid; `heat`: the pupil's run of wins (save.js). */
export function rivalFor(key, e, losses, n = 0, heat = 0, sub = false) {
  const r = RIVALS[key];
  return {
    key, name: r.name, boat: r.boat, color: r.color, outfit: r.outfit, skill: r.skill, boss: e.boss === key ? r.boss : null,
    ease: easeFor(losses) * (PACE + e.i * 0.004 - n * 0.015 + (losses ? 0 : heat * 0.02 + (e.boss === key ? 0.01 : 0))), stats: statsFor(r.boat, rivalUpgrades(e.i), sub),
  };
}
