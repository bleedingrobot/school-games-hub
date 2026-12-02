/**
 * Heads Up Numbers' part of the Class Live server (docs/HEADSUP-PLAN.md). Pupils join on their own devices; the teacher
 * makes the teams, and each team's first holder keeps their device: it is the team's, and only it may play for the team
 * (sending steps `as` whoever holds it now, with `team`, so points and maths go to the holder).
 *
 * Steps (all with `as` and `team`): `play {do: 'got' | 'pass', card}` (one number a turn: then the device is handed on),
 * `play {do: 'skip'}` (whoever it's being passed to isn't here), `ask` (the card now, or a new one; also starts a turn
 * whose 10 s hand-over is done). A card's number is the answer to the holder's own ladder question; only the team's
 * device is sent it. server.ts hands in its helpers (JailKit), so this file only imports types from it.
 */
import { liveNames } from '../liveNames';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import type { JailKit } from './jailServer';
import type { RoomRow, Session, StepReply } from './server';
import {
  cluesFor, fitNumber, MORE_CLUES, sameClue, headsUpWinner, holderOf, HU_TEAMS, ladderClue, madeNumber, passToOf, settleHeadsUp, skipHolder, tapCard, dealCard,
  type CluesOn, type HeadsUpCard, type HeadsUpGame, type HeadsUpLevel,
} from './headsup';

type Who = { id: string; name: string } | null;

export interface HeadsUpPublicTeam {
  name: string;
  colour: string;
  score: number;
  size: number;
  /** Holding now (`holding`), or being passed the device. */
  holder: Who;
  holding: boolean;
  /** Session time the hand-over ends (the next number comes up), or null. */
  swapEnd: number | null;
  /** Cards dealt to the team so far (the team's device asks again when it changes). */
  cards: number;
  /** Who the device goes to after this holder. */
  passTo: Who;
  last: { name: string; got: boolean } | null;
  order: { id: string; name: string }[];
  /** Whose device is the team's (the first holder's). */
  device: Who;
}

/** What pupils of the class may read: teams, who holds and scores. Never a card's number or clues. */
export interface HeadsUpPublic {
  kind: 'headsup';
  level: HeadsUpLevel;
  cluesOn: CluesOn;
  /** The teacher has made the teams. */
  made: boolean;
  /** Everyone who joined (before the teams are made). */
  joined: { id: string; name: string }[];
  teams: HeadsUpPublicTeam[];
}

export interface HeadsUpPlayer {
  kind: 'headsup';
}

/** The holder at a team's iPad (in replies only, to that iPad). */
export interface HeadsUpKid {
  id: string;
  name: string;
  team: number;
  holding: boolean;
  /** The number and clues (clues left out when they show on the big screen). */
  card: { n: number; number: number; ladder: string | null; clues: string[] } | null;
  passTo: Who;
}

const rosterNames = (g: HeadsUpGame) => liveNames(Object.fromEntries(g.roster.map((p) => [p.id, p.name])));

export function headsUpPublic(g: HeadsUpGame): HeadsUpPublic {
  const names = rosterNames(g);
  const who = (id: string | null): Who => (id ? { id, name: names[id] ?? 'A player' } : null);
  return {
    kind: 'headsup', level: g.level, cluesOn: g.cluesOn, made: g.made,
    joined: g.roster.map((p) => ({ id: p.id, name: names[p.id] ?? 'A player' })),
    teams: g.teams.map((t, i) => ({
      name: HU_TEAMS[i % HU_TEAMS.length].name, colour: HU_TEAMS[i % HU_TEAMS.length].colour, score: t.score, size: t.order.length,
      holder: who(holderOf(t)), holding: t.holder !== null, swapEnd: t.swapEnd, cards: t.cards, passTo: who(passToOf(t)),
      last: t.last ? { name: names[t.last.id] ?? 'A player', got: t.last.got } : null,
      order: t.order.map((id) => ({ id, name: names[id] ?? 'A player' })),
      device: who(t.device),
    })),
  };
}

const cardFor = (g: HeadsUpGame, c: HeadsUpCard | null) => (c ? { n: c.n, number: c.number, ladder: g.cluesOn === 'ipad' ? c.ladder : null, clues: g.cluesOn === 'ipad' ? c.clues : [] } : null);

function kidOf(g: HeadsUpGame, team: number, id: string): HeadsUpKid {
  const t = g.teams[team];
  const names = rosterNames(g);
  const holding = t?.holder === id;
  const pass = t ? passToOf(t) : null;
  return {
    id, name: names[id] ?? 'A player', team, holding,
    card: holding ? cardFor(g, t.card) : null, passTo: pass ? { id: pass, name: names[pass] ?? 'A player' } : null,
  };
}

const WORDS: Record<string, string> = {
  team: 'That team could not be found.', not_you: "It isn't their turn yet.", not_now: 'Their turn is over. Pass it on!', old_card: 'That number has gone.', too_soon: 'One at a time!',
};

