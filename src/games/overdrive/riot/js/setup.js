/** Who lines up in a race and how hard they try. No page needed. */
import { MODELS } from './drive.js';
import { bossStats, rivalUpgrades, statsFor } from './garage.js';
import { RIVALS } from './league.js';

/** How fast the front rival is in the first race, next to its car's own top speed. */
const PACE = 0.99;

/** Rivals ease off after each time this pupil has missed out on the race. */
export const easeFor = (losses) => Math.max(0.72, 1 - 0.05 * losses);
/** The share of each bump and blast the pupil's own car takes: less in the first cups and after losses. */
export const hurtFor = (i, losses) => Math.max(0.35, Math.min(0.95, 0.5 + i * 0.022) - losses * 0.07);

/** How little rivals wait and how much they hurry (Race's `tough`). */
export const toughFor = (i, losses) => Math.max(0, Math.min(1, 0.15 + i * 0.045) - losses * 0.12);

/** Rival `key` in league race `e`, `n` places down the grid; `heat`: the pupil's run of wins (save.js). */
export function rivalFor(key, e, losses, n = 0, heat = 0) {
  const r = RIVALS[key], up = rivalUpgrades(e.i), stats = statsFor(r.model, up);
  return { key, name: r.name, model: r.model, color: r.color, finish: r.finish, skill: r.skill, ease: easeFor(losses) * (PACE + e.i * 0.004 - n * 0.015 + (losses ? 0 : heat * 0.035) - (r.model === 'rocket' ? 0.06 : 0)), stats: e.boss === key ? bossStats(stats, r.boss) : stats };
}
export const modelName = (m) => MODELS[m].name;
