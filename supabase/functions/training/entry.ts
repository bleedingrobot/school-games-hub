// Connects the training handler to Supabase. Edit handler.ts for the logic, then run
// `npm run build:functions` to rebuild index.ts, the single file that actually gets deployed.
import { createClient } from '@supabase/supabase-js';
import { studentTyping } from '../../../shared/training/save';
import { CHECK_FACTS, scoreCheck, thinkMsOf } from '../../../shared/training/check';
import { syncLadderPlace } from '../_shared/recordAnswers';
import { copyToLadder } from './ladderCopy';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler, SAVE_LIMITS, SESSION_MIN_ANSWERS, type Outcome } from './handler';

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

/** Calls a database function. Logs say which one and the error code, never who. */
async function call<T>(name: string, args: Record<string, unknown>): Promise<Outcome<T>> {
  const { data, error } = await admin.rpc(name, args);
  if (!error) return { ok: true, value: data as T };
  console.error(`training: ${name} failed (${error.code ?? 'unknown'})`);
  if (error.code === '54000') return { ok: false, why: 'too-many' };
  // Bad data (22xxx) or a broken rule (23xxx): that item will never save, so it's dropped.
  if (error.code && /^2[23]/.test(error.code)) return { ok: false, why: 'refused' };
  return { ok: false, why: 'busy' };
}

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    userIdFor: userIdFromToken(admin.auth),
    recordAnswers: async (player, item) => {
      const saved = await call<number>('record_training_answers', {
        player,
        batch_id: item.batchId,
        seed: item.seed,
        answers: item.answers,
        keep_per_fact: SAVE_LIMITS.keepPerFact,
        daily_limit: SAVE_LIMITS.dailyLimit,
      });
      if (saved.ok) {
        // Training answers count on the ladder too (James, 29 Nov 2026): copied into the games' records, once per batch.
        await copyToLadder((name, args) => admin.rpc(name, args), player, item.batchId, item.answers);
        // And they move the student's place on the ladder forward.
        await syncLadderPlace((name, args) => admin.rpc(name, args), player);
      }
      return saved;
    },
    recordStudent: (player, item) =>
      call('record_training_student', {
        player,
        typing: studentTyping(item),
        auto_submit: item.autoSubmit,
        sessions_done: item.sessionsDone,
      }),
    recordSession: (player, item) =>
      call('record_training_session', {
        player,
        kind: item.kind,
        seed: item.seed,
        at: item.at,
        min_answers: SESSION_MIN_ANSWERS[item.kind],
      }),
    recordCheck: (player, item) => {
      const score = scoreCheck(item.answers);
      return call('record_facts_check', {
        player,
        check_id: item.id,
        version: item.version,
        at: item.at,
        right_count: score.right,
        quick_count: score.quick,
        middle_ms: score.middleMs,
        marks: score.marks,
        answers: item.answers.map((a, i) => ({ q: CHECK_FACTS[i].prompt, given: a.given, ms: a.ms, think: thinkMsOf(a) })),
        ...(item.sitting ? { sitting: item.sitting } : {}),
      });
    },
  }),
);
