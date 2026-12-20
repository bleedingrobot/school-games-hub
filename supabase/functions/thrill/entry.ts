// Connects the thrill (Thrill Park) handler to Supabase. Edit handler.ts (or shared/thrill/server.ts) for the logic, then run
// `npm run build:functions -- thrill` to rebuild index.ts, the single file that actually gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type GrantsToday, type KeptGrant, type Saved } from '../../../shared/thrill/server';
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

const call = rpcCaller('thrill');

/** One settings read per request for the switch, the maths setting and the day's turns. */
const settingsRow = settingsReader('thrill', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      const row = await settingsRow(player);
      if (!row) return null;
      return {
        enabled: row.thrill_enabled === true,
        maths: parseMathsSwitch(row.thrill_maths) !== 'off',
        ...turnDay(row, 'thrill'),
      };
    },
    async load(player) {
      const saved = await call<Saved | null>('thrill_load', { player });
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
    async grantsToday(player, day) {
      const r = await call<Partial<GrantsToday> | null>('thrill_grants_today', { player, day });
      if (r === 'busy') return 'busy';
      return { started: Number(r?.started ?? 0), finished: Number(r?.finished ?? 0) };
    },
    openGrant: (player) => call<{ seed: string; grant: KeptGrant } | null>('thrill_open_grant', { player }),
    startGrant: (player, seed, grant) => call<boolean>('thrill_start_grant', { player, seed, maths: grant.maths, questions: grant.questions }),
    grant: (player, seed) => call<KeptGrant | null>('thrill_grant', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('thrill_claim', { player, seed, slot, right_answer: right }),
    finishGrant: (player, seed, version, progress, right, cash) =>
      call<boolean>('thrill_finish_grant', { player, seed, version, progress, right_count: right, cash }),
    saveProgress: (player, version, progress) => call<boolean>('thrill_save_progress', { player, version, progress }),
    savePark: (player, version, progress, park, scenario, name, rides) =>
      call<boolean>('thrill_save_park', { player, version, progress, park, scenario, park_name: name, rides }),
    async recordAnswers(player, once, answers) {
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'thrill');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'thrill', points, once });
      if (error) console.error(`thrill: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'thrill' });
      if (error) console.error(`thrill: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
