/**
 * Hearthlight's part of the Class Live server (docs/HEARTH-PLAN.md): what pupils see of the game, and the pupil steps
 * `ask`, `answer` and `play` with `boon` (spend sparks on the crew's hero).
 */
import { markQuestion, sameAnswer } from '../maths/serverQuestions';
import { ANSWER_GAP_MS, BOON_COOL_MS, BOON_WORDS, hearthAnswered, hearthBoon, hearthCanAsk, type HearthBoonSent, type HearthGame } from './hearth';
import { busy, mutate, nextQuestion, no, ok, playerView, roomView, timeOf, type ClassLiveServices, type RoomRow, type Session, type StepReply } from './server';

export interface HearthPublic {
  kind: 'hearth';
  crews: { n: number; size: number; boons: number }[];
  /** The newest boons (the big screen puts them on the heroes; who sent them is the screen's own business). */
  sent: Omit<HearthBoonSent, 'by'>[];
}

export interface HearthPlayer {
  kind: 'hearth';
  crew: number;
  /** Crewmates' ids (the Cloudflare room says which of them steers). */
  crewmates: string[];
  sparks: number;
  right: number;
  wrong: number;
  bestStreak: number;
  boons: number;
  coolUntil: number;
  nextAt: number;
}

export function hearthPublic(g: HearthGame): HearthPublic {
  return { kind: 'hearth', crews: g.crews.map((c) => ({ n: c.n, size: c.members.length, boons: c.boons })), sent: g.sent.map(({ by: _by, ...x }) => x) };
}

export function hearthPlayer(g: HearthGame, id: string): HearthPlayer {
  const m = g.mine[id];
  const crew = g.crews[m?.crew ?? 0];
  return {
    kind: 'hearth', crew: m?.crew ?? 0, crewmates: crew?.members ?? [], sparks: m?.sparks ?? 0, right: m?.right ?? 0, wrong: m?.wrong ?? 0, bestStreak: m?.bestStreak ?? 0,
    boons: m?.boons ?? 0, coolUntil: (m?.boonAt ?? -BOON_COOL_MS) + BOON_COOL_MS, nextAt: (m?.lastAt ?? 0) + ANSWER_GAP_MS,
  };
}

const MAX_ANSWER_MS = 120_000;

const BOON_REFUSED: Record<string, string> = {
  unknown: "That couldn't be read.", sparks: 'Answer more questions for sparks!', cool: 'Wait a moment before sending another.',
  stack: 'Your hero has plenty of help right now. Try again soon!', not_now: 'Not right now!',
};

export async function hearthStep(sv: ClassLiveServices, cur: RoomRow, who: string, body: Record<string, unknown>): Promise<StepReply> {
  const room = cur.id;
  const s0 = cur.session;
  if (s0.state !== 'live') return no(409, s0.state === 'lobby' ? 'Wait for the start!' : 'This one has finished.', s0.state);
  const reply = (session: Session, startedAt: number | null, extra: Record<string, unknown> = {}) =>
    ok({ room, view: roomView(session, startedAt, sv.now()), me: playerView(session, who), now: sv.now(), ...extra });

  if (body.action === 'play') {
    if (body.boon === undefined) return no(400, "That couldn't be read.");
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'hearth') return { refuse: no(409, 'This one has finished.', 'over') };
      const out = hearthBoon(s.game, who, body.boon, t);
      if (!out.ok) return { refuse: no(409, BOON_REFUSED[out.reason] ?? 'Not right now!', out.reason) };
      return { reply: out.sent.id, events: out.events, players: [who] };
    });
    if ('refuse' in done) return done.refuse;
    return reply(done.session, done.row.startedAt, { boon: done.reply, cost: BOON_WORDS[body.boon as keyof typeof BOON_WORDS]?.cost ?? 0 });
  }

  const g0 = s0.game as HearthGame;
  if (body.action === 'ask') {
    if (!hearthCanAsk(g0, who)) return no(409, 'No question right now.', 'not_now');
    const question = await nextQuestion(sv, cur, who);
    if (question === 'busy') return busy();
    if (!question) return no(503, "We couldn't make a question just now.");
    return ok({ room, question, now: sv.now(), t: timeOf(cur, sv.now()) });
  }

  const slot = body.slot;
  const value = body.answer;
  if (!Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1_000_000_000) return no(400, "That answer couldn't be read.");
  const kept = await sv.loadQuestion(room, who, slot as number);
  if (kept === 'busy') return busy();
  const marked = kept ? markQuestion(kept.question) : null;
  if (!kept || !marked) return no(400, "That answer couldn't be marked.");
  if (kept.answered) return no(409, "You've already answered that one.", 'answered');
  const right = sameAnswer(value, marked.answer);
  const ms = Math.round(Math.min(typeof body.ms === 'number' && Number.isFinite(body.ms) && body.ms >= 0 ? body.ms : MAX_ANSWER_MS, MAX_ANSWER_MS));
  const done = await mutate(sv, room, (s, t) => {
    if (s.state !== 'live' || s.game.kind !== 'hearth') return { refuse: no(409, 'This one has finished.', 'over') };
    const out = hearthAnswered(s.game, who, right, t);
    if (!out.ok) return { refuse: no(409, out.reason === 'too_soon' ? 'One at a time!' : 'No question right now.', out.reason) };
    return { reply: null, events: out.events, players: [who], claim: { player: who, slot: slot as number, value, right } };
  });
  if ('refuse' in done) return done.refuse;
  try {
    await sv.recordAnswers(who, `classlive:${room}:${s0.seed}:${slot}`, [{ key: marked.key, correct: right, ms, at: sv.now(), given: value }]);
  } catch {
    // The maths records are a bonus.
  }
  return reply(done.session, done.row.startedAt, { right, answer: marked.answer });
}
