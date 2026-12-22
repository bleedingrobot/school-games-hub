/**
 * What can happen in a Malina battle (docs/MALINA-PLAN.md): the state of one, and building, mending, swatting, bursts and
 * bumps. duo.ts runs the clock and the waves with it, and pilot.ts plays a hero with exactly the same acts a pupil has.
 */
import {
  BUILD_REACH, BURST, BUSH_R, DIZZY_SECS, FOES, HERO_R, HERO_SPEED, LEVEL_HIT, LEVEL_RANGE, MOST_FOES, SAFE_SECS, SELL_BACK, TEAM_BURST, TOOLS, TOP_LEVEL, TOWERS, TOWER_R, upCost,
  type FoeKind, type TowerKind,
} from './config';
import type { QuestionBreak } from '../duo/break';
import type { Seat } from '../duo/types';
import { along, far, groundOf, HALF_X, HALF_Z, random, type Ground } from './levels';

export interface Foe {
  /** 1 to 1295, not used by another one there now. */
  i: number;
  k: FoeKind;
  lane: number;
  /** Metres along its path. */
  d: number;
  hp: number;
  max: number;
  /** Until when (ms of play): slowed, stopped. */
  slow: number;
  stop: number;
  /** How much it is slowed. */
  by: number;
  /** Goes on hurting until, and how much a second. */
  burn: number;
  hot: number;
  /** When it next bites, stamps, calls and chills. */
  bite: number;
  stamp: number;
  call: number;
  chill: number;
  /** The pad it is gnawing at, or -1. */
  gnaw: number;
}
export interface Tower {
  k: TowerKind;
  l: 1 | 2 | 3;
  /** Out of 100. At 0 it is broken until a hero mends it to half. */
  hp: number;
  broken: boolean;
  /** Berries spent on it. */
  spent: number;
  ready: number;
  /** Shots so far, and what the last was aimed at. */
  shots: number;
  at: number;
  /** Frozen until. */
  cold: number;
}
export interface Hero {
  x: number; z: number; w: number;
  /** Goes up when the room moves the hero itself: the device starts again from there. */
  n: number;
  berries: number;
  hearts: number;
  /** Until when: dizzy, safe from bumps. */
  dizzy: number;
  help: number;
  safe: number;
  tool: number;
  swung: number;
  swings: number;
  power: number;
  bursts: number;
  burstAt: number;
  ready: boolean;
  /** Answering a question of their own choosing: nothing bumps them. */
  busy: boolean;
  moving: boolean;
  bot: { think: number; charge: number; to: [number, number] | null } | null;
}
export interface Zone { x: number; z: number; r: number; at: number }
export interface MalinaState {
  lv: number;
  seed: number;
  r: [number];
  /** Ms of play (it stops at a question stop). */
  t: number;
  /** The wave being fought or built for, from 1. */
  wave: number;
  /** Ms left to build, or 0 while a wave is on. */
  rest: number;
  /** When the wave began, and how many of each group are out. */
  from: number;
  out: number[];
  bush: number;
  foes: Foe[];
  next: number;
  towers: (Tower | null)[];
  heroes: [Hero, Hero];
  zones: Zone[];
  gold: number;
  teams: number;
  sent: number;
  /** The bush has been brought back once. */
  saved: boolean;
  ease: number;
  q: { why: 'start' | 'half' | 'save'; b: QuestionBreak } | null;
  end: { won: boolean; at: number } | null;
}

export const ground = (s: MalinaState): Ground => groundOf(s.lv);
export const newHero = (x: number, z: number, tool: number, berries: number): Hero => ({
  x, z, w: 0, n: 1, berries, hearts: 3, dizzy: 0, help: 0, safe: 0, tool, swung: -9999, swings: 0, power: 1, bursts: 0, burstAt: -99999, ready: false, busy: false, moving: false, bot: null,
});
/** Where the two heroes start: each side of the bush. */
export const homeOf = (g: Ground, seat: Seat): [number, number] => {
  const x = g.bush[0] + (seat ? 2.6 : -2.6);
  return [x, g.bush[1] + (g.bush[1] > 0 ? -1.6 : 1.6)];
};

export const placeOf = (g: Ground, f: Foe) => along(g.lanes[f.lane], f.d);
/** Where a nibbler stops to eat. */
export const endOf = (g: Ground, f: Foe) => g.lanes[f.lane].len - BUSH_R - FOES[f.k].r * 0.6;

