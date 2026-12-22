/**
 * Carrot Heist's rules for the live match room (docs/game-guide/12-two-player-live.md): two rabbits, one garden, one hamper to
 * fill. Each device runs its own rabbit (field.ts) and says where it is and what it touched, so what a pupil sees is what
 * happens even on slow wifi; the room checks that, and keeps everything the two share: carrots, baskets, possums, splats, the
 * clock. A seat the computer plays, and the possums, run here (brain.ts).
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoNumbers, DuoRules, Seat } from '../duo/types';
import { choose, drive, newPilot, prowl, type Pilot } from './brain';
import { fieldOf, floorBelow, FULL, newBody, reach, segOf, step, STEP_MS, type Body, type Field } from './field';
import { GROUND, HAMPERS_A_GARDEN, hamperMs, hamperOf, LEVELS, PER_WORLD, RAID, RAID_MOST, RAID_START_MS, raidGarden, W } from './levels';

export const MOST_JUICE = 6;
export const START_JUICE = 1;
/** What the voluntary question gives. */
export const SIP = 2;
export const SIP_MS = 12_000;
/** A Zoom: nothing can touch you. */
export const ZOOM_MS = 1900;
export const ZOOM = 1.6;
export const BOOTS = 1.3;
export const GOLD_WORTH = 5;
/** A completely full basket earns this many more. */
export const FULL_BONUS = 3;
export const TOSS_FAR = 340;
export const HATS_N = 11;
/** A garden is done with this share of its time left: the third star. */
export const QUICK = 0.4;
/** Each miss in a row at a garden gives this much more time. */
const EASE = 0.15;
/** The computer's rabbit is a little slower than a pupil's, and stops for a breather after each trip home. */
const PACE = 0.86;
const BREATHER_MS = 1100;
const COMPUTER_RIGHT = 0.7;
const PULL_MS = 1100;
const REACH_PX = 130;
const H_LOW = GROUND + 4;

export interface Setup { lv: number; /** Misses in a row here. */ e: number }
export interface Pick { hat: number; /** The first seat says where to go next. */ lv?: number }

/** What a device touched: [letter, which]. b a bed, l a loose carrot, h a burrow, p a possum got me, k I bonked one, s splatted, u a present, m bounced on my mate. */
export type Touch = [string, number];
export type HazKind = 0 | 1; // a tomato, a water balloon
export type GiftKind = 0 | 1; // quick boots, double carrots

export interface Seated {
  x: number; y: number; d: number;
  /** Standing on something. */
  g: number;
  /** Goes up when the room moves this rabbit: older places are ignored. */
  sp: number;
  bag: number;
  gold: number;
  juice: number;
  zoom: number; boots: number; twice: number;
  /** Nothing can touch it for this long. */
  safe: number;
  hide: number;
  hat: number;
  banked: number;
  caught: number;
  body: Body | null;
  pilot: Pilot | null;
  /** A pupil's own rabbit: ms of play since it last moved or did anything. */
  idle: number;
}
export interface Possum { x: number; y: number; stun: number; loot: number; cool: number; body: Body; pilot: Pilot; mode: number }
export interface Loose { id: number; x: number; y: number; g: number; wait: number; life: number }
interface Flight { ms: number; to: Seat | -1; n: number; g: number; x: number; y: number; from: Seat }
/** Something to show and hear: [id, kind, x, y, how many, whose, …where to]. */
export type Shown = [number, number, number, number, number, number, number?, number?];
export const EV = { bank: 0, full: 1, spill: 2, bonk: 3, steal: 4, toss: 5, caught: 6, giant: 7, gold: 8, sip: 9, gift: 10, splat: 11, reached: 12, hamper: 13, away: 14, double: 15, pull: 16 } as const;

export interface HeistState {
  lv: number;
  /** The garden being played (1 to 30). */
  garden: number;
  seed: number;
  random: number;
  t: number;
  /** Ms left on the clock, and what it started with. */
  left: number;
  full: number;
  target: number;
  bank: number;
  /** When the hamper was filled, ms left then; null: not yet. */
  reached: number | null;
  done: number;
  won: boolean;
  /** Raid: hampers filled. */
  hampers: number;
  q: QuestionBreak | null;
  breaks: number;
  /** Ms till each bed has a carrot again (0: ready). */
  beds: number[];
  loose: Loose[];
  fly: Flight[];
  nid: number;
  /** 0 not up yet, 1 growing, 2 pulled up, 3 home. */
  giant: { st: 0 | 1 | 2 | 3; ms: number };
  open: boolean;
  poss: Possum[];
  haz: { id: number; k: HazKind; x: number; y: number; at: number }[];
  gifts: { id: number; k: GiftKind; x: number; y: number; at: number }[];
  next: { tomato: number; balloon: number; gift: number };
  /** Who wants to stop now the hamper is full. */
  stop: [boolean, boolean];
  seats: [Seated, Seated];
  shown: { at: number; e: Shown }[];
  extra: number;
}

