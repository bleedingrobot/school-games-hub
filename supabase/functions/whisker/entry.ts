// Connects the whisker (Whisker Trap) handler to Supabase. Edit handler.ts (or shared/whisker/server.ts) for the logic; the
// publish builds index.ts (the single file that gets deployed) from this file.
import { parseFocus } from '../../../shared/maths/focus';
import { turnDay } from '../../../shared/unlimited';
import type { FactStats } from '../../../shared/maths/leitner';
import type { Claimed, KeptVisit, Saved } from '../../../shared/whisker/server';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('whisker');
const settingsRow = settingsReader('whisker', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class), read once a request.
      const row = await settingsRow(player);
      return row ? { enabled: row.whisker_enabled === true, ...turnDay(row, 'whisker') } : null;
    },
    load: (player) => call<Saved | null>('whisker_load', { player }),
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
    openVisit: (player) => call<KeptVisit | null>('whisker_open_visit', { player }),
    startVisit: (player, seed, questions) => call<boolean>('whisker_start', { player, seed, questions }),
    claim: (player, seed, slot, right, activity) => call<Claimed | null>('whisker_claim', { player, seed, slot, right_answer: right, activity }),
    saveStash: (player, version, stash) => call<boolean>('whisker_save', { player, version, stash }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'whisker');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'whisker', points, once });
      if (error) console.error(`whisker: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'whisker' });
      if (error) console.error(`whisker: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
