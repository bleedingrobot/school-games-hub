// Connects the catduck (CatDuck Pinball) handler to Supabase. Edit handler.ts (or shared/catduck/server.ts) for the logic; the
// publish builds index.ts (the single file that gets deployed) from this file.
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { readLevels, type Claimed, type KeptVisit, type Saved, type TableLevels } from '../../../shared/catduck/server';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('catduck');
const settingsRow = settingsReader('catduck', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class), read once a request.
      const row = await settingsRow(player);
      return row ? { enabled: row.catduck_enabled === true } : null;
    },
    load: (player) => call<Saved | null>('catduck_load', { player }),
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
    openVisit: (player) => call<KeptVisit | null>('catduck_open_visit', { player }),
    startVisit: (player, seed, questions) => call<boolean>('catduck_start', { player, seed, questions }),
    claim: (player, seed, slot, right, activity) => call<Claimed | null>('catduck_claim', { player, seed, slot, right_answer: right, activity }),
    async levels(player) {
      const v = await call<unknown>('catduck_levels', { player });
      return v === 'busy' ? 'busy' : readLevels(v);
    },
    clearLevel: (player, table, level) => call<TableLevels | null>('catduck_clear_level', { player, table_id: table, level }),
    saveStash: (player, version, stash) => call<boolean>('catduck_save', { player, version, stash }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'catduck');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'catduck', points, once });
      if (error) console.error(`catduck: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'catduck' });
      if (error) console.error(`catduck: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
