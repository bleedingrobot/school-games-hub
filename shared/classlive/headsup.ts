/**
 * Heads Up Numbers (Class Live `headsup`, docs/HEADSUP-PLAN.md): a real-life team game. Pupils join on their own
 * devices; the teacher taps Make teams and the site makes teams of about 4 from whoever joined. The first holder of each
 * team keeps their device: it is the team's only device with numbers on it. Everyone else puts theirs away.
 *
 * The holder puts the device on their forehead (or chest), screen facing their team, and it shows a number with maths
 * clues to say ("6 squared", "4 nines"). Teammates give the clues until the holder says it; a teammate taps Got it (or
 * Pass). One number a turn: then the device says "Pass to Leo" and counts 10 seconds while it is handed over, and Leo's
 * number comes up by itself. Round and round until the teacher's timer (2 to 5 minutes) or End.
 *
 * The number is the answer to the holder's own ladder question (that question is the first clue), so the holder works
 * at their own level; the other clues are made from the number here. Pure rules: headsupServer.ts loads, calls, saves.
 */
import { ROSTER_MAX, type RosterPupil } from './jail';

export const HEADSUP_LEVELS = ['junior', 'senior'] as const;
export type HeadsUpLevel = (typeof HEADSUP_LEVELS)[number];
export const DEFAULT_HEADSUP_LEVEL: HeadsUpLevel = 'senior';

/** About this many in a team (sizes are never more than 1 apart). */
export const TEAM_SIZE = 4;
/** The game's length in minutes (the teacher's choice). */
export const HU_LENGTHS = [2, 3, 4, 5] as const;
export const DEFAULT_HU_LENGTH = 3;
/** Where the clue-givers read the clues: on the holder's device (facing them), or on the big screen. */
export const CLUES_ON = ['ipad', 'screen'] as const;
export type CluesOn = (typeof CLUES_ON)[number];
export const DEFAULT_CLUES_ON: CluesOn = 'ipad';
/** The hand-over after each number: "Pass to Leo" and a 10 second countdown. */
export const SWAP_MS = 10_000;
/** One Got it or Pass at a time. */
export const TAP_GAP_MS = 700;
/** Clues made from the number (the ladder question is one more). */
export const MORE_CLUES = 4;

export const HU_TEAMS = [
  { name: 'Red', colour: '#e2533d' },
  { name: 'Blue', colour: '#3f7ee0' },
  { name: 'Green', colour: '#3ba55c' },
  { name: 'Yellow', colour: '#d9a514' },
  { name: 'Purple', colour: '#9b5bd8' },
  { name: 'Orange', colour: '#ec8a2c' },
  { name: 'Pink', colour: '#e0559b' },
  { name: 'Teal', colour: '#1fa5a0' },
] as const;

export interface HeadsUpCard {
  /** Counts up for the team, so a late Got it for an old card is refused. */
  n: number;
  number: number;
  /** The clue from the holder's own ladder question (null when it couldn't be read aloud), then the made clues. */
  ladder: string | null;
  clues: string[];
  /** The kept question it came from (null: a made-up number). */
  slot: number | null;
  /** Session time it showed. */
  from: number;
}

export interface HeadsUpTeam {
  order: string[];
  /** Index in `order` of who holds the device now (or is being passed it). */
  at: number;
  /** The pupil whose device is the team's (the first holder). Only it may play for the team. */
  device: string | null;
  score: number;
  /** The holder now, or null while the device is handed over (and before the start). */
  holder: string | null;
  /** Session time the hand-over ends (order[at]'s turn starts then), or null. */
  swapEnd: number | null;
  card: HeadsUpCard | null;
  cards: number;
  /** The last turn, for "Mia got it!". */
  last: { id: string; got: boolean } | null;
}

export interface HeadsUpMine {
  got: number;
  passes: number;
  turns: number;
  /** Ladder questions used (a seed for the next one). */
  answered: number;
  lastAt: number;
}

export interface HeadsUpGame {
  kind: 'headsup';
  /** Everyone who joined (names for the teams). */
  roster: RosterPupil[];
  level: HeadsUpLevel;
  cluesOn: CluesOn;
  /** The teacher tapped Make teams (teams are fixed from then on). */
  made: boolean;
  teams: HeadsUpTeam[];
  mine: Record<string, HeadsUpMine>;
}

export type HeadsUpEvent =
  | { type: 'hu_got'; t: number; team: number; pupil: string }
  | { type: 'hu_turn'; t: number; team: number; pupil: string }
  | { type: 'hu_swap'; t: number; team: number; pupil: string }
  | { type: 'hu_skip'; t: number; team: number; pupil: string };

