/**
 * Code Hunt's part of the Class Live server (docs/HUNT-PLAN.md). Pupils join on their own devices; the teacher makes the
 * teams, and each team's first pupil keeps their device: only it plays for the team. Points and maths go to the solver
 * (turns go round the team, one stop each).
 *
 * Steps (all with `team`, from the team's device): `ask` (the solver's question, or the square to find), `answer {slot,
 * answer, ms}`, `play {do: 'scan', code}` (a QR scan or the 4 typed letters), `play {do: 'skip'}` (the solver isn't
 * here), `play {do: 'chest', code}` (Chest Code: the digits from every poster, to finish). The square to find is only ever sent to that team's device. server.ts hands in its helpers (JailKit).
 */
import { liveNames } from '../liveNames';
import { markQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import { sameKey, type JailKit, type StationKit } from './jailServer';
import type { Event, RoomRow, Session, StepReply } from './server';
import {
  answerHunt, CHEST_TRIES_BEFORE_HELP, huntAllDone, HUNT_TEAMS, huntPlaces, openChest, posterOfCode, scanHunt, skipSolver, solverOf, squareOfPoster,
  targetOf, WRONG_BEFORE_CLUE, type HuntGame, type HuntMode,
} from './hunt';

type Who = { id: string; name: string } | null;

export interface HuntPublicTeam {
  name: string;
  colour: string;
  size: number;
  order: { id: string; name: string }[];
  device: Who;
  solver: Who;
  /** Posters found, of `of`. */
  stop: number;
  of: number;
  phase: 'solve' | 'find' | 'chest';
  /** Finished in this place (1 first), or null. */
  place: number | null;
  /** The last poster found (index into HUNT_POSTERS), for the big screen's pin. */
  lastPoster: number | null;
  lastBy: string | null;
  /** "Start with my class": the team's iPad has typed its code. */
  ready: boolean;
}

/** What pupils of the class may read. Never a team's square to find. */
export interface HuntPublic {
  kind: 'hunt';
  stops: number;
  mode: HuntMode;
  chest: boolean;
  reo: boolean;
  /** "Start with my class": team iPads type a code, nobody signs in (also keeps the class's "Join now?" pop-up away). */
  stations?: true;
  made: boolean;
  joined: { id: string; name: string }[];
  teams: HuntPublicTeam[];
}

export interface HuntPlayer {
  kind: 'hunt';
}

/** The team's device's own view (in replies only, to that device). */
export interface HuntKid {
  team: number;
  solver: Who;
  phase: 'solve' | 'find' | 'chest' | 'done';
  mode: HuntMode;
  /** Te reo compass words on. */
  reo: boolean;
  /** Compass Points: the square of the poster the team is at (the last one found), or null at the start. */
  from: string | null;
  /** Chest Code on, the digit the last poster gave (null before the first), and how many the chest needs. */
  chest: { digit: number | null; got: number; need: number; tries: number; triesBeforeHelp: number; help: number[] | null } | null;
  stop: number;
  of: number;
  /** The square of the poster to find (in the find phase only). */
  square: string | null;
  wrong: number;
  /** Wrong answers before the square shows anyway. */
  freeAfter: number;
}

const rosterNames = (g: HuntGame) => liveNames(Object.fromEntries(g.roster.map((p) => [p.id, p.name])));

export function huntPublic(g: HuntGame): HuntPublic {
  const names = rosterNames(g);
  const who = (id: string | null): Who => (id ? { id, name: names[id] ?? 'A player' } : null);
  return {
    kind: 'hunt', stops: g.stops, mode: g.mode ?? 'grid', chest: !!g.chest, reo: g.reo !== false, ...(g.stations ? { stations: true as const } : {}), made: g.made,
    joined: (g.stations ? [] : g.roster).map((p) => ({ id: p.id, name: names[p.id] ?? 'A player' })),
    teams: g.teams.map((t, i) => {
      const place = g.finished.indexOf(i);
      return {
        name: HUNT_TEAMS[i % HUNT_TEAMS.length].name, colour: HUNT_TEAMS[i % HUNT_TEAMS.length].colour, size: t.order.length,
        order: t.order.map((id) => ({ id, name: names[id] ?? 'A player' })), device: who(t.device), solver: t.doneAt === null ? who(solverOf(t)) : null,
        stop: t.stop, of: t.route.length, phase: t.phase, place: place >= 0 ? place + 1 : null,
        lastPoster: t.last?.poster ?? null, lastBy: t.last ? names[t.last.by] ?? null : null, ready: !!t.ready,
      };
    }),
  };
}

export function huntKid(g: HuntGame, team: number): HuntKid {
  const t = g.teams[team];
  const names = rosterNames(g);
  const solver = t ? solverOf(t) : null;
  const target = t ? targetOf(t) : null;
  const phase = !t || t.doneAt !== null ? 'done' : t.phase;
  return {
    team, solver: solver && phase !== 'done' ? { id: solver, name: names[solver] ?? 'A player' } : null, phase, stop: t?.stop ?? 0, of: t?.route.length ?? 0,
    square: phase === 'find' && target !== null ? squareOfPoster(target) : null, wrong: t?.wrong ?? 0, freeAfter: WRONG_BEFORE_CLUE,
    mode: g.mode ?? 'grid', reo: g.reo !== false, from: t?.last ? squareOfPoster(t.last.poster) : null,
    chest: g.chest && t?.digits ? {
      digit: t.stop > 0 ? t.digits[t.stop - 1] : null, got: t.stop, need: t.digits.length, tries: t.chestTries ?? 0, triesBeforeHelp: CHEST_TRIES_BEFORE_HELP,
      // Stuck: after a few wrong codes the digits show again (what they should have written down).
      help: (t.chestTries ?? 0) >= CHEST_TRIES_BEFORE_HELP ? t.digits.slice() : null,
    } : null,
  };
}

export { huntPlaces };

const WORDS: Record<string, string> = {
  done: 'Your team has found every poster!', not_solver: "It's someone else's turn now.", solve_first: 'Answer the question first!',
  find_first: 'Find the poster first!', too_soon: 'One at a time!', not_a_poster: "That isn't a Code Hunt poster.",
};

export async function huntStep(k: JailKit, cur: RoomRow, who: string, body: Record<string, unknown>): Promise<StepReply> {
  const { sv, mutate, ok, no, busy } = k;
  const room = cur.id;
  const s0 = cur.session;
  if (s0.game.kind !== 'hunt') return no(400, 'This game has no posters.');
  if (s0.state !== 'live') return no(409, s0.state === 'lobby' ? 'Wait for the start!' : 'This one has finished.', s0.state);
  const g0 = s0.game;
  const team = body.team;
  if (!Number.isInteger(team) || !g0.teams[team as number]) return no(400, 'That team could not be found.', 'team');
  const tm = team as number;
  if (g0.teams[tm].device !== who) return no(403, 'Put your device down. Your team uses one device.', 'device');
  const reply = (s: Session, startedAt: number | null, extra: Record<string, unknown> = {}) =>
    ok({ room, view: k.roomView(s, startedAt, sv.now()), kid: huntKid(s.game as HuntGame, tm), now: sv.now(), ...extra });
  /** The solver's question, when the team is answering. */
  const question = async (row: RoomRow): Promise<{ question?: PublicQuestion }> => {
    const g = row.session.game as HuntGame;
    const t = g.teams[tm];
    const solver = t ? solverOf(t) : null;
    if (!t || t.doneAt !== null || t.phase !== 'solve' || !solver) return {};
    const q = await k.nextQuestion(sv, row, solver);
    return q && q !== 'busy' ? { question: q } : {};
  };

  if (body.action === 'ask') {
    const solver = solverOf(g0.teams[tm]);
    // The solver joins the room's players the first time it's their turn (they joined on their own device, so they are).
    if (solver && !s0.players[solver]) return reply(s0, cur.startedAt);
    return reply(s0, cur.startedAt, await question(cur));
  }

  if (body.action === 'answer') {
    const t0 = g0.teams[tm];
    const kid = solverOf(t0);
    const slot = body.slot;
    const value = body.answer;
    if (!kid) return no(409, WORDS.done, 'done');
    if (!Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1_000_000_000) return no(400, "That answer couldn't be read.");
    const kept = await sv.loadQuestion(room, kid, slot as number);
    if (kept === 'busy') return busy();
    const marked = kept ? markQuestion(kept.question) : null;
    if (!kept || !marked) return no(400, "That answer couldn't be marked.");
    if (kept.answered) return reply(s0, cur.startedAt, { ...(await question(cur)), reason: 'answered' });
    const right = sameAnswer(value, marked.answer);
    const ms = Math.round(Math.min(typeof body.ms === 'number' && Number.isFinite(body.ms) && body.ms >= 0 ? body.ms : k.maxAnswerMs, k.maxAnswerMs));
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'hunt') return { refuse: no(409, 'This one has finished.', 'over') };
      const out = answerHunt(s.game, tm, kid, right, t);
      if (!out.ok) return { refuse: no(409, WORDS[out.reason], out.reason) };
      return { reply: out.free, events: out.events, players: [kid], claim: { player: kid, slot: slot as number, value, right } };
    });
    if ('refuse' in done) return done.refuse;
    try {
      await sv.recordAnswers(kid, `classlive:${room}:${s0.seed}:${slot}`, [{ key: marked.key, correct: right, ms, at: sv.now(), given: value }]);
    } catch {
      // The maths records are a bonus.
    }
    const row = { ...done.row, session: done.session };
    return reply(done.session, done.row.startedAt, { right, answer: marked.answer, free: done.reply, ...(await question(row)) });
  }

  if (body.action !== 'play') return no(400, "That couldn't be read.");
  if (body.do === 'skip') {
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'hunt') return { refuse: no(409, 'This one has finished.', 'over') };
      const ev = skipSolver(s.game, tm, t);
      return ev.length ? { reply: null, events: ev } : { refuse: no(409, 'Nobody else to pass to.', 'not_now') };
    });
    if ('refuse' in done) return done.refuse;
    return reply(done.session, done.row.startedAt, await question({ ...done.row, session: done.session }));
  }
  if (body.do === 'chest') {
    const done = await mutate(sv, room, (s, t) => {
      if (s.state !== 'live' || s.game.kind !== 'hunt') return { refuse: no(409, 'This one has finished.', 'over') };
      const out = openChest(s.game, tm, body.code, t);
      if (!out.ok) return { refuse: no(409, WORDS[out.reason], out.reason) };
      const events: Event[] = [...out.events];
      if (out.right && huntAllDone(s.game)) {
        s.state = 'over';
        events.push({ type: 'over', t, why: 'done' });
      }
      return { reply: out.right, events, players: out.right ? s.game.teams[tm].order : [] };
    });
    if ('refuse' in done) return done.refuse;
    return reply(done.session, done.row.startedAt, { chest: { right: done.reply } });
  }
  if (body.do !== 'scan') return no(400, "That couldn't be read.");
  const poster = posterOfCode(body.code);
  if (poster < 0) return no(400, WORDS.not_a_poster, 'not_a_poster');
  const done = await mutate(sv, room, (s, t) => {
    if (s.state !== 'live' || s.game.kind !== 'hunt') return { refuse: no(409, 'This one has finished.', 'over') };
    const out = scanHunt(s.game, tm, poster, t);
    if (!out.ok) return { refuse: no(409, WORDS[out.reason], out.reason) };
    if (!out.found) return { reply: { found: false, square: out.square }, events: [] };
    const events: Event[] = [...out.events];
    // Every team has found all its posters: the hunt is over.
    if (huntAllDone(s.game)) {
      s.state = 'over';
      events.push({ type: 'over', t, why: 'done' });
    }
    return { reply: { found: true, square: squareOfPoster(poster) }, events, players: s.game.teams[tm].order };
  });
  if ('refuse' in done) return done.refuse;
  const extra = done.session.state === 'live' && done.reply?.found ? await question({ ...done.row, session: done.session }) : {};
  return reply(done.session, done.row.startedAt, { scan: done.reply, ...extra });
}

