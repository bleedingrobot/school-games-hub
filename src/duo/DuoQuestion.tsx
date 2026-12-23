/**
 * The pupil's next ladder question in a two-player game (docs/game-guide/12-two-player-live.md), in the hub's usual question
 * box. It fetches the question, has the server mark it, and hands the marked answer to the match. Show it with
 * `<DuoQuestion …/>` while there is one to answer, with a new `key` for each question.
 *
 * A question that can't be fetched (no internet) says so and gives up after a moment, so the game never waits on it.
 */
import { useEffect, useRef, useState } from 'react';
import type { PublicQuestion } from '../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../maths/QuestionModal';
import type { AnswerReply } from './backend';
import type { DuoMatchState } from './useDuoMatch';

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

export function DuoQuestion({ duo, game, activity, title, note, reward, secondsLeft, onDone }: {
  /** The match, or anything else that can ask and mark a question (a class table: src/games/booster/useTable.ts). */
  duo: Pick<DuoMatchState, 'question' | 'answer'>;
  /** The game's id (for the teacher's question counts). */
  game: string;
  /** Which moment of the game it is, a-z up to 12 letters: right answers are tallied by it. */
  activity: string;
  title: string;
  note?: string;
  /** What a right answer won, shown with the tick. */
  reward?: string;
  secondsLeft?: number | null;
  /** The answer and its feedback are over (null: there was no question to ask, or it couldn't be marked). */
  onDone: (reply: AnswerReply | null) => void;
}) {
  const [asked, setAsked] = useState<{ set: string; question: PublicQuestion } | null | 'waiting'>('waiting');
  const reply = useRef<AnswerReply | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let live = true;
    let t: ReturnType<typeof setTimeout> | undefined;
    void duo.question().then((q) => {
      if (!live) return;
      setAsked(q);
      if (!q) t = setTimeout(() => done.current(null), 1800);
    });
    return () => {
      live = false;
      clearTimeout(t);
    };
    // Once per question: a new `key` asks the next one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (asked === 'waiting') return <p className="duo-note" role="status">Getting your question…</p>;
  if (!asked) return <p className="duo-note" role="status">No question this time. Check the internet.</p>;
  const { set, question } = asked;
  return (
    <QuestionModal
      question={shown(question)}
      title={title}
      note={note}
      spot={game}
      secondsLeft={secondsLeft}
      onSubmit={async (value, ms): Promise<MarkedAnswer> => {
        try {
          const r = await duo.answer({ set, slot: question.slot, value, ms, activity });
          reply.current = r;
          return { correct: r.correct, fact: factText(question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, ...(r.correct && reward ? { reward } : {}) };
        } catch {
          return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
        }
      }}
      onDone={() => onDone(reply.current)}
    />
  );
}
