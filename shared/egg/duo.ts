/**
 * Egg Attack's rules for the live match room (docs/EGG-PLAN.md, docs/game-guide/12-two-player-live.md). Two pupils are T-rexes on
 * the same team: guard the egg or feed the baby, then beat the boss together. Both answer their own ladder questions at once
 * before play and again before the boss (every few waves in the Egg Watch): one right is a bubble that soaks up hits, both right
 * a Mega Roar too, and every right answer cheers the baby up.
 *
 * Slow wifi: a pupil's device moves its own T-rex and says where it is and which moment it is showing. A hit on that pupil is
 * judged at that moment (sim.ts judge), so a jump they see is a jump, up to LAG_STEPS behind the room.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import { partner } from './brain';
import { BABY, COUNT_MS, DINOS, DONE_MS, G, KINDS, LAG_STEPS, LOST_MS, NESTS, SET_MS, SOFTEST, STEP_MS, rexOf, type RexId } from './config';
import { bite, clamp, giveBubble, hatOf, judge, megaRoar, newWorld, next, say, startBoss, step, type EggEvent, type World } from './sim';

/** break: the questions. set: both closing their last one. count: get ready. play. done: hooray (or a cuddle), then the end. */
export type Phase = 'break' | 'set' | 'count' | 'play' | 'done';
/** `say`: this pupil picks the nest (the next one, after a round with a friend). */
export interface EggPick { rex: RexId; hat: string; nest: number; soft: number; say: boolean }
export interface EggState {
  w: World;
  phase: Phase;
  ms: number;
  /** Which question break this is (1, 2, …). */
  round: number;
  pause: QuestionBreak | null;
  ready: [boolean, boolean];
  computer: [boolean, boolean];
  /** The boss comes after this break. */
  bossNext: boolean;
  left: number;
  won: boolean;
  over: boolean;
}
export interface EggView {
  t: number;
  p: Phase;
  n: number;
  /** The nest (-1: the Egg Watch), how happy the baby is, meals or steps so far and needed. */
  k: number;
  h: number;
  g: [number, number];
  /** Boss next, or beaten: the baby's look goes up at the end. */
  z: 0 | 1 | 2;
  /** Me: fix, kick, its speed, and the moment. */
  m: [number, number, number];
  /** Both T-rexes: x, y, facing with speed, bits, health %, food carried (-1 none), bubble hits, roars. */
  r: [number, number, number, number, number, number, number, number][];
  /** Creatures: id, kind, x, y, bits, health %. */
  d: [number, number, number, number, number, number][];
  f: [number, number, number, number][];
  s: [number, number, number, number][];
  /** The boss: % left (-1 on its way), its side. */
  b: [number, number] | null;
  /** A raid is coming from this side (0 none). */
  a: number;
  /** Waves beaten in the Egg Watch. */
  v: number;
  e: EggEvent[];
  q: [number, number, number] | null;
}
export const REX_BITS = { left: 1, down: 2, stun: 4, slow: 8, safe: 16, ai: 32, roar: 64, bite: 128 } as const;
/** Bits of a creature: 1 facing left, then 2 bits of what it is doing, 2 of its pose, then these. */
export const BEAST_BITS = { warn: 32, dizzy: 64, lead: 128, hidden: 256, raid: 512, open: 1024, hurt: 2048 } as const;

/** How often the computer gets its own questions right. */
const GOOD = 0.7;
const NEST_VIEW = 620;

/** What a match is about, made safe: a nest and how softly it plays, or the Egg Watch. */
export function readSetup(raw: unknown): { nest: number; soft: number } {
  const o = (raw && typeof raw === 'object' ? raw : {}) as { nest?: unknown; soft?: unknown };
  const whole = (x: unknown, lo: number, hi: number, or: number) => (Number.isInteger(x) && (x as number) >= lo && (x as number) <= hi ? (x as number) : or);
  return { nest: whole(o.nest, -1, NESTS.length - 1, 0), soft: whole(o.soft, 0, SOFTEST, 0) };
}

const pause = (s: EggState) => {
  s.pause = newBreak([s.computer[0] ? GOOD : null, s.computer[1] ? GOOD : null]);
  s.phase = 'break';
  s.round++;
  s.ms = 0;
  s.ready = [s.computer[0], s.computer[1]];
};
function reward(s: EggState) {
  const b = s.pause as QuestionBreak;
  for (const seat of [0, 1] as const) {
    const p = s.w.players[seat];
    const got = breakWon(b, seat);
    if (got >= 2) giveBubble(p);
    if (got >= 3) p.roars = Math.min(2, p.roars + 1);
    s.w.happy = Math.min(BABY.happy, s.w.happy + 4 * b.right[seat]);
    p.hp = p.max;
  }
  s.pause = null;
}

