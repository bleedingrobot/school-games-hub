/**
 * Training answers count on the maths ladder (James, 29 Nov 2026). After Training saves a batch in its own records, its
 * times-table and division answers are copied into the games' shared record through the one approved saver
 * (recordMathsAnswers), so they move boxes, the ladder and the teacher views exactly as a game answer does. The database's
 * record_training_fact_answers marks the copy, so the running total doesn't count it twice and it is never a Help me answer.
 */
import { recordMathsAnswers, type Recorded, type RpcWithData } from '../_shared/recordAnswers';
import type { FactAnswer } from '../../../shared/maths/leitner';

/** The Training answers the ladder has records for: times-table (mul:6x7) and division (div:42/6) facts. */
export function ladderAnswers(answers: readonly { key: string; correct: boolean; ms: number; at: number; given: number }[]): FactAnswer[] {
  return answers
    .filter((a) => /^(mul:\d+x\d+|div:\d+\/\d+)$/.test(a.key))
    .map((a) => ({ key: a.key, correct: a.correct, ms: a.ms, at: a.at, given: a.given }));
}

/** Copies one saved Training batch into the ladder's records. Never throws; a batch sent again is copied once. */
export function copyToLadder(
  rpc: RpcWithData,
  player: string,
  batchId: string,
  answers: Parameters<typeof ladderAnswers>[0],
): Promise<Recorded> {
  const facts = ladderAnswers(answers);
  if (facts.length === 0) return Promise.resolve({ saved: 0, failed: 0 });
  const copyRpc: RpcWithData = (name, args) => rpc(name === 'record_fact_answers' ? 'record_training_fact_answers' : name, args);
  return recordMathsAnswers(copyRpc, player, facts, batchId, 'training');
}
