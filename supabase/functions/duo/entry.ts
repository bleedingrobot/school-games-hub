// Connects the duo (two-player and co-op games) handler to Supabase. Edit handler.ts (or shared/duo/server.ts) for the
// logic; the publish builds index.ts (the single file that gets deployed) from this file.
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { turnDay } from '../../../shared/unlimited';
import type { KeptMatch, KeptSet, Saved } from '../../../shared/duo/server';
import { loadTiming, recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('duo');
const settingsRow = settingsReader('duo', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    // Both set by "Deploy the two-player rooms" in .github/workflows/deploy.yml.
    secret: Deno.env.get('DUO_EDGE_SECRET') ?? '',
    rooms: Deno.env.get('DUO_EDGE_URL') ?? '',
    userIdFor: userIdFromToken(admin.auth),
    async settings(player, game) {
      const row = await settingsRow(player);
      if (!row) return null;
      // Every game's switch is `<id>_enabled`; a game that isn't there has none, so it is off.
      return { enabled: row[`${game.replaceAll('-', '_')}_enabled`] === true, friends: row.multiplayer_enabled === true, ...turnDay(row, game) };
    },
    load: (player, game) => call<Saved | null>('duo_load', { player, game }),
    async maths(player) {
      // Which skills are untimed, so "quick" here matches the pupil's records.
      await loadTiming((name, args) => admin.rpc(name, args));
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
    openSet: (player, game) => call<KeptSet | null>('duo_open_set', { player, game }),
    keepSet: (player, game, id, questions) => call<boolean>('duo_keep_set', { player, game, set_id: id, questions }),
    mark: (player, game, set, slot, right, activity) => call<{ finished: boolean; right: number } | null>('duo_mark', { player, game, set_id: set, slot, right_answer: right, activity }),
    save: (player, game, version, stash) => call<boolean>('duo_save', { player, game, version, stash }),
    accept: (player, game, invite) => call<number | null>('duo_accept', { player, game, invite }),
    match: (player, game, match) => call<KeptMatch | null>('duo_match', { player, game, match }),
    finish: (player, game, gapMs) => call<boolean>('duo_finish', { player, game, gap_ms: gapMs }),
    finishFriend: (player, game, f) =>
      call<boolean>('duo_finish_friend', { player, game, match: f.match, round: f.n, won: f.won, add_up: f.add, highest: f.best, lowest: f.least }),
    async recordAnswers(player, game, once, answers) {
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, game);
    },
    async awardPoints(player, game, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game, points, once });
      if (error) console.error(`duo: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player, game) {
      const { error } = await admin.rpc('game_progress_changed', { player, game });
      if (error) console.error(`duo: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
