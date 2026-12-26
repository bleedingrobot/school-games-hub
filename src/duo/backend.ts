/**
 * What a two-player game's screens ask of the server: the `duo` function's calls, as shared/duo/server.ts reads them
 * (docs/game-guide/12-two-player-live.md). The real one is `liveDuo('<id>')` in src/data/duo.ts; previews use
 * `trialDuo('<id>')` (./trial.ts), which runs the same rules in the page.
 */
import type { LiteracyEnd } from '../../shared/literacy/show';
import type { AnswerReply, FinishReply, JoinReply, LoadReply, Reply, SetReply } from '../../shared/duo/server';

export type { AnswerReply, FinishReply, JoinReply, LoadReply, SetReply };

export interface DuoBackend {
  game: string;
  load(): Promise<LoadReply>;
  /** The open set if it has questions left, else a new one. */
  questions(): Promise<SetReply>;
  answer(a: { set: string; slot: number; value: number; ms: number; activity: string; match?: number }): Promise<AnswerReply>;
  /** Show me on a literacy question: its answer and why. */
  show(set: string, slot: number): Promise<LiteracyEnd>;
  /** The way into a friend's match (asked again after a drop). */
  join(match: number): Promise<JoinReply>;
  /** A round is over: with the room's signed result (a friend's match), or without (the computer). */
  finish(end?: string): Promise<FinishReply>;
  /** Keeps the game's own save. On a clash with another device, the version now kept (try again with it) and that save. */
  save(version: number, stash: Record<string, unknown>): Promise<{ ok: boolean; version: number; stash?: Record<string, unknown> | null }>;
}

/** A refusal or failure, with words a child can be shown. */
export class DuoError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(game: string, send: Send): DuoBackend {
  async function ask<T>(body: Record<string, unknown>): Promise<T> {
    const r = await send({ game, ...body });
    if (r.status === 200) return r.body as unknown as T;
    throw new DuoError(typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.', typeof r.body.code === 'string' ? r.body.code : undefined);
  }
  return {
    game,
    load: () => ask({ type: 'load' }),
    questions: () => ask({ type: 'questions' }),
    answer: (a) => ask({ type: 'answer', ...a }),
    show: (set, slot) => ask({ type: 'show', set, slot }),
    join: (match) => ask({ type: 'join', match }),
    finish: (end) => ask({ type: 'finish', ...(end ? { end } : {}) }),
    save: async (version, stash) => {
      const r = await send({ game, type: 'save', version, stash });
      if (r.status === 200) return { ok: true, version: Number(r.body.version) };
      if (r.status === 409 && typeof r.body.version === 'number') return { ok: false, version: r.body.version, stash: (r.body.stash ?? null) as Record<string, unknown> | null };
      throw new DuoError(typeof r.body.error === 'string' ? r.body.error : 'Your game couldn’t be saved.');
    },
  };
}
