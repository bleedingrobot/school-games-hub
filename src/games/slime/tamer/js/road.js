// The road through the gates, as the hub's server counts it: every wild floor of every gate is one step, in order
// (gate 1 has steps 1 and 2, gate 2 has 3 and 4 ...). A gate's last step counts when its guardian is beaten. The server
// keeps the highest step finished and how many new ones a pupil may still finish today (shared/slime/config.ts).
import { GATES } from './rules.js';

const FIRST = {};
let n = 0;
for (const g of GATES) { FIRST[g.id] = n + 1; n += g.floors; }
/** All the steps (LEVELS in shared/slime/config.ts). */
export const STEPS = n;
/** The step for a gate's floor (from 0); the guardian's floor belongs to the last step. */
export const stepOf = (gate, floor) => FIRST[gate] + Math.min(floor, GATES[gate - 1].floors - 1);
export const gateAt = (step) => GATES.find((g) => step <= lastStep(g.id))?.id ?? GATES.length;
export const lastStep = (gate) => FIRST[gate] + GATES[gate - 1].floors - 1;
export const gatesCleared = (level) => GATES.filter((g) => level >= lastStep(g.id)).map((g) => g.id);
/** 'open', 'tomorrow' (the next step, but today's new floors are used up) or 'locked'. `left` null: no limit. */
export function stepState(step, road) {
  if (step <= road.level) return 'open';
  if (step > road.level + 1) return 'locked';
  return road.left === null || road.left > 0 ? 'open' : 'tomorrow';
}
