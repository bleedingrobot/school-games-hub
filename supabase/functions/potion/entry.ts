// Connects the potion (Potion Shop) handler to Supabase. Edit handler.ts (or shared/potion/handle.ts) for the logic, then
// run `npm run build:functions -- potion` to rebuild index.ts, the single file that actually gets deployed.
import { createClient } from '@supabase/supabase-js';
import { parseFocus } from '../../../shared/maths/focus';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import { parseSaved, toRow } from '../../../shared/potion/handle';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

/** The server's own key. Supabase provides it automatically; it never leaves the server. */
function serverKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
  return keys.default ?? Object.values(keys)[0] ?? '';
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', serverKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    randomHex: (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join(''),
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class).
      const { data, error } = await admin.rpc('settings_of', { player }).maybeSingle();
      if (error || !data) {
        console.error(`potion: settings failed (${error?.code ?? 'none'})`);
        return null;
      }
      return { enabled: (data as { potion_enabled?: boolean }).potion_enabled === true };
    },
    async load(player) {
      const { data, error } = await admin.rpc('potion_load', { player });
      if (error) {
        console.error(`potion: load failed (${error.code ?? 'unknown'})`);
        return 'busy';
      }
      if (!data) return null;
      const row = data as { data: unknown; version: number };
      return parseSaved(row.data, row.version, Date.now());
    },
    async save(player, version, saved) {
      const { data, error } = await admin.rpc('potion_save', { player, version, data: toRow(saved) });
      if (error) {
        console.error(`potion: save failed (${error.code ?? 'unknown'})`);
        return 'busy';
      }
      return data === true;
    },
    async maths(player): Promise<MathsContext | null> {
      const { data, error } = await admin.rpc('space_maths_context', { player });
      if (error || !data) {
        console.error(`potion: maths records failed (${error?.code ?? 'none'})`);
        return null;
      }
      const context = data as {
        facts: MathsContext['facts'];
        settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
        focus?: unknown;
      };
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
      return {
        facts: context.facts ?? [],
        // Anything odd counts as no focus.
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async recordAnswers(player, once, answers) {
      try {
        // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
        await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'potion');
      } catch {
        console.error('potion: the maths records could not be updated');
      }
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'potion', points, once });
      if (error) console.error(`potion: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'potion' });
      if (error) console.error(`potion: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
