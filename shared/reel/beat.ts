/**
 * Beat races (docs/plans/reel-crab-team/PLAN.md): four crabs scuttle to the finish and the pupil's crab runs on taps in time:
 * left claw, right claw, or both. Hits build its rhythm (speed), a miss trips it. Every STREAK_TOKEN hits in a row earns a treat
 * to throw: a snack (your crab speeds up) or a splash (slows whoever is in front). The browser plays it live and the server plays
 * the same taps again to decide the place, so like the fight (fight.ts) it uses fixed 1/30 s steps, seeded random numbers and
 * only + - * /. Tap times are whole milliseconds from the first step.
 *
 * Exports (keep stable): CUPS, RACES_A_CUP, RIVALS, HIT_MS, STREAK_TOKEN, MAX_TOKENS, MAX_RACE_STEPS, LEAD_MS, makeChart, beatMs,
 * hitWindow, newRace, stepRace, standings, encodeTaps, decodeTaps, replayRace, botTaps, and the types Cup, Note, Tap, TapKey,
 * Runner, RaceState, RaceSetup, Judge.
 */
import { DT } from './config';
import type { FishId } from './fish';
import { hashSeed, makeRng } from './rng';

export interface Cup {
  name: string;
  what: string;
  bpm: number;
  /** Metres. */
  length: number;
  /** Usual running speed. */
  pace: number;
  /** The rivals' speed next to that. */
  rivals: number;
  /** Bars of tapping: 8 half-beats each. L, R, B (both claws) or a rest. */
  bars: string[];
  /** Coins (and a pearl and a hat) for winning it the first time. */
  bonus: number;
}

export const CUPS: Cup[] = [
  { name: 'Sandy Shuffle', what: 'A slow, steady beat to learn on.', bpm: 88, length: 130, pace: 5.0, rivals: 0.96, bonus: 40,
    bars: ['L.R.L.R.', 'L.R.L...', 'L...R.L.', 'L.L.R.R.', 'L.R.L.R.'] },
  { name: 'Rock Pool Rumba', what: 'Tap both claws together for the big jumps.', bpm: 96, length: 145, pace: 5.3, rivals: 1.03, bonus: 60,
    bars: ['L.R.L.R.', 'L.R.B...', 'B...L.R.', 'L.L.R.R.', 'L...B...'] },
  { name: 'Gull Gallop', what: 'Quick double steps.', bpm: 104, length: 160, pace: 5.55, rivals: 1.06, bonus: 80,
    bars: ['L.R.L.R.', 'LR..LR..', 'L.R.LR..', 'B...LR..', 'L.L.R.R.', 'L.R.B...'] },
  { name: 'Tide Tango', what: 'Listen for the taps between the beats.', bpm: 112, length: 175, pace: 5.75, rivals: 1.1, bonus: 100,
    bars: ['L.R.LRL.', 'L..R..L.', 'LR.L.R..', 'B..L.R..', 'L.R.L.B.', 'LR..LR..'] },
  { name: 'Golden Claw', what: 'The fastest feet in the bay.', bpm: 120, length: 190, pace: 5.95, rivals: 1.14, bonus: 150,
    bars: ['LRL.R.L.', 'L..R..B.', 'LR.LR.L.', 'B.L.R.B.', 'LRLR.L..', 'L.R.LRL.'] },
];
export const RACES_A_CUP = 3;

export interface Rival { name: string; crab: FishId; /** How uneven it runs. */ wobble: number }
export const RIVALS: Rival[] = [
  { name: 'Pinchy', crab: 'redcrab', wobble: 0.24 },
  { name: 'Sideways Sam', crab: 'purplecrab', wobble: 0.17 },
  { name: 'Captain Claws', crab: 'mudcrab', wobble: 0.1 },
];

/** Taps this near the note count: `perfect`, then `good`. */
export const HIT_MS = { perfect: 75, good: 165 };
export const STREAK_TOKEN = 10;
export const MAX_TOKENS = 3;
/** A race stops after 60 seconds, wherever the crabs are. */
export const MAX_RACE_STEPS = 30 * 60;
/** Four beats' count-in before the first note is part of the race clock; the crabs wait for it. */
export const LEAD_BEATS = 4;
const MAX_TAPS = 700;

