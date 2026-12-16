/**
 * Code Hunt, Grid Map (Class Live `hunt`, docs/HUNT-PLAN.md): a real-life treasure trail round the school. Ten QR
 * posters are put up at ten places, each in its own square of the school map's grid (columns A to U, rows 1 to 17; James asked for a finer grid, 16 Dec 2026).
 * Pupils join on their own devices; the teacher taps Make teams (teams of about 4) and each team's first pupil keeps
 * their device: it is the team's only device in the game.
 *
 * A stop: the solver (turns go round the team) answers a question from their own maths ladder. Right, and the device
 * shows the next poster's grid square ("F8"); after 2 wrong answers it shows it anyway. The team runs there and scans the
 * poster's QR code (or types the 4 letters under it). The right poster: the stop is done and the next solver gets a
 * question. Another poster: "That one is in C8. Yours is in F8." Every team has its own route, and no two teams head for
 * the same poster on the same leg, so following another team never works.
 *
 * Pure rules: huntServer.ts loads, calls and saves.
 */
import { ROSTER_MAX, type RosterPupil } from './jail';
import { teamCountFor, HU_TEAMS } from './headsup';

/** The map's grid (docs/HUNT-PLAN.md, the redrawn school map). Letter first, then number: "C4". */
export const HUNT_COLS = 'ABCDEFGHIJKLMNOPQRSTU';
export const HUNT_ROWS = 17;

/**
 * The ten posters. `code`: the 4 letters printed under the QR (the QR says `CODEHUNT:<code>`); fixed, so a printed set
 * lasts. `x`, `y`: where the poster is on the map, as a share of the map's width and height (0 to 1, from the top left),
 * for the big screen's pins; `square` must be the grid square at that spot (a test checks).
 *
 * Where each poster goes is James's to pick (16 Dec 2026: "Once you show me the map I can give you qr code locations").
 * Until he does, these are stand-in spots, one per grid square, and `HUNT_STAND_IN` says so on the teacher's card.
 */
export interface HuntPoster {
  n: number;
  code: string;
  /** Where it goes, for the teacher (never shown to pupils, whose map has no place names). */
  place: string;
  square: string;
  x: number;
  y: number;
}

export const HUNT_STAND_IN = true;

export const HUNT_POSTERS: readonly HuntPoster[] = [
  { n: 1, code: 'BRXQ', place: 'Hall door', square: 'D11', x: 0.16, y: 0.6 },
  { n: 2, code: 'FMTW', place: 'Library', square: 'H7', x: 0.37, y: 0.41 },
  { n: 3, code: 'HKZD', place: 'Office', square: 'H12', x: 0.35, y: 0.66 },
  { n: 4, code: 'JPCV', place: 'Playground', square: 'J7', x: 0.46, y: 0.37 },
  { n: 5, code: 'NGWR', place: 'Tūī room', square: 'J13', x: 0.43, y: 0.74 },
  { n: 6, code: 'QDTB', place: 'Room 7', square: 'K9', x: 0.52, y: 0.51 },
  { n: 7, code: 'RVMH', place: 'Field', square: 'M6', x: 0.58, y: 0.31 },
  { n: 8, code: 'TXKF', place: 'Room 13', square: 'N10', x: 0.66, y: 0.56 },
  { n: 9, code: 'WCJN', place: 'Netball Court', square: 'O7', x: 0.7, y: 0.38 },
  { n: 10, code: 'ZHPG', place: 'All Weather Turf', square: 'R5', x: 0.82, y: 0.24 },
];

/** The grid square at a spot on the map (shares of its width and height). */
export function squareAt(x: number, y: number): string {
  const c = Math.max(0, Math.min(HUNT_COLS.length - 1, Math.floor(x * HUNT_COLS.length)));
  const r = Math.max(0, Math.min(HUNT_ROWS - 1, Math.floor(y * HUNT_ROWS)));
  return `${HUNT_COLS[c]}${r + 1}`;
}

