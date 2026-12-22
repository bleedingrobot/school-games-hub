/**
 * Capy Duel's rules for the shared match room (docs/game-guide/12-two-player-live.md, docs/CAPY-PLAN.md): a snack break
 * (questions for both at once; right answers put oranges on your head), then a short fight, until one capybara has won enough
 * rounds. The same rules run on Cloudflare for two friends and in the page against a rival.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import { newBot, playBot, type Bot } from './bot';
import { COLOURS, EASE, FIGHT, HATS, MAX_BOUTS, MAX_EASE, RIVALS, STAND_IN, STEPS, TOP_SKILL, WINS, islandOf, type Colour, type Hat, type IslandId, type Look } from './config';
import { STILL, newFight, packFighter, step, type Fight, type FightEvent, type Input } from './sim';

/** What a device last said, and the presses not used yet. `n`: whacks and rolls it has counted. */
interface Hand {
  /** The device's own clock (its steps), and steps played here since that message. */
  t: number;
  since: number;
  mx: number;
  my: number;
  hold: boolean;
  whacks: number;
  rolls: number;
  whack: boolean;
  roll: boolean;
}

interface Tally {
  splash: number;
  power: number;
  oranges: number;
  rounds: number;
  /** Steps of the quickest round won. */
  fast: number;
}

export interface CapyState {
  island: IslandId;
  looks: [Look, Look];
  /** Which rival seat 1 is (solo), or null. */
  rival: number | null;
  /** Losses to that rival in a row: each makes it a little easier. */
  ease: number;
  need: number;
  bout: number;
  wins: [number, number];
  pause: QuestionBreak | null;
  won: [number, number];
  fight: Fight;
  /** Steps the round's result has been up. */
  rested: number;
  hands: [Hand, Hand];
  bots: [Bot | null, Bot | null];
  /** The newest things that happened, each with its number. */
  events: [number, ...FightEvent][];
  eventAt: number[];
  eventNo: number;
  tally: [Tally, Tally];
  carry: number;
  random: number;
  over: { winner: Seat | null } | null;
}

/** What a device sends: its clock, the stick (-100 to 100), whack held, whacks and rolls pressed so far. */
export type CapyMove = [t: number, mx: number, my: number, hold: 0 | 1, whacks: number, rolls: number] | 'pass';

export interface CapyView {
  p: 'snack' | 'fight' | 'rest';
  /** The island (a friend's device learns it here). */
  i: IslandId;
  b: number;
  w: [number, number];
  /** Oranges won in the last snack break. */
  o: [number, number];
  /** Snack break: answered, right, seconds gone. */
  q?: { a: [number, number]; r: [number, number]; s: number };
  /** The fight: steps, countdown left, fighters, the hands moving them, this seat's clock and steps since, orange, result. */
  t?: number;
  c?: number;
  f?: [number[], number[]];
  h?: [number[], number[]];
  k?: [number, number];
  g?: [number, number];
  r?: Fight['result'];
  e?: CapyState['events'];
}

const isLook = (raw: unknown): raw is Look => {
  const l = raw as Look | null;
  return !!l && typeof l === 'object' && (l.kind === 'noodle' || l.kind === 'pillow') && HATS.includes(l.hat as Hat) && COLOURS.includes(l.colour as Colour);
};
const setupOf = (raw: unknown) => {
  const s = (raw && typeof raw === 'object' ? raw : {}) as { rival?: unknown; island?: unknown };
  const rival = Number.isInteger(s.rival) && RIVALS[s.rival as number] ? (s.rival as number) : null;
  const ease = Math.min(MAX_EASE, Math.max(0, Number((raw as { ease?: unknown } | null)?.ease) || 0));
  return { rival, ease, island: rival === null ? islandOf(s.island).id : RIVALS[rival].island };
};
const lookOf = ({ kind, hat, colour }: Look): Look => ({ kind, hat, colour });
const newHand = (): Hand => ({ t: 0, since: 0, mx: 0, my: 0, hold: false, whacks: -1, rolls: -1, whack: false, roll: false });
const next = (s: CapyState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let v = s.random;
  v = Math.imul(v ^ (v >>> 15), v | 1);
  v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
  return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
};
const levelOf = (s: CapyState, seat: Seat) => (seat === 1 && s.rival !== null ? { good: RIVALS[s.rival].good, skill: Math.max(0, RIVALS[s.rival].skill * TOP_SKILL - s.ease * EASE) } : STAND_IN);
const goods = (s: CapyState): [number | null, number | null] => [s.bots[0] ? levelOf(s, 0).good : null, s.bots[1] ? levelOf(s, 1).good : null];