export type TapKey = 'L' | 'R' | 'S' | 'W';
/** L and R are claws, S throws a snack, W splashes water. */
export interface Tap { ms: number; key: TapKey }
export interface Note { ms: number; key: 'L' | 'R'; /** One half of a both-claws note. */ both: boolean }
export type Judge = 'perfect' | 'good' | 'miss' | 'stray';

/** Half a beat in milliseconds. */
export const halfBeatMs = (cup: number): number => 30000 / CUPS[cup].bpm;
export const leadMs = (cup: number): number => halfBeatMs(cup) * 2 * LEAD_BEATS;

/** The taps of a race: bars from the cup, in fours like a tune (A B A C), left and right swapped now and then. */
export function makeChart(seed: string, cup: number): Note[] {
  const c = CUPS[cup];
  const rng = makeRng(hashSeed(`chart:${cup}:${seed}`));
  const half = halfBeatMs(cup);
  const out: Note[] = [];
  const end = MAX_RACE_STEPS * 1000 * DT;
  let at = leadMs(cup);
  while (at < end) {
    const a = c.bars[Math.floor(rng() * c.bars.length)];
    const b = c.bars[Math.floor(rng() * c.bars.length)];
    const d = c.bars[Math.floor(rng() * c.bars.length)];
    const swap = rng() < 0.5;
    for (const bar of [a, b, a, d]) {
      for (let i = 0; i < 8; i++) {
        const ch = bar[i];
        const ms = Math.round(at + i * half);
        if (ch === 'B') out.push({ ms, key: 'L', both: true }, { ms, key: 'R', both: true });
        else if (ch !== '.') out.push({ ms, key: (ch === 'L') !== swap ? 'L' : 'R', both: false });
      }
      at += 8 * half;
    }
  }
  return out.filter((n) => n.ms < end - 500);
}

export interface RaceSetup {
  seed: string;
  cup: number;
  crab: FishId;
  /** Trained levels, 0 to 5 (team.ts). */
  speed: number;
  rhythm: number;
  grit: number;
  /** The question was right: a treat to throw from the start. */
  boosted: boolean;
  /** The class's "gentle for all": more time for every tap. */
  gentle: boolean;
}

export interface Runner {
  /** 'you' or the rival's name. */
  who: string;
  crab: FishId;
  x: number;
  v: number;
  /** The step it crossed the line (0: still running). */
  done: number;
  /** Seconds left of a snack, a splash and a trip. */
  snack: number;
  splash: number;
  trip: number;
  /** Rivals: how it is running now, 0.7 to 1.3 or so. */
  form: number;
  wobble: number;
  change: number;
}

export interface RaceState {
  setup: RaceSetup;
  notes: Note[];
  /** One for each note once it is decided. */
  marks: (Judge | undefined)[];
  /** The first note not decided yet. */
  next: number;
  window: { perfect: number; good: number };
  length: number;
  steps: number;
  runners: Runner[];
  /** 0 to 1: how well the crab is moving to the beat. */
  rhythm: number;
  streak: number;
  best: number;
  hits: number;
  perfects: number;
  misses: number;
  tokens: number;
  over: boolean;
  /** What happened in the last step (for sounds and words). */
  events: ({ what: Judge; note: number; key: 'L' | 'R' } | { what: 'token' | 'snack' | 'finish' } | { what: 'splash'; who: string })[];
  rng: () => number;
}

export const hitWindow = (rhythm: number, gentle: boolean): { perfect: number; good: number } => {
  const k = (gentle ? 1.4 : 1) * (1 + rhythm * 0.05);
  return { perfect: Math.round(HIT_MS.perfect * k), good: Math.round(HIT_MS.good * k) };
};

