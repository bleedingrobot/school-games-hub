/** Pretend pupils, for tuning the hills and checking they can be beaten (scripts/skijump-play.mjs). Nothing in the game uses them. */
import { createNoise1D, createRng } from './phys/shared';
import { Jump, type JumpHill, type JumpResult } from './jump';
import type { Help } from './tour';

export interface Pilot {
  /** How far off the jump is timed (s, spread), how late they see things (s), how far they aim off the zone (deg), how far off they tap Land (s), how often they forget to. */
  edge: number; late: number; off: number; land: number; forget: number;
  /** Never tilts at all. */
  still?: boolean;
}
export const PILOTS: Record<string, Pilot> = {
  first: { edge: 0.2, late: 0.55, off: 11, land: 0.35, forget: 0.2 },
  regular: { edge: 0.1, late: 0.35, off: 6, land: 0.2, forget: 0.05 },
  star: { edge: 0.04, late: 0.2, off: 2.5, land: 0.1, forget: 0 },
  still: { edge: 0.1, late: 0.35, off: 0, land: 0.2, forget: 0.05, still: true },
};

export function fly(hill: JumpHill, p: Pilot, seed: number, help: Help = {}): JumpResult & { seconds: number } {
  const rng = createRng(seed * 7919 + 13);
  const g = () => (rng.next() + rng.next() + rng.next() - 1.5) * 1.6;
  const wander = createNoise1D(seed + 99);
  const j = new Jump(hill, seed, help);
  const pressAt = p.edge * g(), landAt = 0.27 + p.land * g(), forgets = rng.next() < p.forget;
  let held = false, let_go = false, landed = false;
  const seen: number[] = [];
  const dt = 1 / 60;
  for (let i = 0; i < 60 * 240 && !j.result; i++) {
    const s = j.state;
    if (s.phase === 'inrun' && !held) { j.hold(true); held = true; }
    if (!let_go && s.trackS + s.speed * pressAt >= j.edgeS - 2.4) { if (s.trackS > j.edgeS - 12 || s.takeoffPending) { j.hold(false); let_go = true; } }
    if (s.phase === 'flight') {
      seen.push(j.zone);
      const z = seen[Math.max(0, seen.length - 1 - Math.round(p.late * 60))];
      if (!p.still) j.aim = z + wander.sample(j.playedS * 1.1) * p.off;
      const t = j.toGround();
      if (!landed && !forgets && t !== null && t <= Math.max(0.02, landAt) && seen.length > 20) { j.land(); landed = true; }
    }
    j.step(dt);
  }
  return { ...(j.result ?? { metres: 0, outcome: 'fall', steady: 0, edge: null }), seconds: j.playedS };
}