const rnd = (s: HeistState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const other = (seat: Seat): Seat => (seat ? 0 : 1);
const isWhole = (v: unknown, lo: number, hi: number): v is number => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;
const clamp = (v: number, a: number, z: number) => Math.max(a, Math.min(z, v));

export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return { lv: isWhole(r.lv, 0, LEVELS.length) ? r.lv : 1, e: isWhole(r.e, 0, 6) ? r.e : 0 };
}

function show(s: HeistState, kind: number, x: number, y: number, n: number, whose: number, ...to: number[]) {
  s.shown.push({ at: s.t, e: [++s.nid, kind, Math.round(x), Math.round(y), n, whose, ...to.map(Math.round)] as unknown as Shown });
  if (s.shown.length > 12) s.shown.shift();
}

/** Where a seat starts: beside the burrows. */
const startSpot = (f: Field, seat: Seat): [number, number] => {
  const b = f.l.burrows;
  return [b.length > 1 ? b[seat] : b[0] + (seat ? 70 : 0), GROUND];
};

function place(s: HeistState, f: Field, seat: Seat) {
  const p = s.seats[seat];
  [p.x, p.y] = startSpot(f, seat);
  p.sp++;
  p.d = p.x < W / 2 ? 1 : -1;
  p.g = 1;
  if (p.body) sit(s, seat);
}
function sit(s: HeistState, seat: Seat) {
  const p = s.seats[seat];
  p.body = newBody(p.x, p.y);
  p.pilot = newPilot();
}

/** Lays out a garden: everything grown, nobody about yet. */
function garden(s: HeistState, lv: number) {
  s.garden = lv;
  const f = fieldOf(lv);
  const l = f.l;
  s.beds = l.beds.map(() => 0);
  s.loose = [];
  s.fly = [];
  s.haz = [];
  s.gifts = [];
  s.giant = { st: 0, ms: 0 };
  s.open = false;
  s.poss = l.dens.map((x, i) => ({ x, y: GROUND, stun: 0, loot: 0, cool: 4000 + i * 2500, body: newBody(x, GROUND), pilot: newPilot(), mode: 0 }));
  s.next = { tomato: s.t + 5000, balloon: s.t + 6500, gift: s.t + 8000 };
  for (const seat of [0, 1] as const) {
    s.seats[seat].bag = s.seats[seat].gold = 0;
    place(s, f, seat);
  }
}
const pause = (s: HeistState) => {
  s.breaks++;
  s.q = newBreak([s.seats[0].body ? COMPUTER_RIGHT : null, s.seats[1].body ? COMPUTER_RIGHT : null]);
};

/** Carrots knocked out of a basket land close by. */
function spill(s: HeistState, f: Field, x: number, y: number, n: number, gold: number, life = 12_000) {
  for (let i = 0; i < n + gold; i++) {
    const at = clamp(x + (i % 2 ? 1 : -1) * (34 + 26 * Math.floor(i / 2) + rnd(s) * 14), 30, W - 30);
    s.loose.push({ id: ++s.nid, x: Math.round(at), y: floorBelow(f.l, at, y - 6), g: i >= n ? 1 : 0, wait: 600, life: i >= n ? 1e9 : life });
  }
}

function bankIt(s: HeistState, seat: Seat, x: number, n: number, gold: number, bonus: number) {
  const all = n + bonus + gold * GOLD_WORTH;
  if (!all) return;
  s.bank += all;
  s.seats[seat].banked += all;
  show(s, bonus ? EV.full : EV.bank, x, GROUND - 50, all, seat);
  if (gold) {
    s.giant.st = 3;
    show(s, EV.gold, x, GROUND - 80, GOLD_WORTH, seat);
  }
}

