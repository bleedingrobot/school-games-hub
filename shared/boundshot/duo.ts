/**
 * Boundshot's rules for the live match room (docs/BOUNDSHOT-PLAN.md, docs/game-guide/12-two-player-live.md). Two tanks on a
 * bumpy field aim at the same moment; when both are ready (or time is up) both shots fly together. A question break for both
 * comes first and after every three volleys, and is the only way to win ⚡ power for Trick Shots, Haymakers and patches.
 * Against the computer it is one of the Boom Road's battles, or Hill King: rivals one after another.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import {
  AIM_MS, BATTLES, BIGGER_FROM, COST, EASE, EASE_MOST, FIELD_W, HILL_HEAL, HILL_NAMES, HURRY_MS, KO_MS, LAST_VOLLEY, MAX_CHARGE, PAINTS, PATCH_COST,
  PATCH_HP, PLACES, SETTLE_MS, STAND_IN, TANKS, VOLLEYS_A_BREAK,
} from './config';
import { bestShot, launch, makeGround, newWind, packGround, rollTo, Volley, type Fired, type Two, type VolleyStart } from './field';

export interface Pick { tank: number; paint: number }
/** What a match is about: a friend's (a place, or null for any), a Boom Road battle, or Hill King. */
export type Setup = { mode: 'friend'; place: number | null } | { mode: 'road'; battle: number; ease: number } | { mode: 'hill' };

interface Gun {
  tank: number;
  paint: number;
  size: number;
  hp: number;
  max: number;
  charge: number;
  /** Where it is, and where this volley's rolling started. */
  x: number;
  from: number;
  angle: number;
  power: number;
  /** Ready: the shot that will fly. */
  ready: { slot: 0 | 1 | 2; power: number } | null;
  patched: boolean;
  /** The computer: how good it is, and when it will be ready (ms into the aiming). Null for a pupil. */
  bot: { skill: number; at: number } | null;
}

export interface BoundState {
  setup: Setup;
  random: number;
  place: number;
  ground: number[];
  wind: number;
  volley: number;
  /** Volleys since the last break. */
  since: number;
  phase: 'ask' | 'aim' | 'fly' | 'over';
  ms: number;
  /** How long this part lasts (aim, fly). */
  lasts: number;
  ask: QuestionBreak | null;
  guns: Two<Gun>;
  fired: Two<Fired | null>;
  /** Hill King: rivals beaten, and this rival's name. */
  beaten: number;
  rival: string | null;
  tally: { direct: Two<number>; hit: Two<number>; far: Two<number>; clash: number };
  winner: Seat | null;
  why: 'ko' | 'both' | 'time';
}

/** What a device draws from. */
export interface BoundView {
  /** Volley number, place, wind. */
  n: number;
  pl: number;
  w: number;
  ph: BoundState['phase'];
  /** Whole seconds left to aim, or gone by in a break or a flight. */
  s: number;
  g: string;
  /** For each seat: tank, paint, x, health, most health, barrel, ready, size (tenths), where its rolling started. */
  t: Two<[number, number, number, number, number, number, 0 | 1, number, number]>;
  /** My power, whether I patched this volley, and my shot if I'm ready. */
  c: number;
  h: 0 | 1;
  /** In a break: answers so far (mine, theirs). */
  a?: Two<number>;
  /** In a flight: each seat's shot. */
  f?: Two<[number, number, number, number, number, number] | 0>;
  /** Hill King. */
  k?: number;
  r?: string;
  /** Won by: a knock-out, both at once, or more health at the last volley. */
  y?: BoundState['why'];
}

const next = (s: BoundState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const whole = (v: unknown, a: number, b: number): number | null => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : null);

export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (r.mode === 'road') return { mode: 'road', battle: whole(r.battle, 0, BATTLES.length - 1) ?? 0, ease: whole(r.ease, 0, EASE_MOST) ?? 0 };
  if (r.mode === 'hill') return { mode: 'hill' };
  return { mode: 'friend', place: r.place === null || r.place === undefined ? null : whole(r.place, 0, PLACES.length - 1) };
}
export const readPick = (raw: unknown): Pick => {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return { tank: whole(r.tank, 0, TANKS.length - 1) ?? 0, paint: whole(r.paint, 0, PAINTS.length - 1) ?? 0 };
};