export function newRace(setup: RaceSetup): RaceState {
  const notes = makeChart(setup.seed, setup.cup);
  const runner = (who: string, crab: FishId, wobble: number): Runner => ({ who, crab, x: 0, v: 0, done: 0, snack: 0, splash: 0, trip: 0, form: 1, wobble, change: 0 });
  return {
    setup, notes, marks: new Array<Judge | undefined>(notes.length), next: 0, window: hitWindow(setup.rhythm, setup.gentle), length: CUPS[setup.cup].length, steps: 0,
    runners: [runner('you', setup.crab, 0), ...RIVALS.map((r) => runner(r.name, r.crab, r.wobble))],
    rhythm: 0.4, streak: 0, best: 0, hits: 0, perfects: 0, misses: 0, tokens: setup.boosted ? 1 : 0, over: false, events: [], rng: makeRng(hashSeed(`rivals:${setup.seed}`)),
  };
}

function miss(s: RaceState, what: 'miss' | 'stray', note: number, key: 'L' | 'R'): void {
  const soft = 1 - s.setup.grit * 0.12;
  s.streak = 0;
  if (what === 'miss') {
    s.misses++;
    s.rhythm = Math.max(0, s.rhythm - 0.16 * soft);
    s.runners[0].trip = 0.35 * soft;
  } else s.rhythm = Math.max(0, s.rhythm - 0.06 * soft);
  s.events.push({ what, note, key });
}

function claw(s: RaceState, ms: number, key: 'L' | 'R'): void {
  // The nearest undecided note for this claw inside the window.
  let hit = -1;
  let off = s.window.good + 1;
  for (let i = s.next; i < s.notes.length && s.notes[i].ms <= ms + s.window.good; i++) {
    if (s.marks[i] !== undefined || s.notes[i].key !== key) continue;
    const d = Math.abs(s.notes[i].ms - ms);
    if (d < off) {
      off = d;
      hit = i;
    }
  }
  if (hit < 0) {
    // Tapping along in the count-in costs nothing.
    if (ms > leadMs(s.setup.cup) - s.window.good) miss(s, 'stray', -1, key);
    return;
  }
  const what: Judge = off <= s.window.perfect ? 'perfect' : 'good';
  s.marks[hit] = what;
  s.hits++;
  if (what === 'perfect') s.perfects++;
  s.rhythm = Math.min(1, s.rhythm + (what === 'perfect' ? 0.06 : 0.035));
  s.streak++;
  if (s.streak > s.best) s.best = s.streak;
  s.events.push({ what, note: hit, key });
  if (s.streak % STREAK_TOKEN === 0 && s.tokens < MAX_TOKENS) {
    s.tokens++;
    s.events.push({ what: 'token' });
  }
}

function treat(s: RaceState, key: 'S' | 'W'): void {
  if (s.tokens <= 0) return;
  if (key === 'S') {
    s.runners[0].snack = 2;
    s.events.push({ what: 'snack' });
  } else {
    let lead: Runner | null = null;
    for (const r of s.runners.slice(1)) if (r.done === 0 && r.splash <= 0 && (!lead || r.x > lead.x)) lead = r;
    if (!lead) return;
    lead.splash = 2.4;
    s.events.push({ what: 'splash', who: lead.who });
  }
  s.tokens--;
}

