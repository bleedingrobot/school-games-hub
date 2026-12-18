/**
 * What Hearthlight solo's page asks of the server: the calls of the `hearthlight` function, exactly as
 * shared/hearthlight/server.ts reads them (`body.type`). The real school server is reached through src/data/hearthlight.ts.
 * Nothing that counts is decided here: the server makes and marks every question, and the game's save decides nothing.
 *
 * To ask a maths moment: `const q = await backend.ask('shop')` gives the next question (a `PublicQuestion`, no answer);
 * `backend.answer(value, ms)` marks it (the kind given to `ask` is sent with it) and gives the right answer back.
 * The lantern (8 questions) is kept here between calls, and a new one starts by itself after the 8th answer.
 */
import type { Activity } from '../../../shared/hearthlight/config';
import type { AnswerReply, LanternReply, LoadReply, Reply, Tallies } from '../../../shared/hearthlight/server';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';

export type { Activity, AnswerReply, LanternReply, LoadReply, Tallies };

/** The question to show now, and where it is in its lantern. */
export interface AskedQuestion {
  question: PublicQuestion;
  /** 0-based place in the lantern (0 to LANTERN_QUESTIONS - 1): the lantern bar shows `slot` dots lit. */
  slot: number;
  /** How many in the lantern (8). */
  of: number;
}

export interface HearthlightBackend {
  /** The switch, the save text (null: none), the tallies and the open lantern. Also keeps the open lantern for `ask`. */
  load(): Promise<LoadReply>;
  /** The next question for this kind of moment (shop, chest, project, morning). Asking twice before answering gives the same one. */
  ask(kind: Activity): Promise<AskedQuestion>;
  /** Marks the answer to the question last given by `ask`. `ms` is how long the pupil took. */
  answer(value: number, ms: number): Promise<AnswerReply>;
  /** Keeps the game's own save text (its localStorage string). Resolves true when kept; false when it is too big (the game carries on). */
  save(save: string): Promise<boolean>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class HearthlightError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): HearthlightBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new HearthlightError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  let lantern: LanternReply | null = null;
  let kind: Activity | null = null;
  const keep = (l: LanternReply | null) => (lantern = l && l.answered < l.questions.length ? l : null);

  return {
    async load() {
      const reply = (await ask({ type: 'load' })) as unknown as LoadReply;
      keep(reply.lantern);
      return reply;
    },
    async ask(activity) {
      if (!lantern) keep((await ask({ type: 'start' })) as unknown as LanternReply);
      if (!lantern) throw new HearthlightError('Hearthlight couldn’t make a question. Please try again.');
      kind = activity;
      return { question: lantern.questions[lantern.answered], slot: lantern.answered, of: lantern.questions.length };
    },
    async answer(value, ms) {
      if (!lantern || !kind) throw new HearthlightError('Ask for a question first.', 'order');
      const { seed, answered } = lantern;
      let reply: AnswerReply;
      try {
        reply = (await ask({ type: 'answer', seed, slot: answered, value, ms, activity: kind })) as unknown as AnswerReply;
      } catch (e) {
        // That lantern is already lit (or out of step): the next `ask` starts from the server's.
        if (e instanceof HearthlightError && (e.code === 'ended' || e.code === 'order')) lantern = null;
        throw e;
      }
      if (reply.again) lantern = null; // sent twice: start again from the server's own lantern
      else lantern = reply.finished || answered + 1 >= lantern.questions.length ? null : { ...lantern, answered: answered + 1 };
      return reply;
    },
    async save(save) {
      const r = await send({ type: 'save', save });
      if (r.status === 200) return true;
      if (r.status === 413) return false;
      throw new HearthlightError(typeof r.body.error === 'string' ? r.body.error : 'Your game couldn’t be saved.', typeof r.body.code === 'string' ? r.body.code : undefined);
    },
  };
}
