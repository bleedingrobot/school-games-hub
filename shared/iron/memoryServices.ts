/**
 * A pretend database for the `iron` server function, kept in memory: the preview page runs the real handler on it (so the
 * preview never calls the live site), and handler.test.ts uses it too. `record` follows `record_iron_finish` and the
 * questions follow `iron_store_race` / `iron_claim_answer` in the migration (20261202051952_iron.sql), and the cups, Time
 * Trial ghosts and Chief's go follow `record_iron_race`, `iron_trial_ghost` and `iron_guide_done`
 * (20261202055131_iron_modes.sql): change them together. The maths uses a fixed pretend focus and records, never a pupil's real ones.
 */
import { parseFocus } from '../maths/focus';
import type { FactAnswer } from '../maths/leitner';
import { seededRandom, type MathsContext } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import type { CupRun, CupsWon } from './cups';
import { RACES_A_DAY, nzDay } from './game';
import type { RaceSetup } from './race';
import type { Ghost, RaceExtras } from '../../supabase/functions/iron/handler';

/** The pretend pupil's focus: tables, fractions and decimals, so the preview shows a mix. */
export const PRETEND_FOCUS = {
  source: 'teacher-class', skills: ['tables-7', 'equivalent-fractions', 'decimal-equivalents'], onlyThese: true, endsAt: null, canChoose: false, own: null,
};

export interface MemoryOptions {
  enabled?: boolean;
  unlimited?: boolean;
  /** Races already finished today. */
  today?: number;
  now?: () => number;
  /** The maths records can't be read (every crate is then a plain roll). */
  noContext?: boolean;
  /** Cups already won (the preview's ?cups=). */
  cups?: CupsWon;
  /** Chief's guided go already seen. */
  guide?: boolean;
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
}

/** Shaped like the function's `Services` (supabase/functions/iron/handler.ts), with what was saved to look at. */
export function memoryServices(opts: MemoryOptions = {}) {
  const now = opts.now ?? (() => Date.now());
  const switches = { enabled: opts.enabled ?? true, unlimited: opts.unlimited ?? false };
  const progress: Record<string, Progress> = {};
  const races: Record<string, { setup: RaceSetup; questions: Question[]; answered: Record<string, { value: number; right: boolean; quick: boolean }> }> = {};
  const saved = new Set<number>();
  const points: { player: string; points: number; once: string }[] = [];
  const answers: { player: string; once: string; answers: FactAnswer[] }[] = [];
  const ghosts: Record<string, Ghost> = {};
  const random = seededRandom('pretend-iron');

  const mine = (player: string) => {
    const day = nzDay(now());
    const p = (progress[player] ??= {
      coins: 0, races: 0, wins: 0, podiums: 0, best: 0, day, today: opts.today ?? 0, cups: { ...(opts.cups ?? {}) }, run: null, guide: opts.guide ?? false, laps: {},
    });
    if (p.day !== day) Object.assign(p, { day, today: 0 });
    return p;
  };

  return {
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
      return { facts: [], focus: parseFocus(PRETEND_FOCUS), settings: {} };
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
      return structuredClone(p);
    },
    async ghost(player: string, track: string): Promise<Ghost | null> {
      const g = ghosts[`${player}:${track}`];
      return g ? structuredClone(g) : null;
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
      if (p.today >= RACES_A_DAY && !r.unlimited) return { status: 'done-today' as const, today: p.today, coins: p.coins };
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
      if (x.mode === 'elim') return { status: 'saved' as const, today: p.today, coins: p.coins };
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
