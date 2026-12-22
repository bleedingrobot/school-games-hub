/**
 * The 30 levels of Magnet Mates, in five worlds, and Mate Rush (docs/MATES-PLAN.md). Each level is a row of stages from
 * build.ts, with a question gate in the middle; the stage kinds arrive one or two at a time, and each world ends in a big one.
 */
import { Builder, type Kind, type StageSpec } from './build';
import type { Level } from './types';

export const WORLDS = ['Toy Meadow', 'Cloud Harbour', 'Frost Works', 'Lava Foundry', 'Moon Yard'] as const;
/** The level number of a Mate Rush. */
export const RUSH = 0;

export interface LevelSpec {
  name: string;
  stages: StageSpec[];
  /** Seconds for the fast star. */
  par: number;
}

const s = (kind: Kind, lead: 0 | 1 = 0, n = 3, hard = 0, gap?: number): StageSpec => ({ kind, lead, n, hard, ...(gap ? { gap } : {}) });

export const LEVELS: LevelSpec[] = [
  // ---- Toy Meadow
  { name: 'First Steps', par: 60, stages: [s('hops', 0, 2, 0, 2.4), s('bridge', 0, 0), s('door', 0), s('bridge', 1, 1)] },
  { name: 'Magnet School', par: 60, stages: [s('hops', 0, 3, 0, 2.8), s('swing', 0, 1), s('door', 0, 0, 1), s('swing', 0, 2)] },
  { name: 'Take Turns', par: 65, stages: [s('leap', 0, 1), s('hops', 0, 3, 1, 3), s('bridge', 1, 2), s('leap', 1, 2)] },
  { name: 'Bounce House', par: 70, stages: [s('drums', 0, 1), s('door', 0, 0, 1), s('drums', 0, 2), s('leap', 0, 2), s('hops', 0, 3, 1, 3.2)] },
  { name: 'Reach for Me', par: 60, stages: [s('swing', 0, 2), s('pull', 0, 2), s('bridge', 0, 2), s('pull', 1, 2), s('drums', 0, 2)] },
  { name: 'The Toy Tower', par: 140, stages: [s('hops', 0, 4, 1, 3), s('saw', 0), s('leap', 1, 2), s('door', 0, 0, 1), s('saw', 1), s('swing', 0, 3)] },
  // ---- Cloud Harbour
  { name: 'Up, Up, Up', par: 95, stages: [s('fan', 0, 1), s('slide', 0, 2), s('swing', 0, 3), s('fan', 1, 2), s('bridge', 0, 3), s('hops', 0, 4, 1, 3.4)] },
  { name: 'Ferry Friends', par: 125, stages: [s('rafts', 0, 1), s('door', 0, 0, 1), s('hops', 0, 3, 1, 3.4), s('rafts', 1, 2), s('pull', 1, 3), s('drums', 0, 2)] },
  { name: 'Cannon Coast', par: 85, stages: [s('cannon', 0, 2), s('slide', 0, 3), s('bridge', 1, 3), s('cannon', 0, 4), s('leap', 0, 2), s('cannon', 0, 2, 1), s('pull', 0, 3)] },
  { name: 'Battery Bay', par: 135, stages: [s('battery', 0), s('hops', 0, 4, 1, 3.2), s('rafts', 0, 1), s('fan', 0, 3), s('bridge', 0, 3), s('battery', 0, 0, 1)] },
  { name: 'Quick, Quick!', par: 115, stages: [s('sprint', 0, 1), s('drums', 0, 2), s('leap', 1, 2), s('sprint', 1, 2), s('swing', 0, 3), s('slide', 0, 3, 1)] },
  { name: 'Storm Pier', par: 180, stages: [s('cannon', 0, 2, 1), s('saw', 0), s('battery', 0, 0, 1), s('sprint', 0, 2), s('fan', 1, 3), s('rafts', 0, 2)] },
  // ---- Frost Works
  { name: 'Slippery Sam', par: 105, stages: [s('ice', 0, 2), s('swing', 0, 3), s('belt', 0, 0), s('ice', 0, 3, 0, 3.4), s('belt', 1, 2), s('fan', 0, 3), s('ice', 0, 4, 0, 3.6)] },
  { name: 'Hidden Path', par: 110, stages: [s('glow', 0, 0), s('drums', 0, 2), s('ice', 0, 2, 0, 3.2), s('glow', 1, 2), s('pull', 1, 3), s('hammers', 0, 2)] },
  { name: 'Hammer Hall', par: 90, stages: [s('hammers', 0, 2), s('guard', 0, 2), s('ice', 0, 3, 0, 3.4), s('belt', 0, 2), s('guard', 1, 3), s('hammers', 0, 3)] },
  { name: 'Crumble Creek', par: 120, stages: [s('crumble', 0, 3), s('belt', 0, 2), s('glow', 0, 1), s('crumble', 0, 4, 0, 3.2), s('leap', 1, 3), s('fan', 1, 4)] },
  { name: 'Swap Shop', par: 140, stages: [s('swap', 0, 2), s('hammers', 0, 3), s('ice', 0, 3, 0, 3.4), s('swap', 1, 3), s('pull', 0, 3), s('crumble', 0, 4, 0, 3.2)] },
  { name: 'The Ice Machine', par: 120, stages: [s('belt', 0, 3), s('crumble', 0, 4, 0, 3.2), s('guard', 0, 3), s('swap', 1, 2), s('glow', 0, 3), s('cannon', 0, 2, 1)] },
  // ---- Lava Foundry
  { name: 'Hot Feet', par: 115, stages: [s('lava', 0, 0), s('leap', 0, 2), s('pistons', 0, 2), s('bridge', 0, 4), s('drums', 0, 3), s('lava', 0, 2)] },
  { name: 'Beat Street', par: 135, stages: [s('beat', 0, 3), s('bridge', 1, 4), s('sprint', 0, 2), s('beat', 0, 4, 1), s('battery', 0, 0, 1), s('drums', 0, 3)] },
  { name: 'Piston Alley', par: 145, stages: [s('pistons', 0, 3), s('beat', 0, 3), s('guard', 1, 3), s('rafts', 1, 2), s('pistons', 0, 4, 1), s('lava', 0, 3)] },
  { name: 'Secret Dance', par: 175, stages: [s('dance', 0, 1), s('slide', 0, 3, 1), s('lava', 0, 2), s('dance', 0, 3), s('swap', 0, 3), s('sprint', 1, 3)] },
  { name: 'Spin Cycle', par: 95, stages: [s('spinner', 0, 2), s('beat', 0, 4, 1), s('belt', 1, 3), s('spinner', 0, 4), s('saw', 1)] },
  { name: 'Volcano Heart', par: 140, stages: [s('pistons', 0, 3, 1), s('dance', 0, 2), s('lava', 0, 3), s('battery', 0, 0, 1), s('spinner', 0, 2, 1), s('lava', 0, 4, 1)] },
  // ---- Moon Yard
  { name: 'Moon Hop', par: 205, stages: [s('moon', 0, 2), s('swap', 0, 3), s('fan', 0, 3), s('moon', 0, 3), s('cannon', 0, 2, 1), s('leap', 0, 3), s('moon', 0, 3, 0, 4)] },
  { name: 'Magnet Highway', par: 125, stages: [s('swing', 0, 4), s('fan', 1, 4), s('pull', 0, 3), s('cannon', 0, 4, 1), s('drums', 0, 3), s('pull', 1, 3), s('swing', 0, 5), s('leap', 1, 3)] },
  { name: 'Lights Out', par: 200, stages: [s('glow', 0, 3), s('swap', 1, 3), s('moon', 0, 3), s('glow', 1, 5), s('sprint', 0, 3, 1)] },
  { name: 'Robot Disco', par: 150, stages: [s('dance', 0, 3), s('beat', 0, 5, 1), s('rafts', 0, 2), s('spinner', 0, 4, 1), s('dance', 0, 5), s('hammers', 0, 4, 1)] },
  { name: 'Mission Control', par: 215, stages: [s('battery', 0, 0, 1), s('crumble', 0, 5, 0, 3.4), s('rafts', 0, 3), s('guard', 0, 4), s('saw', 0), s('moon', 0, 3)] },
  { name: 'Grand Finale', par: 225, stages: [s('hops', 0, 4, 2, 3.4), s('leap', 0, 3), s('swing', 0, 3), s('swap', 1, 4), s('dance', 0, 4), s('saw', 1), s('lava', 0, 4, 1), s('pull', 0, 3)] },
];

