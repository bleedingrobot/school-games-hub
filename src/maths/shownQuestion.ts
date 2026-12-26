/** What every server-marked game does the same way between its server's replies and the question box. */
import type { LiteracyEnd } from '../../shared/literacy/show';
import type { PublicQuestion } from '../../shared/maths/serverQuestions';
import type { ShownQuestion } from './QuestionModal';

/** A question from the server, as the question box shows it (maths or literacy). */
export const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure, literacy: q.literacy,
});

/** For the marked answer: after a wrong literacy answer, the answer and why (shared/literacy/visit.ts adds it to the reply). */
export const endOf = (reply: object): { end?: LiteracyEnd } => ('end' in reply && reply.end ? { end: reply.end as LiteracyEnd } : {});