/** One thing a rabbit touched. `at`: where it says it is. */
function touched(s: HeistState, f: Field, seat: Seat, [what, id]: Touch): boolean {
  const p = s.seats[seat];
  const near = (x: number, y: number, far = REACH_PX) => Math.abs(p.x - x) < far && Math.abs(p.y - y) < far;
  const take = () => {
    const two = p.twice > 0 ? 2 : 1;
    p.bag = Math.min(FULL, p.bag + two);
  };
  if (what === 'b') {
    const bed = f.l.beds[id];
    if (!bed || s.beds[id] > 0 || p.bag >= FULL || !near(bed[0], bed[1])) return false;
    s.beds[id] = 6500 + rnd(s) * 5000;
    take();
  } else if (what === 'l') {
    const i = s.loose.findIndex((c) => c.id === id);
    const c = s.loose[i];
    if (!c || c.wait > 0 || !near(c.x, c.y) || (!c.g && p.bag >= FULL)) return false;
    s.loose.splice(i, 1);
    if (c.g) p.gold = 1;
    else p.bag++;
  } else if (what === 'h') {
    const x = f.l.burrows[id];
    if (x === undefined || !near(x, GROUND) || (!p.bag && !p.gold)) return false;
    const [bag, gold] = [p.bag, p.gold];
    p.bag = p.gold = 0;
    bankIt(s, seat, x, bag, gold, bag >= FULL ? FULL_BONUS : 0);
    if (p.pilot) Object.assign(p.pilot, { goal: null, think: BREATHER_MS });
  } else if (what === 'k') {
    const o = s.poss[id];
    if (!o || o.stun > 0 || !near(o.x, o.y, 190)) return false;
    o.stun = 3200;
    o.cool = 6000;
    spill(s, f, o.x, o.y, o.loot + 1, 0);
    show(s, EV.bonk, o.x, o.y - 30, o.loot + 1, seat);
    o.loot = 0;
  } else if (what === 'p') {
    const o = s.poss[id];
    if (!o || o.stun > 0 || o.cool > 0 || o.loot || p.safe > 0 || p.zoom > 0 || !p.bag || !near(o.x, o.y, 190)) return false;
    const n = Math.min(3, p.bag);
    p.bag -= n;
    o.loot = n;
    o.cool = 7000;
    p.safe = 1800;
    show(s, EV.steal, p.x, p.y - 40, n, seat);
  } else if (what === 's') {
    if (p.safe > 0 || p.zoom > 0) return false;
    // It may have landed a moment ago on the room's clock.
    const h = s.haz.find((c) => c.id === id);
    if (!h || h.at > s.t + 400 || !near(h.x, h.y)) return false;
    const n = Math.min(3, p.bag);
    p.bag -= n;
    p.safe = 1800;
    spill(s, f, p.x, p.y, n, p.gold);
    p.gold = 0;
    show(s, EV.splat, p.x, p.y - 40, n, seat);
  } else if (what === 'u') {
    const i = s.gifts.findIndex((g) => g.id === id);
    const g = s.gifts[i];
    if (!g || g.at > s.t + 400 || !near(g.x, g.y)) return false;
    s.gifts.splice(i, 1);
    if (g.k === 0) p.boots = 9000;
    else p.twice = 9000;
    show(s, EV.gift, p.x, p.y - 40, g.k, seat);
  } else return false;
  return true;
}

export interface Around {
  beds: (i: number) => boolean;
  loose: readonly { id: number; x: number; y: number; g: number; wait?: number }[];
  poss: readonly { x: number; y: number; stun: number; loot: number; cool: number }[];
  haz: readonly { id: number; x: number; y: number; at: number }[];
  gifts: readonly { id: number; x: number; y: number; at: number }[];
  t: number;
}
/** What a rabbit is touching now. A landing on a possum bounces the body. The same for a device's rabbit and the computer's. */
export function touching(f: Field, a: Around, b: Body, me: { bag: number; gold: number; safe: boolean }): Touch[] {
  const out: Touch[] = [];
  const l = f.l;
  let room = FULL - me.bag;
  if (room > 0) l.beds.forEach(([x, y], i) => { if (room > 0 && Math.abs(b.x - x) < 25 && Math.abs(b.y - y) < 30 && a.beds(i)) { out.push(['b', i]); room--; } });
  for (const c of a.loose) if (!((c.wait ?? 0) > 0) && (c.g || room > 0) && Math.abs(b.x - c.x) < 28 && Math.abs(b.y - c.y) < 40) { out.push(['l', c.id]); if (!c.g) room--; }
  if (me.bag || me.gold) l.burrows.forEach((x, i) => { if (Math.abs(b.x - x) < 34 && b.y > GROUND - 34) out.push(['h', i]); });
  for (const g of a.gifts) if (g.at <= a.t && Math.abs(b.x - g.x) < 32 && Math.abs(b.y - g.y) < 44) out.push(['u', g.id]);
  a.poss.forEach((o, i) => {
    const dx = Math.abs(b.x - o.x);
    const up = o.y - b.y;
    if (o.stun > 0 || dx > 34) return;
    if (b.vy > 40 && b.on === -2 && up > 8 && up < 44) {
      out.push(['k', i]);
      b.vy = -560;
    } else if (!me.safe && me.bag && !o.loot && o.cool <= 0 && dx < 28 && up > -30 && up < 14) out.push(['p', i]);
  });
  if (!me.safe) for (const h of a.haz) if (h.at <= a.t && h.at > a.t - 160 && Math.abs(b.x - h.x) < 40 && b.y > h.y - 50 && b.y < h.y + 26) out.push(['s', h.id]);
  return out;
}

