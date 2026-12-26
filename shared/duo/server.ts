/**
 * What the `duo` server function does with a request from a signed-in pupil (docs/game-guide/12-two-player-live.md). One
 * function serves every two-player and co-op game: the pupil's own ladder questions, the game's own save, the way into a
 * match with a friend, and counting what a match gave. supabase/functions/duo/handler.ts checks the sign-in and the rate,
 * then calls `handleDuo` with services backed by the database; the preview calls it with memoryServices.ts.
 *
 * Every request says which `game`. Actions (`body.type`):
 *   load                                    -> LoadReply    switches, the game's save, tallies, any questions left over
 *   questions                               -> SetReply     the open set if it has questions left, else a new one from the
 *                                              pupil's own focus (kept here; the browser gets only what to show)
 *   answer {set, slot, value, ms, activity, match?} -> AnswerReply  marks the set's next question, once, and records it.
 *                                              With a match, the reply has a signed note the device hands to its room.
 *   accept {invite}                         -> {path}       Yes to a friend's challenge: the match is made
 *   join   {match}                          -> JoinReply    the way into the room (again after a drop, too)
 *   finish {end?}                           -> FinishReply  a round is over: with the room's signed result (a friend's
 *                                              match, each round once), or without (the computer, at most one every 30 s)
 *   save   {version, stash}                 -> SaveReply    the game's own save. It decides nothing that counts.
 */
import { quickMsForPack } from '../maths/config';
import { packIdOfKey, type MathsFocus } from '../maths/focus';
import { isLiteracyKey } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { quickMsForKey } from '../maths/slow';
import { isUntimed } from '../maths/untimed';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { nzToday } from '../unlimited';
import { readNote, signNote } from './signed';
import type { DuoBoost, DuoEnd, DuoNumbers, DuoTicket, Seat } from './types';

/** Questions in a set. A finished set is worth SET_POINTS, and one more for each right answer. */
export const SET_QUESTIONS = 5;
export const SET_POINTS = 2;
export const MAX_ANSWER_MS = 120_000;
export const MAX_STASH_BYTES = 40_000;
/** A match with the computer counts only if the last one counted was at least this long ago. */
export const MIN_FINISH_MS = 30_000;
/** A friend's match counts for a pupil who played at least this much of it themselves. */
export const PLAYED_SHARE = 0.5;

