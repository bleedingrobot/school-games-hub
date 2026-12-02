// Connects the Century Club handler to Supabase. Edit handler.ts for the logic; the publish builds and deploys the bundle.
import { createClient } from '@supabase/supabase-js';
import { CHECKPOINT_POINTS, DAILY_MAX, SETS_KEPT } from '../../../shared/century/config';
import { parseFocus } from '../../../shared/maths/focus';
import type { FactAnswer } from '../../../shared/maths/leitner';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import type { Question } from '../../../shared/maths/skillPack';
import { loadTiming, recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler, type Recorded, type StoredSet } from './handler';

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
const rpc = (name: string, args: Record<string, unknown>) => admin.rpc(name, args);

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    randomHex: (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join(''),
    userIdFor: userIdFromToken(admin.auth),
    async switchedOn(player) {
      const { data, error } = await admin.rpc('settings_of', { player }).maybeSingle();
      if (error || !data) {
        console.error(`century: settings failed (${error?.code ?? 'none'})`);
        return null;
      }
      return (data as { century_enabled?: boolean }).century_enabled !== false;
    },
    async countedToday(player) {
      const { data, error } = await admin.rpc('century_counted_today', { player });
      if (error || typeof data !== 'number') {
        console.error(`century: today failed (${error?.code ?? 'none'})`);
        return null;
      }
      return data;
    },
    async mathsContext(player): Promise<MathsContext | null> {
      const { data, error } = await admin.rpc('space_maths_context', { player });
      if (error || !data) {
        console.error(`century: maths records failed (${error?.code ?? 'none'})`);
        return null;
      }
      const context = data as {
        facts: MathsContext['facts'];
        settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
        focus?: unknown;
      };
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings;
      return {
        facts: context.facts,
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async loadTiming() {
      await loadTiming(rpc);
    },
    async storeSet(player, seed, mode, pick, skills, questions: Question[]) {
      const { data, error } = await admin.rpc('century_store_set', { player, seed, mode, pick, skills, questions, keep: SETS_KEPT });
      if (error) console.error(`century: keeping the set failed (${error.code ?? 'unknown'})`);
      return !error && data === true;
    },
    async loadSet(player, seed): Promise<StoredSet | null | 'busy'> {
      const { data, error } = await admin.rpc('century_load_set', { player, seed });
      if (error) {
        console.error(`century: loading the set failed (${error.code ?? 'unknown'})`);
        return 'busy';
      }
      return (data as StoredSet | null) ?? null;
    },
    async record(player, seed, items, flame): Promise<Recorded | 'busy'> {
      const { data, error } = await admin.rpc('century_record', { player, seed, items, flame, points: CHECKPOINT_POINTS, daily_max: DAILY_MAX });
      if (error || !data) {
        console.error(`century: counting failed (${error?.code ?? 'none'})`);
        return 'busy';
      }
      return data as Recorded;
    },
    async recordAnswers(player, once, answers: FactAnswer[]) {
      await recordMathsAnswers(rpc, player, answers, once, 'century');
    },
  }),
);