/** Which poster a scan or a typed code is (index into HUNT_POSTERS), or -1. Takes "CODEHUNT:BRXQ", "brxq", " BRXQ ". */
export function posterOfCode(raw: unknown): number {
  if (typeof raw !== 'string') return -1;
  const t = raw.toUpperCase().replace(/^\s*CODEHUNT\s*[:\-]?\s*/, '').replace(/[^A-Z]/g, '');
  return t.length === 4 ? HUNT_POSTERS.findIndex((p) => p.code === t) : -1;
}

/** What the QR code says. */
export const qrText = (p: HuntPoster) => `CODEHUNT:${p.code}`;

/** How many posters each team finds (the teacher's choice). */
export const HUNT_STOPS = [4, 6, 8, 10] as const;
export const DEFAULT_HUNT_STOPS = 6;
/** The game's length in minutes (the teacher's choice). */
export const HUNT_LENGTHS = [10, 15, 20, 30] as const;
export const DEFAULT_HUNT_LENGTH = 20;
/** Wrong answers at one stop before the square shows anyway (nobody gets stuck). */
export const WRONG_BEFORE_CLUE = 2;

/** How a team is told where the next poster is (James, 16 Dec 2026: Grid Map first, then Compass Points). */
export type HuntMode = 'grid' | 'compass';
export const HUNT_MODES: readonly HuntMode[] = ['grid', 'compass'];
export const huntModeOf = (v: unknown): HuntMode => (v === 'compass' ? 'compass' : 'grid');

/** Chest Code: wrong codes before the iPad shows the digits again. */
export const CHEST_TRIES_BEFORE_HELP = 3;

/** One compass point: te reo first, then English (the school's words). */
export interface CompassPoint { reo: string; en: string; arrow: string }
const POINTS: Record<string, CompassPoint> = {
  N: { reo: 'Raki', en: 'north', arrow: '⬆️' }, S: { reo: 'Tonga', en: 'south', arrow: '⬇️' },
  E: { reo: 'Rāwhiti', en: 'east', arrow: '➡️' }, W: { reo: 'Uru', en: 'west', arrow: '⬅️' },
  NE: { reo: 'Raki-mā-Rāwhiti', en: 'north-east', arrow: '↗️' }, NW: { reo: 'Raki-mā-Uru', en: 'north-west', arrow: '↖️' },
  SE: { reo: 'Tonga-mā-Rāwhiti', en: 'south-east', arrow: '↘️' }, SW: { reo: 'Tonga-mā-Uru', en: 'south-west', arrow: '↙️' },
};

/**
 * Compass Points: from one square to another as compass moves on the map (north is straight up, so a smaller row
 * number is north). `head` is the 8-point direction to set off in; `legs` are the squares to walk north/south, then
 * east/west. Null when the squares are the same or can't be read.
 */
export function compassWay(from: string, to: string): { head: CompassPoint; legs: { point: CompassPoint; squares: number }[] } | null {
  const c0 = HUNT_COLS.indexOf(from[0]), c1 = HUNT_COLS.indexOf(to[0]);
  const r0 = Number(from.slice(1)), r1 = Number(to.slice(1));
  if (c0 < 0 || c1 < 0 || !r0 || !r1) return null;
  const east = c1 - c0, south = r1 - r0;
  if (!east && !south) return null;
  const ns = south < 0 ? 'N' : south > 0 ? 'S' : '';
  const ew = east > 0 ? 'E' : east < 0 ? 'W' : '';
  // Mostly one way (over twice the other): head that way; otherwise the in-between point.
  const big = Math.abs(south) > 2 * Math.abs(east) ? ns : Math.abs(east) > 2 * Math.abs(south) ? ew : ns + ew;
  const legs: { point: CompassPoint; squares: number }[] = [];
  if (ns) legs.push({ point: POINTS[ns], squares: Math.abs(south) });
  if (ew) legs.push({ point: POINTS[ew], squares: Math.abs(east) });
  return { head: POINTS[big || ns || ew], legs };
}
/** One answer or scan at a time. */
export const HUNT_GAP_MS = 600;

export const HUNT_TEAMS = HU_TEAMS;

