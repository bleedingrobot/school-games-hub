// Connects the hearthlight (Hearthlight solo) handler to Supabase. Edit handler.ts (or shared/hearthlight/server.ts) for the
// logic; the publish builds index.ts (the single file that gets deployed) from this file.
import { turnDay } from '../../../shared/unlimited';
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import type { Claimed, KeptLantern, Tallies } from '../../../shared/hearthlight/server';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('hearthlight');
const settingsRow = settingsReader('hearthlight', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class), read once a request.
      const row = await settingsRow(player);
      return row ? { enabled: row.hearthlight_enabled === true, ...turnDay(row, 'hearthlight') } : null;
    },
    loadSave: (player) => call<string | null>('hearthlight_load_save', { player }),
    tallies: (player) => call<Tallies | null>('hearthlight_get_tallies', { player }),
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
    openLantern: (player) => call<KeptLantern | null>('hearthlight_open_lantern', { player }),
    startLantern: (player, seed, questions) => call<boolean>('hearthlight_start', { player, seed, questions }),
    claim: (player, seed, slot, right, activity) => call<Claimed | null>('hearthlight_claim', { player, seed, slot, right_answer: right, activity }),
    saveText: (player, save) => call<boolean>('hearthlight_save', { player, save }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'hearthlight');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'hearthlight', points, once });
      if (error) console.error(`hearthlight: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'hearthlight' });
      if (error) console.error(`hearthlight: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
