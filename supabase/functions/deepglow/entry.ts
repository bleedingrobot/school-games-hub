// Connects the deepglow handler to Supabase. Edit handler.ts (or shared/deepglow/server.ts) for the logic, then run
// `npm run build:functions -- deepglow` to rebuild index.ts, the single file that actually gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type KeptRun, type RunsToday, type Saved } from '../../../shared/deepglow/server';
import { parseMathsSwitch } from '../../../shared/space/mathsSwitch';
import { turnDay } from '../../../shared/unlimited';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('deepglow');

/** One settings read per request for the switch, the maths setting, Gentle and the day's turns. */
const settingsRow = settingsReader('deepglow', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class).
      const row = await settingsRow(player);
      if (!row) return null;
      return {
        enabled: row.deepglow_enabled === true,
        maths: parseMathsSwitch(row.deepglow_maths) !== 'off',
        gentle: row.deepglow_gentle === true,
        // Unlimited today and a Century Chest Double Turns Day (an unlimited day beats it).
        ...turnDay(row, 'deepglow'),
      };
    },
    async load(player) {
      const saved = await call<Saved | null>('deepglow_load', { player });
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
      const r = await call<Partial<RunsToday> | null>('deepglow_runs_today', { player, day });
      if (r === 'busy') return 'busy';
      return { started: Number(r?.started ?? 0), finished: Number(r?.finished ?? 0), wins: Number(r?.wins ?? 0) };
    },
    start: (player, seed, run) =>
      call<boolean>('deepglow_start', {
        player, seed, floor: run.floor, gentle: run.gentle, maths: run.maths, first_run: run.firstRun, loadout: run.loadout, questions: run.questions,
      }),
    run: (player, seed) => call<KeptRun | null>('deepglow_run', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('deepglow_claim', { player, seed, slot, right_answer: right }),
    finish: (player, seed, version, progress, r) =>
      call<boolean>('deepglow_finish', {
        player, seed, version, progress, inputs: r.inputs, outcome: r.outcome, medal: r.medal, gems: r.gems, gems_banked: r.gemsBanked,
        popped: r.popped, poppable: r.poppable, loot: r.loot, hp_left: r.hpLeft,
      }),
    saveProgress: (player, version, progress) => call<boolean>('deepglow_save_progress', { player, version, progress }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'deepglow');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'deepglow', points, once });
      if (error) console.error(`deepglow: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'deepglow' });
      if (error) console.error(`deepglow: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