/** Throws the basket: to the mate if they are that way, into a burrow, or on ahead. */
function toss(s: HeistState, f: Field, seat: Seat, dir: number) {
  const p = s.seats[seat];
  const mate = s.seats[other(seat)];
  if (!p.bag && !p.gold) return;
  const n = Math.min(5, p.bag);
  const g = p.gold;
  const ahead = (x: number) => (x - p.x) * dir > -20 && Math.abs(x - p.x) < TOSS_FAR;
  const hole = f.l.burrows.find((x) => ahead(x) && Math.abs(p.y - GROUND) < 230);
  let to: Flight;
  if (ahead(mate.x) && Math.abs(mate.y - p.y) < 330 && !mate.hide && (mate.bag < FULL - 1 || g) && Math.abs(mate.x - p.x) + Math.abs(mate.y - p.y) > 50) to = { ms: 520, to: other(seat), n, g, x: mate.x, y: mate.y - 30, from: seat };
  else if (hole !== undefined) to = { ms: 520, to: -1, n, g, x: hole, y: GROUND, from: seat };
  else {
    const x = clamp(p.x + dir * 230, 30, W - 30);
    to = { ms: 520, to: -1, n, g, x, y: floorBelow(f.l, x, p.y - 60), from: seat };
  }
  p.bag -= n;
  p.gold = 0;
  s.fly.push(to);
  show(s, EV.toss, p.x, p.y - 30, n + g, seat, to.x, to.y);
}

function landed(s: HeistState, f: Field, a: Flight) {
  if (a.to !== -1) {
    const m = s.seats[a.to];
    const fits = Math.min(a.n, FULL - m.bag);
    m.bag += fits;
    if (a.g) m.gold = 1;
    if (a.n > fits) spill(s, f, m.x, m.y, a.n - fits, 0);
    s.seats[a.from].caught++;
    m.caught++;
    show(s, EV.caught, m.x, m.y - 50, a.n, a.to);
    return;
  }
  const hole = f.l.burrows.includes(a.x) && a.y === GROUND;
  if (hole) bankIt(s, a.from, a.x, a.n, a.g, 0);
  else spill(s, f, a.x, a.y, a.n, a.g, 16_000);
}

function zoom(s: HeistState, seat: Seat) {
  const p = s.seats[seat];
  if (p.juice < 1 || p.zoom > 0 || s.q) return;
  p.juice--;
  p.zoom = ZOOM_MS;
}

/** After this long with the pupil's rabbit not stirring, the computer's rabbit waits for them. */
export const WAIT_FOR_MS = 12_000;

/**
 * The computer never wins a garden for a pupil who isn't playing. Standing on the shed's plate or at the giant carrot is
 * playing: that is the pupil's half of a two rabbit job.
 */
function waiting(s: HeistState, f: Field, seat: Seat): boolean {
  const mate = s.seats[other(seat)];
  if (mate.body || mate.idle < WAIT_FOR_MS) return false;
  const by = (x: number, y: number) => Math.hypot(mate.x - x, mate.y - y) < 60;
  return !(f.l.shed && by(...f.l.shed.plate)) && !(s.giant.st === 1 && by(...f.l.giant));
}