/** How often a computer player gets its questions right: a better rival has more power. */
const good = (skill: number) => 0.35 + skill * 0.5;
export const biggerAt = (volley: number) => (volley < BIGGER_FROM ? 1 : 1 + (volley - BIGGER_FROM + 1) * 0.15);

const gun = (seat: Seat, pick: Pick, x: number, o: { hp?: number; size?: number; skill?: number } = {}): Gun => {
  const max = Math.round(TANKS[pick.tank].hp * (o.hp ?? 1));
  return {
    ...pick, size: o.size ?? 1, hp: max, max, charge: 0, x, from: x, angle: seat === 0 ? 50 : 130, power: 60, ready: null, patched: false,
    bot: o.skill === undefined ? null : { skill: o.skill, at: 0 },
  };
};

function startAsk(s: BoundState) {
  s.phase = 'ask';
  s.ms = 0;
  s.since = 0;
  const c = (i: Seat) => { const b = s.guns[i].bot; return b && good(b.skill); };
  s.ask = newBreak([c(0), c(1)]);
}

function startAim(s: BoundState) {
  s.phase = 'aim';
  s.ms = 0;
  s.lasts = AIM_MS;
  s.volley++;
  s.since++;
  s.fired = [null, null];
  for (const g of s.guns) {
    g.from = g.x;
    g.ready = null;
    g.patched = false;
    if (g.bot) g.bot.at = 2500 + next(s) * 4500;
  }
}

/** The computer rolls a little, aims, and picks its shot. */
function botPlay(s: BoundState, seat: Seat) {
  const g = s.guns[seat];
  const foe = s.guns[seat === 0 ? 1 : 0];
  const { skill } = g.bot as { skill: number };
  const gravity = PLACES[s.place].gravity;
  if (next(s) < 0.5) g.x = rollTo(s.ground, seat, g.from, g.from + (next(s) * 2 - 1) * 140, TANKS[g.tank].roll);
  const best = bestShot(s.ground, g.x, foe.x, s.wind, gravity);
  const wild = (1 - skill) ** 1.4;
  const off = () => next(s) + next(s) - 1;
  g.angle = Math.round(best.angle + off() * 9 * wild);
  g.power = whole(best.power + off() * (2 + 17 * wild), 10, 100) as number;
  if (g.charge >= PATCH_COST && g.hp < g.max * 0.4 && next(s) < 0.6) patch(g);
  const slot = g.charge >= COST[2] && next(s) < 0.7 ? 2 : g.charge >= COST[1] && next(s) < 0.45 ? 1 : 0;
  g.ready = { slot, power: g.power };
}

function patch(g: Gun) {
  if (g.patched || g.charge < PATCH_COST || g.hp >= g.max) return;
  g.patched = true;
  g.charge -= PATCH_COST;
  g.hp = Math.min(g.max, g.hp + PATCH_HP);
}

/** The volley as it left: the same on every device. */
export const volleyStart = (s: BoundState): VolleyStart => ({
  ground: s.ground, wind: s.wind, gravity: PLACES[s.place].gravity, x: [s.guns[0].x, s.guns[1].x], hp: [s.guns[0].hp, s.guns[1].hp],
  size: [s.guns[0].size, s.guns[1].size], fired: s.fired, bigger: biggerAt(s.volley),
});
function fire(s: BoundState) {
  for (const i of [0, 1] as const) {
    const g = s.guns[i];
    let slot = g.ready?.slot ?? 0;
    if (g.charge < COST[slot]) slot = 0;
    g.charge -= COST[slot];
    s.fired[i] = { ...launch(s.ground, g.x, g.angle, g.ready?.power ?? g.power), tank: g.tank, slot };
    if (g.ready) g.power = g.ready.power;
  }
  const v = new Volley(volleyStart(s)).finish();
  s.phase = 'fly';
  s.ms = 0;
  s.lasts = (v.frame * 1000) / 60 + (v.hp[0] <= 0 || v.hp[1] <= 0 ? KO_MS : SETTLE_MS);
}

