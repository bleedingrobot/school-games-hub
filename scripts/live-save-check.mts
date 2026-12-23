/**
 * Does saving work on the live server? Signs in as a test pupil by badge code (never a real pupil's) and, for every game with a maths
 * visit and a save of its own: loads, starts a visit, answers every question, finishes a go, saves, and loads again to see that it
 * all stuck. Prints one line per game; exits 1 if any game failed. The test pupil is a hidden profile in its own class.
 *
 *   SAVE_CHECK_CODE=<badge code> npx tsx scripts/live-save-check.mts [game ids...]
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';

const URL_ = 'https://zqzhetlzvtptnkmeiumi.supabase.co';
const KEY = /VITE_SUPABASE_PUBLISHABLE_KEY \?\? '([^']+)'/.exec(readFileSync('src/config.ts', 'utf8'))![1];
const code = process.env.SAVE_CHECK_CODE;
if (!code) throw new Error('Give the test pupil’s badge code in SAVE_CHECK_CODE.');

type Body = Record<string, any>;
const post = async (path: string, body: object, token?: string): Promise<{ status: number; body: Body }> => {
  const r = await fetch(`${URL_}${path}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Body };
};

const badge = await post('/functions/v1/badge', { code });
if (!badge.body.key) throw new Error(`The badge didn’t work: ${badge.status} ${JSON.stringify(badge.body)}`);
const session = await post('/auth/v1/verify', { type: 'magiclink', token_hash: badge.body.key });
const token = session.body.access_token as string;
if (!token) throw new Error(`Sign-in failed: ${session.status}`);

const text = (id: string, file: string) => (existsSync(`shared/${id}/${file}`) ? readFileSync(`shared/${id}/${file}`, 'utf8') : '');
/** Games with a maths visit and a save of their own; two-player games (one server function, `duo`); juniors' daily rounds of taps. */
const visits = readdirSync('shared').filter((id) => /export const ACTIVITIES/.test(text(id, 'config.ts')) && /action === 'save'/.test(text(id, 'server.ts')));
const duos = ['volley', 'boundshot', 'penalty', 'capy', 'dash', 'seabattle', 'dodge', 'mazeduel', 'mates', 'doodledash', 'tandem', 'toot', 'kitchen', 'malina', 'egg', 'heist', 'tied', 'kuma', 'lands', 'tussle', 'cuttle', 'rumble', 'booster'];
/** How long a go must last before the duo server counts it (shared/duo/server.ts MIN_FINISH_MS). */
const DUO_FINISH_MS = 30_000;
const taps = ['tui', 'weka', 'parrot', 'hop', 'lizard', 'pigeon', 'swamphen', 'robin', 'pipi', 'korora'];
const all = [...visits, ...duos, ...taps];
const wanted = process.argv.slice(2);
const games = wanted.length ? all.filter((g) => wanted.includes(g)) : all;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const nzDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date());

type Ask = (body: object) => Promise<{ status: number; body: Body }>;
/** Asks one server function, waiting a little when it says to slow down or that it is busy. */
const askOf = (id: string): Ask => async (body) => {
  for (let i = 0; ; i++) {
    const r = await post(`/functions/v1/${id}`, body, token);
    if ((r.status !== 429 && r.status !== 503) || i === 3) return r;
    await wait(8000);
  }
};

/** What a game calls its save, where that isn't `stash`. */
const FIELD: Record<string, string> = { citty: 'story', cozy: 'island', snack: 'hole', spout: 'town', hearthlight: 'save' };
/** Games whose goes are sent move by move, so this script can't make one up: only their maths and save are checked. */
const NO_FINISH = ['scoundrel'];