export async function headsUpStep(k: JailKit, cur: RoomRow, who: string, body: Record<string, unknown>): Promise<StepReply> {
  const { sv, mutate, ok, no, busy } = k;
  const room = cur.id;
  const s0 = cur.session;
  if (s0.game.kind !== 'headsup') return no(400, 'This game has no numbers.');
  if (s0.state !== 'live') return no(409, s0.state === 'lobby' ? 'Wait for the start!' : 'This one has finished.', s0.state);
  const g0 = s0.game;
  const team = body.team;
  if (!Number.isInteger(team) || !g0.teams[team as number]) return no(400, 'That team could not be found.', 'team');
  const tm = team as number;
  // Only the team's device (the first holder's) shows numbers and plays for the team.
  if (g0.teams[tm].device !== who) return no(403, 'Put your device down. Your team uses one device.', 'device');
  const kid = body.as;
  if (typeof kid !== 'string' || !g0.teams[tm].order.includes(kid)) return no(400, 'That player is not on this team.', 'who');
  const reply = (s: Session, startedAt: number | null, extra: Record<string, unknown> = {}) =>
    ok({ room, view: k.roomView(s, startedAt, sv.now()), kid: kidOf(s.game as HeadsUpGame, tm, kid), now: sv.now(), ...extra });

  /** A new card for the holder: their own ladder question's answer, or a made-up number when that can't be a card. */
  const deal = async (row: RoomRow): Promise<StepReply> => {
    const q = await k.nextQuestion(sv, row, kid);
    if (q === 'busy') return reply(row.session, row.startedAt);
    const kept = q ? await sv.loadQuestion(room, kid, q.slot) : null;
    if (kept === 'busy') return reply(row.session, row.startedAt);
    const marked = kept ? markQuestion(kept.question) : null;
    const clue = q ? ladderClue(q) : null;
    const usable = !!(q && marked && clue && fitNumber(marked.answer));
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'headsup') return { refuse: no(409, 'This one has finished.', 'over') };
      const g = s.game;
      const tt = g.teams[tm];
      const events = settleHeadsUp(g, t);
      if (tt.holder !== kid || tt.card) return { reply: null, events };
      const slot = q ? q.slot : null;
      const random = seededRandom(`headsup:${s.seed}:${kid}:${slot ?? 'x'}:${tt.cards}`);
      const number = usable ? (marked as { answer: number }).answer : madeNumber(g.level, random);
      dealCard(g, tm, { number, ladder: usable ? clue : null, clues: cluesFor(number, g.level, random, MORE_CLUES + 1).filter((c) => !(usable && sameClue(c, clue))).slice(0, MORE_CLUES + 1), slot: usable ? slot : null }, t);
      // A question that can't be a card is put aside (not marked), so the next card asks a new one.
      return { reply: null, events, players: [kid], ...(q && !usable ? { claim: { player: kid, slot: q.slot, value: 0, right: false } } : {}) };
    });
    if ('refuse' in done) return done.refuse;
    return reply(done.session, done.row.startedAt);
  };

  if (body.action === 'ask') {
    // The holder now with no card, or the next holder once their hand-over is done (deal starts their turn first).
    const tt = s0.game.teams[tm];
    const st = cur.startedAt === null ? 0 : sv.now() - cur.startedAt;
    const due = tt.holder === null && tt.swapEnd !== null && st >= tt.swapEnd && holderOf(tt) === kid;
    if (!due && (tt.holder !== kid || tt.card)) return reply(s0, cur.startedAt);
    return deal(cur);
  }

  if (body.action !== 'play') return no(400, "That couldn't be read.");
  const what = body.do;
  if (what === 'skip') {
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'headsup') return { refuse: no(409, 'This one has finished.', 'over') };
      const g = s.game;
      const ended = settleHeadsUp(g, t);
      const tt = g.teams[tm];
      if (holderOf(tt) !== kid || tt.holder !== null) return ended.length ? { reply: null, events: ended } : { refuse: no(409, "It isn't their turn now.", 'not_you') };
      const skipped = skipHolder(g, tm, t);
      return skipped.length || ended.length ? { reply: null, events: [...ended, ...skipped] } : { refuse: no(409, 'Nobody else to pass to.', 'not_now') };
    });
    if ('refuse' in done) return done.refuse;
    return reply(done.session, done.row.startedAt);
  }

  if (what !== 'got' && what !== 'pass') return no(400, "That couldn't be read.");
  const card = g0.teams[tm].card;
  const kept = card?.slot != null ? await sv.loadQuestion(room, kid, card.slot) : null;
  if (kept === 'busy') return busy();
  const marked = kept ? markQuestion(kept.question) : null;
  const done = await mutate(sv, room, (s, t) => {
    if (s.state !== 'live' || s.game.kind !== 'headsup') return { refuse: no(409, 'This one has finished.', 'over') };
    const out = tapCard(s.game, tm, kid, body.card, what === 'got', t);
    if (!out.ok) {
      if (out.events.length) return { reply: { got: false, ms: 0, slot: null as number | null }, events: out.events, players: [kid] };
      return { refuse: no(409, WORDS[out.reason], out.reason) };
    }
    const slot = out.card.slot;
    return {
      reply: { got: out.got, ms: Math.max(0, t - out.card.from), slot }, events: out.events, players: [kid],
      ...(slot !== null && !kept?.answered ? { claim: { player: kid, slot, value: out.got ? out.card.number : 0, right: out.got } } : {}),
    };
  });
  if ('refuse' in done) return done.refuse;
  const res = done.reply;
  if (res?.got && res.slot !== null && marked && kept && !kept.answered && kept.slot === res.slot) {
    try {
      // A number guessed: the holder worked out a clue at their own level. A pass isn't counted either way.
      await sv.recordAnswers(kid, `classlive:${room}:${s0.seed}:${res.slot}`, [{ key: marked.key, correct: true, ms: Math.round(Math.min(res.ms, k.maxAnswerMs)), at: sv.now(), given: marked.answer }]);
    } catch {
      // The maths records are a bonus.
    }
  }
  return reply(done.session, done.row.startedAt);
}

export { headsUpWinner };