export interface HuntTeam {
  order: string[];
  /** Index in `order` of the solver now. */
  at: number;
  /** The pupil whose device is the team's (the first one). Only it may play for the team. */
  device: string | null;
  /** Poster indexes, in order; `stop` of them found. */
  route: number[];
  stop: number;
  /** Answering a question, looking for the poster, or (Chest Code, all found) opening the chest. */
  phase: 'solve' | 'find' | 'chest';
  /** Wrong answers at this stop. */
  wrong: number;
  /** Scans of the wrong poster (all game). */
  misses: number;
  /** Session time the team finished (the last poster, or the chest opened), or null. */
  doneAt: number | null;
  /** Chest Code: one digit for each poster, in route order (empty when the chest is off). */
  digits?: number[];
  /** Chest Code: wrong codes typed. */
  chestTries?: number;
  /** The last poster found (for the big screen's pin). */
  last: { poster: number; by: string; t: number } | null;
  /** "Start with my class": the team's iPad typed its code (James, 17 Dec 2026). */
  ready?: boolean;
}

export interface HuntMine {
  right: number;
  wrong: number;
  /** Every answer (seeds the next question). */
  answered: number;
  /** Posters found while they were the solver. */
  found: number;
  lastAt: number;
}

export interface HuntGame {
  kind: 'hunt';
  /** Everyone who joined (names for the teams). */
  roster: RosterPupil[];
  stops: number;
  /** Grid Map (coordinates) or Compass Points (directions from the last poster). Old games: grid. */
  mode?: HuntMode;
  /** Chest Code on: each poster gives a digit, and the team opens a chest with them at the end. */
  chest?: boolean;
  /** Compass words in te reo Māori first (James, 17 Dec 2026: a switch). Old games: on. */
  reo?: boolean;
  /**
   * "Start with my class" (James, 17 Dec 2026; like Real-life Four Corners): the class list loads, the teacher taps away
   * pupils off, Make teams picks a starter for each team, who types their team's code on any iPad (/#/station). Each
   * team's pin and key (only the teacher's screen sees these) are dealt at Make teams. Missing: pupils sign in and join.
   */
  stations?: { teams: { pin: string; key: string }[] };
  /** Pupils the teacher marked away ("Start with my class"): left out of the teams. */
  away?: string[];
  made: boolean;
  teams: HuntTeam[];
  mine: Record<string, HuntMine>;
  /** Teams in the order they finished. */
  finished: number[];
}

export type HuntEvent =
  | { type: 'hunt_right'; t: number; team: number; pupil: string }
  | { type: 'hunt_found'; t: number; team: number; pupil: string; poster: number }
  | { type: 'hunt_done'; t: number; team: number; place: number }
  | { type: 'hunt_skip'; t: number; team: number; pupil: string }
  | { type: 'hunt_chest'; t: number; team: number; right: boolean }
  | { type: 'hunt_ready'; t: number; team: number }
  /** "Start with my class": the teacher marked a pupil away or back (`who`: they aren't in the room). */
  | { type: 'hunt_away'; t: number; who: string; away: boolean };

export const huntStopsOf = (v: unknown): number => ((HUNT_STOPS as readonly number[]).includes(v as number) ? (v as number) : DEFAULT_HUNT_STOPS);
export const huntLengthOf = (v: unknown): number => ((HUNT_LENGTHS as readonly number[]).includes(v as number) ? (v as number) : DEFAULT_HUNT_LENGTH);

export const freshHuntMine = (): HuntMine => ({ right: 0, wrong: 0, answered: 0, found: 0, lastAt: -Infinity });
const mineOf = (g: HuntGame, id: string) => (g.mine[id] ??= freshHuntMine());

export function newHunt(stops: number, mode: HuntMode = 'grid', chest = false, reo = true): HuntGame {
  return { kind: 'hunt', roster: [], stops: Math.min(huntStopsOf(stops), HUNT_POSTERS.length), mode, chest, reo, made: false, teams: [], mine: {}, finished: [] };
}

const shuffled = <T,>(list: T[], random: () => number): T[] => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * A route for each team: `stops` different posters each, and on every leg no two teams head for the same poster (a
 * Latin rectangle), so following another team never works. Random each game. Needs teams <= posters.
 */
