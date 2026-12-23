/**
 * A Booster Draft table (docs/BOOSTER-PLAN.md): 2 to 32 seats, pupils or computer players. Four rounds of: everyone opens a
 * pack, keeps one and passes the rest on, three times; answers two of their own questions and gets their line ready; then every
 * line battles someone's. The same rules run in the page at home and in the class's Cloudflare room (./room.ts).
 *
 * The state is plain JSON, and everything a device sends is checked here.
 */
import { battle, growAfter, joinUp, palBump, palHearts, type BattleOptions, type Line, type Pal, type Step } from './battle';
import { CARDS, TEAMS } from './cards';
import {
  byTier, crowns, GRAB_COST, LINE, MOST_BATTLE_MS, PACK, PICK_MS, PICKS, QUESTIONS, READY_MS, RESULT_MS, ROUNDS, SNACK_BUMP, SNACK_HEARTS, SNACKS, STEP_MS, TIERS, type Twist,
} from './config';

/** A card in a pack: its place in CARDS, plus 100 if it is already level 2. */
export type Dealt = number;
export const cardOf = (d: Dealt) => d % 100;
export const levelOf = (d: Dealt) => (d >= 100 ? 2 : 1);

export interface Pack { cards: Dealt[]; kept: number }
export interface Seat {
  name: string;
  /** How well the computer plays this seat (0 to 1), or null while a pupil does. */
  bot: number | null;
  packs: Pack[];
  /** Cards kept this round (passes, not cards: Grab two is one). */
  kept: number;
  /** How long this pack has been looked at; when the computer will choose. */
  ms: number;
  think: number;
  line: Line;
  bench: Line;
  snacks: number;
  answered: number;
  right: number;
  ready: boolean;
  crowns: number;
  standing: number;
  wins: number;
  /** Everything kept in this game, for the sticker album. */
  seen: number[];
  /** Goes up whenever this seat's own view may have changed. */
  v: number;
}
export type Phase = 'draft' | 'ready' | 'battle' | 'over';
export interface Table {
  rng: number;
  /** At home nothing is timed. */
  clocks: boolean;
  twist: Twist;
  teams: number[];
  round: number;
  phase: Phase;
  ms: number;
  /** How long this phase lasts (0: until everyone is ready). */
  lasts: number;
  seats: Seat[];
  /** This round's battles: two seats, both lines as they were, the seed and who won (0 the first, 1 the second, null a draw). */
  pairs: { a: number; b: number; lines: [Line, Line]; seed: number; won: 0 | 1 | null }[];
  met: string[];
}

