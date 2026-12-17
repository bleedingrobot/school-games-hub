// Connects the boostball (Boost Ball) handler to Supabase. Edit handler.ts (or shared/boostball/server.ts) for the logic, then run
// `npm run build:functions -- boostball` to rebuild index.ts, the single file that actually gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type KeptMatch, type MatchesToday, type Saved } from '../../../shared/boostball/server';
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

const call = rpcCaller('boostball');

/** One settings read per request for the switch and the day's turns. */
const settingsRow = settingsReader('boostball', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switch of this pupil's class (or their school's default if they have no class).
      const row = await settingsRow(player);
      if (!row) return null;
      // Unlimited today and a Century Chest Double Turns Day (an unlimited day beats it).
      return { enabled: row.boostball_enabled === true, ...turnDay(row, 'boostball') };
    },
    async load(player) {
      const saved = await call<Saved | null>('boostball_load', { player });
      return saved === 'busy' ? 'busy' : (saved ?? unplayed());
    },
    async maths(player) {
      const context = await call<{ facts: FactStats[]; settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean }; focus?: unknown } | null>('space_maths_context', { player });
      if (context === 'busy' || !context) return 'busy';
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
      return {
        facts: context.facts ?? [],
        // Anything odd counts as no focus: the questions are then the times-table step.
        focus: parseFocus(context.focus) ?? undefined,
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async matchesToday(player, day) {
      const r = await call<Partial<MatchesToday> | null>('boostball_matches_today', { player, day });
      if (r === 'busy') return 'busy';
      return { started: Number(r?.started ?? 0), finished: Number(r?.finished ?? 0) };
    },
    start: (player, seed, m, day) =>
      call<boolean>('boostball_start', { player, seed, day, kind: m.kind, cup: m.cup, round: m.round, size: m.size, skill: m.skill, questions: m.questions }),
    match: (player, seed) => call<KeptMatch | null>('boostball_match', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('boostball_claim', { player, seed, slot, right_answer: right }),
    finish: (player, seed, version, progress, r) =>
      call<boolean>('boostball_finish', {
        player, seed, version, progress, goals_for: r.goalsFor, goals_against: r.goalsAgainst, result: r.result, right_count: r.rightCount, coins: r.coins,
      }),
    quit: (player, seed) => call<boolean>('boostball_quit', { player, seed }),
    saveProgress: (player, version, progress) => call<boolean>('boostball_save_progress', { player, version, progress }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'boostball');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'boostball', points, once });
      if (error) console.error(`boostball: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'boostball' });
      if (error) console.error(`boostball: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
