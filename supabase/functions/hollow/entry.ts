// Connects the hollow (Harvest Hollow) handler to Supabase. Edit handler.ts (or shared/hollow/handle.ts) for the logic, then
// run `npm run build:functions -- hollow` to rebuild index.ts, the single file that actually gets deployed (never commit it).
import { parseFocus } from '../../../shared/maths/focus';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import { parseSaved, toRow } from '../../../shared/hollow/handle';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('hollow');

/** One settings read per request for the switch. */
const settingsRow = settingsReader('hollow', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    randomHex: (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join(''),
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      const row = await settingsRow(player);
      return row ? { enabled: row.hollow_enabled === true } : null;
    },
    async load(player) {
      const data = await call<{ data: unknown; version: number } | null>('hollow_load', { player });
      if (data === 'busy') return 'busy';
      if (!data) return null;
      return parseSaved(data.data, data.version, Date.now());
    },
    async save(player, version, saved) {
      const data = await call<boolean>('hollow_save', { player, version, data: toRow(saved) });
      return data === 'busy' ? 'busy' : data === true;
    },
    async maths(player): Promise<MathsContext | null> {
      const data = await call<{
        facts: MathsContext['facts'];
        settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
        focus?: unknown;
      } | null>('space_maths_context', { player });
      if (data === 'busy' || !data) return null;
      const { enabledTables, division, missingFactor, multipleChoice } = data.settings ?? {};
      return {
        facts: data.facts ?? [],
        focus: parseFocus(data.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async recordAnswers(player, once, answers) {
      try {
        await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'hollow');
      } catch {
        console.error('hollow: the maths records could not be updated');
      }
    },
    async awardPoints(player, points, once) {
      await call('add_game_points', { player, game: 'hollow', points, once });
    },
    async progressChanged(player) {
      await call('game_progress_changed', { player, game: 'hollow' });
    },
  }),
);