/** Saves something only this run knows, loads it again, then puts back what was there so the game still opens. */
async function saveComesBack(ask: Ask, extra: object, began: number, id = ''): Promise<string[]> {
  const wrong: string[] = [];
  const before = await ask({ ...extra, type: 'load' });
  const field = FIELD[id] ?? 'stash';
  const words = JSON.stringify({ saveCheck: began });
  const mark = id === 'hearthlight' ? words : { v: 1, text: words };
  const saved = await ask({ ...extra, type: 'save', version: before.body.version, [field]: mark });
  if (saved.status !== 200) return [`save: ${saved.status} ${JSON.stringify(saved.body).slice(0, 160)}`];
  const after = await ask({ ...extra, type: 'load' });
  const back = after.body[field];
  if ((typeof back === 'string' ? back : back?.text) !== words) wrong.push(`the save did not come back: ${JSON.stringify(back)?.slice(0, 120)}`);
  if (after.body.version !== saved.body.version) wrong.push('the version did not move on');
  if (after.body.tallies && !(after.body.tallies.visits >= 1 || after.body.tallies.sets >= 1 || after.body.tallies.lanterns >= 1)) wrong.push(`the finished questions are not in the tallies: ${JSON.stringify(after.body.tallies)}`);
  await ask({ ...extra, type: 'save', version: after.body.version, [field]: before.body[field] ?? (id === 'hearthlight' ? '{}' : { v: 1 }) });
  return wrong;
}

/** A two-player game played alone: load, a set of questions, a finished go, a save that comes back. */
async function checkDuo(game: string): Promise<{ wrong: string[]; note: string }> {
  const wrong: string[] = [];
  const ask = askOf('duo');
  const first = await ask({ type: 'load', game });
  if (first.status !== 200 || !first.body.enabled) return { wrong: [`load: ${first.status} ${JSON.stringify(first.body).slice(0, 160)}`], note: '' };
  const began = Date.now();
  const set = await ask({ type: 'questions', game });
  let last: Body = {};
  for (let slot = set.body.answered ?? 0; slot < (set.body.questions?.length ?? 0); slot++) {
    const q = set.body.questions[slot];
    last = (await ask({ type: 'answer', game, set: set.body.set, slot, value: q.choices ? q.choices[slot % q.choices.length] : slot + 1, ms: 4000, activity: 'boost' })).body;
  }
  if (!last.finished) wrong.push(`the questions never finished: ${set.status} ${JSON.stringify(last).slice(0, 160)}`);
  await wait(Math.max(0, DUO_FINISH_MS + 1500 - (Date.now() - began)));
  const done = await ask({ type: 'finish', game });
  if (done.status !== 200) wrong.push(`finish: ${done.status} ${JSON.stringify(done.body)}`);
  wrong.push(...(await saveComesBack(ask, { game }, began)));
  return { wrong, note: `${last.points} points, finish ${JSON.stringify(done.body)}` };
}

/** A juniors' round: start it, find the taps that finish it with the game's own rules, send them, and see the day counted. */
async function checkTaps(id: string): Promise<{ wrong: string[]; note: string }> {
  const ask = askOf(id);
  const { replay } = (await import(`../shared/${id}/play`)) as { replay(round: unknown, taps: { pick: number; ms: number }[]): { done: boolean; mistakes: number } };
  const load = await ask({ action: 'load' });
  const start = await ask({ action: 'start' });
  if (load.status !== 200 || start.status !== 200) return { wrong: [`load ${load.status}, start ${start.status} ${JSON.stringify(start.body).slice(0, 160)}`], note: '' };
  const { round } = start.body;
  const taps: { pick: number; ms: number }[] = [];
  const slips = (list: typeof taps) => { try { const r = replay(round, list); return { done: r.done, mistakes: r.mistakes, state: JSON.stringify(r) }; } catch { return null; } };
  let now = slips(taps);
  if (id === 'pigeon' || id === 'swamphen') {
    // Cards can be any number here, or a place along a line, so the answers are read from the round instead of searched for.
    const { showRound } = (await import(`../shared/${id}/round`)) as { showRound(round: unknown): Body[] };
    for (const go of showRound(round)) taps.push({ pick: go.kind === 'place' ? Math.round(((go.n - go.lo) / (go.hi - go.lo)) * 1000) : go.answer, ms: 3000 });
    now = slips(taps);
  }
  while (now && !now.done && taps.length < 200) {
    let next: { pick: number; r: NonNullable<ReturnType<typeof slips>> } | null = null;
    for (let pick = 0; pick <= 1000; pick++) {
      const r = slips([...taps, { pick, ms: 3000 }]);
      if (r && r.state !== now.state && (!next || r.mistakes < next.r.mistakes)) next = { pick, r };
      if (next && next.r.mistakes === now.mistakes) break;
      if (pick > 130 && next) break;
    }
    if (!next) break;
    taps.push({ pick: next.pick, ms: 3000 });
    now = next.r;
  }
  if (!now?.done) return { wrong: [`this script could not finish the round (${taps.length} taps)`], note: '' };
  const end = await ask({ action: 'finish', seed: round.seed, taps });
  if (end.status !== 200) return { wrong: [`finish: ${end.status} ${JSON.stringify(end.body).slice(0, 160)}`], note: '' };
  const after = await ask({ action: 'load' });
  const same = JSON.stringify(after.body) === JSON.stringify(load.body);
  // A second round on the same day is only practice, so nothing moves then.
  const again = JSON.stringify(load.body).includes(nzDay);
  return { wrong: same && !again ? ['nothing changed after the finish'] : [], note: `${taps.length} taps, ${JSON.stringify(end.body).slice(0, 70)}` };
}

