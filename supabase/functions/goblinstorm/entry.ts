// Connects the goblinstorm handler to Supabase. Edit handler.ts (or shared/goblinstorm/server.ts) for the logic, then run
// `npm run build:functions -- goblinstorm` to rebuild index.ts, the single file that actually gets deployed.
import { parseFocus } from '../../../shared/maths/focus';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import { freshSave, type KeptRun, type Save } from '../../../shared/goblinstorm/server';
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

const call = rpcCaller('goblinstorm');

/** The pupil's class settings (the switch, Unlimited today, Double Turns Day): one read per request. */
const settings = settingsReader('goblinstorm', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async enabled(player) {
      const s = await settings(player);
      return s ? s.goblinstorm_enabled === true : null;
    },
    async unlimited(player) {
      return turnDay(await settings(player), 'goblinstorm').unlimited;
    },
    async double(player) {
      // A Century Chest Double Turns Day: twice the normal runs today (an unlimited day beats it).
      return turnDay(await settings(player), 'goblinstorm').double;
    },
    async mathsContext(player): Promise<MathsContext | null> {
      const { data, error } = await admin.rpc('space_maths_context', { player });
      if (error || !data) {
        console.error(`goblinstorm: maths records failed (${error?.code ?? 'none'})`);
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
        // Anything odd counts as no focus.
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      } as MathsContext;
    },
    async load(player) {
      const saved = await call<Save | null>('goblinstorm_load', { player });
      if (saved === 'busy') return 'busy';
      // A pupil who has never played has nothing unlocked yet.
      return saved ?? freshSave();
    },
    runsOn: (player, day) => call<number>('goblinstorm_runs_on', { player, day }),
    start: (player, run) =>
      call<boolean>('goblinstorm_store_questions', {
        player, seed: run.seed, hero: run.hero, map: run.map, day: run.day, extra: run.extra, questions: run.questions, shop: run.shop,
      }),
    async run(player, seed) {
      const r = await call<(Omit<KeptRun, 'startedAt'> & { startedAt: string }) | null>('goblinstorm_load_questions', { player, seed });
      if (r === 'busy' || r === null) return r;
      return { ...r, startedAt: Date.parse(r.startedAt) };
    },
    claim: (player, seed, slot, a) =>
      call<boolean>('goblinstorm_claim_answer', { player, seed, slot, value: a.value, ms: a.ms, mark: a.mark }),
    finish: (player, seed, f) =>
      call<boolean>('record_goblinstorm_run', { player, seed, steering: f.steering, picks: f.picks, summary: f.summary }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'goblinstorm');
    },
  }),
);
