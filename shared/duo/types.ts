/**
 * Live matches for two pupils, each on their own device (docs/game-guide/12-two-player-live.md): what a game tells the
 * shared match room. A game puts its rules in `shared/<id>/duo.ts`, default-exporting a `DuoRules`; the Cloudflare Worker
 * (cloudflare/duo-rooms) finds it by folder and runs it for two friends, and the same rules run in the page for a match with the
 * computer and in the tests.
 *
 * Pure TypeScript: no DOM, no Node, no database, nothing imported from src/.
 */

export type Seat = 0 | 1;

/** One marked ladder answer, signed by the `duo` server function so a device can't make one up. */
export interface DuoBoost {
  /** Which question it was: the room counts each one once. */
  id: string;
  right: boolean;
  /** Right, and quick for that skill. */
  quick: boolean;
}

/** Numbers a round gives one pupil, by short name (`{ koala: 2 }`): up to 12 names of a-z and 0-9, each 0 to 1,000,000. */
export type DuoNumbers = Record<string, number>;

/**
 * How a round ended. In a match with a friend the room signs it, and the `duo` server function keeps each pupil's numbers
 * in public.duo_players: `add` is added up (`sums`), `best` keeps the highest and `least` the lowest (`bests`), each a pair,
 * one for each seat. Achievements and boards read them there.
 */
export interface DuoResult {
  /** Null: a draw, or a game played together (say how it went in `add`). */
  winner: Seat | null;
  add?: [DuoNumbers, DuoNumbers];
  best?: [DuoNumbers, DuoNumbers];
  least?: [DuoNumbers, DuoNumbers];
}

export interface DuoStart {
  seed: number;
  /** What each seat chose (already through `readPick`). */
  picks: [unknown, unknown];
  /** True for a seat the computer plays from the start. */
  bots: [boolean, boolean];
  /** What the match was opened with (the rival, the course, the level). It came from the inviter's device: check it. */
  setup: unknown;
}

/**
 * One game's rules. `S` is the state of one round: plain JSON (no Maps, classes or functions), because the room keeps a
 * copy in storage and carries on from it after a publish restarts it.
 */
export interface DuoRules<S = unknown> {
  /** The game's id, as its folder. */
  id: string;
  /** How often the room runs `tick` and sends what changed, in ms: 50 for action, 100 to 250 for calmer games. */
  tickMs: number;
  /** The longest message a device may send (default 600 letters). */
  maxMessage?: number;
  /** Makes what a seat chose safe to use; gets null for a computer player or a device that hasn't said. */
  readPick(raw: unknown, seat: Seat, setup: unknown): unknown;
  start(from: DuoStart): S;
  /** A message from a seat's device. Check everything in it: a device can send anything. */
  input(s: S, seat: Seat, raw: unknown): void;
  /** A marked answer for that seat (each question once). */
  boost(s: S, seat: Seat, b: DuoBoost): void;
  /** The computer takes over a seat (its device went quiet or left), or gives it back. */
  computer(s: S, seat: Seat, on: boolean): void;
  /** `ms` of play has gone by (never more than 250 at once). The rules also play the computer's seats here. */
  tick(s: S, ms: number): void;
  /** What that seat's device needs to draw the game now. Keep it small: it goes out every tick that it changed. */
  view(s: S, seat: Seat): unknown;
  over(s: S): DuoResult | null;
}

/** What a signed ticket says about the match (made by the `duo` server function). */
export interface DuoTicket {
  /** The match (public.duo_matches.id). */
  m: number;
  game: string;
  seat: Seat;
  names: [string, string];
  /** Against (or with) the computer: seat 1 has no pupil. Only ever played in the page, never on Cloudflare. */
  solo: boolean;
  seed: number;
  setup: unknown;
}

/** What the room signs when a round ends; the `duo` server function reads it for rewards. */
export interface DuoEnd extends DuoResult {
  m: number;
  game: string;
  /** The round (1, then one more for each rematch). */
  n: number;
  /** For each seat, the share of the round the computer played it, 0 to 1. */
  computer: [number, number];
  solo: boolean;
  /** How long the round took, in seconds. */
  secs: number;
}

export type DuoPhase = 'wait' | 'play' | 'over';

export interface DuoSeatView {
  name: string;
  /** The computer is playing this seat now. */
  computer: boolean;
  /** The pupil left for good (as well as `computer`). */
  gone: boolean;
  ready: boolean;
  pick: unknown;
  /** Wants another round. */
  again: boolean;
}

/** The match as a device sees it, sent when something in it changes. */
export interface DuoInfo {
  seat: Seat;
  phase: DuoPhase;
  n: number;
  solo: boolean;
  seats: [DuoSeatView, DuoSeatView];
  /** In `wait`: ms until the round starts without whoever isn't ready, or null while nobody is. */
  startsIn: number | null;
}

/** The cheers a pupil can send: pictures and set words only, never typed. A game shows these, in this order. */
export const CHEERS = [
  { emoji: '👋', words: 'Hi!' },
  { emoji: '👏', words: 'Nice one!' },
  { emoji: '😂', words: 'Ha ha!' },
  { emoji: '😮', words: 'Whoa!' },
  { emoji: '💪', words: 'Good luck!' },
  { emoji: '🎉', words: 'Good game!' },
] as const;
