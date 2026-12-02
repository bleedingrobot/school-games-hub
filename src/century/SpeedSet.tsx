import { useCallback, useEffect, useRef, useState } from 'react';
import { showAnswer } from '../../shared/century/choices';
import { GUESS_MS, GUESSES_TO_LOCK, LOCK_MS } from '../../shared/century/config';
import type { PublicQuestion } from '../../shared/maths/serverQuestions';
import { NumberPad } from '../maths/NumberPad';
import { QuestionModal, type ShownQuestion } from '../maths/QuestionModal';
import { noteQuestion } from '../maths/questionLog';
import { playSound } from '../games/sounds';
import { useSound } from '../sound';
import type { StartedSet } from '../data/century';

export interface SpeedAnswer {
  slot: number;
  value: number;
  ms: number;
  right: boolean;
}

/** A question the fast pad can show: typed, with plain parts. Anything else goes in the shared question box. */
const padFits = (q: PublicQuestion) => !q.choices && !q.choiceLabels && !q.figure && q.parts.every((p) => !/\//.test(p) || p === '÷');

const RIGHT_MS = 260;
const WRONG_MS = 1200;

/**
 * Speed: one question after another, typed on a big pad (or the keyboard), sent when the right number of digits is in.
 * Right or wrong flashes at once from the scrambled check; the server marks every answer itself when the batch is sent.
 */
export function SpeedSet({
  set,
  flame,
  paused = false,
  onAnswer,
  onDone,
}: {
  set: StartedSet;
  flame: number;
  /** The 100 moment is showing: keys wait. */
  paused?: boolean;
  onAnswer: (answer: SpeedAnswer) => void;
  onDone: () => void;
}) {
  const { soundOn } = useSound();
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState('');
  const [flash, setFlash] = useState<{ right: boolean; answer: number | null } | null>(null);
  const [locked, setLocked] = useState(false);
  const shownAt = useRef(performance.now());
  const guesses = useRef(0);
  const q = set.questions[at];
  const answer = q && set.checks ? showAnswer(set.seed, q.slot, set.checks[q.slot] ?? '') : null;

  useEffect(() => {
    shownAt.current = performance.now();
  }, [at]);

  const next = useCallback(() => {
    setFlash(null);
    setTyped('');
    if (at + 1 >= set.questions.length) onDone();
    else setAt(at + 1);
  }, [at, set.questions.length, onDone]);

  const submit = useCallback(
    (text: string) => {
      if (!q || flash || locked || text === '' || text === '-' || text === '.') return;
      const value = Number(text);
      if (!Number.isFinite(value)) return;
      const ms = Math.round(performance.now() - shownAt.current);
      const right = answer !== null && Math.abs(value - answer) < 1e-9;
      onAnswer({ slot: q.slot, value, ms, right });
      noteQuestion({ spot: 'century-speed', skipped: false, ms });
      if (soundOn) playSound(right ? 'blip' : 'tap');
      setFlash({ right, answer });
      guesses.current = !right && ms < GUESS_MS ? guesses.current + 1 : 0;
      window.setTimeout(() => {
        next();
        if (guesses.current >= GUESSES_TO_LOCK) {
          guesses.current = 0;
          setLocked(true);
          window.setTimeout(() => setLocked(false), LOCK_MS);
        }
      }, right ? RIGHT_MS : WRONG_MS);
    },
    [q, flash, locked, answer, onAnswer, soundOn, next],
  );

  const type = useCallback(
    (key: string) => {
      if (flash || locked || !q) return;
      setTyped((t) => {
        let nextText = t;
        if (key === 'back') nextText = t.slice(0, -1);
        else if (key === '-') nextText = t.startsWith('-') ? t.slice(1) : `-${t}`;
        else if (key === '.') nextText = t.includes('.') ? t : `${t || '0'}.`;
        else if (/^\d$/.test(key) && t.replace(/[-.]/g, '').length < (q.maxLength ?? 6)) nextText = t + key;
        // Sent as soon as it's as long as the answer (no Enter needed, so slow Enter presses don't count against them).
        if (answer !== null && nextText !== t && nextText.length >= String(answer).length && !nextText.endsWith('.')) {
          window.setTimeout(() => submit(nextText), 0);
        }
        return nextText;
      });
    },
    [flash, locked, q, answer, submit],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^\d$/.test(e.key) || e.key === '.' || e.key === '-') type(e.key);
      else if (e.key === 'Backspace') type('back');
      else if (e.key === 'Enter') submit(typed);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [type, submit, typed, paused]);

  if (!q) return null;

  if (!padFits(q)) {
    // Fractions, pictures and choices: the shared box, quick, without Help me (help goes with Chill and think).
    const shown = { ...q, id: q.slot } as ShownQuestion;
    return (
      <div className="cc-speed cc-speed--box">
        <QuestionModal
          key={q.slot}
          inline
          question={shown}
          title="Speed"
          spot="century-speed"
          timeScale={0.4}
          helpMe={false}
          scribble={false}
          onSubmit={(value, ms) => {
            const right = answer !== null && Math.abs(value - answer) < 1e-9;
            onAnswer({ slot: q.slot, value, ms, right });
            return { correct: right, fact: factLine(q.parts, answer), boxBefore: 0, boxAfter: 0, ...(answer !== null ? { answer } : {}) };
          }}
          onDone={next}
        />
      </div>
    );
  }

  return (
    <div className="cc-speed" data-flash={flash ? (flash.right ? 'right' : 'wrong') : undefined} data-locked={locked || undefined}>
      <div className="cc-speed__progress" aria-hidden="true">
        {set.questions.map((x, i) => (
          <span key={x.slot} data-state={i < at ? 'done' : i === at ? 'now' : undefined} />
        ))}
      </div>
      <p className="cc-flame" data-big={flame >= 10 || undefined} aria-label={`${flame} right in a row`}>
        <span aria-hidden="true">🔥</span> {flame}
      </p>
      {q.prompt && <p className="cc-speed__prompt">{q.prompt}</p>}
      <p className="cc-speed__question" aria-label={q.spoken}>
        {q.parts.map((p, i) =>
          p === '?' ? (
            <span key={i} className="cc-speed__box" data-empty={!typed || undefined}>
              {flash && !flash.right && flash.answer !== null ? flash.answer : typed || ' '}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </p>
      <p className="cc-speed__flash" role="status">
        {flash ? (flash.right ? 'Yes!' : flash.answer !== null ? `It's ${flash.answer}` : 'Not quite') : locked ? 'Look first…' : ' '}
      </p>
      <NumberPad
        onDigit={type}
        onBack={() => type('back')}
        onEnter={() => submit(typed)}
        canEnter={typed !== '' && !flash}
        disabled={!!flash || locked}
        onMinus={q.parts.some((p) => p.includes('-')) ? () => type('-') : undefined}
        decimal={q.input === 'decimal'}
      />
    </div>
  );
}

/** "7 × 8 = 56" for the shared box's wrong-answer line. */
export function factLine(parts: readonly string[], answer: number | null): string {
  return parts.map((p) => (p === '?' && answer !== null ? String(answer) : p)).join(' ');
}
