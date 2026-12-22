/** Who lines up in a race and how hard they try. No page needed. */
import { PILOTS } from './cups.js';
import { noUpgrades, statsFor } from './hangar.js';

/** Rivals ease off after each time this pupil has missed out on the race. */
export const easeFor = (losses) => Math.max(0.78, 1 - 0.036 * losses);
/** The share of each bump the pupil's own shield takes: less in the first cups and after losses. */
export const hurtFor = (i, losses) => Math.max(0.3, Math.min(0.95, 0.5 + i * 0.024) - losses * 0.07);
/** How little the leaders wait and how much the ones behind hurry. */
export const toughFor = (i, losses) => Math.max(0, Math.min(1, 0.12 + i * 0.045) - losses * 0.18);
const PACE = 0.985;

/** A rival in race i: n is their place in the list (the first is the one to beat). */
export function rivalFor(key, i, losses, n, heat, champion) {
  const p = PILOTS[key], lvl = Math.min(5, Math.floor(i * 0.24)), up = { ...noUpgrades(), engine: lvl, wings: Math.min(5, lvl + 1), shield: lvl, boost: Math.floor(lvl / 2) };
  const st = statsFor(p.craft, up);
  st.top *= PACE + i * 0.0042 + Math.min(8, heat) * 0.005 - n * 0.011 + (champion ? 0.004 : 0);
  return { key, name: p.name, craft: p.craft, color: p.color, stats: st, skill: p.skill, ease: easeFor(losses), trick: champion ? p.trick : null };
}
/** Rivals in front, the pupil at the back: more to overtake. */
export const gridOf = (rivals, me) => [...rivals, me];
