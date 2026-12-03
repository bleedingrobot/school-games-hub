// Connects the beanstalk handler to Supabase. Edit handler.ts (or shared/beanstalk/server.ts) for the logic, then run
// `npm run build:functions -- beanstalk` to rebuild index.ts, the single file that actually gets deployed.
import type { Round } from '../../../shared/beanstalk/round';
import { unplayed, type Saved } from '../../../shared/beanstalk/server';
import type { FactStats } from '../../../shared/maths/leitner';
import { JUNIOR_MIN_THINK_MS, JUNIOR_QUICK_MS } from '../../../shared/juniorQuick';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('beanstalk');

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The settings of this pupil's class (or their school's default if they have no class).
      const { data, error } = await admin.rpc('settings_of', { player }).maybeSingle();
      if (error || !data) {
        console.error(`beanstalk: settings failed (${error?.code ?? 'none'})`);
        return null;
      }
      const row = data as { beanstalk_enabled?: boolean; beanstalk_dots?: boolean };
      return { enabled: row.beanstalk_enabled === true, dots: row.beanstalk_dots !== false };
    },
    async load(player) {
      const saved = await call<Saved | null>('beanstalk_load', { player });
      // A pupil who has never played has no beanstalk yet.
      return saved ?? unplayed();
    },
    async seen(player) {
      const kinds = await call<string[] | null>('kit_seen_get', { player, game: 'beanstalk' });
      return kinds === 'busy' ? 'busy' : (kinds ?? []);
    },
    async markSeen(player, kinds) {
      const next = await call<string[] | null>('kit_seen_mark', { player, game: 'beanstalk', kinds });
      return next === 'busy' ? 'busy' : (next ?? []);
    },
    choose: (player, child) => call<boolean>('beanstalk_choose', { player, child }),
    async facts(player) {
      // The same records every maths game reads; only the bond ones matter here.
      const context = await call<{ facts?: FactStats[] } | null>('space_maths_context', { player });
      return context === 'busy' ? 'busy' : (context?.facts ?? []);
    },
    start: (player, round: Round) => call<boolean>('beanstalk_start', { player, seed: round.seed, round }),
    round: (player, seed) => call<{ open: boolean; round: Round | null } | null>('beanstalk_round', { player, seed }),
    finish: (player, seed, version, progress, ending) =>
      call<boolean>('beanstalk_finish', {
        player, seed, version, days_done: progress.daysDone, last_leaf_day: progress.lastLeafDay, taps: ending.taps, mistakes: ending.mistakes, slips: ending.slips,
        help: progress.help, good_in_row: progress.goodInRow,
        help_missing: progress.helpMissing, good_in_row_missing: progress.goodInRowMissing,
        stage: progress.stage, good_days: progress.goodDays, hard_days: progress.hardDays, stage_days: progress.stageDays,
      }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'beanstalk', undefined, JUNIOR_QUICK_MS, JUNIOR_MIN_THINK_MS);
    },
    async progressChanged(player) {
      // A Golden Egg: the hub gives its achievement (counted from the finished days by beanstalk_counts).
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'beanstalk' });
      if (error) console.error(`beanstalk: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