/** One 1/30 s step. `taps`: the taps made during it. The race is over when the pupil's crab crosses the line. */
export function stepRace(s: RaceState, taps: readonly Tap[]): void {
  if (s.over) return;
  s.steps++;
  s.events = [];
  const now = s.steps * 1000 * DT;
  for (const t of taps) {
    if (t.key === 'L' || t.key === 'R') claw(s, t.ms, t.key);
    else treat(s, t.key);
  }
  for (let i = s.next; i < s.notes.length && s.notes[i].ms + s.window.good < now - 34; i++) {
    if (s.marks[i] === undefined) {
      s.marks[i] = 'miss';
      miss(s, 'miss', i, s.notes[i].key);
    }
  }
  while (s.next < s.notes.length && s.marks[s.next] !== undefined) s.next++;

  const cup = CUPS[s.setup.cup];
  const go = now >= leadMs(s.setup.cup);
  const you = s.runners[0];
  for (const r of s.runners) {
    let target: number;
    if (r === you) {
      target = cup.pace * (0.77 + 0.35 * s.rhythm + 0.012 * s.setup.speed);
      if (r.trip > 0) target *= 0.55;
    } else {
      r.change -= DT;
      if (r.change <= 0) {
        r.change = 1.5 + s.rng() * 2;
        r.form = 1 - r.wobble + s.rng() * r.wobble * 2;
      }
      // Rivals ease off when well ahead and hurry when well behind, so races stay close.
      target = cup.pace * cup.rivals * r.form * (1 - Math.max(-0.1, Math.min(0.17, (r.x - you.x) * 0.014)));
    }
    if (r.snack > 0) target *= 1.45;
    if (r.splash > 0) target *= 0.5;
    if (!go) target = 0;
    if (r.done > 0) target = 0;
    r.v += (target - r.v) * 0.12;
    r.x += r.v * DT;
    r.snack = Math.max(0, r.snack - DT);
    r.splash = Math.max(0, r.splash - DT);
    r.trip = Math.max(0, r.trip - DT);
    if (r.done === 0 && r.x >= s.length) {
      r.done = s.steps;
      if (r === you) s.events.push({ what: 'finish' });
    }
  }
  if (you.done > 0 || s.steps >= MAX_RACE_STEPS) s.over = true;
}

/** Everyone in order: finished first (a tie goes to the pupil), then by how far they got. */
export function standings(s: RaceState): Runner[] {
  return [...s.runners].sort((a, b) => (a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.x - a.x));
}

/** The taps as text: milliseconds since the last tap in base 36 and L, R, S or W, comma separated ("1kL,cR"). */
export function encodeTaps(taps: readonly Tap[]): string {
  let last = 0;
  return taps.slice(0, MAX_TAPS).map((t) => {
    const d = t.ms - last;
    last = t.ms;
    return d.toString(36) + t.key;
  }).join(',');
}

export function decodeTaps(text: unknown): Tap[] | null {
  if (typeof text !== 'string' || text.length > MAX_TAPS * 6) return null;
  if (text === '') return [];
  const parts = text.split(',');
  if (parts.length > MAX_TAPS) return null;
  const out: Tap[] = [];
  let ms = 0;
  for (const part of parts) {
    const m = /^([0-9a-z]{1,4})([LRSW])$/.exec(part);
    if (!m) return null;
    ms += parseInt(m[1], 36);
    if (ms > MAX_RACE_STEPS * 1000 * DT) return null;
    out.push({ ms, key: m[2] as TapKey });
  }
  return out;
}

/** The step a tap belongs to: the first one that ends after it. The browser uses it too, so both play the same race. */
export const tapsUpTo = (taps: readonly Tap[], from: number, step: number): number => {
  let k = from;
  while (k < taps.length && taps[k].ms < step * 1000 * DT) k++;
  return k;
};

/** The whole race again from its taps. */
export function replayRace(setup: RaceSetup, taps: readonly Tap[]): RaceState {
  const s = newRace(setup);
  let k = 0;
  while (!s.over) {
    const to = tapsUpTo(taps, k, s.steps + 1);
    stepRace(s, taps.slice(k, to));
    k = to;
  }
  return s;
}

/** A pretend pupil's taps (tests and the preview's `?watch`): `skill` 0 to 1 hits that share of notes, `sloppy` ms early or late. */
export function botTaps(setup: RaceSetup, skill: number, sloppy: number, treats: boolean): Tap[] {
  const rng = makeRng(hashSeed(`bot:${setup.seed}`));
  const taps: Tap[] = [];
  let run = 0;
  for (const n of makeChart(setup.seed, setup.cup)) {
    if (rng() > skill) { run = 0; continue; }
    const ms = Math.max(0, Math.round(n.ms + (rng() * 2 - 1) * sloppy));
    taps.push({ ms, key: n.key });
    run++;
    if (treats && run % STREAK_TOKEN === 0) taps.push({ ms: ms + 40, key: run % 20 === 0 ? 'W' : 'S' });
  }
  return taps.sort((a, b) => a.ms - b.ms).slice(0, MAX_TAPS);
}
