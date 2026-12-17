// Connects the tinytown (Tiny Town) handler to Supabase. Edit handler.ts (or shared/tinytown/server.ts) for the logic, then run
// `npm run build:functions -- tinytown` to rebuild index.ts, the single file that actually gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import { unplayed, type CartsToday, type KeptCart, type Saved } from '../../../shared/tinytown/server';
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

const call = rpcCaller('tinytown');

/** One settings read per request for the switch, the maths setting and the day's turns. */
const settingsRow = settingsReader('tinytown', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      const row = await settingsRow(player);
      if (!row) return null;
      return {
        enabled: row.tinytown_enabled === true,
        maths: parseMathsSwitch(row.tinytown_maths) !== 'off',
        ...turnDay(row, 'tinytown'),
      };
    },
    async load(player) {
      const saved = await call<Saved | null>('tinytown_load', { player });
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
    async cartsToday(player, day) {
      const r = await call<Partial<CartsToday> | null>('tinytown_carts_today', { player, day });
      if (r === 'busy') return 'busy';
      return { started: Number(r?.started ?? 0), finished: Number(r?.finished ?? 0) };
    },
    openCart: (player) => call<{ seed: string; cart: KeptCart } | null>('tinytown_open_cart', { player }),
    startCart: (player, seed, cart) => call<boolean>('tinytown_start_cart', { player, seed, maths: cart.maths, questions: cart.questions }),
    cart: (player, seed) => call<KeptCart | null>('tinytown_cart', { player, seed }),
    claim: (player, seed, slot, right) => call<boolean>('tinytown_claim', { player, seed, slot, right_answer: right }),
    finishCart: (player, seed, version, progress, right, bricks) =>
      call<boolean>('tinytown_finish_cart', { player, seed, version, progress, right_count: right, bricks }),
    saveProgress: (player, version, progress) => call<boolean>('tinytown_save_progress', { player, version, progress }),
    mapTown: (player, map) => call<string | null>('tinytown_map_town', { player, map }),
    saveTown: (player, version, progress, town, pieces, map) =>
      call<boolean>('tinytown_save_map', { player, version, progress, town, pieces, map }),
    async recordAnswers(player, once, answers) {
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'tinytown');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'tinytown', points, once });
      if (error) console.error(`tinytown: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'tinytown' });
      if (error) console.error(`tinytown: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
