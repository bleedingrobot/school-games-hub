/**
 * A pretend class for Class Live (`?pretend=30`): pretend pupils who join and play through the REAL server steps
 * (`classLiveStep`) on a database in memory. The tests drive it with a pretend clock; the preview with real timers.
 */
import { ghostBot } from './ghostBot';
import { crewBot } from './crewBot';
import { memoryDb, memoryMove, memoryServices, type MemoryDb } from './memoryServices';
import { boosted as thronesBoosted, ghostly as thronesGhostly, moveRound as thronesMoveRound, nearestFree as thronesNearest, stepThrones, throneAt as thronesAt } from './thrones';
import { boosted, CORNERS, cornerOf, ghostly, pretendDir, stepMove, type Corner, type MoveState } from './corners';
import { bayRound, isShark, quarterOf, sharkMove, sharkPretendDir, spinAt } from './shark';
import { classLiveStep, type Change, type ClassLiveServices } from './server';
import { markQuestion } from '../maths/serverQuestions';
import { ANSWER_GAP_MS, canGuess } from './mural';
import { pretendAnswer } from './serpent';
import { pretendFacts } from './stars';
import { lavaBot } from './lavaPretend';
import { clashBot } from './clashMemory';
import { relayBot } from './relayBot';
import { holds, standPhase } from './stand';
import type { HeadsUpGame } from './headsup';
import { HUNT_POSTERS, solverOf, targetOf, type HuntGame } from './hunt';

export const PRETEND_TEACHER = '00000000-0000-4000-8000-00000000feed';
export const PRETEND_CLASS = '00000000-0000-4000-8000-00000000c1a5';
const botId = (i: number) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;

const NAMES = ['Aroha', 'Leo', 'Mia', 'Nikau', 'Ava', 'Kai', 'Isla', 'Tama', 'Ruby', 'Finn', 'Maia', 'Oscar', 'Hana', 'Eli', 'Zoe', 'Wiremu',
  'Lily', 'Max', 'Anika', 'Noah', 'Ella', 'Rawiri', 'Grace', 'Sam', 'Mere', 'Jack', 'Olive', 'Ari', 'Sofia', 'Ben', 'Tia', 'Hugo'];

export type Later = (fn: () => void | Promise<void>, ms: number) => void;

