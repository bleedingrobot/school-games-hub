/**
 * The smallest two-player game there is, a tug of war: the match room's tests run it, preview/duo/ plays it, and
 * docs/game-guide/12-two-player-live.md explains it. Copy it to start a new game's `shared/<id>/duo.ts`. It isn't in the
 * hub, and it has no `shared/tug/` folder, so the live rooms never load it.
 *
 * Tap to pull. Between pulls comes a question break for both at once; a right answer makes the next pulls stronger. First
 * to drag the ribbon 100 steps wins.
 */
import { breakBoost, breakComputer, breakTick, breakWon, newBreak, type QuestionBreak } from './break';
import type { DuoRules, Seat } from './types';

export interface TugState {
  /** Ribbon: -100 (seat 0 wins) to 100 (seat 1 wins). */
  at: number;
  strength: [number, number];
  taps: [number, number];
  computer: [boolean, boolean];
  /** Pull until 0, then a break. */
  pullMs: number;
  pause: QuestionBreak | null;
  random: number;
  winner: Seat | null;
}

export interface TugView {
  at: number;
  strength: [number, number];
  pullMs: number;
  /** In a question break: answers so far. */
  pause: { answered: [number, number]; right: [number, number]; ms: number } | null;
}

const GOOD = 0.7;
/** Random numbers from a number kept in the state, so the state stays plain JSON. */
const next = (s: TugState) => {
  s.random = (Math.imul(s.random ^ (s.random >>> 15), 1 | s.random) + 0x6d2b79f5) >>> 0;
  return s.random / 4294967296;
};
const pull = (s: TugState, seat: Seat) => {
  s.at += (seat === 0 ? -1 : 1) * (1 + s.strength[seat]);
  s.taps[seat]++;
  if (Math.abs(s.at) >= 100) s.winner = s.at < 0 ? 0 : 1;
};

export const tug: DuoRules<TugState> = {
  id: 'tug',
  tickMs: 50,
  readPick: (raw) => (raw === 'red' || raw === 'blue' || raw === 'green' ? raw : 'red'),
  start: ({ seed, bots }) => ({
    at: 0, strength: [0, 0], taps: [0, 0], computer: [...bots], pullMs: 0,
    pause: newBreak([bots[0] ? GOOD : null, bots[1] ? GOOD : null]), random: seed >>> 0, winner: null,
  }),
  input(s, seat, raw) {
    if (raw === 'pull' && !s.pause && s.winner === null) pull(s, seat);
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b);
  },
  computer(s, seat, on) {
    s.computer[seat] = on;
    if (s.pause) breakComputer(s.pause, seat, on ? GOOD : null);
  },
  tick(s, ms) {
    if (s.winner !== null) return;
    if (s.pause) {
      if (!breakTick(s.pause, ms, () => next(s))) return;
      s.strength = [breakWon(s.pause, 0), breakWon(s.pause, 1)];
      s.pause = null;
      s.pullMs = 8000;
      return;
    }
    for (const seat of [0, 1] as const) if (s.computer[seat] && s.winner === null && next(s) < ms / 250) pull(s, seat);
    s.pullMs -= ms;
    if (s.pullMs <= 0 && s.winner === null) s.pause = newBreak([s.computer[0] ? GOOD : null, s.computer[1] ? GOOD : null]);
  },
  view: (s): TugView => ({
    at: s.at, strength: s.strength, pullMs: Math.max(0, s.pullMs),
    pause: s.pause && { answered: s.pause.answered, right: s.pause.right, ms: Math.floor(s.pause.ms / 1000) * 1000 },
  }),
  over: (s) => (s.winner === null ? null : { winner: s.winner, add: [{ taps: s.taps[0] }, { taps: s.taps[1] }] }),
};