/** The computer's rabbit, one step. */
function rabbit(s: HeistState, f: Field, seat: Seat, ms: number) {
  const p = s.seats[seat];
  const b = p.body as Body;
  const pilot = p.pilot as Pilot;
  pilot.think -= ms;
  const seg = segOf(f, b);
  if (waiting(s, f, seat)) [pilot.goal, pilot.think] = [null, 0];
  else if (pilot.think <= 0 && seg >= 0) {
    pilot.goal = choose(s, f, seat, seg, b, () => rnd(s));
    pilot.think = 320;
    const homeward = p.bag >= 8 && p.juice > 0 && b.on === -1 && pilot.goal && Math.abs(pilot.goal.x - b.x) > 260;
    if (homeward && rnd(s) < 0.3) zoom(s, seat);
  }
  const mv = drive(f, pilot, b, s.open, true, ms);
  // A possum about to grab: hop over it, often onto it.
  if (b.on !== -2 && s.poss.some((o) => o.stun <= 0 && !o.loot && o.cool <= 0 && p.bag && Math.abs(o.y - b.y) < 20 && Math.abs(o.x - b.x) < 74 && (o.x - b.x) * (mv.x || b.dir) > 0) && rnd(s) < 0.12) {
    mv.jump = true;
    pilot.aim = b.x + Math.sign(mv.x || b.dir) * 60;
  }
  for (let left = ms; left > 0; left -= STEP_MS) {
    const bump = step(f.l, b, mv, Math.min(STEP_MS, left), s.t, { load: p.bag + p.gold * 4, fast: PACE * (p.zoom > 0 ? ZOOM : 1) * (p.boots > 0 ? BOOTS : 1), open: s.open });
    if (bump === 'spring') {
      // Bounced by chance: clear of it, on the way it was going.
      pilot.aim = pilot.spring || b.x + ((pilot.goal?.x ?? W / 2) < b.x ? -80 : 80);
      pilot.spring = 0;
    }
    mv.jump = mv.down = false;
  }
  [p.x, p.y, p.d, p.g] = [b.x, b.y, b.dir, b.on !== -2 ? 1 : 0];
  const a: Around = { beds: (i) => s.beds[i] <= 0, loose: s.loose, poss: s.poss, haz: s.haz, gifts: s.gifts, t: s.t };
  for (const c of touching(f, a, b, { bag: p.bag, gold: p.gold, safe: p.safe > 0 || p.zoom > 0 })) touched(s, f, seat, c);
}

function possum(s: HeistState, f: Field, i: number, ms: number) {
  const o = s.poss[i];
  o.cool = Math.max(0, o.cool - ms);
  const mv = { x: 0, jump: false, hold: true, down: false };
  if (o.stun > 0) o.stun -= ms;
  else {
    o.pilot.think -= ms;
    const seg = segOf(f, o.body);
    if (o.pilot.think <= 0 && seg >= 0) {
      const r = reach(f, seg, o.x, false, false);
      o.pilot.goal = prowl(s, f, i, r, () => rnd(s));
      o.pilot.think = 350;
      if (o.loot && Math.abs(o.x - f.l.dens[i]) < 26 && o.body.on === -1) {
        show(s, EV.away, o.x, o.y - 30, o.loot, -1);
        o.loot = 0;
        o.cool = 6000;
      }
    }
    Object.assign(mv, drive(f, o.pilot, o.body, false, false, ms));
  }
  for (let left = ms; left > 0; left -= STEP_MS) {
    step(f.l, o.body, mv, Math.min(STEP_MS, left), s.t, { load: 0, fast: o.loot ? 0.62 : o.cool > 0 ? 0.35 : 0.55 + s.garden * 0.004, open: false });
    mv.jump = mv.down = false;
  }
  [o.x, o.y] = [o.body.x, o.body.y];
}

/** Tomatoes, balloons and presents: each is announced before it lands. */
function sky(s: HeistState, f: Field) {
  const l = f.l;
  const drop = (aimed: number): [number, number] => {
    const p = s.seats[rnd(s) < 0.5 ? 0 : 1];
    const x = clamp(rnd(s) < aimed && p.x > 150 && p.x < W - 150 ? p.x + (rnd(s) - 0.5) * 60 : 180 + rnd(s) * (W - 360), 150, W - 150);
    const at = floorBelow(l, x, rnd(s) < 0.5 ? 60 : p.y - 20);
    return [Math.round(x), at];
  };
  if (l.tomatoes && s.t >= s.next.tomato) {
    const [x, y] = drop(0.65);
    s.haz.push({ id: ++s.nid, k: 0, x, y, at: s.t + 1500 });
    s.next.tomato = s.t + l.tomatoes * 1000 * (0.8 + rnd(s) * 0.4);
  }
  if (l.balloons && s.t >= s.next.balloon) {
    const [x, y] = drop(0.5);
    s.haz.push({ id: ++s.nid, k: 1, x, y, at: s.t + 1700 });
    s.next.balloon = s.t + l.balloons * 1000 * (0.8 + rnd(s) * 0.4);
  }
  if (l.presents && s.t >= s.next.gift) {
    const [x, y] = drop(0);
    s.gifts.push({ id: ++s.nid, k: rnd(s) < 0.5 ? 0 : 1, x, y, at: s.t + 2200 });
    s.next.gift = s.t + l.presents * 1000 * (0.8 + rnd(s) * 0.4);
  }
  s.haz = s.haz.filter((h) => h.at > s.t - 1000);
  s.gifts = s.gifts.filter((g) => g.at > s.t - 11_000);
}