/** Keeps a hero in the garden and out of the bush and the towers. Runs on the pupil's device too. */
export function settle(g: Ground, built: (pad: number) => boolean, x: number, z: number): [number, number] {
  let [px, pz] = [Math.max(-HALF_X + 0.6, Math.min(HALF_X - 0.6, x)), Math.max(-HALF_Z + 0.6, Math.min(HALF_Z - 0.6, z))];
  const out = (cx: number, cz: number, r: number) => {
    const d = far(px, pz, cx, cz);
    if (d >= r) return;
    if (d < 0.001) {
      px = cx + r;
      return;
    }
    px = cx + ((px - cx) / d) * r;
    pz = cz + ((pz - cz) / d) * r;
  };
  out(g.bush[0], g.bush[1], BUSH_R + HERO_R);
  g.pads.forEach((p, i) => built(i) && out(p[0], p[1], TOWER_R + HERO_R));
  return [px, pz];
}
/** One step towards a direction (a stick, at most 1 long). */
export function stepHero(g: Ground, built: (pad: number) => boolean, x: number, z: number, dx: number, dz: number, ms: number): [number, number] {
  const k = (HERO_SPEED * ms) / 1000;
  return settle(g, built, x + dx * k, z + dz * k);
}

// ------------------------------------------------------------ nibblers

export function spawn(s: MalinaState, k: FoeKind, lane: number, d: number, health: number) {
  if (s.foes.length >= MOST_FOES && !FOES[k].boss) return false;
  do s.next = (s.next % 1295) + 1; while (s.foes.some((f) => f.i === s.next));
  const max = FOES[k].hp * health * (1 - s.ease);
  const soon = (every: number | undefined) => (every ? s.t + every * 600 : Infinity);
  s.foes.push({
    i: s.next, k, lane, d, hp: max, max, slow: 0, stop: 0, by: 0, burn: 0, hot: 0, bite: 0,
    stamp: FOES[k].stamp ? soon(FOES[k].stamp?.[0]) : 0, call: FOES[k].calls ? soon(FOES[k].calls?.[0]) : 0, chill: FOES[k].chills ? soon(FOES[k].chills?.[0]) : 0, gnaw: -1,
  });
  return true;
}

export function hurt(s: MalinaState, f: Foe, hit: number) {
  if (f.hp <= 0) return;
  f.hp -= hit;
  if (f.hp > 0) return;
  s.sent++;
  for (const h of s.heroes) h.berries += FOES[f.k].pay;
  if (f.k === 'gold') s.gold++;
  if (f.k === 'jelly') for (const back of [0.4, -0.5]) spawn(s, 'blob', f.lane, Math.max(0, f.d + back), f.max / FOES.jelly.hp / (1 - s.ease));
}
const push = (f: Foe, by: number) => {
  if (!FOES[f.k].boss) f.d = Math.max(0, f.d - by * (FOES[f.k].cost > 7 ? 0.5 : 1));
};
const hold = (s: MalinaState, f: Foe, secs: number) => {
  f.stop = Math.max(f.stop, s.t + secs * (FOES[f.k].boss ? 350 : 1000));
};
const chillFoe = (s: MalinaState, f: Foe, by: number, secs: number) => {
  f.by = s.t < f.slow ? Math.max(f.by, by) : by;
  if (FOES[f.k].boss) f.by = Math.min(f.by, 0.25);
  f.slow = Math.max(f.slow, s.t + secs * 1000);
};
const near = (s: MalinaState, x: number, z: number, r: number, air = true) => {
  const g = ground(s);
  return s.foes.flatMap((f) => {
    if (f.hp <= 0 || (!air && FOES[f.k].flies)) return [];
    const p = placeOf(g, f);
    const d = far(p.x, p.z, x, z) - FOES[f.k].r * 0.6;
    return d <= r ? [{ f, d, x: p.x, z: p.z }] : [];
  });
};

// ------------------------------------------------------------ towers

export const reachOf = (k: TowerKind, l: number) => TOWERS[k].range + LEVEL_RANGE[l - 1];

export function shoot(s: MalinaState, pad: number, tw: Tower) {
  if (tw.broken || s.t < tw.ready || s.t < tw.cold) return;
  const rule = TOWERS[tw.k];
  const [x, z] = ground(s).pads[pad];
  // Whoever is furthest along first.
  const there = near(s, x, z, reachOf(tw.k, tw.l), rule.air).sort((a, b) => togo(s, a.f) - togo(s, b.f) || a.f.i - b.f.i);
  if (!there.length) return;
  const first = there[0];
  tw.ready = s.t + rule.every * 1000;
  tw.shots = (tw.shots + 1) % 36;
  tw.at = first.f.i;
  let hit = rule.hit * LEVEL_HIT[tw.l - 1];
  const targets = rule.splash ? near(s, first.x, first.z, rule.splash + (tw.l - 1) * 0.35, rule.air) : there.slice(0, (rule.many ?? 1) + (rule.many ? (tw.l - 1) * 2 : 0));
  targets.forEach(({ f }, n) => {
    if (tw.k === 'storm' && n) hit *= 0.88;
    if (rule.slow) chillFoe(s, f, rule.slow[0] + (tw.l - 1) * 0.08, rule.slow[1]);
    if (rule.burn) {
      f.hot = rule.burn[0] * LEVEL_HIT[tw.l - 1];
      f.burn = s.t + rule.burn[1] * 1000;
    }
    hurt(s, f, hit * (rule.cracks ? 1 : FOES[f.k].shell ?? 1));
  });
}
/** Metres a nibbler still has to go. */
export const togo = (s: MalinaState, f: Foe) => ground(s).lanes[f.lane].len - f.d;