export function makeRoutes(teams: number, posters: number, stops: number, random: () => number): number[][] {
  const n = Math.min(stops, posters);
  for (let attempt = 0; attempt < 200; attempt++) {
    const routes: number[][] = Array.from({ length: teams }, () => []);
    let ok = true;
    for (let leg = 0; leg < n && ok; leg++) {
      const taken = new Set<number>();
      for (const t of shuffled(Array.from({ length: teams }, (_, i) => i), random)) {
        const free = Array.from({ length: posters }, (_, i) => i).filter((p) => !taken.has(p) && !routes[t].includes(p));
        if (!free.length) { ok = false; break; }
        const p = free[Math.floor(random() * free.length) % free.length];
        routes[t].push(p);
        taken.add(p);
      }
    }
    if (ok) return routes;
  }
  // Always works: a shuffled order, each team starting at a different place in it.
  const order = shuffled(Array.from({ length: posters }, (_, i) => i), random);
  return Array.from({ length: teams }, (_, t) => Array.from({ length: n }, (_, j) => order[(t + j) % posters]));
}

/** A pupil joined: onto the list; once the teams are made, onto the smallest team, last in its turns. */
export function addHunter(g: HuntGame, p: RosterPupil) {
  if (g.roster.some((x) => x.id === p.id) || g.roster.length >= ROSTER_MAX) return;
  g.roster.push(p);
  if (!g.made || !g.teams.length) return;
  const t = g.teams.reduce((a, b) => (b.order.length < a.order.length ? b : a));
  t.order.push(p.id);
  t.device ??= p.id;
}

/** The teacher's Make teams: whoever joined, shuffled, teams of about 4 (at most 8, so never more teams than posters). */
export function makeHuntTeams(g: HuntGame, random: () => number): boolean {
  if (g.made || g.roster.length < 2) return false;
  const ids = shuffled(g.roster.filter((p) => !g.away?.includes(p.id)).map((p) => p.id), random);
  if (ids.length < 2) return false;
  const n = Math.min(teamCountFor(ids.length), HUNT_POSTERS.length);
  const routes = makeRoutes(n, HUNT_POSTERS.length, g.stops, random);
  g.teams = routes.map((route) => ({
    order: [], at: 0, device: null, route, stop: 0, phase: 'solve' as const, wrong: 0, misses: 0, doneAt: null, last: null,
    ...(g.chest ? { digits: route.map(() => Math.floor(random() * 10) % 10), chestTries: 0 } : {}),
  }));
  ids.forEach((id, i) => g.teams[i % n].order.push(id));
  for (const t of g.teams) t.device = t.order[0] ?? null;
  g.made = true;
  return true;
}

export const solverOf = (t: HuntTeam): string | null => (t.order.length ? t.order[t.at % t.order.length] : null);
/** The poster this team is looking for now, or null when they've finished. */
export const targetOf = (t: HuntTeam): number | null => (t.stop < t.route.length ? t.route[t.stop] : null);
export const squareOfPoster = (i: number): string => HUNT_POSTERS[i]?.square ?? '?';

export type HuntRefusal = 'done' | 'not_solver' | 'solve_first' | 'find_first' | 'too_soon' | 'not_a_poster';

/** The solver answered their question (marked on the server). Right, or the 2nd wrong: on to finding the poster. */
export function answerHunt(g: HuntGame, team: number, id: string, right: boolean, at: number): { ok: true; events: HuntEvent[]; free: boolean } | { ok: false; reason: HuntRefusal } {
  const t = g.teams[team];
  if (!t || t.doneAt !== null) return { ok: false, reason: 'done' };
  if (solverOf(t) !== id) return { ok: false, reason: 'not_solver' };
  if (t.phase !== 'solve') return { ok: false, reason: 'find_first' };
  const m = mineOf(g, id);
  if (at - m.lastAt < HUNT_GAP_MS) return { ok: false, reason: 'too_soon' };
  m.lastAt = at;
  m.answered += 1;
  if (right) {
    m.right += 1;
    t.phase = 'find';
    return { ok: true, free: false, events: [{ type: 'hunt_right', t: at, team, pupil: id }] };
  }
  m.wrong += 1;
  t.wrong += 1;
  if (t.wrong >= WRONG_BEFORE_CLUE) {
    t.phase = 'find';
    return { ok: true, free: true, events: [] };
  }
  return { ok: true, free: false, events: [] };
}