function land(s: BoundState) {
  const v = new Volley(volleyStart(s)).finish();
  s.ground = v.ground;
  for (const i of [0, 1] as const) {
    s.guns[i].x = v.x[i];
    s.guns[i].hp = v.hp[i];
    s.tally.direct[i] += v.direct[i];
    s.tally.hit[i] = Math.max(s.tally.hit[i], v.did[i]);
    s.tally.far[i] = Math.max(s.tally.far[i], Math.round(v.far[i] / 10));
  }
  s.tally.clash += v.clashes;
  s.wind = newWind(s.wind, PLACES[s.place].windBias, () => next(s));
  const [a, b] = s.guns;
  if (s.setup.mode === 'hill' && b.hp <= 0) s.beaten++;
  if (a.hp <= 0 || (b.hp <= 0 && s.setup.mode !== 'hill')) {
    s.winner = a.hp > 0 ? 0 : b.hp > 0 ? 1 : null;
    s.why = s.winner === null ? 'both' : 'ko';
    s.phase = 'over';
  } else if (b.hp <= 0) {
    a.hp = Math.min(a.max, Math.round(a.hp + a.max * HILL_HEAL));
    s.volley = 0;
    hillRival(s);
    startAsk(s);
  } else if (s.volley >= LAST_VOLLEY) {
    const d = a.hp / a.max - b.hp / b.max;
    s.winner = d === 0 ? null : d > 0 ? 0 : 1;
    s.why = 'time';
    s.phase = 'over';
  } else if (s.since >= VOLLEYS_A_BREAK) startAsk(s);
  else startAim(s);
}

function hillRival(s: BoundState) {
  const n = s.beaten;
  s.rival = HILL_NAMES[(n + (s.random % 5)) % HILL_NAMES.length];
  const tank = n < 2 ? n % 2 : Math.floor(next(s) * TANKS.length);
  const x = Math.round(FIELD_W - 110 - next(s) * 240);
  s.guns[1] = gun(1, { tank, paint: 0 }, x, { hp: Math.min(1.5, 0.4 + n * 0.05), skill: Math.min(0.92, 0.02 + n * 0.045) });
}