/** A small seeded random (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PretendClass {
  db: MemoryDb;
  services: ClassLiveServices;
  ids: string[];
  joinAll(): Promise<void>;
  play(room: number): void;
}

export function pretendClass(opts: { size: number; seed: number; clock: { now(): number }; later: Later; onChange?: (room: number, change: Change) => void }): PretendClass {
  const ids = Array.from({ length: Math.min(opts.size, NAMES.length) }, (_, i) => botId(i));
  const db = memoryDb({ pupils: ids.map((id, i) => ({ id, name: NAMES[i], classId: PRETEND_CLASS })), teachers: { [PRETEND_TEACHER]: [PRETEND_CLASS] } });
  const rand = rng(opts.seed ^ 0x9e37);
  const services = memoryServices(db, { now: opts.clock.now, random: rand }, opts.onChange);

  const loop = (room: number, id: string, speed: number, skill: number) => {
    const go = async () => {
      const row = db.rooms.get(room);
      if (!row || row.session.state === 'over') return;
      if (row.session.state === 'lobby') return opts.later(go, 1000);
      const g = row.session.game;
      if (g.kind === 'corners') return cornersBot(room, id, skill);
      if (g.kind === 'lava') return lavaBot({ db, services, later: opts.later, now: opts.clock.now, rand }, room, id, skill);
      if (g.kind === 'thrones') return thronesBot(room, id, skill);
      if (g.kind === 'clash') return clashBot({ db, room, id, skill, rand, now: opts.clock.now, later: opts.later, step: (who, body) => classLiveStep(services, who, body) });
      if (g.kind === 'crew') return crewBot({ db, services, later: opts.later, now: opts.clock.now, rand }, room, id, skill);
      if (g.kind === 'jail') return jailBot(room, id, skill);
      if (g.kind === 'rocket') return rocketBot(room, id, skill);
      if (g.kind === 'stand') return standBot(room, id, skill);
      if (g.kind === 'headsup') return headsUpBot(room, id, skill);
      if (g.kind === 'hunt') return huntBot(room, id, skill);
      if (g.kind === 'relay') return relayBot({ db, services, later: opts.later, now: opts.clock.now, rand }, room, id, skill);
      if (g.kind === 'ghost') return ghostBot({ db, services, later: opts.later, now: opts.clock.now, rand }, room, id, skill);
      if (g.kind === 'mural') {
        if (g.revealed) return;
        // In the guessing, take a few seconds to read the riddles, then pick (better pupils are right more often);
        // before it, answer (a right answer flips a tile).
        if (g.phase === 'guess') {
          if (!canGuess(g, id)) return opts.later(go, 2000);
          const share = g.tiles.filter(Boolean).length / g.tiles.length;
          const pick = rand() < Math.min(0.95, 0.3 + share * skill) ? g.picture : g.choices[Math.floor(rand() * g.choices.length)];
          return opts.later(async () => { await classLiveStep(services, id, { action: 'play', room, guess: pick }); }, 3000 + rand() * 20_000);
        }
        const asked = await classLiveStep(services, id, { action: 'ask', room });
        const q = asked.body.question as { slot: number } | undefined;
        if (!q) return opts.later(go, 1500);
        // A pretend pupil "knows" the answer by peeking at the kept question (pretend only), and is right at its own rate.
        const kept = db.questions.get(`${room}:${id}`)?.find((k) => k.slot === q.slot);
        const right = markQuestion(kept?.question)?.answer ?? 0;
        const answer = rand() < skill ? right : right + 1 + Math.floor(rand() * 3);
        await classLiveStep(services, id, { action: 'answer', room, slot: q.slot, answer, ms: 3000 });
        return opts.later(go, Math.max(ANSWER_GAP_MS + 200, (speed / 3) * (0.6 + rand() * 0.8)));
      }
      if (g.kind === 'serpent') {
        const move = pretendAnswer(g, id, rand, skill);
        if (!move) return;
        await classLiveStep(services, id, { action: 'play', room, ...move });
        return opts.later(go, (speed / 2) * (0.6 + rand() * 0.8));
      }
      if (g.kind !== 'stars') return;
      const list = pretendFacts(g.anchor);
      const fact = list[Math.floor(rand() * list.length)];
      await classLiveStep(services, id, { action: 'play', room, fact });
      opts.later(go, speed * (0.6 + rand() * 0.8));
    };
    opts.later(go, speed * rand());
  };

  /**
   * A pretend Real-life Four Corners pupil: now and then "is out", taps their own name on their station and answers
   * until they're back in (docs/JAIL-PLAN.md).
   */
  /**
   * A pretend Rocket Relay runner (docs/ROCKET-PLAN.md): when it's their turn they "run" for a few seconds, check in at
   * their team's iPad and answer until the run is over.
   */
  const rocketBot = (room: number, id: string, skill: number) => {
    const live = () => { const r = db.rooms.get(room); return r && r.session.state === 'live' && r.session.game.kind === 'rocket' ? r.session.game : null; };
    const team = () => live()?.teams.findIndex((t) => t.order.includes(id)) ?? -1;
    const step = (body: Record<string, unknown>) => classLiveStep(services, id, { room, as: id, team: team(), ...body });
    const answerOne = async (q: { slot: number } | undefined): Promise<void> => {
      if (!live()) return;
      if (!q) return void opts.later(wait, 1000);
      const kept = db.questions.get(`${room}:${id}`)?.find((k) => k.slot === q.slot);
      const right = markQuestion(kept?.question)?.answer ?? 0;
      const r = await step({ action: 'answer', slot: q.slot, answer: rand() < skill ? right : right + 1, ms: 3000 });
      if (r.body.runOver !== false) return void opts.later(wait, 1000);
      opts.later(() => void answerOne(r.body.question as { slot: number } | undefined), 1500 + rand() * 2500);
    };
    const wait = () => {
      const g = live();
      const i = team();
      if (!g || i < 0) { const r = db.rooms.get(room); if (r && r.session.state !== 'over') opts.later(wait, 2000); return; }
      const t = g.teams[i];
      const mine = (t.active ?? t.order[t.turn % t.order.length]) === id && g.winner === null;
      if (!mine) return void opts.later(wait, 1000);
      opts.later(() => void step({ action: 'play', do: 'here' }).then((r) => answerOne(r.body.question as { slot: number } | undefined)), 3000 + rand() * 3000);
    };
    wait();
  };

  /**
   * A pretend Heads Up Numbers team device (docs/HEADSUP-PLAN.md): only a team's first holder's device plays. It asks for
   * the holder's number, and a few seconds later the team taps Got it (usually) or Pass; after the 10 s hand-over it asks
   * again for the next holder. Every other pretend pupil has put their device down.
   */
  const headsUpBot = (room: number, id: string, skill: number) => {
    const tick = async (): Promise<void> => {
      const r = db.rooms.get(room);
      if (!r || r.session.state === 'over') return;
      if (r.session.state !== 'live' || r.session.game.kind !== 'headsup') return void opts.later(() => void tick(), 1500);
      const g = r.session.game as HeadsUpGame;
      const team = g.teams.findIndex((t) => t.device === id);
      if (team < 0) return;
      const t = g.teams[team];
      const as = t.holder ?? t.order[t.at % t.order.length];
      const step = (body: Record<string, unknown>) => classLiveStep(services, id, { room, as, team, ...body });
      if (t.holder && t.card) {
        await step({ action: 'play', do: rand() < skill ? 'got' : 'pass', card: t.card.n });
        return void opts.later(() => void tick(), 1000);
      }
      await step({ action: 'ask' });
      const fresh = (db.rooms.get(room)?.session.game as HeadsUpGame | undefined)?.teams[team];
      opts.later(() => void tick(), fresh?.card ? 4000 + rand() * 6000 : 1000);
    };
    void tick();
  };

  /**
   * A pretend Code Hunt team device (docs/HUNT-PLAN.md): only a team's first pupil's device plays. It answers the solver's
   * question (usually right), then "walks" for a while and scans the poster (now and then the wrong one first).
   */
  const huntBot = (room: number, id: string, skill: number) => {
    const tick = async (): Promise<void> => {
      const r = db.rooms.get(room);
      if (!r || r.session.state === 'over') return;
      if (r.session.state !== 'live' || r.session.game.kind !== 'hunt') return void opts.later(() => void tick(), 1500);
      const g = r.session.game as HuntGame;
      const team = g.teams.findIndex((t) => t.device === id);
      if (team < 0) return;
      const t = g.teams[team];
      const target = targetOf(t);
      if (t.doneAt !== null || target === null) return;
      const step = (body: Record<string, unknown>) => classLiveStep(services, id, { room, team, ...body });
      if (t.phase === 'find') {
        const code = rand() < 0.15 ? HUNT_POSTERS[(target + 1) % HUNT_POSTERS.length].code : HUNT_POSTERS[target].code;
        await step({ action: 'play', do: 'scan', code });
        return void opts.later(() => void tick(), 2000);
      }
      const q = (await step({ action: 'ask' })).body.question as { slot: number } | undefined;
      const solver = solverOf(t);
      if (!q || !solver) return void opts.later(() => void tick(), 1500);
      const kept = db.questions.get(`${room}:${solver}`)?.find((k) => k.slot === q.slot);
      const right = markQuestion(kept?.question)?.answer ?? 0;
      opts.later(async () => {
        await step({ action: 'answer', slot: q.slot, answer: rand() < skill ? right : right + 1, ms: 4000 });
        opts.later(() => void tick(), 6000 + rand() * 10000);
      }, 3000 + rand() * 3000);
    };
    void tick();
  };

  /**
   * A pretend Stand Up If pupil (docs/STAND-PLAN.md): each round they ask, answer after a few seconds and tap Stand or
   * Sit (usually the right one).
   */
  const standBot = (room: number, id: string, skill: number) => {
    let done = 0;
    const step = (body: Record<string, unknown>) => classLiveStep(services, id, { room, ...body });
    const tick = async (): Promise<void> => {
      const row = db.rooms.get(room);
      if (!row || row.session.state === 'over') return;
      const g = row.session.game;
      if (row.session.state !== 'live' || g.kind !== 'stand') return void opts.later(tick, 1000);
      const t = row.startedAt === null ? 0 : opts.clock.now() - row.startedAt;
      const r = g.round;
      if (!r || done === r.n || standPhase(r, t) !== 'think') {
        if (r && standPhase(r, t) !== 'think') await step({ action: 'look' });
        return void opts.later(tick, 1000);
      }
      done = r.n;
      const asked = await step({ action: 'ask' });
      const q = asked.body.question as { slot: number } | undefined;
      if (!q) return void opts.later(tick, 1000);
      const kept = db.questions.get(`${room}:${id}`)?.find((k) => k.slot === q.slot);
      const right = markQuestion(kept?.question)?.answer ?? 0;
      opts.later(async () => {
        const a = await step({ action: 'answer', n: r.n, slot: q.slot, answer: rand() < skill ? right : right + 1, ms: 4000 });
        if (a.status !== 200) return void opts.later(tick, 1000);
        const truth = holds(right, r.sign, asked.body.target as number);
        opts.later(async () => { await step({ action: 'play', n: r.n, stand: rand() < skill ? truth : !truth }); opts.later(tick, 1000); }, 800 + rand() * 1500);
      }, 2500 + rand() * 6000);
    };
    void tick();
  };

  const jailBot = (room: number, id: string, skill: number) => {
    const step = (body: Record<string, unknown>) => classLiveStep(services, id, { room, as: id, ...body });
    const answerOne = async (q: { slot: number } | undefined): Promise<void> => {
      const row = db.rooms.get(room);
      if (!row || row.session.state !== 'live') return;
      if (!q) return void opts.later(() => void step({ action: 'ask' }).then((r) => answerOne(r.body.question as { slot: number } | undefined)), 2000);
      const kept = db.questions.get(`${room}:${id}`)?.find((k) => k.slot === q.slot);
      const right = markQuestion(kept?.question)?.answer ?? 0;
      const answer = rand() < skill ? right : right + 1 + Math.floor(rand() * 3);
      const r = await step({ action: 'answer', slot: q.slot, answer, ms: 3000 });
      if (r.body.back) return void opts.later(wait, 8000 + rand() * 20_000);
      opts.later(() => void answerOne(r.body.question as { slot: number } | undefined), 2000 + rand() * 3000);
    };
    const wait = () => {
      const row = db.rooms.get(room);
      if (!row || row.session.state === 'over') return;
      if (row.session.state === 'live' && rand() < 0.25) {
        void step({ action: 'play', do: 'in' }).then((r) => opts.later(() => void answerOne(r.body.question as { slot: number } | undefined), 3000));
        return;
      }
      opts.later(wait, 5000 + rand() * 10_000);
    };
    wait();
  };

  /**
   * A pretend Four Corners pupil: runs for a corner each round (now and then changing its mind, or dawdling), grabs items
   * on the way, answers to switch them on in a corner, and answers its way out of jail. Moves every 200 ms as a device.
   */
  const cornersBot = (room: number, id: string, skill: number) => {
    let m: MoveState | null = null;
    let target: Corner = CORNERS[Math.floor(rand() * 4)];
    let roundSeen = -1;
    let placedSeen = -1;
    let busy = false;
    const think = async () => {
      const row = db.rooms.get(room);
      if (!row || row.session.state === 'over') return;
      const g = row.session.game;
      if (g.kind !== 'corners' || row.startedAt === null) return;
      const mine = g.mine[id];
      if (!mine) return;
      const now = opts.clock.now();
      const t = now - row.startedAt;
      const r = g.round;
      if (!m || mine.placed !== placedSeen) {
        m = { p: { ...mine.spot }, v: { x: 0, y: 0 } };
        placedSeen = mine.placed;
      }
      if (r && r.n !== roundSeen) {
        roundSeen = r.n;
        target = CORNERS[Math.floor(rand() * 4)];
        // Second half: most remember to change corners.
        if (r.swap && target === mine.lastCorner && rand() < skill) target = ((target + 1 + Math.floor(rand() * 3)) % 4) as Corner;
      }
      if (mine.jailedIn === null && r && r.caught === null && t < r.runEnd) {
        // Now and then change corner halfway; a few dawdle.
        if (rand() < 0.01) target = CORNERS[Math.floor(rand() * 4)];
        const item = !mine.held ? r.items.find((x) => !x.by && Math.hypot(x.x - m!.p.x, x.y - m!.p.y) < 0.25) : undefined;
        // Shark Bay: swim with the spinning quarter, and a few make for a boat.
        const bay = isShark(g) ? bayRound(r) : null;
        let dir = item ? { x: item.x - m.p.x, y: item.y - m.p.y } : bay ? sharkPretendDir(m.p, target, bay, t, (id.charCodeAt(id.length - 1) + r.n) % 3 === 0, rand) : pretendDir(m.p, target, rand, g.w ?? 1);
        const len = Math.hypot(dir.x, dir.y);
        if (len > 1) dir = { x: dir.x / len, y: dir.y / len };
        if (!bay && cornerOf(m.p, g.w ?? 1) === target && !item) dir = { x: 0, y: 0 };
        if (rand() > skill + 0.1) dir = { x: dir.x * 0.4, y: dir.y * 0.4 };
        m = (bay ? sharkMove : stepMove)(m, dir, 200, r, t, { boost: boosted(mine, r.n), ghost: ghostly(mine, r.n) });
        memoryMove(db, now, room, id, m.p.x, m.p.y);
        if (item && !busy && Math.hypot(item.x - m.p.x, item.y - m.p.y) < 0.08) {
          busy = true;
          await classLiveStep(services, id, { action: 'play', room, grab: item.id });
          busy = false;
        }
      }
      const wantsQuestion = mine.jailedIn !== null ? mine.jailRight < 3 && t - mine.lastAt > 4000 + rand() * 3000 : !!mine.held && !!r && (isShark(g) && bayRound(r) ? quarterOf(m.p, spinAt(bayRound(r)!, t), g.w ?? 1) !== null : cornerOf(m.p, g.w ?? 1) !== null) && t < (r?.runEnd ?? 0) && rand() < 0.1;
      if (wantsQuestion && !busy) {
        busy = true;
        const asked = await classLiveStep(services, id, { action: 'ask', room });
        const q = asked.body.question as { slot: number } | undefined;
        if (q) {
          const kept = db.questions.get(`${room}:${id}`)?.find((k) => k.slot === q.slot);
          const right = markQuestion(kept?.question)?.answer ?? 0;
          await classLiveStep(services, id, { action: 'answer', room, slot: q.slot, answer: rand() < skill ? right : right + 1, ms: 3000 });
        }
        busy = false;
      }
      opts.later(think, 200);
    };
    opts.later(think, 200 + rand() * 400);
  };

  /**
   * A pretend Musical Thrones pupil: wanders (often to a lit dance tile), grabs items, switches them on, and when the music
   * stops runs for the nearest free throne (a slow one now and then), then answers its way out of the courtyard.
   */
  const thronesBot = (room: number, id: string, skill: number) => {
    let m: MoveState | null = null;
    let placedSeen = -1;
    let roam = { x: 0.2 + rand() * 0.6, y: 0.2 + rand() * 0.6 };
    let busy = false;
    // Now and then a pretend pupil falls for a mimic (decided once a round).
    let fooledIn = -1;
    let fooled = false;
    const think = async () => {
      const row = db.rooms.get(room);
      if (!row || row.session.state === 'over') return;
      const g = row.session.game;
      if (g.kind !== 'thrones' || row.startedAt === null) return;
      const mine = g.mine[id];
      if (!mine) return;
      const now = opts.clock.now();
      const t = now - row.startedAt;
      const r = g.round;
      if (!m || mine.placed !== placedSeen) {
        m = { p: { ...mine.spot }, v: { x: 0, y: 0 } };
        placedSeen = mine.placed;
      }
      const earning = !!r && r.askTo !== undefined && t < r.startAt;
      if (mine.courtIn === null && r && mine.seat === null && r.standing === null && !earning) {
        const music = t < r.musicEnd;
        const item = music && !mine.held && (mine.bag ?? []).length < 3 ? r.items.find((x) => !x.by && Math.hypot(x.x - m!.p.x, x.y - m!.p.y) < 0.25) : undefined;
        if (music && Math.hypot(roam.x - m.p.x, roam.y - m.p.y) < 0.05) {
          const tile = r.tiles[Math.floor(rand() * r.tiles.length)];
          roam = tile && rand() < 0.5 ? { x: tile.x, y: tile.y } : { x: 0.1 + rand() * ((g.w ?? 1) - 0.2), y: 0.1 + rand() * 0.8 };
        }
        if (fooledIn !== r.n) { fooledIn = r.n; fooled = rand() < 0.12; }
        const mimic = !music && r.stopped && fooled ? (r.mimics ?? []).slice().sort((a, b) => Math.hypot(a.x - m!.p.x, a.y - m!.p.y) - Math.hypot(b.x - m!.p.x, b.y - m!.p.y))[0] : undefined;
        const goal = music ? (item ?? roam) : mimic ?? thronesNearest(r, m.p) ?? roam;
        let dir = { x: goal.x - m.p.x, y: goal.y - m.p.y };
        const len = Math.hypot(dir.x, dir.y);
        dir = len < 0.01 ? { x: 0, y: 0 } : { x: dir.x / len, y: dir.y / len };
        if (rand() > skill + 0.1) dir = { x: dir.x * 0.4, y: dir.y * 0.4 };
        m = stepThrones(m, dir, 200, thronesMoveRound(r), t, { boost: thronesBoosted(mine, r.n), ghost: thronesGhostly(mine, r.n) }, g.w ?? 1);
        memoryMove(db, now, room, id, m.p.x, m.p.y);
        const on = !music ? thronesAt(r, m.p) : null;
        if (!busy && mimic && Math.hypot(mimic.x - m.p.x, mimic.y - m.p.y) < 0.06) {
          busy = true;
          await classLiveStep(services, id, { action: 'play', room, bite: mimic.id });
          busy = false;
        } else if (!busy && on && !on.by) {
          busy = true;
          await classLiveStep(services, id, { action: 'play', room, sit: on.id });
          busy = false;
        } else if (!busy && item && Math.hypot(item.x - m.p.x, item.y - m.p.y) < 0.08) {
          busy = true;
          await classLiveStep(services, id, { action: 'play', room, grab: item.id });
          busy = false;
        }
      }
      // Power-up time (games since 16 Dec 2026): answer for power-ups; while the music plays tap one now and then.
      const bag = mine.bag ?? [];
      if (!busy && g.askMs !== undefined && mine.courtIn === null && r && !r.stopped && t >= r.startAt && t < r.musicEnd - 1000 && bag.length && rand() < 0.06) {
        busy = true;
        await classLiveStep(services, id, { action: 'play', room, use: Math.floor(rand() * bag.length) });
        busy = false;
      }
      const wantsQuestion = mine.courtIn !== null ? mine.courtRight < 3 && t - mine.lastAt > 3000 + rand() * 3000
        : g.askMs !== undefined ? earning && !!r && r.askTo !== undefined && t < r.askTo && bag.length < 3 && t - mine.lastAt > 1500 && rand() < 0.15
        : !!mine.held && !!r && t < r.musicEnd - 1500 && rand() < 0.1;
      if (wantsQuestion && !busy) {
        busy = true;
        const asked = await classLiveStep(services, id, { action: 'ask', room });
        const q = asked.body.question as { slot: number } | undefined;
        if (q) {
          const kept = db.questions.get(`${room}:${id}`)?.find((k) => k.slot === q.slot);
          const right = markQuestion(kept?.question)?.answer ?? 0;
          await classLiveStep(services, id, { action: 'answer', room, slot: q.slot, answer: rand() < skill ? right : right + 1, ms: 3000 });
        }
        busy = false;
      }
      opts.later(think, 200);
    };
    opts.later(think, 200 + rand() * 400);
  };

  return {
    db,
    services,
    ids,
    async joinAll() {
      for (const id of ids) await classLiveStep(services, id, { action: 'join' });
    },
    play(room) {
      for (const id of ids) loop(room, id, 6000 + rand() * 14000, 0.6 + rand() * 0.35);
    },
  };
}

/** A pretend clock for the tests: `later` queues, `run` plays everything due up to a time, in order. */
export function pretendClock(start = 1_800_000_000_000) {
  let now = start;
  const queue: { at: number; fn: () => void | Promise<void>; n: number }[] = [];
  let n = 0;
  return {
    now: () => now,
    later: ((fn, ms) => void queue.push({ at: now + ms, fn, n: n++ })) as Later,
    async run(until: number) {
      for (;;) {
        queue.sort((a, b) => a.at - b.at || a.n - b.n);
        const next = queue[0];
        if (!next || next.at > until) break;
        queue.shift();
        now = Math.max(now, next.at);
        await next.fn();
      }
      now = Math.max(now, until);
    },
  };
}