export const egg: DuoRules<EggState> = {
  id: 'egg',
  tickMs: 50,
  maxMessage: 200,
  readPick(raw, _seat, setup): EggPick {
    const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<EggPick>;
    const say = p.say === true;
    return { rex: rexOf(p.rex).id, hat: hatOf(p.hat), ...readSetup(say ? p : setup), say };
  },
  start({ seed, bots, picks }) {
    const [a, b] = picks as [EggPick, EggPick];
    // The first seat says which nest, or the other one if the first has gone.
    const { nest, soft } = b.say && (!a.say || bots[0]) ? b : a;
    const s: EggState = { w: newWorld(nest, soft, seed, [a.rex, b.rex], [...bots]), phase: 'break', ms: 0, round: 0, pause: null, ready: [false, false], computer: [...bots], bossNext: false, left: 0, won: false, over: false };
    // Against nobody it is only a warm-up partner: it takes a type the pupil isn't using.
    if (bots[1] && !bots[0]) {
      const other = rexOf(a.rex === 'rex' ? 'dash' : 'rex');
      Object.assign(s.w.players[1], { type: other.id, hp: other.hp, max: other.hp });
    }
    pause(s);
    return s;
  },
  input(s, seat, raw) {
    if (raw === 'skip') {
      if (s.pause) breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (raw === 'go') {
      if (s.phase === 'set') s.ready[seat] = true;
      return;
    }
    if (s.phase !== 'play' || !raw || typeof raw !== 'object' || s.computer[seat]) return;
    const m = raw as { x?: unknown; y?: unknown; v?: unknown; t?: unknown; n?: unknown; b?: unknown; r?: unknown; j?: unknown };
    if (![m.x, m.y, m.v, m.t, m.n].every((x) => typeof x === 'number' && Number.isFinite(x))) return;
    const [x, y, v, t, n] = [m.x, m.y, m.v, m.t, m.n] as number[];
    const p = s.w.players[seat];
    if (n !== p.fix || p.down > 0) return;
    const w = s.w;
    const to = clamp(x, -w.half + 20, w.half - 20);
    const by = clamp(to - p.x, -p.budget, p.budget);
    p.budget -= Math.abs(by);
    p.heard = w.t;
    p.face = v < 0 || Object.is(v, -0) ? -1 : 1;
    // 0.01 and -0.01 stand still, facing that way.
    p.vx = Math.abs(v) < 0.1 ? 0 : clamp(v, -5, 5);
    const high = clamp(y, G - 96, G);
    if (high < G && p.y >= G) say(w, 'jump', to, G, seat);
    p.x += by;
    p.y = high;
    const seen = Math.round(clamp(t, p.seen, w.t));
    judge(w, seat, seen, p.x, p.y);
    if (m.r === 1) megaRoar(w, seat);
    if (m.b === 1) bite(w, seat, Math.min(LAG_STEPS, w.t - seen) + 2);
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b);
  },
  computer(s, seat, on) {
    s.computer[seat] = on;
    const p = s.w.players[seat];
    p.ai = on;
    p.fix++;
    p.budget = 0;
    [p.seen, p.sx, p.sy, p.heard] = [s.w.t, p.x, p.y, s.w.t];
    if (on) s.ready[seat] = true;
    if (s.pause) breakComputer(s.pause, seat, on ? GOOD : null);
  },
  tick(s, ms) {
    if (s.over) return;
    s.ms += ms;
    if (s.phase === 'break') {
      const b = s.pause as QuestionBreak;
      // The computer partner never keeps a pupil waiting: it has finished by the time they have.
      for (const seat of [0, 1] as const) {
        const c = b.computer[seat];
        if (c && !s.computer[seat ? 0 : 1] && b.answered[seat ? 0 : 1] >= BREAK.each) c.at = Math.min(c.at, b.ms);
      }
      if (!breakTick(b, ms, () => next(s.w))) return;
      s.phase = 'set';
      s.ms = 0;
      return;
    }
    if (s.phase === 'set') {
      if (!(s.ready[0] && s.ready[1]) && s.ms < SET_MS) return;
      reward(s);
      s.phase = 'count';
      s.ms = 0;
      for (const p of s.w.players) [p.heard, p.budget] = [s.w.t, 0];
      return;
    }
    if (s.phase === 'count') {
      if (s.ms < COUNT_MS) return;
      s.phase = 'play';
      s.ms = 0;
      if (s.bossNext) startBoss(s.w);
      return;
    }
    if (s.phase === 'done') {
      if (s.ms >= (s.won ? DONE_MS : LOST_MS)) s.over = true;
      return;
    }
    for (s.left += ms; s.left >= STEP_MS; s.left -= STEP_MS) {
      const now = step(s.w, partner);
      if (!now) continue;
      if (now === 'boss') s.bossNext = true;
      if (now === 'boss' || now === 'break') pause(s);
      else {
        s.phase = 'done';
        s.ms = 0;
        s.won = now === 'won';
        say(s.w, 'bossout', 0, G, s.won ? 1 : 0);
      }
      return;
    }
  },
  view(s, seat): EggView {
    const w = s.w;
    const me = w.players[seat];
    const near = (x: number) => Math.abs(x - me.x) < NEST_VIEW;
    return {
      t: w.t, p: s.phase, n: s.round, k: w.nest, h: Math.ceil(w.happy), g: [w.got, w.need], z: s.phase === 'done' ? (s.won ? 2 : 0) : s.bossNext ? 1 : 0,
      m: [me.fix, me.kick, me.kvx],
      r: w.players.map((p) => [
        Math.round(p.x), Math.round(p.y), Math.round(p.vx * 10),
        (p.face < 0 ? REX_BITS.left : 0) | (p.down > 0 ? REX_BITS.down : 0) | (p.stun > 0 ? REX_BITS.stun : 0) | (p.slow > 0 ? REX_BITS.slow : 0) | (p.safe > 0 ? REX_BITS.safe : 0)
          | (p.ai ? REX_BITS.ai : 0) | (p.roaring > 0 ? REX_BITS.roar : 0) | (p.bite > 0 ? REX_BITS.bite : 0),
        Math.ceil((p.hp / p.max) * 100), p.carry, p.bubble, p.roars,
      ]),
      d: w.beasts.filter((b) => near(b.x)).map((b) => [
        b.id, KINDS.indexOf(b.kind), Math.round(b.x), Math.round(b.y),
        (b.face < 0 ? 1 : 0) | (b.st << 1) | (b.pose << 3) | (b.atk === 'wind' ? BEAST_BITS.warn : 0) | (b.atk === 'dizzy' && b.left > 12 ? BEAST_BITS.dizzy : 0) | (b.lead ? BEAST_BITS.lead : 0)
          | (b.hidden ? BEAST_BITS.hidden : 0) | (b.raid ? BEAST_BITS.raid : 0) | (b.lead && (b.atk === 'rest' || b.atk === 'dizzy') ? BEAST_BITS.open : 0) | (b.hurt > 8 ? BEAST_BITS.hurt : 0),
        DINOS[b.kind].role === 'hazard' ? 100 : Math.max(1, Math.ceil((b.hp / b.max) * 100)),
      ]),
      f: w.foods.filter((f) => near(f.x)).map((f) => [f.id, f.x, Math.round(f.y), f.tier]),
      s: w.spits.filter((o) => near(o.x)).map((o) => [o.id, Math.round(o.x), Math.round(o.y), o.vx > 0 ? 1 : -1]),
      b: w.boss ? [w.boss.warn > 0 ? -1 : Math.ceil((w.boss.hp / Math.max(1, w.boss.max)) * 100), w.boss.side] : null,
      a: w.raidWarn > 0 ? w.raidSide : 0, v: w.wave, e: w.events.filter((e) => near(e.e[2]) || e.e[1] === 'baby').slice(-12).map((e) => e.e),
      q: s.pause && s.phase === 'break' ? [s.pause.answered[seat], s.pause.answered[seat ? 0 : 1] >= BREAK.each ? 1 : 0, Math.floor(s.pause.ms / 1000) * 1000] : null,
    };
  },
  over(s) {
    if (!s.over) return null;
    const w = s.w;
    const mine = (seat: Seat) => {
      const p = w.players[seat];
      return { won: s.won ? 1 : 0, fed: p.fed, shooed: p.shooed, downs: p.downs };
    };
    const best = { low: Math.ceil(w.low), waves: w.wave };
    return { winner: null, add: [mine(0), mine(1)], best: [{ ...best }, { ...best }], ...(s.won ? { least: [{ secs: Math.round(w.t / 60) }, { secs: Math.round(w.t / 60) }] } : {}) };
  },
};
export default egg;