const reaches = (s: MalinaState, h: Hero, pad: number) => {
  const p = ground(s).pads[pad];
  return !!p && s.t >= h.dizzy && far(p[0], p[1], h.x, h.z) <= BUILD_REACH;
};
export function build(s: MalinaState, h: Hero, pad: number, k: TowerKind): boolean {
  if (!reaches(s, h, pad) || s.towers[pad] || !ground(s).towers.includes(k) || h.berries < TOWERS[k].cost) return false;
  h.berries -= TOWERS[k].cost;
  s.towers[pad] = { k, l: 1, hp: 100, broken: false, spent: TOWERS[k].cost, ready: s.t + 300, shots: 0, at: 0, cold: 0 };
  // Nobody is left standing inside it.
  for (const o of s.heroes) {
    const [x, z] = settle(ground(s), (i) => !!s.towers[i], o.x, o.z);
    if (o.bot) [o.x, o.z] = [x, z];
  }
  return true;
}
export function upgrade(s: MalinaState, h: Hero, pad: number): boolean {
  const tw = s.towers[pad];
  if (!tw || !reaches(s, h, pad) || tw.l >= TOP_LEVEL || tw.broken) return false;
  const cost = upCost(tw.k, tw.l + 1);
  if (h.berries < cost) return false;
  h.berries -= cost;
  tw.spent += cost;
  tw.l = (tw.l + 1) as 2 | 3;
  tw.hp = 100;
  return true;
}
export function sell(s: MalinaState, h: Hero, pad: number): boolean {
  const tw = s.towers[pad];
  if (!tw || !reaches(s, h, pad)) return false;
  h.berries += Math.round(tw.spent * SELL_BACK);
  s.towers[pad] = null;
  return true;
}

// ------------------------------------------------------------ heroes

export function swat(s: MalinaState, h: Hero): boolean {
  const tool = TOOLS[h.tool];
  if (s.t < h.dizzy || s.t - h.swung < tool.every * 1000 - 60) return false;
  h.swung = s.t;
  h.swings = (h.swings + 1) % 100;
  const there = near(s, h.x, h.z, tool.reach).sort((a, b) => a.d - b.d || a.f.i - b.f.i);
  if (!there.length) return true;
  const hits = tool.splash ? near(s, there[0].x, there[0].z, tool.splash) : there.slice(0, tool.many);
  h.w = Math.atan2(there[0].x - h.x, there[0].z - h.z);
  for (const { f } of hits) {
    if (tool.push) push(f, tool.push);
    if (tool.stun) hold(s, f, tool.stun);
    if (tool.slow) chillFoe(s, f, 0.5, tool.slow);
    hurt(s, f, tool.hit);
  }
  return true;
}

export function burst(s: MalinaState, seat: Seat): boolean {
  const h = s.heroes[seat];
  const friend = s.heroes[seat ? 0 : 1];
  if (h.power < 1 || s.t < h.dizzy) return false;
  h.power--;
  h.bursts = (h.bursts + 1) % 100;
  if (s.t - friend.burstAt < TEAM_BURST.secs * 1000) {
    // The second one so soon after the first: over the whole garden.
    friend.burstAt = h.burstAt = -99999;
    s.teams++;
    s.bush = Math.min(100, s.bush + TEAM_BURST.heal);
    for (const f of [...s.foes]) {
      hold(s, f, TEAM_BURST.stun);
      hurt(s, f, TEAM_BURST.hit);
    }
    return true;
  }
  h.burstAt = s.t;
  for (const { f } of near(s, h.x, h.z, BURST.reach)) {
    push(f, 1.2);
    hold(s, f, BURST.stun);
    hurt(s, f, BURST.hit);
  }
  return true;
}

export function bump(s: MalinaState, h: Hero) {
  if (s.t < h.safe || s.t < h.dizzy || h.busy) return;
  h.hearts--;
  h.safe = s.t + SAFE_SECS * 1000;
  if (h.hearts > 0) return;
  h.dizzy = s.t + DIZZY_SECS * 1000;
  h.help = 0;
}
export const roll = (s: MalinaState) => random(s.r);