/**
 * A Code Hunt team iPad with nobody signed in ("Start with my class", James, 17 Dec 2026; docs/HUNT-PLAN.md). `station
 * {code}` (the room then the team's pin) makes the iPad that team's device and marks the team ready; every later step
 * carries `room` and `key` and plays as the team's device (huntStep). The key stops working when the game ends.
 */
export async function huntStationStep(k: StationKit, row: RoomRow, body: Record<string, unknown>, pin: string | null): Promise<StepReply> {
  const { sv, mutate, ok, no, busy } = k;
  const g = row.session.game;
  const viewOf = (r: RoomRow, team: number) => ({ room: r.id, view: k.roomView(r.session, r.startedAt, sv.now()), team, now: sv.now() });
  if (g.kind !== 'hunt' || !g.stations) return no(404, "That code didn't work. Check the big screen!", 'bad-code');
  if (body.action === 'station') {
    const team = pin === null ? -1 : g.stations.teams.findIndex((x) => sameKey(x.pin, pin));
    if (team < 0 || row.session.state === 'over') return no(404, "That code didn't work. Check the big screen!", 'bad-code');
    const on = await k.enabled(row);
    if (on === 'busy') return busy();
    if (!on) return no(403, 'Class Live is switched off for this class.', 'off');
    const done = await mutate(sv, row.id, (s, t) => {
      if (s.game.kind !== 'hunt' || !s.game.teams[team]) return { refuse: no(404, "That code didn't work. Check the big screen!", 'bad-code') };
      if (s.game.teams[team].ready) return { reply: null, events: [] };
      s.game.teams[team].ready = true;
      return { reply: null, events: [{ type: 'hunt_ready', t, team }] };
    });
    if ('refuse' in done) return done.refuse;
    return ok({ ...viewOf({ ...done.row, session: done.session }, team), key: g.stations.teams[team].key });
  }
  const team = typeof body.key === 'string' ? g.stations.teams.findIndex((x) => sameKey(x.key, body.key as string)) : -1;
  if (team < 0) return no(403, 'This iPad has stopped. Type the code again.', 'gone');
  if (body.action === 'look' || row.session.state === 'over') return ok(viewOf(row, team));
  if (body.action !== 'play' && body.action !== 'ask' && body.action !== 'answer') return no(400, "That couldn't be read.");
  // Class Live switched off mid-game stops the team iPads too, not only their first code.
  const on = await k.enabled(row);
  if (on === 'busy') return busy();
  if (!on) return no(403, 'Class Live is switched off for this class.', 'off');
  const device = g.teams[team]?.device;
  if (!device) return no(409, 'This team has nobody in it.', 'empty');
  return huntStep(k, row, device, { ...body, team });
}
