// Connects the cinderwatch handler to Supabase. Edit handler.ts (or shared/cinderwatch/server.ts) for the logic; the publish
// builds index.ts, the single file that gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type KeptBattle, type Saved } from '../../../shared/cinderwatch/server';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { turnDay } from '../../../shared/unlimited';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('cinderwatch');

/** One settings read per request for the switch. */
const settingsRow = settingsReader('cinderwatch', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      const row = await settingsRow(player);
      if (!row) return null;
      // Unlimited today and a Century Chest Double Turns Day (an unlimited day beats it).
      return { enabled: row.cinderwatch_enabled === true, ...turnDay(row, 'cinderwatch') };
    },
    async load(player) {
      const saved = await call<Saved | null>('cinderwatch_load', { player });
      return saved === 'busy' ? 'busy' : (saved ?? unplayed());
    },
    async maths(player) {
      const context = await call<{ facts: FactStats[]; settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean }; focus?: unknown } | null>('space_maths_context', { player });
      if (context === 'busy' || !context) return 'busy';
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
      return {
        facts: context.facts ?? [],
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async finishedToday(player, day) {
      const n = await call<number | null>('cinderwatch_finished_today', { player, day });
      return n === 'busy' ? 'busy' : Number(n ?? 0);
    },
    start: (player, seed, b) => call<boolean>('cinderwatch_start', { player, seed, land: b.land, questions: b.questions }),
    battle: (player, seed) => call<KeptBattle | null>('cinderwatch_battle', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('cinderwatch_claim', { player, seed, slot, right_answer: right }),
    finish: (player, seed, version, progress, r) =>
      call<boolean>('cinderwatch_finish', {
        player, seed, version, progress, won: r.won, waves: r.waves, flames: r.flames, slain: r.slain, right_count: r.right, wrong_count: r.wrong, points: r.points,
      }),
    saveProgress: (player, version, progress) => call<boolean>('cinderwatch_save_progress', { player, version, progress }),
    async recordAnswers(player, once, answers) {
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'cinderwatch');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'cinderwatch', points, once });
      if (error) console.error(`cinderwatch: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'cinderwatch' });
      if (error) console.error(`cinderwatch: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