export const huLevelOf = (v: unknown): HeadsUpLevel => (HEADSUP_LEVELS.includes(v as HeadsUpLevel) ? (v as HeadsUpLevel) : DEFAULT_HEADSUP_LEVEL);
export const huLengthOf = (v: unknown): number => ((HU_LENGTHS as readonly number[]).includes(v as number) ? (v as number) : DEFAULT_HU_LENGTH);
export const cluesOnOf = (v: unknown): CluesOn => (CLUES_ON.includes(v as CluesOn) ? (v as CluesOn) : DEFAULT_CLUES_ON);

export const freshHeadsUpMine = (): HeadsUpMine => ({ got: 0, passes: 0, turns: 0, answered: 0, lastAt: -Infinity });
const mineOf = (g: HeadsUpGame, id: string) => (g.mine[id] ??= freshHeadsUpMine());

/** A new game: nobody yet. Pupils join, then the teacher makes the teams. */
export function newHeadsUp(level: HeadsUpLevel, cluesOn: CluesOn): HeadsUpGame {
  return { kind: 'headsup', roster: [], level, cluesOn, made: false, teams: [], mine: {} };
}

/** How many teams for this many pupils: about 4 in each, never fewer than 2 in a team. */
export const teamCountFor = (n: number): number => Math.max(1, Math.min(Math.floor(n / 2), Math.round(n / TEAM_SIZE), HU_TEAMS.length));

/** A pupil joined: onto the list. Once the teams are made, onto the smallest team, last in its turn order. */
export function addHolder(g: HeadsUpGame, p: RosterPupil) {
  if (g.roster.some((x) => x.id === p.id) || g.roster.length >= ROSTER_MAX) return;
  g.roster.push(p);
  if (!g.made || !g.teams.length) return;
  const t = g.teams.reduce((a, b) => (b.order.length < a.order.length ? b : a));
  if (!t.order.length) {
    t.order.push(p.id);
    t.device ??= p.id;
    return;
  }
  // Just before whoever holds now (or is being passed it): so they come last, after everyone else has had a go.
  t.order.splice(t.at, 0, p.id);
  t.at += 1;
}

/** The teacher's Make teams: whoever joined, shuffled, dealt into teams of about 4. Each team's first holder keeps their device. */
export function makeTeams(g: HeadsUpGame, random: () => number): boolean {
  if (g.made || g.roster.length < 2) return false;
  const ids = g.roster.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)) % (i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const n = teamCountFor(ids.length);
  g.teams = Array.from({ length: n }, () => ({ order: [], at: 0, device: null, score: 0, holder: null, swapEnd: null, card: null, cards: 0, last: null }));
  ids.forEach((id, i) => g.teams[i % n].order.push(id));
  for (const t of g.teams) t.device = t.order[0] ?? null;
  g.made = true;
  return true;
}

/** The teacher's Start: every team's first holder has their number. */
export function startHeadsUp(g: HeadsUpGame, at: number): HeadsUpEvent[] {
  const out: HeadsUpEvent[] = [];
  g.teams.forEach((t, i) => {
    const id = t.order[t.at];
    if (!id) return;
    t.holder = id;
    t.swapEnd = null;
    mineOf(g, id).turns += 1;
    out.push({ type: 'hu_turn', t: at, team: i, pupil: id });
  });
  return out;
}

/** Who holds the device now, or is being passed it. */
export const holderOf = (t: HeadsUpTeam): string | null => t.holder ?? (t.order.length ? t.order[t.at % t.order.length] : null);
/** Who it goes to after the holder now (while it's handed over: who it's going to). */
export const passToOf = (t: HeadsUpTeam): string | null => {
  if (!t.order.length) return null;
  return t.holder === null ? t.order[t.at % t.order.length] : t.order[(t.at + 1) % t.order.length];
};

/** One number a turn: it was guessed or passed, so the device goes to the next holder (a 10 s hand-over). */
function endTurn(t: HeadsUpTeam, team: number, id: string, got: boolean, at: number): HeadsUpEvent {
  t.last = { id, got };
  t.holder = null;
  t.card = null;
  t.at = t.order.length ? (t.at + 1) % t.order.length : 0;
  t.swapEnd = at + SWAP_MS;
  return { type: 'hu_swap', t: at, team, pupil: t.order[t.at] ?? id };
}

/** Starts every turn whose hand-over is done (or stops everything, when the game ends). */
export function settleHeadsUp(g: HeadsUpGame, at: number, all = false): HeadsUpEvent[] {
  const out: HeadsUpEvent[] = [];
  g.teams.forEach((t, i) => {
    if (all) {
      t.holder = null;
      t.swapEnd = null;
      t.card = null;
      return;
    }
    if (t.holder !== null || t.swapEnd === null || at < t.swapEnd) return;
    const id = t.order[t.at % t.order.length];
    t.swapEnd = null;
    if (!id) return;
    t.holder = id;
    mineOf(g, id).turns += 1;
    out.push({ type: 'hu_turn', t: at, team: i, pupil: id });
  });
  return out;
}

