// Connects the reel (Reel Bay) handler to Supabase. Edit handler.ts (or shared/reel/server.ts) for the logic, then run
// `npm run build:functions -- reel` to rebuild index.ts, the single file that actually gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type KeptTrip, type Saved } from '../../../shared/reel/server';
import { parseMathsSwitch } from '../../../shared/space/mathsSwitch';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('reel');

/** One settings read per request for the switch, the maths setting and Gentle. */
const settingsRow = settingsReader('reel', (player) => admin.rpc('settings_of', { player }).maybeSingle());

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
        enabled: row.reel_enabled === true,
        maths: parseMathsSwitch(row.reel_maths) !== 'off',
        gentle: row.reel_gentle === true,
      };
    },
    async load(player) {
      const saved = await call<Saved | null>('reel_load', { player });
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
    start: (player, seed, trip) =>
      call<boolean>('reel_start', {
        player, seed, spot: trip.spot, trip_time: trip.time, gentle: trip.gentle, maths: trip.maths, first_trip: trip.firstTrip, stats: trip.stats, bites: trip.bites, questions: trip.questions,
      }),
    run: (player, seed) => call<KeptTrip | null>('reel_run', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('reel_claim', { player, seed, slot, right_answer: right }),
    finish: (player, seed, version, progress, r) =>
      call<boolean>('reel_finish', { player, seed, version, progress, fights: r.fights, results: r.results, coins: r.coins, fish: r.fish }),
    saveProgress: (player, version, progress) => call<boolean>('reel_save_progress', { player, version, progress }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'reel');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'reel', points, once });
      if (error) console.error(`reel: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'reel' });
      if (error) console.error(`reel: achievements failed (${error.code ?? 'unknown'})`);
    },
    async cleanBay(player) {
      const { data, error } = await admin.rpc('reel_clean_bay', { player });
      if (error || !data || typeof data !== 'object') return null;
      const d = data as { n?: number; goal?: number; fullDay?: string };
      return { n: Number(d.n ?? 0), goal: Number(d.goal ?? 60), fullDay: String(d.fullDay ?? '') };
    },
    async addTrash(player, n, once) {
      const { error } = await admin.rpc('reel_add_trash', { player, n, once });
      if (error) console.error(`reel: clean bay failed (${error.code ?? 'unknown'})`);
    },
  }),
);