/** One game, start to saved. Returns what went wrong (empty: all good) and what to say about it. */
async function check(id: string): Promise<{ wrong: string[]; note: string }> {
  const wrong: string[] = [];
  const ask = askOf(id);
  const must = (r: { status: number; body: Body }, what: string) => {
    if (r.status !== 200) wrong.push(`${what}: ${r.status} ${JSON.stringify(r.body).slice(0, 160)}`);
    return r.status === 200;
  };
  const activities = JSON.parse(/ACTIVITIES = (\[[^\]]+\])/.exec(text(id, 'config.ts'))![1].replace(/'/g, '"')) as string[];
  const first = await ask({ type: 'load' });
  if (!must(first, 'load')) return { wrong, note: '' };
  if (!first.body.enabled) return { wrong: ['switched off for the test class'], note: '' };
  const began = Date.now();
  const visit = await ask({ type: 'start' });
  let right = 0;
  let points = 0;
  if (must(visit, 'start')) {
    const { seed, questions, answered } = visit.body as { seed: string; questions: Body[]; answered: number };
    let finished = false;
    for (let slot = answered; slot < questions.length; slot++) {
      const q = questions[slot];
      const value = q.choices ? q.choices[slot % q.choices.length] : slot + 1;
      const r = await ask({ type: 'answer', seed, slot, value, ms: 4000, activity: activities[slot % activities.length] });
      if (!must(r, `answer ${slot + 1}`)) break;
      right += r.body.correct ? 1 : 0;
      finished = r.body.finished;
      points = r.body.points;
    }
    if (!finished) wrong.push('the visit never finished');
  }
  let go = '';
  if (!NO_FINISH.includes(id) && /action === 'finish'/.test(text(id, 'server.ts'))) {
    // A go must last a little while on the server's clock before it counts.
    const least = Number((/MIN_FINISH_MS = ([\d_]+)/.exec(text(id, 'config.ts')) ?? /MIN_FINISH_MS = ([\d_]+)/.exec(text(id, 'server.ts')))?.[1].replace(/_/g, '') ?? 20_000);
    await wait(Math.max(0, least + 1500 - (Date.now() - began)));
    const r = await ask({ type: 'finish', level: 1 });
    if (must(r, 'finish')) go = `, finish ${JSON.stringify(r.body).slice(0, 70)}`;
  }
  wrong.push(...(await saveComesBack(ask, {}, began, id)));
  return { wrong, note: `${right} right, ${points} points${go}` };
}

const failed: string[] = [];
// Two-player games share one server function and its speed limit, so they go one after another.
const lanes = [games.filter((g) => duos.includes(g)), ...Array(7).fill(games.filter((g) => !duos.includes(g)))] as string[][];
await Promise.all(
  lanes.map(async (queue) => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const r = await (duos.includes(id) ? checkDuo : taps.includes(id) ? checkTaps : check)(id).catch((e: Error) => ({ wrong: [`broke: ${e.message}`], note: '' }));
      if (r.wrong.length) failed.push(id);
      console.log(`${r.wrong.length ? 'FAILED' : 'ok    '} ${id}: ${r.wrong.join(' | ') || r.note}`);
    }
  }),
);
console.log(`${games.length - failed.length} of ${games.length} games saved and loaded properly.${failed.length ? ` Failed: ${failed.sort().join(', ')}` : ''}`);
process.exitCode = failed.length ? 1 : 0;
