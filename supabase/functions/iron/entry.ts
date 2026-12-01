// Connects the Iron Thunder handler to Supabase. Edit handler.ts (or shared/iron/) for the logic, then run
// `npm run build:functions -- iron` to rebuild index.ts, the single file that actually gets deployed.
import { createClient } from '@supabase/supabase-js';
import { readRun } from '../../../shared/iron/cups';
import type { RaceSetup } from '../../../shared/iron/race';
import { parseFocus } from '../../../shared/maths/focus';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import type { Question } from '../../../shared/maths/skillPack';
import { isUnlimitedFor } from '../../../shared/unlimited';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler, type Ghost, type SaveStatus, type StoredRace } from './handler';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

/** The server's own key. Supabase provides it automatically; it never leaves the server. */
function serverKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
  return keys.default ?? Object.values(keys)[0] ?? '';
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', serverKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Calls a database function: its answer, or 'busy'. Logs say which one and the error code, never who. */
async function call<T>(name: string, args: Record<string, unknown>): Promise<T | 'busy'> {
  const { data, error } = await admin.rpc(name, args);
  if (!error) return data as T;
  console.error(`iron: ${name} failed (${error.code ?? 'unknown'})`);
  return 'busy';
}

const num = (n: unknown): number => (typeof n === 'number' && Number.isFinite(n) ? n : 0);
/** A { key: number } object from the database (cups won, best laps); anything odd is left out. */
function numbers(x: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (x && typeof x === 'object' && !Array.isArray(x)) for (const [k, v] of Object.entries(x)) if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  return out;
}

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class).
      const { data, error } = await admin.rpc('settings_of', { player }).maybeSingle();
      if (error || !data) {
        console.error(`iron: settings failed (${error?.code ?? 'none'})`);
        return null;
      }
      const row = data as { iron_enabled?: boolean; unlimited_days?: unknown };
      return { enabled: row.iron_enabled === true, unlimited: isUnlimitedFor(row.unlimited_days, 'iron') };
    },
    async mathsContext(player): Promise<MathsContext | null> {
      const { data, error } = await admin.rpc('space_maths_context', { player });
      if (error || !data) {
        console.error(`iron: maths records failed (${error?.code ?? 'none'})`);
        return null;
      }
      const context = data as {
        facts: MathsContext['facts'];
        settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
        focus?: unknown;
      };
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
      return {
        facts: context.facts ?? [],
        // Anything odd counts as no focus (auto).
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async storeRace(player, seed, setup, questions) {
      const { error } = await admin.rpc('iron_store_race', { player, seed, setup, questions });
      if (error) console.error(`iron: keeping the race failed (${error.code ?? 'unknown'})`);
      return !error;
    },
    async loadRace(player, seed): Promise<StoredRace | null | 'busy'> {
      const data = await call<{ setup: RaceSetup; questions: Question[]; answered: StoredRace['answered'] | null } | null>('iron_load_race', { player, seed });
      if (data === 'busy') return 'busy';
      if (!data) return null;
      return { setup: data.setup, questions: data.questions ?? [], answered: data.answered ?? {} };
    },
    async claimAnswer(player, seed, slot, value, right, quick) {
      const done = await call<boolean>('iron_claim_answer', { player, seed, slot, value, right_answer: right, quick });
      return done === 'busy' ? 'busy' : done === true;
    },
    async recordAnswers(player, once, answers) {
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'iron');
    },
    async load(player) {
      const saved = await call<Record<string, unknown> | null>('iron_load', { player });
      if (saved === 'busy') return 'busy';
      return {
        coins: num(saved?.coins), races: num(saved?.races), wins: num(saved?.wins), podiums: num(saved?.podiums), best: num(saved?.best), today: num(saved?.today),
        cups: numbers(saved?.cups), run: readRun(saved?.run), guide: saved?.guide === true, laps: numbers(saved?.laps),
      };
    },
    async record(player, r) {
      return call<{ status: SaveStatus; today: number; coins: number }>('record_iron_race', {
        player, seed: r.seed, place: r.place, steps: r.steps, best_lap: r.bestLap, coins: r.coins, points: r.points, inputs: r.inputs, unlimited: r.unlimited,
        extras: r.extras,
      });
    },
    async ghost(player, track) {
      const g = await call<Ghost | null>('iron_trial_ghost', { player, track });
      if (g === 'busy' || !g) return g;
      return typeof g.lap === 'number' && g.setup && typeof g.inputs === 'string' ? g : null;
    },
    async guideDone(player) {
      return (await call<boolean>('iron_guide_done', { player })) === true;
    },
  }),
);
