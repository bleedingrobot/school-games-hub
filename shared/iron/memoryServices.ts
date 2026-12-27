/**
 * A pretend database for the `iron` server function, kept in memory: the preview page runs the real handler on it (so the
 * preview never calls the live site), and handler.test.ts uses it too. `record` follows `record_iron_finish` and the
 * questions follow `iron_store_race` / `iron_claim_answer` in the migration (20261202051952_iron.sql), and the cups, Time
 * Trial ghosts and Chief's go follow `record_iron_race`, `iron_trial_ghost` and `iron_guide_done`
 * (20261202055131_iron_modes.sql), and the live races follow 20261203070802_iron_live.sql: change them together. The maths uses a fixed pretend focus and records, never a pupil's real ones.
 */
import { emptyGarage, type GarageState } from './garage';
import { parseFocus } from '../maths/focus';
import type { FactAnswer } from '../maths/leitner';
import { seededRandom, type MathsContext } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import type { CupRun, CupsWon } from './cups';
import { RACES_A_DAY, nzDay } from './game';
import { turnsToday } from '../unlimited';
import type { RaceSetup } from './race';
import type { Ghost, LiveRow, LiveServices, RaceExtras } from '../../supabase/functions/iron/handler';
import { isArenaMode } from './arena';
import { LIVE_COIN_RACES } from './live';

/** The pretend pupil's focus: tables, fractions and decimals, so the preview shows a mix. */
export const PRETEND_FOCUS = {
  source: 'teacher-class', skills: ['tables-7', 'equivalent-fractions', 'decimal-equivalents'], onlyThese: true, endsAt: null, canChoose: false, own: null,
};

export interface MemoryOptions {
  /** Coins to start with (the preview's ?coins=, to try the Garage). */
  coins?: number;
  enabled?: boolean;
  unlimited?: boolean;
  /** A Double Turns Day: twice the 8 races. */
  double?: boolean;
  /** Races already finished today. */
  today?: number;
  now?: () => number;
  /** The maths records can't be read (every crate is then a plain roll). */
  noContext?: boolean;
  /** Cups already won (the preview's ?cups=). */
  cups?: CupsWon;
  /** Chief's guided go already seen. */
  guide?: boolean;
  /** No Cloudflare room: live races are off. */
  noLive?: boolean;
  /** Pupils at another school (live-join refuses them). */
  otherSchool?: string[];
  /** Live races already opened in the last 20 minutes (the soft cap). */
  liveOpen?: number;
  /** Where the live races are kept (the preview shares them between browser tabs); in memory if missing. */
  liveStore?: { read(): unknown; write(lives: unknown): void };
}

interface Progress {
  coins: number;
  races: number;
  wins: number;
  podiums: number;
  best: number;
  day: string;
  today: number;
  cups: CupsWon;
  run: CupRun | null;
  guide: boolean;
  laps: Record<string, number>;
  garage: GarageState;
}

/** The literacy preview swaps this `null` for a literacy focus (vite.game-preview.config.ts, PREVIEW_LITERACY). */
const PICKED: { focus: MathsContext['focus'] | null } = { focus: null };

