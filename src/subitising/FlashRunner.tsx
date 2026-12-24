import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { MORE, pairOf, SUBITISING_CONFIG as CONFIG } from '../../shared/subitising/config';
import { isStruggling } from '../../shared/subitising/engine';
import type { Trial } from '../../shared/subitising/trials';
import { speak, stopSpeaking } from '../speech';
import { Friend } from './Friend';
import { BlankPicture, PictureSvg } from './PictureSvg';
import { playSound } from './sounds';
import { choiceWords, feedbackFor, gapWords, helpedPrompt, PROMPTS, questionPrompt, readyPrompt, VOICE_FOLDER } from './voiceLines';
import { useSound } from '../sound';

export interface AnswerResult {
  given: number;
  correct: boolean;
  /** From the buttons unlocking to the tap. 0 when the picture stayed on screen. */
  thinkingMs: number;
  /** The picture stayed on screen with help (after a struggle), so it doesn't count towards a stage. */
  helped: boolean;
  /** "Keep the picture on the screen" was on: practice only, so it doesn't count towards a stage either. */
  guided: boolean;
  peeked: boolean;
}

interface Props {
  /** Which garden's colours the board wears. */
  garden?: 1 | 2 | 3;
  total: number;
  /** Pictures never flash: they stay until the student answers. The answers are practice only (`guided` on each). */
  guidedMode: boolean;
  /** The starting check: no help pictures and no peeking, so the check shows where the student really is. */
  checking?: boolean;
  /** The next picture, made from the student's answers so far. */
  next: (index: number, last: Trial | null) => Trial;
  onAnswer: (trial: Trial, result: AnswerResult) => void;
  onFinish: () => void;
  /** Read the prompts aloud (never the answer before it has been given). Undefined = no read-aloud button at all. */
  readAloud?: { on: boolean; onChange: (on: boolean) => void };
  /** Replaces the question heading while answering (the demo before the starting check). Read aloud like the other prompts. */
  intro?: string;
  /** The starting check can end early: true once its tests are decided. Then the last button says "Finish". */
  over?: () => boolean;
}

type Phase = 'ready' | 'show' | 'answer' | 'peek' | 'feedback';

/** A small empty square, beside the Missing Spots question. */
function EmptySquareIcon() {
  return (
    <svg className="sb-empty-icon" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false" style={{ verticalAlign: '-5px', marginLeft: 4 }}>
      <rect x="3" y="3" width="20" height="20" rx="2" fill="#fff3c4" stroke="#1f2a37" strokeWidth="2.5" />
    </svg>
  );
}

/** What an answer button shows: a number, a picture card, two coloured numbers, or a side. */
function ChoiceFace({ trial, value, index, hidden }: { trial: Trial; value: number; index: number; hidden: boolean }) {
  if (trial.ask === 'match') {
    // The cards only turn over once the picture has gone, so nobody can match while it shows.
    return hidden || !trial.cards ? <BlankPicture label="" /> : <PictureSvg picture={trial.cards[index]} label="" />;
  }
  if (trial.ask === 'parts') {
    const [a, b] = pairOf(value);
    return (
      <>
        <span className="sb-part-a">{a}</span>
        <span className="sb-and"> and </span>
        <span className="sb-part-b">{b}</span>
      </>
    );
  }
  if (trial.ask === 'more') {
    return (
      <>
{value !== MORE.right && <span aria-hidden="true">{value === MORE.left ? '◀ ' : '= '}</span>}
        {choiceWords('more', value)}
        {value === MORE.right && <span aria-hidden="true"> ▶</span>}
      </>
    );
  }
  return <>{value}</>;
}

