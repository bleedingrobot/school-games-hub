// Connects the menagerie (Menagerie) handler to Supabase. Edit handler.ts (or shared/menagerie/server.ts) for the logic;
// the publish builds index.ts (the single file that gets deployed) from this file.
import { parseFocus } from '../../../shared/maths/focus';
import { turnDay } from '../../../shared/unlimited';
import type { FactStats } from '../../../shared/maths/leitner';
import type { Claimed, KeptVisit, Tallies } from '../../../shared/menagerie/server';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('menagerie');
const settingsRow = settingsReader('menagerie', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class), read once a request.
      const row = await settingsRow(player);
      return row ? { enabled: row.menagerie_enabled === true, ...turnDay(row, 'menagerie') } : null;
    },
    tallies: (player) => call<Tallies | null>('menagerie_tallies', { player }),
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
    openVisit: (player) => call<KeptVisit | null>('menagerie_open_visit', { player }),
    startVisit: (player, seed, questions) => call<boolean>('menagerie_start', { player, seed, questions }),
    claim: (player, seed, slot, right, activity) => call<Claimed | null>('menagerie_claim', { player, seed, slot, right_answer: right, activity }),
    endRun: (player, height) => call<number>('menagerie_run', { player, height }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'menagerie');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'menagerie', points, once });
      if (error) console.error(`menagerie: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'menagerie' });
      if (error) console.error(`menagerie: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
