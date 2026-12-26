// Connects the Century Club handler to Supabase. Edit handler.ts for the logic; the publish builds and deploys the bundle.
import { CHECKPOINT_POINTS, DAILY_MAX, SETS_KEPT } from '../../../shared/century/config';
import { parseLiteracyFocus } from '../../../shared/literacy/focus';
import { parseFocus } from '../../../shared/maths/focus';
import type { FactAnswer } from '../../../shared/maths/leitner';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import type { Question } from '../../../shared/maths/skillPack';
import { loadTiming, recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler, type CenturyContext, type Recorded, type StoredSet } from './handler';
import { admin } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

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
    async context(player): Promise<CenturyContext | null> {
      const { data, error } = await admin.rpc('subject_context', { player });
      if (error || !data) {
        console.error(`century: records failed (${error?.code ?? 'none'})`);
        return null;
      }
      const context = data as {
        subject?: string;
        facts: MathsContext['facts'];
        settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
        focus?: unknown;
      };
      if (context.subject === 'literacy') return { literacy: { facts: context.facts ?? [], focus: parseLiteracyFocus(context.focus) } };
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
