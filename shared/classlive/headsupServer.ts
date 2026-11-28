/**
 * Heads Up Numbers' part of the Class Live server (docs/HEADSUP-PLAN.md). Each team has one iPad (any device that joined
 * the room, set to a team); it sends steps `as` the holder whose turn it is, with `team`. The holder need not have
 * joined: when their turn starts they join the room on that iPad, so their points and maths go to them.
 *
 * Steps (all with `as` and `team`): `play {do: 'start' | 'skip'}`, `play {do: 'got' | 'pass', card}`, `ask` (the card
 * now, or a new one). A card's number is the answer to the holder's own ladder question; only the team's iPad is sent it.
 * server.ts hands in its helpers (JailKit), so this file only imports types from it.
 */
import { liveNames } from '../liveNames';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import type { JailKit } from './jailServer';
import type { RoomRow, Session, StepReply } from './server';
import {
  cluesFor, fitNumber, MORE_CLUES, sameClue, headsUpWinner, holderOf, HU_TEAMS, ladderClue, madeNumber, passToOf, settleHeadsUp, skipHolder, startTurn, tapCard, dealCard,
  type CluesOn, type HeadsUpCard, type HeadsUpGame, type HeadsUpLevel,
} from './headsup';

type Who = { id: string; name: string } | null;

export interface HeadsUpPublicTeam {
  name: string;
  colour: string;
  score: number;
  size: number;
  /** Holding now (`holding`), or up next. */
  holder: Who;
  holding: boolean;
  /** Session time the holder's turn ends. */
  turnEnd: number | null;
  got: number;
  /** Cards dealt to the team so far (a team iPad asks again when it changes). */
  cards: number;
  /** Who the iPad goes to after this holder. */
  passTo: Who;
  last: { name: string; got: number } | null;
  order: { id: string; name: string }[];
}

/** What pupils of the class may read: teams, who holds and scores. Never a card's number or clues. */
export interface HeadsUpPublic {
  kind: 'headsup';
  level: HeadsUpLevel;
  turnSec: number;
  cluesOn: CluesOn;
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
  turnEnd: number | null;
  got: number;
  /** The number and clues (clues left out when they show on the big screen). */
  card: { n: number; number: number; ladder: string | null; clues: string[] } | null;
  passTo: Who;
}

const rosterNames = (g: HeadsUpGame) => liveNames(Object.fromEntries(g.roster.map((p) => [p.id, p.name])));

export function headsUpPublic(g: HeadsUpGame): HeadsUpPublic {
  const names = rosterNames(g);
  const who = (id: string | null): Who => (id ? { id, name: names[id] ?? 'A player' } : null);
  return {
    kind: 'headsup', level: g.level, turnSec: g.turnSec, cluesOn: g.cluesOn,
    teams: g.teams.map((t, i) => ({
      name: HU_TEAMS[i % HU_TEAMS.length].name, colour: HU_TEAMS[i % HU_TEAMS.length].colour, score: t.score, size: t.order.length,
      holder: who(holderOf(t)), holding: t.holder !== null, turnEnd: t.turnEnd, got: t.got, cards: t.cards, passTo: who(passToOf(t)),
      last: t.last ? { name: names[t.last.id] ?? 'A player', got: t.last.got } : null,
      order: t.order.map((id) => ({ id, name: names[id] ?? 'A player' })),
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
    id, name: names[id] ?? 'A player', team, holding, turnEnd: holding ? t.turnEnd : null, got: holding ? t.got : 0,
    card: holding ? cardFor(g, t.card) : null, passTo: pass ? { id: pass, name: names[pass] ?? 'A player' } : null,
  };
}

function joinFor(s: Session, g: HeadsUpGame, kid: string, t: number) {
  if (s.players[kid]) return;
  const p = g.roster.find((x) => x.id === kid);
  if (!p) return;
  s.players[kid] = { id: kid, name: p.name, joinedAt: t, colour: s.order.length % 12 };
  s.order.push(kid);
}

const WORDS: Record<string, string> = {
  team: 'Pick your team.', not_you: "It isn't their turn yet.", not_now: 'Their turn is over. Pass the iPad on!', old_card: 'That number has gone.', too_soon: 'One at a time!',
};

export async function headsUpStep(k: JailKit, cur: RoomRow, body: Record<string, unknown>): Promise<StepReply> {
  const { sv, mutate, ok, no, busy } = k;
  const room = cur.id;
  const s0 = cur.session;
  if (s0.game.kind !== 'headsup') return no(400, 'This game has no numbers.');
  if (s0.state !== 'live') return no(409, s0.state === 'lobby' ? 'Wait for the start!' : 'This one has finished.', s0.state);
  const g0 = s0.game;
  const team = body.team;
  if (!Number.isInteger(team) || !g0.teams[team as number]) return no(400, 'Pick your team.', 'team');
  const tm = team as number;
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
    const g = s0.game;
    const tt = g.teams[tm];
    if (tt.holder !== kid || tt.card || (tt.turnEnd !== null && cur.startedAt !== null && sv.now() - cur.startedAt >= tt.turnEnd)) return reply(s0, cur.startedAt);
    return deal(cur);
  }

  if (body.action !== 'play') return no(400, "That couldn't be read.");
  const what = body.do;
  if (what === 'start' || what === 'skip') {
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'headsup') return { refuse: no(409, 'This one has finished.', 'over') };
      const g = s.game;
      if (what === 'skip') {
        const ended = settleHeadsUp(g, t);
        const tt = g.teams[tm];
        if (holderOf(tt) !== kid || tt.holder !== null) return ended.length ? { reply: null, events: ended } : { refuse: no(409, "It isn't their turn now.", 'not_you') };
        return { reply: null, events: [...ended, ...skipHolder(g, tm, t)] };
      }
      if (!s.players[kid] && s.order.length >= k.maxPlayers) return { refuse: no(409, 'This room is full.', 'full') };
      const out = startTurn(g, tm, kid, t);
      if (!out.ok) return { refuse: no(409, WORDS[out.reason], out.reason) };
      joinFor(s, g, kid, t);
      return { reply: null, events: out.events, players: [kid] };
    });
    if ('refuse' in done) return done.refuse;
    if (what === 'skip') return reply(done.session, done.row.startedAt);
    return deal({ ...done.row, session: done.session });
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
  const g = done.session.game as HeadsUpGame;
  if (g.teams[tm].holder === kid && !g.teams[tm].card) return deal({ ...done.row, session: done.session });
  return reply(done.session, done.row.startedAt);
}

export { headsUpWinner };