/** Shaped like the function's `Services` (supabase/functions/iron/handler.ts), with what was saved to look at. */
export function memoryServices(opts: MemoryOptions = {}) {
  const now = opts.now ?? (() => Date.now());
  const switches = { enabled: opts.enabled ?? true, unlimited: opts.unlimited ?? false, double: opts.double ?? false };
  const progress: Record<string, Progress> = {};
  const races: Record<string, { setup: RaceSetup; questions: Question[]; answered: Record<string, { value: number; right: boolean; quick: boolean }> }> = {};
  const saved = new Set<number>();
  const points: { player: string; points: number; once: string }[] = [];
  const answers: { player: string; once: string; answers: FactAnswer[] }[] = [];
  const ghosts: Record<string, Ghost> = {};
  const random = seededRandom('pretend-iron');
  const lives: (LiveRow & { code: string; host: string; at: number })[] = [];
  /** An arena game's place per race and racer (the real database keeps it on iron_live_racers). */
  const arenaPlaces = new Map<string, number>();
  const liveDay: Record<string, { day: string; n: number }> = {};
  let opened = opts.liveOpen ?? 0;
  /** Reads the shared races in (the preview's other tabs may have changed them) and writes them back after a change. */
  const pull = () => {
    const got = opts.liveStore?.read();
    if (Array.isArray(got)) lives.splice(0, lives.length, ...(got as typeof lives));
  };
  const push = () => opts.liveStore?.write(lives);
  const live: LiveServices = {
    async open(player, seed, track, car, cap) {
      pull();
      if (opened >= cap) return 'full';
      opened++;
      let code = '';
      do code = String(1000 + Math.floor(random() * 9000));
      while (lives.some((l) => l.code === code && now() - l.at < 3 * 3600_000));
      const id = lives.length + 1;
      lives.push({ id, code, host: player, at: now(), seed, track, setup: null, started: false, racers: [{ racer: 0, player, car, name: `Racer ${player}`, steps: null }] });
      push();
      return { id, code, racer: 0, name: `Racer ${player}` };
    },
    async join(player, code, car) {
      pull();
      const l = [...lives].reverse().find((x) => x.code === code && now() - x.at < 3 * 3600_000);
      if (!l) return 'none';
      if (opts.otherSchool?.includes(player) !== opts.otherSchool?.includes(l.host)) return 'school';
      const had = l.racers.find((r) => r.player === player);
      if (had) {
        if (!l.started) had.car = car;
        push();
        return { id: l.id, seed: l.seed, track: l.track, racer: had.racer, name: had.name, started: l.started };
      }
      if (l.started) return 'started';
      const slot = [0, 1, 2, 3].find((n) => !l.racers.some((r) => r.racer === n));
      if (slot === undefined) return 'full';
      l.racers.push({ racer: slot, player, car, name: `Racer ${player}`, steps: null });
      l.racers.sort((a, b) => a.racer - b.racer);
      push();
      return { id: l.id, seed: l.seed, track: l.track, racer: slot, name: `Racer ${player}`, started: false };
    },
    async load(id) {
      pull();
      const l = lives.find((x) => x.id === id);
      if (!l) return null;
      const { code: _c, host: _h, at: _a, ...row } = l;
      return structuredClone(row);
    },
    async start(player, id, setup) {
      pull();
      const l = lives.find((x) => x.id === id);
      if (!l || !l.racers.some((r) => r.player === player)) return null;
      if (!l.started) Object.assign(l, { started: true, setup: structuredClone(setup) });
      push();
      return structuredClone(l.setup);
    },
    async record(player, id, steps, _bestLap, _inputs, given) {
      pull();
      const l = lives.find((x) => x.id === id)!;
      const me = l.racers.find((r) => r.player === player)!;
      const p = mine(player);
      const key = `${id}:${player}`;
      if (me.steps !== null) return { status: 'duplicate', place: arenaPlaces.get(key) ?? 1 + l.racers.filter((r) => r.steps !== null && r.steps < me.steps!).length, racers: l.racers.length, coins: 0, total: p.coins };
      const place = given ?? 1 + l.racers.filter((r) => r.steps !== null && r.steps < steps).length;
      if (given !== undefined) arenaPlaces.set(key, given);
      me.steps = steps;
      push();
      const day = nzDay(now());
      const d = (liveDay[player] = liveDay[player]?.day === day ? liveDay[player] : { day, n: 0 });
      const extra = d.n >= LIVE_COIN_RACES;
      d.n++;
      const coins = extra ? 0 : 10 + ([8, 5, 3][place - 1] ?? 0);
      p.coins += coins;
      p.races++;
      if (place === 1) p.wins++;
      if (place <= 3) p.podiums++;
      if (!extra) points.push({ player, points: place <= 3 ? 4 : 2, once: `iron-live:${id}` });
      return { status: extra ? 'extra' : 'saved', place, racers: l.racers.length, coins, total: p.coins };
    },
    async ticket(id, player, racer, car, name, wear) {
      return { url: `pretend:${id}`, ticket: JSON.stringify({ r: id, u: player, s: racer, c: car, n: name, w: wear }) };
    },
    async result(fin) {
      // The preview's room sends its order unsigned ("pretend:[…]"; the Worker signs the real one).
      if (!fin.startsWith('pretend:')) return null;
      try {
        const order = JSON.parse(fin.slice(8)) as unknown;
        return Array.isArray(order) && order.every(Number.isInteger) ? (order as number[]) : null;
      } catch {
        return null;
      }
    },
  };

  const mine = (player: string) => {
    const day = nzDay(now());
    const p = (progress[player] ??= {
      coins: opts.coins ?? 0, races: 0, wins: 0, podiums: 0, best: 0, day, today: opts.today ?? 0, cups: { ...(opts.cups ?? {}) }, run: null, guide: opts.guide ?? false, laps: {}, garage: emptyGarage(),
    });
    if (p.day !== day) Object.assign(p, { day, today: 0 });
    return p;
  };

  return {
    ...(opts.noLive ? {} : { live }),
    lives,
    switches,
    progress,
    races,
    ghosts,
    points,
    answers,
    random,
    now,
    async userIdFor(token: string) {
      return token.startsWith('pupil:') ? token.slice(6) : null;
    },
    async settings(_player: string) {
      return { ...switches };
    },
    async mathsContext(_player: string): Promise<MathsContext | null> {
      if (opts.noContext) return null;
      return { facts: [], focus: PICKED.focus ?? parseFocus(PRETEND_FOCUS), settings: {} };
    },
    async storeRace(player: string, seed: number, setup: RaceSetup, questions: Question[]) {
      races[`${player}:${seed}`] ??= { setup: structuredClone(setup), questions: structuredClone(questions), answered: {} };
      return true;
    },
    async loadRace(player: string, seed: number) {
      const r = races[`${player}:${seed}`];
      return r ? structuredClone(r) : null;
    },
    async claimAnswer(player: string, seed: number, slot: number, value: number, right: boolean, quick: boolean) {
      const r = races[`${player}:${seed}`];
      if (!r || String(slot) in r.answered) return false;
      r.answered[String(slot)] = { value, right, quick };
      return true;
    },
    async recordAnswers(player: string, once: string, list: FactAnswer[]) {
      if (!answers.some((a) => a.player === player && a.once === once)) answers.push({ player, once, answers: list });
    },
    async load(player: string) {
      const { day: _day, ...p } = mine(player);
      return { ...structuredClone(p), garageRaw: structuredClone(p.garage) };
    },
    async ghost(player: string, track: string): Promise<Ghost | null> {
      const g = ghosts[`${player}:${track}`];
      return g ? structuredClone(g) : null;
    },
    async saveGarage(player: string, expect: unknown, garage: GarageState, cost: number) {
      const p = mine(player);
      if (JSON.stringify(p.garage) !== JSON.stringify(expect) || p.coins < cost) return null;
      p.garage = structuredClone(garage);
      p.coins -= cost;
      return p.coins;
    },
    async guideDone(player: string) {
      mine(player).guide = true;
      return true;
    },
    async record(player: string, r: { seed: number; place: number; steps: number; bestLap: number; coins: number; points: number; inputs: string; unlimited: boolean; extras?: RaceExtras }) {
      const p = mine(player);
      const x = r.extras ?? { mode: 'quick' };
      if (saved.has(r.seed)) return { status: 'duplicate' as const, today: p.today, coins: p.coins };
      // A cup race must still be the next race of the cup it was started in (race 0 starts a new cup).
      if (x.mode === 'cup' && x.expect && x.expect.race > 0) {
        const run = p.run;
        if (!run || run.cup !== x.expect.cup || run.tier !== x.expect.tier || run.race !== x.expect.race) return { status: 'stale' as const, today: p.today, coins: p.coins };
      }
      if (p.today >= turnsToday(RACES_A_DAY, switches.double) && !r.unlimited) return { status: 'done-today' as const, today: p.today, coins: p.coins };
      saved.add(r.seed);
      const extra = p.today >= RACES_A_DAY;
      p.today++;
      p.races++;
      p.coins += r.coins;
      if (r.place === 1) p.wins++;
      if (r.place <= 3) p.podiums++;
      if (!extra) points.push({ player, points: r.points, once: `iron:${r.seed}` });
      if (x.mode === 'cup') {
        p.run = x.run ?? null;
        if (x.cups) p.cups = { ...x.cups };
      }
      // Best race time counts 3-lap races only (not Eliminator or Time Trial, which have their own best).
      if (x.mode === 'elim' || x.mode === 'salvage' || isArenaMode(x.mode)) return { status: 'saved' as const, today: p.today, coins: p.coins };
      if (x.mode === 'trial' && x.trial) {
        const old = p.laps[x.trial.track] ?? 0;
        const better = x.trial.lap > 0 && (old === 0 || x.trial.lap < old);
        if (better) {
          p.laps[x.trial.track] = x.trial.lap;
          ghosts[`${player}:${x.trial.track}`] = { lap: x.trial.lap, setup: structuredClone(x.trial.setup), inputs: x.trial.inputs };
        }
        return { status: better ? ('best' as const) : ('saved' as const), today: p.today, coins: p.coins };
      }
      const best = p.best === 0 || r.steps < p.best;
      if (best) p.best = r.steps;
      return { status: best ? ('best' as const) : ('saved' as const), today: p.today, coins: p.coins };
    },
  };
}
