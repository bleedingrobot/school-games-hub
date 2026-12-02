// Connects the neonjump (Neon Jump) handler to Supabase. Edit handler.ts (or shared/neonjump/server.ts) for the logic, then run
// `npm run build:functions -- neonjump` to rebuild index.ts, the single file that actually gets deployed.
import { createClient } from '@supabase/supabase-js';
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type KeptRun, type RunsToday, type Saved } from '../../../shared/neonjump/server';
import { parseMathsSwitch } from '../../../shared/space/mathsSwitch';
import { isDoubleFor, isUnlimitedFor } from '../../../shared/unlimited';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';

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
  console.error(`neonjump: ${name} failed (${error.code ?? 'unknown'})`);
  return 'busy';
}

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class).
      const { data, error } = await admin.rpc('settings_of', { player }).maybeSingle();
      if (error || !data) {
        console.error(`neonjump: settings failed (${error?.code ?? 'none'})`);
        return null;
      }
      const row = data as { neonjump_enabled?: boolean; neonjump_maths?: string; unlimited_days?: unknown; double_days?: unknown };
      return {
        enabled: row.neonjump_enabled === true,
        maths: parseMathsSwitch(row.neonjump_maths) !== 'off',
        // "Unlimited today" is on while the class's unlimited_days names today's NZ date for Neon Jump.
        unlimited: isUnlimitedFor(row.unlimited_days, 'neonjump'),
        // A Century Chest Double Turns Day (an unlimited day beats it).
        double: isDoubleFor(row.double_days, 'neonjump') && !isUnlimitedFor(row.unlimited_days, 'neonjump'),
      };
    },
    async load(player) {
      const saved = await call<Saved | null>('neonjump_load', { player });
      return saved === 'busy' ? 'busy' : (saved ?? unplayed());
    },
    async maths(player) {
      const context = await call<{ facts: FactStats[]; settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean }; focus?: unknown } | null>('space_maths_context', { player });
      if (context === 'busy' || !context) return 'busy';
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
      return {
        facts: context.facts ?? [],
        // Anything odd counts as no focus: the questions are then the times-table step.
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async runsToday(player, day) {
      const r = await call<Partial<RunsToday> | null>('neonjump_runs_today', { player, day });
      if (r === 'busy') return 'busy';
      return { started: Number(r?.started ?? 0), finished: Number(r?.finished ?? 0), wins: Number(r?.wins ?? 0) };
    },
    start: (player, seed, run) =>
      call<boolean>('neonjump_start', { player, seed, level: run.level, gentle: run.gentle, maths: run.maths, questions: run.questions, labels: run.labels }),
    run: (player, seed) => call<KeptRun | null>('neonjump_run', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('neonjump_claim', { player, seed, slot, right_answer: right }),
    finish: (player, seed, version, progress, r) =>
      call<boolean>('neonjump_finish', {
        player, seed, version, progress, inputs: r.inputs, seconds: r.seconds, medal: r.medal, bumps: r.bumps,
        stations_right: r.stationsRight, doors_right: r.doorsRight, bits: r.bits, chips: r.chips, gear: r.gear,
      }),
    saveWorkshop: (player, version, progress) => call<boolean>('neonjump_save_workshop', { player, version, progress }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'neonjump');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'neonjump', points, once });
      if (error) console.error(`neonjump: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'neonjump' });
      if (error) console.error(`neonjump: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