/** The next hand-over end of any team (for the server's clock). */
export function headsUpDeadline(g: HeadsUpGame, startedAt: number | null): number | null {
  if (startedAt === null) return null;
  const ends = g.teams.map((t) => t.swapEnd).filter((x): x is number => x !== null);
  return ends.length ? Math.min(...ends) : null;
}

export type HeadsUpRefusal = 'team' | 'not_you' | 'not_now' | 'old_card' | 'too_soon';

/** "Not here?" while the device is handed over: skip them, the next one is passed it (the 10 s start again). */
export function skipHolder(g: HeadsUpGame, team: number, at: number): HeadsUpEvent[] {
  const t = g.teams[team];
  if (!t || t.order.length < 2 || t.holder !== null || t.swapEnd === null) return [];
  const id = t.order[t.at];
  t.at = (t.at + 1) % t.order.length;
  t.swapEnd = at + SWAP_MS;
  return [{ type: 'hu_skip', t: at, team, pupil: id }];
}

/** A new number for the holder (the server made it from their question). */
export function dealCard(g: HeadsUpGame, team: number, card: Omit<HeadsUpCard, 'n' | 'from'>, at: number): HeadsUpCard | null {
  const t = g.teams[team];
  if (!t?.holder) return null;
  mineOf(g, t.holder).answered += 1;
  t.cards += 1;
  t.card = { ...card, n: t.cards, from: at };
  return t.card;
}

export type HeadsUpTap = { ok: true; got: boolean; card: HeadsUpCard; events: HeadsUpEvent[] } | { ok: false; reason: HeadsUpRefusal; events: HeadsUpEvent[] };

/** A teammate tapped Got it (the holder said the number) or Pass, for card `n`. Either way the turn is over. */
export function tapCard(g: HeadsUpGame, team: number, id: string, n: unknown, got: boolean, at: number): HeadsUpTap {
  const t = g.teams[team];
  if (!t) return { ok: false, reason: 'team', events: [] };
  const events = settleHeadsUp(g, at);
  if (t.holder !== id) return { ok: false, reason: 'not_now', events };
  const card = t.card;
  if (!card || card.n !== n) return { ok: false, reason: 'old_card', events };
  const m = mineOf(g, id);
  if (at - m.lastAt < TAP_GAP_MS) return { ok: false, reason: 'too_soon', events };
  m.lastAt = at;
  if (got) {
    m.got += 1;
    t.score += 1;
    events.push({ type: 'hu_got', t: at, team, pupil: id });
  } else m.passes += 1;
  events.push(endTurn(t, team, id, got, at));
  return { ok: true, got, card, events };
}

/** Team places by score. */
export const headsUpPlaces = (g: HeadsUpGame): number[] => g.teams.map((_, i) => i).sort((a, b) => g.teams[b].score - g.teams[a].score);

/** The winning team (most numbers), or null on a tie at the top or nothing scored. */
export function headsUpWinner(g: HeadsUpGame): number | null {
  const [a, b] = headsUpPlaces(g);
  if (a === undefined || g.teams[a].score === 0) return null;
  if (b !== undefined && g.teams[b].score === g.teams[a].score) return null;
  return a;
}

// ---- Clues ----

/** A number as people say it: no float dust (0.30000000000000004 -> 0.3). */
export const say = (x: number): string => String(Number(x.toFixed(6)));

/** The ladder question as a clue to read out: "7 × 8", "? × 8 = 56", "Round 347 to the nearest 10". */
export function ladderClue(q: { parts: string[]; prompt?: string; choices?: number[]; choiceLabels?: string[]; figure?: unknown }): string | null {
  if (q.choices || q.choiceLabels || q.figure || !q.parts.length) return null;
  let parts = q.parts.slice();
  if (parts.length > 2 && parts[parts.length - 1] === '?' && parts[parts.length - 2] === '=') parts = parts.slice(0, -2);
  const text = parts.join(' ').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  const full = q.prompt ? `${q.prompt.replace(/[.:]\s*$/, '')}: ${text}` : text;
  return full.length > 90 ? null : full;
}

/** The same clue, either way round ("5 × 4" and "4 × 5"). */
export function sameClue(a: string, b: string | null): boolean {
  if (!b) return false;
  const flip = (x: string) => x.replace(/^(\S+) × (\S+)$/, '$2 × $1');
  return a === b || flip(a) === b;
}

/** A number fit for Heads Up: a whole number or a short decimal, not huge. */
export const fitNumber = (x: number): boolean => Number.isFinite(x) && Math.abs(x) <= 100_000 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;