export function FlashRunner({ garden = 1, total, guidedMode, checking = false, next, onAnswer, onFinish, readAloud, intro, over }: Props) {
  const [index, setIndex] = useState(0);
  const [trial, setTrial] = useState<Trial>(() => next(0, null));
  const [phase, setPhase] = useState<Phase>(() => (guidedMode ? 'answer' : 'ready'));
  const [locked, setLocked] = useState(!guidedMode);
  const [helped, setHelped] = useState(false);
  const [peekAllowed, setPeekAllowed] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const [result, setResult] = useState<AnswerResult | null>(null);
  /** The wrong first answer on this picture, while the student has their one second try. */
  const [tried, setTried] = useState<number | null>(null);

  const unlockedAt = useRef(0);
  const recent = useRef<boolean[]>([]);
  /** When the question stopped being spoken. Infinity while it is being said, so the thinking clock never starts early. */
  const voiceEnd = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const choicesBox = useRef<HTMLDivElement>(null);
  const refocusChoices = useRef(false);

  const staticPicture = helped || guidedMode;
  const { soundOn } = useSound();
  /** The keys 1 to 5 pick a button by its place, unless the buttons are the numbers 1 to 10 themselves. */
  const byPlace = trial.ask === 'more' || trial.ask === 'parts' || trial.ask === 'match' || trial.choices.some((c) => c > 10);

  useEffect(() => {
    if (phase === 'ready') {
      const t = window.setTimeout(() => setPhase('show'), trial.ask !== 'count' ? Math.max(CONFIG.readyMs, CONFIG.gapReadyMs) : CONFIG.readyMs);
      return () => window.clearTimeout(t);
    }
    if (phase === 'show') {
      // Start the clock once the picture is on screen, not when we asked for it.
      let t = 0;
      const frame = requestAnimationFrame(() => {
        t = window.setTimeout(() => setPhase('answer'), trial.flashMs);
      });
      return () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(t);
      };
    }
    if (phase === 'peek') {
      const t = window.setTimeout(() => {
        // Thinking time starts again once the peek is over.
        unlockedAt.current = performance.now();
        refocusChoices.current = true;
        setPhase('answer');
      }, CONFIG.peekMs);
      return () => window.clearTimeout(t);
    }
    if (phase === 'answer' && locked) {
      const t = window.setTimeout(() => {
        setLocked(false);
        unlockedAt.current = performance.now();
      }, CONFIG.answerLockMs);
      return () => window.clearTimeout(t);
    }
  }, [phase, locked, trial]);

  const choose = useCallback(
    (value: number) => {
      if (phase !== 'answer' || locked) return;
      if (value === tried) return;
      const correct = value === trial.answer;
      if (tried !== null) {
        // The second try: only the feedback changes. It is not saved and moves nothing.
        setResult({ given: value, correct, thinkingMs: 0, helped, guided: guidedMode, peeked });
        setPhase('feedback');
        return;
      }
      // The thinking clock starts once the question has been spoken (and the buttons have unlocked).
      const thinkingMs = staticPicture ? 0 : Math.max(0, performance.now() - Math.max(unlockedAt.current, voiceEnd.current));
      const r: AnswerResult = { given: value, correct, thinkingMs, helped, guided: guidedMode, peeked };
      if (helped) {
        // A help picture starts again: the next one is judged on its own.
        recent.current = [];
      } else {
        recent.current = [...recent.current, r.correct].slice(-CONFIG.stepBackWindow);
      }
      // Only the first tap is saved, so the records stay honest.
      onAnswer(trial, r);
      if (correct) {
        setResult(r);
        setPhase('feedback');
      } else {
        // One more go: the picture comes back for a moment (or stays, if it is already staying).
        setTried(value);
        if (!staticPicture) setPhase('peek');
      }
    },
    [phase, locked, staticPicture, trial, helped, peeked, guidedMode, onAnswer, tried],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        // The 0 key answers 10.
        const key = e.key === '0' ? 10 : Number(e.key);
        const value = byPlace ? trial.choices[key - 1] : key;
        if (trial.choices.includes(value)) choose(value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, trial, byPlace]);

  // The buttons that were focused have gone: keep focus somewhere useful.
  useEffect(() => {
    if (phase === 'feedback') nextButton.current?.focus({ preventScroll: true });
  }, [phase]);
  useEffect(() => {
    if (phase !== 'answer' || locked || !refocusChoices.current) return;
    refocusChoices.current = false;
    choicesBox.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
  }, [phase, locked]);

  // Stop any read-aloud still queued when this screen goes.
  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  // Read the words out loud for students who can't read them yet. The answer is only ever said in the
  // feedback line, after the student has answered.
  const reading = readAloud?.on ?? false;
  useEffect(() => {
    if (!reading) return;
    if (phase === 'ready') speak(readyPrompt(trial.ask, trial.type), VOICE_FOLDER);
    else if (phase === 'answer') {
      const line = tried !== null ? PROMPTS.retry : (intro ?? (helped ? helpedPrompt(trial.ask, trial.answer) : questionPrompt(trial.ask, trial.review, guidedMode)));
      voiceEnd.current = Infinity;
      speak(line, VOICE_FOLDER, () => {
        voiceEnd.current = performance.now();
      });
    }
  }, [reading, phase, helped, trial, guidedMode, intro, tried]);
  useEffect(() => {
    if (reading && phase === 'feedback' && result) speak(feedbackFor(trial, result.correct), VOICE_FOLDER);
  }, [reading, phase, result, trial]);
  useEffect(() => {
    if (soundOn && result) playSound(result.correct ? 'right' : 'again');
  }, [soundOn, result]);

  const advance = () => {
    if (index + 1 >= total || over?.()) {
      onFinish();
      return;
    }
    const i = index + 1;
    const struggling = !guidedMode && !checking && isStruggling(recent.current);
    const t = next(i, trial);
    setTrial(t);
    setIndex(i);
    setResult(null);
    setTried(null);
    voiceEnd.current = 0;
    setPeeked(false);
    setHelped(struggling);
    setPeekAllowed(helped && !struggling && !guidedMode && !checking);
    setLocked(!(struggling || guidedMode));
    setPhase(struggling || guidedMode ? 'answer' : 'ready');
  };

  const gap = trial.ask === 'gap';
  const one = trial.ask === 'count' && trial.answer === 1;
  const ready = readyPrompt(trial.ask, trial.type);
  const question = questionPrompt(trial.ask, trial.review, guidedMode);
  const prompt = gap ? (
    <span>
      {trial.review ? 'A look back. ' : ''}How many <strong>empty squares</strong>? <EmptySquareIcon />
    </span>
  ) : (
    question
  );
  const title =
    phase === 'ready' ? ready : phase !== 'answer' ? prompt : tried !== null ? PROMPTS.retry : intro ? intro : helped ? helpedPrompt(trial.ask, trial.answer) : prompt;
  const showing = phase === 'show' || phase === 'peek' || (phase === 'answer' && staticPicture) || phase === 'feedback';
  const mode = phase === 'feedback' ? (result?.correct ? 'right' : 'help') : helped && phase === 'answer' ? 'help' : 'plain';
  const feedback = result ? feedbackFor(trial, result.correct) : '';
  const label =
    phase === 'feedback'
      ? `The picture again. ${gap ? gapWords(trial.n, trial.answer) : feedback}`
      : phase === 'ready'
        ? ready
        : phase === 'answer' && !staticPicture
          ? 'The picture has gone'
          : 'A picture is showing';
  const last = index + 1 >= total || over?.();

  return (
    <section className={`sb-play sb-play--${garden}`} aria-label="Quick looks">
      <div className="sb-play__bar">
        <button type="button" className="sb-chip" onClick={onFinish}>
          <span aria-hidden="true">✕ </span>Finish for now
        </button>
        {over ? (
          // The starting check is 9 to 12 pictures: the flowers could not say how long it is.
          <p className="sr-only" role="status" aria-live="off">{`Picture ${index + 1}`}</p>
        ) : (
          <div className="sb-progress" role="img" aria-label={`Picture ${index + 1} of ${total}`}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={i < index || (i === index && phase === 'feedback') ? 'on' : i === index ? 'now' : ''} />
            ))}
          </div>
        )}
        {readAloud && (
          <button type="button" className="sb-chip" aria-pressed={readAloud.on} aria-label={`Reading out loud: ${readAloud.on ? 'on' : 'off'}`} onClick={() => readAloud.onChange(!readAloud.on)}>
            <span aria-hidden="true">{readAloud.on ? '🔊' : '🔇'}</span>
            <span className="sb-chip__more" aria-hidden="true"> Read to me</span>
          </button>
        )}
      </div>

      <h1 ref={heading} tabIndex={-1} className={`sb-prompt${intro && phase === 'answer' ? ' sb-prompt--long' : ''}`}>
        {title}
      </h1>
      <div className={`sb-stage${phase === 'feedback' && result?.correct ? ' sb-stage--right' : ''}`}>
        <div className="sb-board">
          {showing ? <PictureSvg picture={trial.picture} mode={mode} ghosts={gap && phase === 'feedback'} tintEmpty={gap} label={label} /> : <BlankPicture label={label} />}
        </div>
        {phase === 'feedback' && result?.correct && (
          <div className="sb-petals" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ '--sb-i': i } as CSSProperties} />
            ))}
          </div>
        )}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {phase === 'answer'
          ? staticPicture
            ? `The picture is staying on the screen. ${trial.ask !== 'count' ? question : one ? 'Look carefully. How many?' : 'Look for the groups. How many?'}`
            : `The picture has gone. ${gap ? 'How many empty squares?' : trial.ask === 'count' ? 'How many?' : question}`
          : phase === 'feedback'
            ? feedback
            : ''}
      </div>

      {phase === 'feedback' ? (
        <div className="sb-after">
          <div className={`sb-feedback${result?.correct ? ' sb-feedback--right' : ''}`}>
            <Friend happy={result?.correct ?? false} />
            <p>{feedback}</p>
          </div>
          <button ref={nextButton} type="button" className="sb-go" data-key="enter" onClick={advance}>
            {last ? 'Finish' : 'Next'}
          </button>
        </div>
      ) : (
        <>
          <div ref={choicesBox} className={`sb-choices sb-choices--${trial.ask}`} role="group" aria-label="Answers">
            {trial.choices.map((c, i) => (
              <button
                key={c}
                type="button"
                className={c === tried ? 'sb-choice sb-wobble' : 'sb-choice'}
                aria-label={trial.ask === 'match' ? `Card ${i + 1}` : undefined}
                disabled={phase !== 'answer' || locked || c === tried}
                onClick={() => choose(c)}
              >
                <ChoiceFace trial={trial} value={c} index={i} hidden={phase !== 'answer'} />
              </button>
            ))}
          </div>
          {phase === 'answer' && peekAllowed && !peeked && !staticPicture && tried === null && (
            <button
              type="button"
              className="sb-btn"
              onClick={() => {
                setPeeked(true);
                setPhase('peek');
              }}
            >
              Peek again
            </button>
          )}
        </>
      )}
    </section>
  );
}