export const bound: DuoRules<BoundState> = {
  id: 'boundshot',
  tickMs: 100,
  readPick: (raw) => readPick(raw),
  start({ seed, picks, bots, setup: raw }) {
    const setup = readSetup(raw);
    const s: BoundState = {
      setup, random: seed >>> 0, place: 0, ground: [], wind: 0, volley: 0, since: 0, phase: 'ask', ms: 0, lasts: 0, ask: null,
      guns: [null, null] as unknown as Two<Gun>, fired: [null, null], beaten: 0, rival: null,
      tally: { direct: [0, 0], hit: [0, 0], far: [0, 0], clash: 0 }, winner: null, why: 'ko',
    };
    const random = () => next(s);
    const battle = setup.mode === 'road' ? BATTLES[setup.battle] : null;
    const ease = setup.mode === 'road' ? 1 - EASE * setup.ease : 1;
    s.place = battle ? battle.place : setup.mode === 'friend' && setup.place !== null ? setup.place : Math.floor(random() * PLACES.length);
    const { ground, x } = makeGround(s.place, random);
    s.ground = ground;
    s.wind = newWind(null, PLACES[s.place].windBias, random);
    s.guns = [
      gun(0, readPick(picks[0]), x[0], bots[0] ? { skill: STAND_IN } : {}),
      battle ? gun(1, { tank: battle.tank, paint: 0 }, x[1], { hp: battle.hp * ease, size: battle.boss ? 1.35 : 1, skill: battle.skill * ease })
        : gun(1, readPick(picks[1]), x[1], bots[1] ? { skill: STAND_IN } : {}),
    ];
    if (setup.mode === 'hill') hillRival(s);
    startAsk(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object' || (s.phase !== 'aim' && s.phase !== 'ask')) return;
    const m = raw as Record<string, unknown>;
    const g = s.guns[seat];
    if (m.u === 1) g.ready = null;
    if (m.h === 1 && s.phase === 'aim') patch(g);
    if (g.ready) return;
    const angle = whole(m.a, -20, 200);
    if (angle !== null) g.angle = angle;
    if (s.phase !== 'aim') return;
    const x = whole(m.x, 0, FIELD_W);
    if (x !== null) g.x = rollTo(s.ground, seat, g.from, x, TANKS[g.tank].roll);
    const power = whole(m.f, 3, 100);
    if (power === null) return;
    const slot = whole(m.s, 0, 2) ?? 0;
    g.ready = { power, slot: (g.charge >= COST[slot] ? slot : 0) as 0 | 1 | 2 };
  },
  boost(s, seat, b) {
    if (s.ask) breakBoost(s.ask, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    const g = s.guns[seat];
    g.bot = on ? { skill: STAND_IN, at: s.phase === 'aim' ? s.ms + 2000 : 0 } : null;
    if (s.ask) breakComputer(s.ask, seat, on ? good(STAND_IN) : null);
  },
  tick(s, ms) {
    if (s.phase === 'over') return;
    s.ms += ms;
    if (s.phase === 'ask' && s.ask) {
      // Once the pupil has finished, the computer hurries, so nobody waits for it.
      for (const i of [0, 1] as const) {
        const c = s.ask.computer[i];
        if (c && s.ask.answered[i === 0 ? 1 : 0] >= BREAK.each) c.at = Math.min(c.at, s.ask.ms + 300);
      }
      if (!breakTick(s.ask, ms, () => next(s))) return;
      for (const i of [0, 1] as const) s.guns[i].charge = Math.min(MAX_CHARGE, s.guns[i].charge + breakWon(s.ask, i));
      s.ask = null;
      startAim(s);
    } else if (s.phase === 'aim') {
      for (const i of [0, 1] as const) {
        const g = s.guns[i];
        const other = s.guns[i === 0 ? 1 : 0];
        if (g.bot && !g.ready && s.ms >= (other.ready && !other.bot ? Math.min(g.bot.at, 900) : g.bot.at)) botPlay(s, i);
      }
      const ready = s.guns.filter((g) => g.ready).length;
      // One pupil ready: the other has a few seconds more. A computer that is ready never hurries a pupil.
      if (ready === 1 && s.guns.some((g) => g.ready && !g.bot)) s.lasts = Math.min(s.lasts, s.ms + HURRY_MS);
      if (ready === 2 || s.ms >= s.lasts) fire(s);
    } else if (s.phase === 'fly' && s.ms >= s.lasts) land(s);
  },
  view(s, seat): BoundView {
    const me = s.guns[seat];
    return {
      n: s.volley, pl: s.place, w: s.wind, ph: s.phase, g: packGround(s.ground),
      s: s.phase === 'aim' ? Math.max(0, Math.ceil((s.lasts - s.ms) / 1000)) : Math.floor(s.ms / 1000),
      t: s.guns.map((g) => [g.tank, g.paint, g.x, g.hp, g.max, g.angle, g.ready ? 1 : 0, Math.round(g.size * 10), g.from]) as BoundView['t'],
      c: me.charge, h: me.patched ? 1 : 0,
      ...(s.ask ? { a: [s.ask.answered[seat], s.ask.answered[seat === 0 ? 1 : 0]] as Two<number> } : {}),
      ...(s.phase === 'fly' ? { f: s.fired.map((f) => (f ? [f.x, f.y, f.vx, f.vy, f.tank, f.slot] : 0)) as BoundView['f'] } : {}),
      ...(s.setup.mode === 'hill' ? { k: s.beaten, r: s.rival ?? '' } : {}),
      ...(s.phase === 'over' ? { y: s.why } : {}),
    };
  },
  over(s) {
    if (s.phase !== 'over') return null;
    const t = s.tally;
    const add = (i: Seat) => ({ direct: t.direct[i], clash: t.clash, volleys: s.volley, ...(s.setup.mode === 'hill' ? { rivals: s.beaten } : {}) });
    const best = (i: Seat) => ({ hit: t.hit[i], far: t.far[i], health: Math.round((100 * s.guns[i].hp) / s.guns[i].max) });
    return { winner: s.winner, add: [add(0), add(1)], best: [best(0), best(1)] };
  },
};

export default bound;