function newBout(s: CapyState) {
  s.bout++;
  s.pause = newBreak(goods(s));
  s.rested = 0;
}

function toFight(s: CapyState) {
  const b = s.pause as QuestionBreak;
  s.won = [breakWon(b, 0), breakWon(b, 1)];
  s.tally.forEach((t, i) => (t.oranges += s.won[i]));
  s.pause = null;
  s.fight = newFight(s.island, [s.looks[0].kind, s.looks[1].kind], s.won);
  s.bots = s.bots.map((b2, i) => b2 && newBot(levelOf(s, i as Seat).skill)) as CapyState['bots'];
  for (const h of s.hands) h.whack = h.roll = false;
}

function endBout(s: CapyState) {
  const r = s.fight.result;
  if (r?.winner !== null && r?.winner !== undefined) {
    const w = r.winner;
    s.wins[w]++;
    s.tally[w].rounds++;
    if (r.how === 'splash') s.tally[w].splash++;
    const took = s.fight.at - FIGHT.countdown;
    s.tally[w].fast = s.tally[w].fast ? Math.min(s.tally[w].fast, took) : took;
  }
}

const whole = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi;

export const capy: DuoRules<CapyState> = {
  id: 'capy',
  tickMs: 50,
  maxMessage: 120,
  readPick(raw, seat, setup): Look {
    const { rival } = setupOf(setup);
    if (seat === 1 && rival !== null) return lookOf(RIVALS[rival]);
    return isLook(raw) ? lookOf(raw) : { kind: seat ? 'pillow' : 'noodle', hat: 'none', colour: seat ? 'red' : 'blue' };
  },
  start({ seed, picks, bots, setup }) {
    const { rival, ease, island } = setupOf(setup);
    const looks = picks as [Look, Look];
    const blank = (): Tally => ({ splash: 0, power: 0, oranges: 0, rounds: 0, fast: 0 });
    const s: CapyState = {
      island, looks: [lookOf(looks[0]), lookOf(looks[1])], rival, ease, need: rival === null ? WINS.friend : WINS.solo, bout: 0, wins: [0, 0], pause: null, won: [0, 0],
      fight: newFight(island, [looks[0].kind, looks[1].kind], [0, 0]), rested: 0, hands: [newHand(), newHand()], bots: [null, null], events: [], eventAt: [], eventNo: 0,
      tally: [blank(), blank()], carry: 0, random: seed >>> 0, over: null,
    };
    s.bots = [bots[0] ? newBot(levelOf(s, 0).skill) : null, bots[1] ? newBot(levelOf(s, 1).skill) : null];
    newBout(s);
    return s;
  },
  input(s, seat, raw) {
    // No question could be fetched: it counts as answered, so nobody waits for it.
    if (raw === 'pass') {
      if (s.pause) breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (!Array.isArray(raw) || raw.length !== 6) return;
    const [t, mx, my, hold, whacks, rolls] = raw as unknown[];
    if (!whole(t, 0, 1e9) || !whole(mx, -100, 100) || !whole(my, -100, 100) || !whole(whacks, 0, 1e9) || !whole(rolls, 0, 1e9)) return;
    const h = s.hands[seat];
    const far = Math.max(1, Math.hypot(mx, my) / 100);
    // One or two more presses than last time is a press; anything else is a device that has just come back.
    if (h.whacks >= 0 && whacks > h.whacks && whacks <= h.whacks + 6) h.whack = true;
    if (h.rolls >= 0 && rolls > h.rolls && rolls <= h.rolls + 6) h.roll = true;
    Object.assign(h, { t, since: 0, mx: mx / 100 / far, my: my / 100 / far, hold: hold === 1, whacks, rolls });
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    s.bots[seat] = on ? newBot(levelOf(s, seat).skill) : null;
    s.hands[seat] = newHand();
    if (s.pause) breakComputer(s.pause, seat, on ? levelOf(s, seat).good : null);
  },
  tick(s, ms) {
    if (s.over) return;
    if (s.pause) {
      // A pupil who has finished never waits for a computer player to think.
      for (const i of [0, 1] as const) {
        const c = s.pause.computer[i];
        if (c && !s.bots[i ? 0 : 1] && s.pause.answered[i ? 0 : 1] >= BREAK.each) c.at = Math.min(c.at, s.pause.ms + 300);
      }
      if (breakTick(s.pause, ms, () => next(s))) toFight(s);
      return;
    }
    s.carry += ms;
    const random = () => next(s);
    while (s.carry >= 1000 / STEPS - 1e-6 && !s.pause && !s.over) {
      s.carry -= 1000 / STEPS;
      const had = !!s.fight.result;
      const inputs = ([0, 1] as const).map((i): Input => {
        const bot = s.bots[i];
        if (bot) return playBot(bot, s.fight, i, random);
        const h = s.hands[i];
        h.since++;
        // A device that has said nothing for a while has let go.
        if (h.whacks < 0 || h.since > STEPS * 4) return STILL;
        const input = { mx: h.mx, my: h.my, hold: h.hold, whack: h.whack, roll: h.roll };
        h.whack = h.roll = false;
        return input;
      }) as [Input, Input];
      for (const e of step(s.fight, inputs, random)) {
        s.events.push([++s.eventNo, ...e]);
        s.eventAt.push(s.fight.at);
        if (e[0] === 'whack' && e[2]) s.tally[e[1]].power++;
      }
      while (s.eventAt.length && (s.eventAt[0] < s.fight.at - STEPS * 0.6 || s.eventAt[0] > s.fight.at)) {
        s.eventAt.shift();
        s.events.shift();
      }
      if (!s.fight.result) continue;
      if (!had) endBout(s);
      if (++s.rested < FIGHT.rest) continue;
      const [a, b] = s.wins;
      if (Math.max(a, b) >= s.need || s.bout >= MAX_BOUTS) s.over = { winner: a === b ? null : a > b ? 0 : 1 };
      else newBout(s);
    }
  },
  view(s, seat): CapyView {
    const base = { i: s.island, b: s.bout, w: s.wins, o: s.won };
    if (s.pause) return { p: 'snack', ...base, q: { a: s.pause.answered, r: s.pause.right, s: Math.floor(s.pause.ms / 1000) } };
    const { fight } = s;
    const hand = (i: Seat) => {
      const b = s.bots[i];
      const h = b ?? s.hands[i];
      return [Math.round(h.mx * 100), Math.round(h.my * 100), !b && s.hands[i].hold ? 1 : 0];
    };
    const mine = s.hands[seat];
    return {
      p: fight.result ? 'rest' : 'fight', ...base, t: fight.at, c: fight.countdown, f: [packFighter(fight.f[0]), packFighter(fight.f[1])], h: [hand(0), hand(1)],
      k: [mine.t, mine.since], ...(fight.orange ? { g: [fight.orange.x, fight.orange.y] as [number, number] } : {}), ...(fight.result ? { r: fight.result } : {}),
      ...(s.events.length ? { e: s.events } : {}),
    };
  },
  over(s) {
    if (!s.over) return null;
    const give = (t: Tally) => ({ splash: t.splash, power: t.power, rounds: t.rounds });
    const fast = (t: Tally) => (t.fast ? { fast: Math.round((t.fast / STEPS) * 10) / 10 } : {});
    return { winner: s.over.winner, add: [give(s.tally[0]), give(s.tally[1])], least: [fast(s.tally[0]) as Record<string, number>, fast(s.tally[1]) as Record<string, number>] };
  },
};

/** Seconds a snack break usually lasts, for the clock on the screen. */
export const SNACK_SECONDS = BREAK.ms / 1000;
export default capy;