const rand = (t: { rng: number }) => {
  t.rng = (t.rng + 0x6d2b79f5) >>> 0;
  let x = Math.imul(t.rng ^ (t.rng >>> 15), 1 | t.rng);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
function shuffle<X>(t: { rng: number }, l: X[]): X[] {
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(rand(t) * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
const lineMost = (t: Table) => t.twist.line ?? LINE;
export const battleOptions = (w: Twist): BattleOptions => ({ bubbles: w.bubbles, topsy: w.topsy, loved: w.loved });

/** One pack: no two cards the same. */
export function openPack(t: { rng: number }, teams: readonly number[], round: number, size: number, shiny = 0): Dealt[] {
  const chances = TIERS[Math.min(TIERS.length, Math.max(1, round)) - 1];
  const out: Dealt[] = [];
  while (out.length < size) {
    let x = rand(t) * 100;
    const tier = chances.findIndex((c) => (x -= c) < 0) + 1 || 3;
    const from = byTier(tier).filter((c) => teams.includes(CARDS[c].team) && !out.some((d) => cardOf(d) === c));
    const all = from.length ? from : CARDS.flatMap((c, i) => (teams.includes(c.team) && !out.some((d) => cardOf(d) === i) ? [i] : []));
    const card = all[Math.floor(rand(t) * all.length)];
    out.push(rand(t) * 100 < shiny ? card + 100 : card);
  }
  return out;
}

export interface Opening { seed: number; seats: { name: string; bot: number | null }[]; twist?: Twist; clocks: boolean }
export function startTable(o: Opening): Table {
  const t: Table = { rng: o.seed >>> 0, clocks: o.clocks, twist: o.twist ?? {}, teams: [], round: 0, phase: 'draft', ms: 0, lasts: 0, seats: [], pairs: [], met: [] };
  t.teams = o.twist?.teams ? [...o.twist.teams] : shuffle(t, TEAMS.map((_, i) => i)).slice(0, 4).sort();
  t.seats = o.seats.map((s) => ({
    name: s.name, bot: s.bot, packs: [], kept: 0, ms: 0, think: 0, line: [], bench: [], snacks: t.twist.snacks ?? 0, answered: 0, right: 0, ready: false, crowns: 0, standing: 0, wins: 0, seen: [], v: 0,
  }));
  deal(t);
  return t;
}

function touch(t: Table) { for (const s of t.seats) s.v++; }
function deal(t: Table) {
  t.round++;
  t.phase = 'draft';
  t.ms = t.lasts = 0;
  for (const s of t.seats) {
    s.packs = [{ cards: openPack(t, t.teams, t.round + (t.twist.sooner ?? 0), t.twist.pack ?? PACK, t.twist.shiny), kept: 0 }];
    s.kept = s.ms = 0;
    s.think = think(t);
    s.ready = false;
  }
  touch(t);
}
/** How long the computer looks at a pack: a moment in class (so it feels like a table), none at home. */
const think = (t: Table) => (t.clocks ? 1500 + rand(t) * 4000 : 0);

/** Is there still a card for everyone this pack will reach, if two go now? */
export const canGrab = (s: Pick<Seat, 'snacks' | 'packs'>) => s.snacks >= GRAB_COST && !!s.packs[0] && s.packs[0].cards.length - 2 >= PICKS - s.packs[0].kept - 1;

function keep(t: Table, i: number, at: number[]) {
  const s = t.seats[i];
  const pack = s.packs.shift() as Pack;
  for (const n of at) {
    const d = pack.cards[n];
    const c = cardOf(d);
    // Joining may go past the top level: then it is a new one.
    joinUp(s.line, s.bench, lineMost(t), c, levelOf(d));
    if (!s.seen.includes(c)) s.seen.push(c);
    const trick = CARDS[c].trick;
    if (trick?.when === 'pick') s.snacks += (trick.n ?? 1) * levelOf(d);
  }
  pack.cards = pack.cards.filter((_, n) => !at.includes(n));
  pack.kept++;
  s.kept++;
  s.ms = 0;
  s.think = think(t);
  s.v++;
  if (pack.kept < PICKS && pack.cards.length) {
    // Round and round: to the left, then to the right.
    const to = t.seats[(i + (t.round % 2 ? 1 : t.seats.length - 1)) % t.seats.length];
    to.packs.push(pack);
    if (to.packs.length === 1) {
      to.ms = 0;
      to.think = think(t);
    }
    to.v++;
  }
}

// ---- The computer players ----

/** How much a card is worth to this army (its numbers, its trick, one to join up with, its team). */
export function worth(t: Pick<Table, 'twist'>, s: Pick<Seat, 'line' | 'bench'>, d: Dealt): number {
  const x = CARDS[cardOf(d)];
  const all = [...s.line, ...s.bench];
  const trick = x.trick;
  let v = (x.bump * 1.3 + x.hearts) * (levelOf(d) === 2 ? 1.7 : 1) + (x.tough ?? 0) * 3 + (x.splash ?? 0) * 1.2 + (x.quick ? 2 : 0);
  if (trick) {
    const many = trick.who === 'all' || trick.who === 'team' || trick.who === 'foes' ? 3 : 1;
    v += trick.do === 'zap' ? (trick.n ?? 1) * many : trick.do === 'grow' ? ((trick.bump ?? 0) * 1.3 + (trick.hearts ?? 0)) * many * (trick.when === 'after' ? 1.8 : 1)
      : trick.do === 'bubble' ? 2.5 * many : trick.do === 'pop' ? (trick.bump ?? 1) * 1.3 + (trick.hearts ?? 1) : 2;
  }
  if (all.some((p) => p.c === cardOf(d) && p.l < 3)) v += 3 + v * 0.35;
  const mates = all.filter((p) => CARDS[p.c].team === x.team).length;
  v += [0, 1.6, 1.4, 2.4, 1.2, 1][Math.min(5, mates)];
  if (t.twist.loved === x.team) v += 2;
  return v;
}
const strength = (p: Pal) => palBump(p) * 1.3 + palHearts(p) + (CARDS[p.c].trick ? 2 : 0) + (CARDS[p.c].tough ?? 0) * p.l * 3;

/** The best creatures in the line, tough ones in front and helpers just before those they help. `skill` 0 leaves them as they came. */
export function arrange(t: Table, s: Seat, skill: number) {
  if (rand(t) > 0.25 + skill * 0.75) return;
  const all = [...s.line, ...s.bench];
  const teams = TEAMS.map((_, k) => all.filter((p) => CARDS[p.c].team === k).length);
  const v = (p: Pal) => strength(p) * (1 + (teams[CARDS[p.c].team] >= 4 ? 0.2 : teams[CARDS[p.c].team] >= 2 ? 0.08 : 0) * skill);
  all.sort((a, b) => v(b) - v(a));
  s.line = all.slice(0, lineMost(t));
  s.bench = all.slice(lineMost(t));
  const place = (p: Pal) => {
    const x = CARDS[p.c];
    const helper = x.trick && (x.trick.who === 'all' || x.trick.who === 'team' || x.trick.who === 'foes' || x.trick.when === 'friend');
    return (helper ? -20 : 0) + palHearts(p) + (x.tough ?? 0) * 4 + (x.trick?.who === 'next' ? 12 : 0) + (x.trick?.when === 'hurt' ? 5 : 0);
  };
  s.line.sort((a, b) => (t.twist.topsy ? -1 : 1) * (place(b) - place(a)));
}
function botPick(t: Table, i: number, skill: number) {
  const s = t.seats[i];
  const pack = s.packs[0];
  const noise = (1 - skill) * 14;
  const order = pack.cards.map((d, n) => ({ n, v: worth(t, s, d) * (0.35 + skill * 0.65) + rand(t) * noise })).sort((a, b) => b.v - a.v);
  keep(t, i, skill > 0.4 && canGrab(s) && order.length > 1 && rand(t) < 0.35 ? (s.snacks -= GRAB_COST, [order[0].n, order[1].n]) : [order[0].n]);
}
function botReady(t: Table, s: Seat, skill: number) {
  while (s.answered < QUESTIONS) answer(s, rand(t) < 0.2 + skill * 0.65);
  arrange(t, s, skill);
  while (s.snacks > (skill > 0.4 && t.round < ROUNDS ? GRAB_COST : 0) && s.line.length) feed(s, s.line[Math.floor(rand(t) * Math.min(3, s.line.length))]);
  s.ready = true;
}
const feed = (s: Seat, p: Pal) => {
  s.snacks--;
  p.b += SNACK_BUMP;
  p.h += SNACK_HEARTS;
};

// ---- What a pupil does ----

function answer(s: Seat, right: boolean) {
  s.answered++;
  if (right) {
    s.right++;
    s.snacks += SNACKS[s.right] - SNACKS[s.right - 1];
  }
}
/** A marked answer. */
export function boostTable(t: Table, i: number, right: boolean) {
  const s = t.seats[i];
  if (t.phase !== 'ready' || s.answered >= QUESTIONS) return;
  answer(s, right);
  s.v++;
}
const whole = (v: unknown, below: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < below;

/**
 * What a device may ask for: { keep: n } or { keep: [n, m] } (Grab two), { line: [...] } (the new order, by place in line then
 * bench), { feed: n } (by place), { skip: 1 } (no question could be fetched), { ready: 1 }, { seen: 1 } (the battle is watched).
 */
export function inputTable(t: Table, i: number, raw: unknown) {
  const s = t.seats[i];
  if (!s || !raw || typeof raw !== 'object') return;
  const m = raw as Record<string, unknown>;
  if (t.phase === 'draft' && 'keep' in m && s.packs[0]) {
    // `at` says which pack it was for, so a late tap never takes from the next one.
    if (m.at !== undefined && m.at !== s.kept) return;
    const n = s.packs[0].cards.length;
    if (whole(m.keep, n)) keep(t, i, [m.keep]);
    else if (Array.isArray(m.keep) && m.keep.length === 2 && m.keep.every((x) => whole(x, n)) && m.keep[0] !== m.keep[1] && canGrab(s)) {
      s.snacks -= GRAB_COST;
      keep(t, i, m.keep as number[]);
    }
    return;
  }
  if ((t.phase === 'ready' && !s.ready) || (t.phase === 'draft' && s.kept >= PICKS)) {
    const all = [...s.line, ...s.bench];
    if (Array.isArray(m.line)) {
      const l = m.line as unknown[];
      if (l.length === Math.min(lineMost(t), all.length) && l.every((x) => whole(x, all.length)) && new Set(l).size === l.length) {
        s.line = (l as number[]).map((x) => all[x]);
        s.bench = all.filter((_, x) => !l.includes(x));
        s.v++;
      }
    } else if (whole(m.feed, all.length) && s.snacks > 0) {
      feed(s, all[m.feed]);
      s.v++;
    }
  }
  if (t.phase === 'ready' && m.skip === 1 && s.answered < QUESTIONS) {
    s.answered = QUESTIONS;
    s.v++;
  }
  if (t.phase === 'ready' && m.ready === 1 && !s.ready) {
    s.ready = true;
    s.v++;
  }
  if (t.phase === 'battle' && m.seen === 1 && !s.ready) {
    s.ready = true;
    s.v++;
  }
}
/** The computer takes a seat (or gives it back). */
export function computerTable(t: Table, i: number, skill: number | null) {
  const s = t.seats[i];
  if (!s || s.bot === skill) return;
  s.bot = skill;
  s.ms = 0;
  s.think = 1500;
  // A pupil who comes back in the middle may still change their line.
  if (skill === null && t.phase === 'ready') s.ready = false;
  s.v++;
}

// ---- The table itself ----

export const stepMs = (s: Step) => STEP_MS[s.kind];
export const battleMs = (steps: readonly Step[]) => steps.reduce((n, s) => n + stepMs(s), 0);

/** Everyone meets someone with about as many crowns, and somebody new if it can be done. */
function pairUp(t: Table) {
  const order = shuffle(t, t.seats.map((_, i) => i)).sort((a, b) => t.seats[b].crowns - t.seats[a].crowns);
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  t.pairs = [];
  let longest = 0;
  while (order.length > 1) {
    const a = order.shift() as number;
    const near = order.slice(0, 6);
    const pick = near.find((b) => !t.met.includes(key(a, b))) ?? near[0];
    order.splice(order.indexOf(pick), 1);
    t.met.push(key(a, pick));
    const [x, y] = [t.seats[a], t.seats[pick]];
    const seed = Math.floor(rand(t) * 2 ** 31) + 1;
    const lines: [Line, Line] = [x.line.map((p) => ({ ...p })), y.line.map((p) => ({ ...p }))];
    const f = battle(lines[0], lines[1], seed, battleOptions(t.twist));
    t.pairs.push({ a, b: pick, lines, seed, won: f.winner });
    if (x.bot === null || y.bot === null) longest = Math.max(longest, battleMs(f.steps));
    for (const [s, side] of [[x, 0], [y, 1]] as const) {
      const won = f.winner === null ? null : f.winner === side;
      s.crowns += crowns(t.round, won);
      s.standing += f.standing[side];
      if (won) s.wins++;
      growAfter(s.line);
    }
  }
  t.lasts = t.clocks ? Math.min(MOST_BATTLE_MS, longest) + RESULT_MS : 0;
}

export function tickTable(t: Table, ms: number) {
  if (t.phase === 'over') return;
  t.ms += ms;
  if (t.phase === 'draft') {
    // At home the computer players choose in the same moment, all the way round.
    for (let again = true, guard = 0; again && guard < 200; guard++) {
      again = false;
      t.seats.forEach((s, i) => {
        if (!s.packs[0]) return;
        if (guard === 0) s.ms += ms;
        const late = t.clocks && s.ms >= PICK_MS;
        if (s.bot !== null ? s.ms >= s.think : late) {
          botPick(t, i, s.bot ?? 0.5);
          again = !t.clocks;
        }
      });
    }
    if (t.seats.every((s) => s.kept >= PICKS || !s.packs[0]) && t.seats.every((s) => !s.packs.length)) {
      t.phase = 'ready';
      t.ms = 0;
      t.lasts = t.clocks ? READY_MS : 0;
      for (const s of t.seats) {
        s.answered = s.right = 0;
        s.ready = false;
      }
      touch(t);
    }
    return;
  }
  const people = t.seats.filter((s) => s.bot === null);
  const late = t.lasts > 0 && t.ms >= t.lasts;
  if (t.phase === 'ready') {
    for (const s of t.seats) if (s.bot !== null && !s.ready && (late || t.ms >= (t.clocks ? 2500 : 0))) botReady(t, s, s.bot);
    if (!late && !t.seats.every((s) => s.ready)) return;
    t.phase = 'battle';
    t.ms = 0;
    for (const s of t.seats) s.ready = false;
    pairUp(t);
    touch(t);
    return;
  }
  // Battle: on once it has been watched by everyone here, or its time is up.
  if (!late && !(people.length && people.every((s) => s.ready))) return;
  if (t.round >= ROUNDS) {
    t.phase = 'over';
    t.ms = t.lasts = 0;
    touch(t);
  } else deal(t);
}

/** Everyone's place (1 is first): crowns, then creatures still standing at the ends. Equal is equal. */
export function places(t: Pick<Table, 'seats'>): number[] {
  const v = t.seats.map((s) => s.crowns * 100 + s.standing);
  return v.map((x) => 1 + v.filter((y) => y > x).length);
}

// ---- What a device is sent ----

export interface TableView {
  round: number;
  phase: Phase;
  /** ms left on the clock (0: none), in fives of seconds so it isn't sent all the time. */
  left: number;
  teams: number[];
  twist: Twist;
  /** Crowns, creatures still standing and "done for now" for each seat. */
  all: [number, number, 0 | 1][];
  me: {
    pack: Dealt[] | null; packKept: number; waiting: number; kept: number; line: [number, number, number, number][]; bench: [number, number, number, number][];
    snacks: number; answered: number; right: number; ready: boolean; wins: number; seen: number[];
  } | null;
  /** My battle this round (or the one to watch): which pair, and both lines with mine first. */
  fight: { a: number; b: number; lines: [Line, Line]; seed: number; flip: boolean } | null;
}
const thin = (l: Line): [number, number, number, number][] => l.map((p) => [p.c, p.l, p.b, p.h]);
export const pals = (l: readonly (readonly [number, number, number, number])[]): Line => l.map(([c, l2, b, h]) => ({ c, l: l2, b, h }));

/** `i` null: somebody watching (the big screen), who sees the best battle of the round. */
export function viewTable(t: Table, i: number | null): TableView {
  const s = i === null ? null : t.seats[i];
  const look = (a: { a: number; b: number }) => t.seats[a.a].crowns + t.seats[a.b].crowns;
  const pair = t.phase !== 'battle' && t.phase !== 'over' ? null
    : (i !== null ? t.pairs.find((p) => p.a === i || p.b === i) : [...t.pairs].sort((x, y) => look(y) - look(x))[0]) ?? null;
  const limit = t.phase === 'draft' ? (t.clocks && s?.packs[0] ? PICK_MS - s.ms : 0) : t.lasts ? t.lasts - t.ms : 0;
  return {
    round: t.round, phase: t.phase, left: Math.max(0, Math.ceil(limit / 5000) * 5000), teams: t.teams, twist: t.twist,
    all: t.seats.map((x) => [x.crowns, x.standing, t.phase === 'draft' ? (x.kept >= PICKS ? 1 : 0) : x.ready ? 1 : 0]),
    me: s && {
      pack: t.phase === 'draft' ? s.packs[0]?.cards ?? null : null, packKept: s.packs[0]?.kept ?? 0, waiting: Math.max(0, s.packs.length - 1), kept: s.kept,
      line: thin(s.line), bench: thin(s.bench), snacks: s.snacks, answered: s.answered, right: s.right, ready: s.ready, wins: s.wins, seen: s.seen,
    },
    // Always as the room has it, `flip` when I am the second: the battle must be worked out the same way round everywhere.
    fight: pair && { a: pair.a, b: pair.b, lines: pair.lines, seed: pair.seed, flip: pair.b === i },
  };
}