function breakOver(s: HeistState) {
  const q = s.q as QuestionBreak;
  for (const seat of [0, 1] as const) {
    s.seats[seat].juice = Math.min(MOST_JUICE, s.seats[seat].juice + breakWon(q, seat));
    if (s.lv === RAID && s.breaks > 1) s.left += q.right[seat] * 4000;
  }
  s.q = null;
}

function tickPlay(s: HeistState, ms: number) {
  const f = fieldOf(s.garden);
  const l = f.l;
  s.t += ms;
  s.left = Math.max(0, s.left - ms);
  for (let i = 0; i < s.beds.length; i++) s.beds[i] = Math.max(0, s.beds[i] - ms);
  for (const c of s.loose) {
    c.wait = Math.max(0, c.wait - ms);
    c.life -= ms;
  }
  s.loose = s.loose.filter((c) => c.life > 0);
  for (const p of s.seats) {
    p.idle = p.body ? 0 : p.idle + ms;
    p.zoom = Math.max(0, p.zoom - ms);
    p.boots = Math.max(0, p.boots - ms);
    p.twice = Math.max(0, p.twice - ms);
    p.safe = Math.max(0, p.safe - ms);
  }
  const due = s.fly.filter((a) => (a.ms -= ms) <= 0);
  s.fly = s.fly.filter((a) => a.ms > 0);
  for (const a of due) landed(s, f, a);
  s.open = !!l.shed && s.seats.some((p) => p.g && !p.hide && Math.abs(p.x - (l.shed as NonNullable<typeof l.shed>).plate[0]) < 30 && Math.abs(p.y - (l.shed as NonNullable<typeof l.shed>).plate[1]) < 6);
  sky(s, f);
  for (let i = 0; i < s.poss.length; i++) possum(s, f, i, ms);
  for (const seat of [0, 1] as const) if (s.seats[seat].body) rabbit(s, f, seat, ms);

  // The giant golden carrot: up once the hamper is part full, and it takes two to pull.
  if (s.lv !== RAID) {
    if (s.giant.st === 0 && s.bank >= s.target * 0.35) {
      s.giant.st = 1;
      show(s, EV.giant, l.giant[0], l.giant[1] - 40, 0, -1);
    }
    if (s.giant.st === 1) {
      const both = s.seats.every((p) => p.g && !p.hide && Math.abs(p.x - l.giant[0]) < 74 && Math.abs(p.y - l.giant[1]) < 8);
      s.giant.ms = clamp(s.giant.ms + (both ? ms : -ms / 2), 0, PULL_MS);
      if (s.giant.ms >= PULL_MS) {
        s.giant.st = 2;
        s.loose.push({ id: ++s.nid, x: l.giant[0], y: l.giant[1], g: 1, wait: 500, life: 1e9 });
        show(s, EV.pull, l.giant[0], l.giant[1] - 40, 0, -1);
      }
    }
    if (s.reached === null && s.bank >= s.target) {
      s.reached = s.left;
      s.won = true;
      show(s, EV.reached, W / 2, 200, 0, -1);
    }
    const quit = ([0, 1] as const).every((seat) => s.stop[seat] || s.seats[seat].body) && s.stop.some(Boolean);
    if ((s.reached !== null && (s.giant.st === 3 || quit)) || s.left <= 0) s.done = 1500;
    else if (s.breaks === 1 && s.reached === null && s.bank >= s.target / 2) pause(s);
    return;
  }
  if (s.bank >= s.target) {
    s.bank -= s.target;
    s.hampers++;
    s.left = Math.min(120_000, s.left + hamperMs(s.hampers));
    s.target = hamperOf(s.hampers);
    show(s, EV.hamper, W / 2, 200, s.hampers, -1);
    if (s.hampers >= RAID_MOST) s.done = 1500;
    else if (s.hampers % HAMPERS_A_GARDEN === 0) {
      garden(s, raidGarden(s.seed, s.hampers / HAMPERS_A_GARDEN));
      pause(s);
    }
  }
  if (s.left <= 0) s.done = 1500;
}

/** 1 the hamper filled, 2 the giant golden carrot, 4 with plenty of time left. */
export const markOf = (s: { won: boolean; giant: { st: number }; reached: number | null; full: number }): number => (s.won ? 1 | (s.giant.st === 3 ? 2 : 0) | ((s.reached ?? 0) >= s.full * QUICK ? 4 : 0) : 0);
const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);