export type HuntScan =
  | { ok: true; found: true; events: HuntEvent[] }
  | { ok: true; found: false; square: string }
  | { ok: false; reason: HuntRefusal };

/** The team scanned poster `poster` (or typed its code). The right one: the stop is done, the next solver's turn. */
export function scanHunt(g: HuntGame, team: number, poster: number, at: number): HuntScan {
  const t = g.teams[team];
  if (!t || t.doneAt !== null) return { ok: false, reason: 'done' };
  if (poster < 0 || poster >= HUNT_POSTERS.length) return { ok: false, reason: 'not_a_poster' };
  if (t.phase !== 'find') return { ok: false, reason: 'solve_first' };
  if (poster !== targetOf(t)) {
    t.misses += 1;
    return { ok: true, found: false, square: squareOfPoster(poster) };
  }
  const by = solverOf(t) ?? '';
  if (by) mineOf(g, by).found += 1;
  t.last = { poster, by, t: at };
  t.stop += 1;
  t.wrong = 0;
  t.phase = 'solve';
  t.at = t.order.length ? (t.at + 1) % t.order.length : 0;
  const events: HuntEvent[] = [{ type: 'hunt_found', t: at, team, pupil: by, poster }];
  if (t.stop >= t.route.length && g.chest) t.phase = 'chest';
  else if (t.stop >= t.route.length) {
    t.doneAt = at;
    g.finished.push(team);
    events.push({ type: 'hunt_done', t: at, team, place: g.finished.length });
  }
  return { ok: true, found: true, events };
}

/** Chest Code: the team types the digits from every poster, in order. Right opens the chest and finishes the team. */
export function openChest(g: HuntGame, team: number, code: unknown, at: number): { ok: true; right: boolean; events: HuntEvent[] } | { ok: false; reason: HuntRefusal } {
  const t = g.teams[team];
  if (!t || t.doneAt !== null) return { ok: false, reason: 'done' };
  if (t.phase !== 'chest' || !t.digits) return { ok: false, reason: 'find_first' };
  const typed = typeof code === 'string' ? code.replace(/\D/g, '') : '';
  const right = typed === t.digits.join('');
  const events: HuntEvent[] = [{ type: 'hunt_chest', t: at, team, right }];
  if (!right) {
    t.chestTries = (t.chestTries ?? 0) + 1;
    return { ok: true, right, events };
  }
  t.doneAt = at;
  g.finished.push(team);
  events.push({ type: 'hunt_done', t: at, team, place: g.finished.length });
  return { ok: true, right, events };
}

/** "Start with my class": the teacher taps a pupil who is away (left out of the teams), or back. Before Make teams only. */
export function setHuntAway(g: HuntGame, id: string, away: boolean): boolean {
  if (g.made || !g.roster.some((p) => p.id === id)) return false;
  const list = g.away ?? [];
  g.away = away ? [...list.filter((x) => x !== id), id] : list.filter((x) => x !== id);
  return true;
}

/** "Not here?": the next pupil in the team solves instead (only before they've answered this stop's question). */
export function skipSolver(g: HuntGame, team: number, at: number): HuntEvent[] {
  const t = g.teams[team];
  if (!t || t.doneAt !== null || t.order.length < 2 || t.phase !== 'solve') return [];
  const id = solverOf(t) ?? '';
  t.at = (t.at + 1) % t.order.length;
  t.wrong = 0;
  return [{ type: 'hunt_skip', t: at, team, pupil: id }];
}

export const huntAllDone = (g: HuntGame): boolean => g.made && g.teams.length > 0 && g.teams.every((t) => t.doneAt !== null);

/** The winning team (first to find all its posters), or null. */
export const huntWinner = (g: HuntGame): number | null => g.finished[0] ?? null;

/** Team places: finished first, then by posters found. */
export function huntPlaces(g: HuntGame): number[] {
  const rest = g.teams.map((_, i) => i).filter((i) => !g.finished.includes(i)).sort((a, b) => g.teams[b].stop - g.teams[a].stop);
  return [...g.finished, ...rest];
}