export interface Settings {
  enabled: boolean;
  /** Friends' games are on for this pupil. */
  friends: boolean;
  unlimited: boolean;
  double: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** What the database keeps for one pupil in one game (never sent by the browser). */
export interface Tallies {
  /** Sets finished, NZ days with one, and right answers. */
  sets: number;
  days: number;
  right: number;
  /** Right answers by moment (`activity`). */
  won: DuoNumbers;
  /** Rounds finished (won or not), and NZ days with one. */
  finishes: number;
  finishDays: number;
  /** Rounds with a friend, and those won. */
  friends: number;
  friendWins: number;
  /** From friends' matches only: what the room's results added up to, and the best (or least) of each. */
  sums: DuoNumbers;
  bests: DuoNumbers;
}
export const emptyTallies = (): Tallies => ({ sets: 0, days: 0, right: 0, won: {}, finishes: 0, finishDays: 0, friends: 0, friendWins: 0, sums: {}, bests: {} });

export interface Saved {
  stash: Record<string, unknown>;
  version: number;
  tallies: Tallies;
}

export interface KeptSet {
  id: string;
  questions: Question[];
  marks: Record<string, boolean>;
}

export interface KeptMatch {
  match: number;
  game: string;
  seat: Seat;
  names: [string, string];
  seed: number;
  setup: unknown;
}

/** One pupil's part of a friend's round, for the database to count once. */
export interface FriendFinish {
  match: number;
  n: number;
  won: boolean;
  add: DuoNumbers;
  best: DuoNumbers;
  least: DuoNumbers;
}

type Busy = 'busy';

export interface DuoServices {
  now(): number;
  random(): number;
  /** Shared with the match rooms; '' when they aren't set up (then nobody can play a friend). */
  secret: string;
  /** The rooms' address (https). */
  rooms: string;
  settings(player: string, game: string): Promise<Settings | null>;
  load(player: string, game: string): Promise<Saved | null | Busy>;
  maths(player: string): Promise<MathsContext | Busy>;
  openSet(player: string, game: string): Promise<KeptSet | null | Busy>;
  /** Keeps a new set, closing any other open one of this game. */
  keepSet(player: string, game: string, id: string, questions: Question[]): Promise<boolean | Busy>;
  /** Marks one answer once. Null: marked already, or that set isn't open (or isn't theirs). */
  mark(player: string, game: string, set: string, slot: number, right: boolean, activity: string): Promise<{ finished: boolean; right: number } | null | Busy>;
  save(player: string, game: string, version: number, stash: Record<string, unknown>): Promise<boolean | Busy>;
  /** Yes to an invite: takes it, makes the match and tells the inviter. Null: it isn't there to take. */
  accept(player: string, game: string, invite: number): Promise<number | null | Busy>;
  /** The match, if this pupil has a seat in it and it is recent. */
  match(player: string, game: string, match: number): Promise<KeptMatch | null | Busy>;
  finish(player: string, game: string, gapMs: number): Promise<boolean | Busy>;
  finishFriend(player: string, game: string, f: FriendFinish): Promise<boolean | Busy>;
  recordAnswers(player: string, game: string, once: string, answers: FactAnswer[]): Promise<void>;
  awardPoints(player: string, game: string, points: number, once: string): Promise<void>;
  progressChanged(player: string, game: string): Promise<void>;
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}

export interface SetReply {
  set: string;
  questions: PublicQuestion[];
  /** Answered so far: the next one to ask is this slot. */
  answered: number;
}

export interface LoadReply {
  enabled: boolean;
  /** Friends' games are on, and the match rooms are there. */
  friends: boolean;
  stash: Record<string, unknown> | null;
  version: number;
  tallies: Tallies;
  set: SetReply | null;
  /** The teacher's Unlimited today and a Double Turns Day, for a game with a daily limit, and today's NZ date. */
  unlimited: boolean;
  double: boolean;
  today: string;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  quick: boolean;
  /** This answer finished the set (with the points given). */
  finished: boolean;
  points: number;
  /** For the room (only when a match was named). */
  note?: string;
  again?: true;
}

export interface JoinReply {
  /** Open a WebSocket here. */
  url: string;
  match: number;
  seat: Seat;
  names: [string, string];
}

export interface FinishReply {
  /** False: too soon after the last one, or counted already. */
  counted: boolean;
}

export interface SaveReply {
  version: number;
}

const busy = (): Reply => ({ status: 503, body: { error: 'The game is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: object): Reply => ({ status: 200, body: body as Record<string, unknown> });
const no = (error: string, code: string): Reply => ({ status: 409, body: { error, code } });
const isId = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
export const isGameId = (v: unknown): v is string => typeof v === 'string' && /^[a-z][a-z0-9-]{1,30}$/.test(v);

/** Questions from the pupil's own focus, each one the server can mark, no fact twice where it can help it. */
export function makeQuestions(context: MathsContext, random: () => number, count = SET_QUESTIONS): Question[] {
  const pack = makeSpacePack(context.facts, context.focus, context.settings, random);
  const seen = new Set<string>();
  const out: Question[] = [];
  for (let tries = 0; out.length < count && tries < count * 10; tries++) {
    const q = pickSpaceQuestion(pack, context.settings);
    if (!q || !markQuestion(q)) continue;
    if (seen.has(q.factKey) && tries < count * 6) continue;
    seen.add(q.factKey);
    out.push({ ...q, id: out.length });
  }
  while (out.length < count) out.push({ ...(new TimesTables().nextQuestion({ level: 1 }) as Question), id: out.length });
  return out;
}

/** Quick, by the same time the pupil's maths records use (_shared/recordAnswers.ts). */
export function wasQuick(key: string, ms: number): boolean {
  if (isLiteracyKey(key)) return true; // Literacy is never timed.
  const pack = packIdOfKey(key);
  return isUntimed(key, pack) || ms <= quickMsForKey(key, quickMsForPack(pack));
}

/** Only sensible numbers under sensible names. */
export function cleanNumbers(raw: unknown): DuoNumbers {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([k, v]) => /^[a-z][a-z0-9]{0,15}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1_000_000)
      .slice(0, 12)
      .map(([k, v]) => [k, Math.round((v as number) * 100) / 100]),
  );
}

const answered = (s: KeptSet) => Object.keys(s.marks).length;
const setReply = (s: KeptSet): SetReply => ({ set: s.id, questions: s.questions.map((q, slot) => publicQuestion(q, slot)), answered: answered(s) });
const hasRoom = (s: KeptSet | null): s is KeptSet => !!s && answered(s) < s.questions.length;

export async function handleDuo(services: DuoServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const { type, game } = body;
  if (!isGameId(game)) return bad();
  const settings = await services.settings(player, game);
  if (!settings) return busy();
  const canMeet = !!services.secret && !!services.rooms;

  if (type === 'load') {
    const base = { unlimited: settings.unlimited, double: settings.double, today: nzToday(new Date(services.now())) };
    if (!settings.enabled) return ok({ enabled: false, friends: false, stash: null, version: 0, tallies: emptyTallies(), set: null, ...base } satisfies LoadReply);
    const [saved, set] = await Promise.all([services.load(player, game), services.openSet(player, game)]);
    if (saved === 'busy' || set === 'busy') return busy();
    return ok({
      enabled: true, friends: settings.friends && canMeet, stash: saved?.stash ?? null, version: saved?.version ?? 0,
      tallies: saved?.tallies ?? emptyTallies(), set: hasRoom(set) ? setReply(set) : null, ...base,
    } satisfies LoadReply);
  }
  if (!settings.enabled) return { status: 403, body: { error: 'Your teacher has turned this game off for now.', code: 'off' } };

  if (type === 'questions') {
    const open = await services.openSet(player, game);
    if (open === 'busy') return busy();
    if (hasRoom(open)) return ok(setReply(open));
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const id = `${Math.floor(services.random() * 1e9)}${Math.floor(services.random() * 1e9)}`.padStart(12, '0').slice(0, 18);
    const questions = makeQuestions(context, services.random);
    const kept = await services.keepSet(player, game, id, questions);
    return kept === true ? ok(setReply({ id, questions, marks: {} })) : busy();
  }

  if (type === 'answer') {
    const { set, slot, value, ms, activity, match } = body;
    if (typeof set !== 'string' || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    if (typeof activity !== 'string' || !/^[a-z]{1,12}$/.test(activity) || (match !== undefined && !isId(match))) return bad();
    const open = await services.openSet(player, game);
    if (open === 'busy') return busy();
    if (!open || open.id !== set) return no('Here comes a new question!', 'ended');
    const n = slot as number;
    const marked = markQuestion(open.questions[n]);
    if (!marked) return bad();
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    const before = open.marks[String(n)];
    const right = before ?? sameAnswer(value, marked.answer);
    const quick = right && wasQuick(marked.key, time);
    // Answers sent twice (a reply lost on bad wifi) get the same note again; the room counts the question once.
    const note = isId(match) && services.secret
      ? await signNote(services.secret, 'boost', { m: match, p: player, id: `${set}:${n}`, right, quick } satisfies DuoBoost & { m: number; p: string }, services.now())
      : undefined;
    const reply = { correct: right, answer: marked.answer, quick, finished: false, points: 0, ...(note ? { note } : {}) };
    if (before !== undefined) return ok({ ...reply, again: true } satisfies AnswerReply);
    // Questions come in order: a pupil can't skip to an easier one.
    if (n !== answered(open)) return no('Answer the questions in order.', 'order');
    const done = await services.mark(player, game, set, n, right, activity);
    if (done === 'busy') return busy();
    if (!done) return ok({ ...reply, again: true } satisfies AnswerReply);
    await services.recordAnswers(player, game, `${set}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    const points = done.finished ? SET_POINTS + done.right : 0;
    if (points) await services.awardPoints(player, game, points, `${game}:${set}`);
    if (right || done.finished) await services.progressChanged(player, game);
    return ok({ ...reply, finished: done.finished, points } satisfies AnswerReply);
  }

  if (type === 'save') {
    const { version, stash } = body;
    if (!Number.isInteger(version) || (version as number) < 0 || !stash || typeof stash !== 'object' || Array.isArray(stash) || JSON.stringify(stash).length > MAX_STASH_BYTES) return bad();
    const saved = await services.save(player, game, version as number, stash as Record<string, unknown>);
    if (saved === 'busy') return busy();
    if (saved) return ok({ version: (version as number) + 1 } satisfies SaveReply);
    const now = await services.load(player, game);
    if (now === 'busy') return busy();
    return { status: 409, body: { error: 'Your game was saved on another device.', code: 'moved', version: now?.version ?? 0, stash: now?.stash ?? null } };
  }

  if (type === 'finish') {
    if (body.end === undefined) {
      const counted = await services.finish(player, game, MIN_FINISH_MS);
      if (counted === 'busy') return busy();
      if (counted) await services.progressChanged(player, game);
      return ok({ counted } satisfies FinishReply);
    }
    const end = await readNote<DuoEnd>(services.secret, 'end', body.end, services.now());
    if (!end || end.game !== game) return bad();
    const match = await services.match(player, game, end.m);
    if (match === 'busy') return busy();
    if (!match) return bad();
    const s = match.seat;
    if (end.computer[s] > PLAYED_SHARE) return ok({ counted: false } satisfies FinishReply);
    const counted = await services.finishFriend(player, game, {
      match: end.m, n: end.n, won: end.winner === s, add: cleanNumbers(end.add?.[s]), best: cleanNumbers(end.best?.[s]), least: cleanNumbers(end.least?.[s]),
    });
    if (counted === 'busy') return busy();
    if (counted) await services.progressChanged(player, game);
    return ok({ counted } satisfies FinishReply);
  }

  if (type === 'accept' || type === 'join') {
    if (!settings.friends) return { status: 403, body: { error: 'Your teacher has paused friends’ games.', code: 'off' } };
    if (!canMeet) return no('Friends’ games can’t start just now. Try again later.', 'rooms');
    if (type === 'accept') {
      if (!isId(body.invite)) return bad();
      const match = await services.accept(player, game, body.invite);
      if (match === 'busy') return busy();
      return match ? ok({ path: `/${game}?match=${match}` }) : no('That invite has gone. Ask your friend to send another.', 'gone');
    }
    if (!isId(body.match)) return bad();
    const m = await services.match(player, game, body.match);
    if (m === 'busy') return busy();
    if (!m) return no('That game has finished.', 'gone');
    const ticket = await signNote(services.secret, 'ticket', { m: m.match, game, seat: m.seat, names: m.names, solo: false, seed: m.seed, setup: m.setup, p: player } satisfies DuoTicket & { p: string }, services.now());
    const url = `${services.rooms.replace(/^http/, 'ws').replace(/\/$/, '')}/duo/${game}/${m.match}/ws?ticket=${ticket}`;
    return ok({ url, match: m.match, seat: m.seat, names: m.names } satisfies JoinReply);
  }

  return bad('Unknown request.');
}