/** A seat as it is sent: x, y, way it faces, flags (1 standing, 2 hiding, 4 computer), basket, gold, juice, zoom, boots, twice, safe (each in tenths of a second), hat, sp. */
export type SeatSent = [number, number, number, number, number, number, number, number, number, number, number, number, number];
export interface HeistView {
  lv: number; gd: number; sd: number; t: number;
  /** Banked, target, tenths of a second left, hampers. */
  k: [number, number, number, number];
  /** Beds with a carrot, as hex. */
  b: string;
  o: [number, number, number, number, number][];
  s: [SeatSent, SeatSent];
  /** Possums: x, y, stunned, loot, too shy to grab. */
  p: [number, number, number, number, number][];
  h: [number, number, number, number, number][];
  u: [number, number, number, number, number][];
  /** The giant carrot's state, and how far up it is, 0 to 10. */
  g: [number, number];
  d: 0 | 1;
  e: Shown[];
  q?: { ms: number; ans: [number, number]; n: number };
  /** Tenths of a second left when the hamper was filled. */
  r?: number;
  stop?: number;
  end?: number;
}

export const packBits = (list: readonly boolean[]) => {
  let out = '';
  for (let i = 0; i < list.length; i += 4) out += ((list[i] ? 1 : 0) | (list[i + 1] ? 2 : 0) | (list[i + 2] ? 4 : 0) | (list[i + 3] ? 8 : 0)).toString(16);
  return out;
};
export const hasBit = (text: string, i: number) => ((parseInt(text[i >> 2] ?? '0', 16) >> (i & 3)) & 1) === 1;
const tenth = (ms: number) => Math.ceil(ms / 100);