/** A made-up number when the holder's question can't be a card (a picking question, a picture). */
export function madeNumber(level: HeadsUpLevel, random: () => number): number {
  return level === 'junior' ? 3 + Math.floor(random() * 28) : 6 + Math.floor(random() * 139);
}

const pickOf = <T,>(list: T[], random: () => number): T => list[Math.floor(random() * list.length) % list.length];
const between = (lo: number, hi: number, random: () => number) => lo + (Math.floor(random() * (hi - lo + 1)) % (hi - lo + 1));
const NUM_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const PLURAL = ['', 'ones', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'elevens', 'twelves'];

/**
 * Clues for a number, easiest kinds for juniors (adding on, taking away, doubles, tens and ones) and more for seniors
 * (squares, "4 nines", division, halves). Always at least one; never the number itself on its own.
 */
export function cluesFor(n: number, level: HeadsUpLevel, random: () => number, count = MORE_CLUES): string[] {
  const whole = Number.isInteger(n);
  const kinds: (() => string | null)[] = [];
  const senior = level === 'senior';
  // Adding on and taking away.
  kinds.push(() => {
    if (whole && n >= 2) { const a = between(1, Math.max(1, Math.min(senior ? 30 : 9, n - 1)), random); return `${say(n - a)} + ${a}`; }
    if (!whole) return `${say(n - 1)} + 1`;
    return null;
  });
  kinds.push(() => { const b = whole ? between(1, senior ? 25 : 9, random) : 0.5; return `${say(n + b)} − ${say(b)}`; });
  // 1 more / 1 less and 10 more / 10 less are junior clues only: too easy for seniors (James, 29 Nov 2026).
  if (!senior && whole && n >= 0 && n <= 1000) kinds.push(() => (random() < 0.5 ? `1 more than ${n - 1}` : `1 less than ${n + 1}`));
  if (!senior && whole && n >= 10 && n <= 990) kinds.push(() => (random() < 0.5 && n >= 20 ? `10 more than ${n - 10}` : `10 less than ${n + 10}`));
  // Doubles and halves.
  if (n > 0 && whole && n % 2 === 0) kinds.push(() => `double ${n / 2}`);
  if (n > 0 && (senior || n <= 20)) kinds.push(() => `half of ${say(n * 2)}`);
  // Tens and ones.
  if (whole && n >= 11 && n <= 99 && n % 10 !== 0) kinds.push(() => `${Math.floor(n / 10)} tens and ${n % 10} ones`);
  if (whole && n >= 101 && n <= 999) kinds.push(() => `${Math.floor(n / 100)} hundreds, ${Math.floor(n / 10) % 10} tens and ${n % 10} ones`);
  if (senior && whole && n > 0) {
    // Squares and cubes.
    const r = Math.round(Math.sqrt(n));
    if (r >= 2 && r * r === n) kinds.push(() => `${r} squared`);
    const c = Math.round(Math.cbrt(n));
    if (c >= 2 && c * c * c === n) kinds.push(() => `${c} cubed`);
    // Times tables: "4 nines" or "6 × 7".
    const pairs: [number, number][] = [];
    for (let a = 2; a <= 12; a++) if (n % a === 0 && n / a >= 2 && n / a <= 12 && a <= n / a) pairs.push([a, n / a]);
    if (pairs.length) {
      kinds.push(() => { const [a, b] = pickOf(pairs, random); return random() < 0.5 ? `${NUM_WORDS[a]} ${PLURAL[b]}` : `${b} × ${a}`; });
      kinds.push(() => { const [a, b] = pickOf(pairs, random); return `${a} × ${b}`; });
    } else if (n % 10 === 0 && n <= 1200 && n / 10 >= 2) kinds.push(() => `${n / 10} × 10`);
    // Division.
    if (n <= 200) kinds.push(() => { const k = between(2, 9, random); return `${n * k} ÷ ${k}`; });
  }
  if (senior && !whole && n > 0 && n < 1000) kinds.push(() => `${say(n * 10)} ÷ 10`);
  // Shuffle the kinds, keep different clues.
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)) % (i + 1);
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const out: string[] = [];
  for (const k of kinds) {
    const c = k();
    if (c && !out.includes(c) && c !== say(n)) out.push(c);
    if (out.length >= count) break;
  }
  // A last hint for the stuck: odd or even, and its neighbourhood.
  if (whole && out.length < count + 1) {
    const step = Math.abs(n) < 100 ? 10 : 100;
    const lo = Math.floor(n / step) * step;
    out.push(`${n % 2 === 0 ? 'Even' : 'Odd'}, between ${lo} and ${lo + step}`);
  }
  return out.length ? out : [`${say(n - 1)} + 1`];
}
