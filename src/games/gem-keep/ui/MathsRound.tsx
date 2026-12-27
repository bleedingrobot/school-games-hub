/**
 * A round of maths questions in the game: three at the Wave Gate,
 * five for the Keep Shield, five for the Level Key, up to three at the Mana Well. Asks them
 * one after another and reports how many were right and which facts were missed.
 */
import { useCallback, useEffect, useState } from 'react';
import type { Question, QuestionContext, SkillPack } from '../../../../shared/maths/skillPack';
import { asksOf, markAnswer } from '../../../literacy/asks';
import { QuestionModal, type MarkedAnswer } from '../../../maths/QuestionModal';
import { TEXT } from '../strings';

export interface RoundResult {
  asked: number;
  right: number;
  /** Facts answered wrongly, written out: "7 × 8 = 56". */
  missed: string[];
}

export function MathsRound({
  pack,
  ctx,
  count,
  title,
  note,
  onMarked,
  onFinish,
  onClose,
  closeLabel,
  timeScale,
}: {
  pack: SkillPack;
  ctx: QuestionContext;
  count: number;
  title: string;
  note?: (asked: number, right: number) => string;
  /** Called with every marked answer; returns what it earned ("+15 mana"), if anything. */
  onMarked?: (result: MarkedAnswer) => string | undefined;
  onFinish: (result: RoundResult) => void;
  onClose?: (result: RoundResult) => void;
  closeLabel?: string;
  timeScale?: number;
}) {
  const [question, setQuestion] = useState<Question | null>(() => pack.nextQuestion(ctx));
  const [tally, setTally] = useState<RoundResult>({ asked: 0, right: 0, missed: [] });

  const [stuck, setStuck] = useState(false);

  // A literacy question still on its way: wait for it.
  const asks = asksOf(pack);
  const fetchNext = useCallback(() => {
    setStuck(false);
    asks?.ready().then(() => setQuestion(asks.nextQuestion()), () => setStuck(true));
  }, [asks]);
  useEffect(() => {
    if (!question) fetchNext();
  }, [question, fetchNext]);

  // No question possible (every table switched off): never block the game.
  useEffect(() => {
    if (!question && !asks) onFinish({ asked: count, right: count, missed: [] });
  }, [question, count, onFinish, asks]);

  const done = useCallback(
    (result: MarkedAnswer) => {
      const next = {
        asked: tally.asked + 1,
        right: tally.right + (result.correct ? 1 : 0),
        missed: result.correct ? tally.missed : [...tally.missed, result.fact],
      };
      setTally(next);
      if (next.asked >= count) onFinish(next);
      else setQuestion(pack.nextQuestion(ctx));
    },
    [tally, count, onFinish, pack, ctx],
  );

  if (!question) {
    if (!stuck) return null;
    return (
      <div className="gk-tale-shelf" role="alertdialog" aria-modal="true" aria-label={title}>
        <div className="gk-tale-shelf__box">
          <p>{TEXT.noQuestion}</p>
          <button type="button" className="button button--primary" autoFocus onClick={fetchNext}>{TEXT.tryAgain}</button>{' '}
          <button type="button" className="button button--light" onClick={() => (onClose ?? onFinish)(tally)}>{TEXT.goOn}</button>
        </div>
      </div>
    );
  }
  return (
    <QuestionModal
      question={question}
      title={title}
      note={note?.(tally.asked, tally.right)}
      onSubmit={(answer, ms) => {
        const rewarded = (result: MarkedAnswer): MarkedAnswer => ({ ...result, reward: onMarked?.(result) });
        const marked = markAnswer(pack, question, answer, ms);
        return 'then' in marked ? marked.then(rewarded) : rewarded(marked);
      }}
      onDone={done}
      onClose={onClose && (() => onClose(tally))}
      closeLabel={closeLabel}
      // Gem Keep's rounds are ones the player chose to start, so "Well done" and "Cancel" stay with the skip switch off (James).
      closeIsSkip={false}
      timeScale={timeScale}
    />
  );
}