export const rules: DuoRules<HeistState> = {
  id: 'heist',
  tickMs: 50,
  maxMessage: 400,
  readPick(raw): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const p: Pick = { hat: isWhole(r.hat, 0, HATS_N - 1) ? r.hat : 0 };
    if (isWhole(r.lv, 0, LEVELS.length)) p.lv = r.lv;
    return p;
  },
  start({ seed, picks, bots, setup: raw }) {
    const setup = readSetup(raw);
    const [p0, p1] = picks as [Pick, Pick];
    const lv = p0?.lv ?? p1?.lv ?? setup.lv;
    const seat = (i: Seat): Seated => ({
      x: 0, y: GROUND, d: 1, g: 1, sp: 0, bag: 0, gold: 0, juice: START_JUICE, zoom: 0, boots: 0, twice: 0, safe: 0, hide: 0, idle: 0, hat: (picks[i] as Pick)?.hat ?? 0, banked: 0, caught: 0,
      body: bots[i] ? newBody(0, 0) : null, pilot: bots[i] ? newPilot() : null,
    });
    const l = lv === RAID ? null : LEVELS[lv - 1];
    const full = l ? Math.round(l.time * 1000 * (1 + EASE * (lv === setup.lv ? setup.e : 0))) : RAID_START_MS;
    const s: HeistState = {
      lv, garden: 1, seed: seed >>> 0, random: seed >>> 0, t: 0, left: full, full, target: l ? l.target : hamperOf(0), bank: 0, reached: null, done: 0, won: false, hampers: 0, q: null, breaks: 0,
      beds: [], loose: [], fly: [], nid: 0, giant: { st: 0, ms: 0 }, open: false, poss: [], haz: [], gifts: [], next: { tomato: 0, balloon: 0, gift: 0 }, stop: [false, false], seats: [seat(0), seat(1)], shown: [], extra: 0,
    };
    garden(s, lv === RAID ? raidGarden(s.seed, 0) : lv);
    pause(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
    const p = s.seats[seat];
    const m = raw as Record<string, unknown>;
    if (m.stop === 1 && s.reached !== null) s.stop[seat] = true;
    if (p.body || s.q || s.done || m.n !== p.sp) return;
    if (!Array.isArray(m.p) || !isWhole(m.p[0], 0, W) || !isWhole(m.p[1], -400, H_LOW)) return;
    const [x, y] = m.p as [number, number];
    if (Math.abs(x - p.x) > 2 || Math.abs(y - p.y) > 2 || m.z === 1 || m.to === 1) p.idle = 0;
    [p.x, p.y] = [x, y];
    p.d = m.d === -1 ? -1 : 1;
    p.g = m.g === 1 ? 1 : 0;
    p.hide = m.h === 1 ? 1 : 0;
    const f = fieldOf(s.garden);
    if (Array.isArray(m.c)) for (const c of m.c.slice(0, 8)) if (Array.isArray(c) && typeof c[0] === 'string' && isWhole(c[1], 0, 1e9)) touched(s, f, seat, c as Touch);
    if (m.z === 1) zoom(s, seat);
    if (m.to === 1) toss(s, f, seat, p.d);
  },
  boost(s, seat, b) {
    if (s.q) return void breakBoost(s.q, seat, b, READ_BREAK);
    if (!b.right || s.done) return;
    const p = s.seats[seat];
    p.juice = Math.min(MOST_JUICE, p.juice + SIP);
    // Capped, so the clock can't be kept going for ever.
    if (s.extra < 10) s.left += SIP_MS;
    s.extra++;
    show(s, EV.sip, p.x, p.y - 60, s.extra <= 10 ? SIP_MS / 1000 : 0, seat);
  },
  computer(s, seat, on) {
    const p = s.seats[seat];
    if (on) {
      p.hide = 0;
      p.y = Math.min(GROUND, p.y);
      sit(s, seat);
    } else {
      p.body = p.pilot = null;
      p.idle = 0;
      // The device starts again from where the computer left its rabbit.
      p.sp++;
    }
    if (s.q) breakComputer(s.q, seat, on ? COMPUTER_RIGHT : null);
  },
  tick(s, ms) {
    if (s.done) {
      if (s.done > 1) s.done = Math.max(1, s.done - ms);
      return;
    }
    if (s.q) {
      // Nobody waits for the computer: once the pupil has finished, its answers come at once.
      for (const seat of [0, 1] as const) {
        const c = s.q.computer[seat];
        if (c && s.q.answered[other(seat)] >= BREAK.each) c.at = Math.min(c.at, s.q.ms + 200);
      }
      if (breakTick(s.q, ms, () => rnd(s))) breakOver(s);
      return;
    }
    tickPlay(s, ms);
  },
  view(s, seat): HeistView {
    const v: HeistView = {
      lv: s.lv, gd: s.garden, sd: s.seed % 100_000, t: s.t, k: [s.bank, s.target, tenth(s.left), s.hampers], b: packBits(s.beds.map((n) => n <= 0)),
      o: s.loose.map((c) => [c.id, c.x, c.y, c.g, c.wait > 0 ? 1 : 0]),
      s: s.seats.map((p) => [
        Math.round(p.x), Math.round(p.y), p.d, (p.g ? 1 : 0) | (p.hide ? 2 : 0) | (p.body ? 4 : 0), p.bag, p.gold, p.juice, tenth(p.zoom), tenth(p.boots), tenth(p.twice), tenth(p.safe), p.hat, p.sp,
      ]) as unknown as [SeatSent, SeatSent],
      p: s.poss.map((o) => [Math.round(o.x), Math.round(o.y), o.stun > 0 ? 1 : 0, o.loot, o.cool > 0 ? 1 : 0]),
      h: s.haz.map((h) => [h.id, h.k, h.x, h.y, h.at]), u: s.gifts.map((g) => [g.id, g.k, g.x, g.y, g.at]),
      g: [s.giant.st, Math.round((10 * s.giant.ms) / PULL_MS)], d: s.open ? 1 : 0, e: s.shown.filter((e) => s.t - e.at < 1300).map((e) => e.e),
    };
    if (s.q) v.q = { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered, n: s.breaks };
    if (s.reached !== null) v.r = tenth(s.reached);
    if (s.stop[0] || s.stop[1]) v.stop = s.stop[seat] ? 1 : 2;
    if (s.done) v.end = s.won || s.lv === RAID ? 1 : 2;
    return v;
  },
  over(s) {
    if (s.done !== 1) return null;
    const mark = markOf(s);
    const numbers = (seat: Seat): DuoNumbers => {
      const p = s.seats[seat];
      const n: DuoNumbers = { carrots: p.banked, tosses: p.caught };
      if (s.lv === RAID) return { ...n, raids: 1 };
      return { ...n, levels: s.won ? 1 : 0, golds: s.giant.st === 3 && s.won ? 1 : 0, stars: bits(mark), mark, big: s.won && s.lv % PER_WORLD === 0 ? 1 : 0 };
    };
    const best = (seat: Seat): DuoNumbers => ({ carrots: s.seats[seat].banked, ...(s.lv === RAID ? { raid: s.hampers } : s.won ? { level: s.lv } : {}) });
    return { winner: null, add: [numbers(0), numbers(1)], best: [best(0), best(1)] };
  },
};

export default rules;