/** The stages a Mate Rush draws from: easy ones first, then anything. */
const EASY: StageSpec[] = [s('hops', 0, 3, 0, 2.8), s('bridge', 0, 1), s('door', 0), s('swing', 0, 2), s('drums', 0, 1), s('leap', 0, 1), s('ice', 0, 2), s('pull', 0, 2)];
const MORE: StageSpec[] = [
  s('hops', 0, 4, 1, 3.2), s('slide', 0, 2), s('crumble', 0, 3), s('beat', 0, 3), s('moon', 0, 2), s('hammers', 0, 2), s('pistons', 0, 3), s('spinner', 0, 2), s('bridge', 0, 3),
  s('belt', 0, 1), s('glow', 0, 1), s('guard', 0, 2), s('leap', 0, 2), s('rafts', 0, 1), s('door', 0, 0, 1), s('swing', 0, 3), s('cannon', 0, 2), s('saw', 0), s('fan', 0, 2),
  s('sprint', 0, 1), s('swap', 0, 2), s('lava', 0, 1), s('battery', 0), s('dance', 0, 1), s('drums', 0, 2), s('pull', 0, 3),
];
export const RUSH_STAGES = 36;
/** A question gate this often in a Mate Rush. */
const RUSH_GATE = 4;

export function levelFor(lv: number, seed: number): Level {
  if (lv !== RUSH) {
    const spec = LEVELS[lv - 1] ?? LEVELS[0];
    const b = new Builder(spec.name, Math.floor((lv - 1) / 6), lv);
    const mid = Math.ceil(spec.stages.length / 2);
    spec.stages.forEach((x, i) => b.stage(x, i + 1 === mid));
    return b.done();
  }
  const b = new Builder('Mate Rush', seed % WORLDS.length, seed, true);
  const last: Kind[] = [];
  for (let i = 0; i < RUSH_STAGES; i++) {
    const from = i < 4 ? EASY : MORE;
    let pick = from[Math.floor(b.next() * from.length)];
    while (last.includes(pick.kind)) pick = from[Math.floor(b.next() * from.length)];
    last.push(pick.kind);
    if (last.length > 5) last.shift();
    b.stage({ ...pick, lead: b.next() < 0.5 ? 0 : 1 }, (i + 1) % RUSH_GATE === 0 && i + 1 < RUSH_STAGES);
  }
  return b.done();
}

/** One star to finish, one for all the golden bolts, one for finishing inside the time. */
export const starsFor = (lv: number, bolts: number, ms: number): number => 1 + (bolts >= 3 ? 1 : 0) + (ms <= LEVELS[lv - 1].par * 1000 ? 1 : 0);
