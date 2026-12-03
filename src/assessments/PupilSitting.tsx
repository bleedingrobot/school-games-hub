/**
 * A pupil doing a maths assessment (/assessment/:sitting; docs/ASSESSMENTS-PLAN.md stage 2). They get here by typing the
 * teacher's code in the Lobby's code box. One part at a time, with its question's words and picture above it: typed
 * boxes, multiple choice as pop-up question cards, and paper parts with a "Do this one on your paper sheet" card. Back
 * and Next, answers save as they are typed, and coming back carries on. No right or wrong, no timer, no rewards. At the
 * end: a check screen listing anything blank, then the list of paper questions to hand in.
 *
 * Fills the window (game guide rule) and is made for iPads and Chromebooks.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { getAssessment, modeIn, partLabel, tableBoxIds, type PartRef, type Selection } from '../../shared/assessments';
import { blankParts, isChoiceCard, paperParts, partDone, shuffledOptions, sittingParts, type PartAnswer } from '../../shared/assessments/sitting';
import type { AnswerBox, Assessment, Part, PartMode } from '../../shared/assessments/types';
import { useAuth } from '../auth/AuthContext';
import { pollEvery } from '../lib/calls';
import { fetchMine, handIn, saveAnswer, type PupilState, type SaveResult } from './data';
import { Diagram } from './diagrams';
import { TableView, tableHasBoxes } from './parts';
import './assessments.css';
import './sitting.css';

/** How long after the last key press an answer saves. */
const SAVE_AFTER_MS = 700;
/** A quiet "I'm still here" (and "has the teacher ended it?") while nothing is being typed. */
const HEARTBEAT_MS = 30_000;

type Screen = { kind: 'start' } | { kind: 'part'; index: number } | { kind: 'check' } | { kind: 'done' };
type SaveState = 'saved' | 'saving' | 'waiting' | 'offline';

const NUMBERISH = new Set(['number', 'decimal', 'money', 'percent']);

export function PupilSitting() {
  const params = useParams<{ sitting: string }>();
  const sittingId = Number(params.sitting);
  const { profile } = useAuth();
  const [state, setState] = useState<PupilState | null | 'loading' | 'failed'>('loading');
  const [answers, setAnswers] = useState<Record<string, PartAnswer>>({});
  const [screen, setScreen] = useState<Screen>({ kind: 'start' });
  const [save, setSave] = useState<SaveState>('saved');
  const [closed, setClosed] = useState(false);
  const [handingIn, setHandingIn] = useState(false);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    if (!Number.isSafeInteger(sittingId) || sittingId <= 0) {
      setState(null);
      return;
    }
    let current = true;
    fetchMine(sittingId)
      .then((s) => {
        if (!current) return;
        setState(s);
        if (!s) return;
        setAnswers(s.answers);
        setClosed(!s.open);
        if (s.handedIn) setScreen({ kind: 'done' });
      })
      .catch(() => current && setState('failed'));
    return () => {
      current = false;
    };
  }, [sittingId]);

  const loaded = state && typeof state === 'object' ? state : null;
  const assessment = loaded ? getAssessment(loaded.assessment) : undefined;
  const selection: Selection = useMemo(() => ({ chosen: new Set(loaded?.chosen ?? []), modes: loaded?.modes ?? {} }), [loaded]);
  const parts = useMemo(() => (assessment ? sittingParts(assessment, selection) : []), [assessment, selection]);

  // Pick up where they were.
  const resumed = useRef(false);
  useEffect(() => {
    if (!loaded || resumed.current || loaded.handedIn || !parts.length) return;
    resumed.current = true;
    const at = loaded.atPart ? parts.findIndex((r) => r.part.id === loaded.atPart) : -1;
    if (at >= 0) setScreen({ kind: 'part', index: at });
  }, [loaded, parts]);

  // ---- Saving: each part's newest answer waits here until the database has it. ----
  const pending = useRef(new Map<string, PartAnswer | null>());
  const timer = useRef<number | undefined>(undefined);
  const atPart = useRef<string | null>(null);
  const flushing = useRef(false);

  const react = useCallback((r: SaveResult) => {
    if (r === 'closed') setClosed(true);
    if (r === 'handed-in') setScreen({ kind: 'done' });
  }, []);

  const flush = useCallback(async () => {
    if (flushing.current || !loaded) return;
    flushing.current = true;
    try {
      while (pending.current.size) {
        const [part, answer] = pending.current.entries().next().value as [string, PartAnswer | null];
        setSave('saving');
        let r: SaveResult;
        try {
          r = await saveAnswer(loaded.id, part, answer, atPart.current);
        } catch {
          setSave('offline');
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => void flush(), 5000);
          return;
        }
        // Only forget it if nothing newer was typed meanwhile.
        if (pending.current.get(part) === answer) pending.current.delete(part);
        if (r !== 'ok') {
          pending.current.clear();
          react(r);
          break;
        }
      }
      setSave('saved');
    } finally {
      flushing.current = false;
    }
  }, [loaded, react]);

  const queue = useCallback(
    (partId: string, answer: PartAnswer | null, now: boolean) => {
      pending.current.set(partId, answer);
      setSave('waiting');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void flush(), now ? 0 : SAVE_AFTER_MS);
    },
    [flush],
  );

  const setAnswer = (part: Part, next: PartAnswer, now = false) => {
    if (closed) return;
    const empty = !next.paper && !Object.values(next.boxes ?? {}).some((v) => v.trim() !== '');
    setAnswers((old) => {
      const copy = { ...old };
      if (empty) delete copy[part.id];
      else copy[part.id] = next;
      return copy;
    });
    queue(part.id, empty ? null : next, now);
  };

  // Where the pupil is, for the teacher's screen; and a heartbeat that also notices the teacher ending it.
  const current = screen.kind === 'part' ? parts[screen.index]?.part.id ?? null : null;
  useEffect(() => {
    if (!loaded || !current) return;
    atPart.current = current;
    void saveAnswer(loaded.id, null, null, current).then(react, () => undefined);
  }, [loaded, current, react]);
  useEffect(() => {
    if (!loaded || closed || screen.kind === 'done') return;
    // On pollEvery (src/lib/calls.ts): the next beat waits for the last one's answer, and rests longer after a failure.
    return pollEvery(HEARTBEAT_MS, async () => {
      if (pending.current.size) return;
      react(await saveAnswer(loaded.id, null, null, atPart.current));
    }, { now: false, onlyWhenShowing: false });
  }, [loaded, closed, screen.kind, react]);
  // Leaving the tab (iPad home button, Chromebook lid): save now.
  useEffect(() => {
    const now = () => {
      if (document.visibilityState === 'hidden' && pending.current.size) void flush();
    };
    document.addEventListener('visibilitychange', now);
    return () => document.removeEventListener('visibilitychange', now);
  }, [flush]);

  const go = (next: Screen) => {
    if (pending.current.size) void flush();
    setScreen(next);
    window.scrollTo?.(0, 0);
  };

  const finish = async () => {
    if (!loaded) return;
    setHandingIn(true);
    setProblem('');
    try {
      await flush();
      if (pending.current.size) throw new Error('unsaved');
      const r = await handIn(loaded.id);
      if (r === 'closed') setClosed(true);
      else setScreen({ kind: 'done' });
    } catch {
      setProblem('That didn’t go through. Check you are online, then try again.');
    } finally {
      setHandingIn(false);
    }
  };

  // ---- Screens ----
  if (state === 'loading') return <Window><p className="asit-note" role="status">Loading…</p></Window>;
  if (state === 'failed')
    return (
      <Window>
        <div className="asit-card asit-card--centre">
          <h1>That didn’t load</h1>
          <p>Check you are online, then try again. Your answers are kept.</p>
          <button type="button" className="asit-btn asit-btn--go" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </Window>
    );
  if (!loaded || !assessment)
    return (
      <Window>
        <div className="asit-card asit-card--centre">
          <h1>Join with the code</h1>
          <p>Go to the Lobby and type the code on your teacher’s screen.</p>
          <Link className="asit-btn asit-btn--go" to="/lobby">
            Go to the Lobby
          </Link>
        </div>
      </Window>
    );

  const total = parts.length;
  const done = parts.filter(({ part }) => partDone(part, modeIn(selection, part), answers[part.id])).length;

  if (screen.kind === 'done' || (closed && screen.kind !== 'start')) {
    return (
      <Window title={assessment.title}>
        <HandInList parts={paperParts(parts, selection)} closed={closed && screen.kind !== 'done'} />
      </Window>
    );
  }

  if (screen.kind === 'start') {
    return (
      <Window title={assessment.title}>
        <div className="asit-card asit-card--centre">
          <h1>{assessment.title}</h1>
          {profile?.display_name && <p className="asit-who">{profile.display_name}</p>}
          <p className="asit-lead">{assessment.instructions}</p>
          <ul className="asit-rules">
            <li>There is no timer. Take your time and do your best.</li>
            <li>Your answers save as you go. You can go back and change them.</li>
          </ul>
          {closed ? (
            <p className="asit-closed">Your teacher has ended this assessment.</p>
          ) : (
            <button type="button" className="asit-btn asit-btn--go" onClick={() => go({ kind: 'part', index: 0 })}>
              {done > 0 ? 'Carry on' : 'Start'}
            </button>
          )}
        </div>
      </Window>
    );
  }

  if (screen.kind === 'check') {
    const blanks = blankParts(parts, selection, answers);
    return (
      <Window title={assessment.title} save={save}>
        <div className="asit-card">
          <h1>Check your answers</h1>
          {blanks.length === 0 ? (
            <p className="asit-lead">You have answered every question. Well done for checking!</p>
          ) : (
            <>
              <p className="asit-lead">
                {blanks.length === 1 ? 'This one is' : `These ${blanks.length} are`} still blank. Tap one to go back to it, or hand in anyway.
              </p>
              <ul className="asit-blanks">
                {blanks.map(({ question, part }) => (
                  <li key={part.id}>
                    <button type="button" className="asit-btn asit-btn--light" onClick={() => go({ kind: 'part', index: parts.findIndex((r) => r.part.id === part.id) })}>
                      {partLabel(question, part)}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {problem && <p className="asit-problem" role="alert">{problem}</p>}
          <div className="asit-nav">
            <button type="button" className="asit-btn asit-btn--light" onClick={() => go({ kind: 'part', index: total - 1 })}>
              ← Back
            </button>
            <button type="button" className="asit-btn asit-btn--go" disabled={handingIn} onClick={() => void finish()}>
              {handingIn ? 'Handing in…' : 'Hand in'}
            </button>
          </div>
        </div>
      </Window>
    );
  }

  const index = Math.min(screen.index, total - 1);
  const ref = parts[index];
  if (!ref) return null;
  return (
    <Window title={assessment.title} save={save} progress={{ at: index + 1, total, done }}>
      <PartScreen
        key={ref.part.id}
        assessment={assessment}
        pupil={profile?.id ?? ''}
        sitting={loaded.id}
        refPart={ref}
        mode={modeIn(selection, ref.part)}
        answer={answers[ref.part.id]}
        onAnswer={(next, now) => setAnswer(ref.part, next, now)}
      />
      <div className="asit-nav">
        <button type="button" className="asit-btn asit-btn--light" disabled={index === 0} onClick={() => go({ kind: 'part', index: index - 1 })}>
          ← Back
        </button>
        {index < total - 1 ? (
          <button type="button" className="asit-btn asit-btn--go" onClick={() => go({ kind: 'part', index: index + 1 })}>
            Next →
          </button>
        ) : (
          <button type="button" className="asit-btn asit-btn--go" onClick={() => go({ kind: 'check' })}>
            Finish →
          </button>
        )}
      </div>
    </Window>
  );
}

function Window({ title, save, progress, children }: { title?: string; save?: SaveState; progress?: { at: number; total: number; done: number }; children: ReactNode }) {
  // The hub page behind doesn't scroll while the assessment covers it.
  useEffect(() => {
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = was;
    };
  }, []);
  return (
    <div className="asit-window">
      {title && (
        <header className="asit-top">
          <span className="asit-top__title">{title}</span>
          {progress && (
            <span className="asit-top__where">
              {progress.at} of {progress.total}
            </span>
          )}
          {save && <SaveNote save={save} />}
        </header>
      )}
      {progress && (
        <div className="asit-bar" aria-hidden="true">
          <span style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }} />
        </div>
      )}
      <main className="asit-main">{children}</main>
    </div>
  );
}

function SaveNote({ save }: { save: SaveState }) {
  const words: Record<SaveState, string> = { saved: 'Saved ✓', saving: 'Saving…', waiting: 'Saving…', offline: 'Not saved yet: check you are online' };
  return (
    <span className={`asit-save asit-save--${save}`} role="status">
      {words[save]}
    </span>
  );
}

function PartScreen({
  assessment,
  pupil,
  sitting,
  refPart,
  mode,
  answer,
  onAnswer,
}: {
  assessment: Assessment;
  pupil: string;
  sitting: number;
  refPart: PartRef;
  mode: PartMode;
  answer: PartAnswer | undefined;
  onAnswer: (next: PartAnswer, now: boolean) => void;
}) {
  const { question, part } = refPart;
  const label = partLabel(question, part);
  const inTable = new Set(question.table ? tableBoxIds(question) : []);
  const mine = new Set(part.boxes.map((b) => b.id));
  const value = (id: string) => answer?.boxes?.[id] ?? '';
  const setBox = (id: string, text: string, now = false) => onAnswer({ boxes: { ...(answer?.boxes ?? {}), [id]: text.slice(0, 300) } }, now);
  const [card, setCard] = useState<AnswerBox | null>(null);

  // A part that is one multiple-choice question opens its card straight away, the first time.
  const cards = mode === 'paper' ? [] : part.boxes.filter((b) => isChoiceCard(b, mode));
  useEffect(() => {
    if (cards.length === 1 && part.boxes.length === 1 && !value(cards[0].id)) setCard(cards[0]);
    // Only when the part first shows (the screen is keyed by part).
  }, []);

  const firstTyped = mode === 'paper' ? undefined : part.boxes.find((b) => !isChoiceCard(b, mode))?.id;
  const boxInput = (b: AnswerBox) =>
    isChoiceCard(b, mode) ? (
      <button type="button" className={`asit-pick${value(b.id) ? ' asit-pick--set' : ''}`} onClick={() => setCard(b)}>
        {value(b.id) ? <OptionFace box={b} text={value(b.id)} /> : 'Tap to choose'}
      </button>
    ) : b.kind === 'text' ? (
      <textarea
        className="asit-text"
        rows={3}
        autoFocus={b.id === firstTyped}
        value={value(b.id)}
        aria-label={b.label ?? `${label} answer`}
        onChange={(e) => setBox(b.id, e.target.value)}
      />
    ) : (
      <input
        className="asit-input"
        type="text"
        inputMode={NUMBERISH.has(b.kind) ? 'decimal' : 'text'}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        autoFocus={b.id === firstTyped}
        value={value(b.id)}
        aria-label={b.label ?? `${label} answer`}
        onChange={(e) => setBox(b.id, e.target.value)}
      />
    );

  const extraTable = question.table && !tableHasBoxes(question.table) ? question.table : null;
  const myTable = question.table && tableHasBoxes(question.table) && part.boxes.some((b) => inTable.has(b.id)) ? question.table : null;

  return (
    <article className="asit-card asit-part">
      <h1 className="asit-part__label">{label}</h1>
      {question.stem && <p className="asit-stem">{question.stem}</p>}
      {extraTable && <TableView question={question} table={extraTable} fill={() => ''} />}
      {question.diagrams?.map((d, i) => <Diagram key={i} diagram={d} />)}
      {/* The table with gaps: this part's gaps are boxes to type in; other parts' gaps stay empty. */}
      {question.table && tableHasBoxes(question.table) && !myTable && mode !== 'paper' && <TableView question={question} table={question.table} fill={() => ''} />}
      <p className="asit-text-q">
        {part.letter && <strong>({part.letter}) </strong>}
        {mode === 'paper' ? (part.paperText ?? part.text) : part.text}
      </p>
      {part.diagram && <Diagram diagram={part.diagram} />}

      {mode === 'paper' ? (
        <div className="asit-paper">
          <p className="asit-paper__say">Do this one on your paper sheet, {label}.</p>
          <button
            type="button"
            className={`asit-btn ${answer?.paper ? 'asit-btn--done' : 'asit-btn--go'}`}
            aria-pressed={answer?.paper === true}
            onClick={() => onAnswer(answer?.paper ? {} : { paper: true }, true)}
          >
            {answer?.paper ? 'Done on paper ✓' : 'Done on paper'}
          </button>
        </div>
      ) : (
        <>
          {myTable && (
            <TableView question={question} table={myTable} fill={(id) => (mine.has(id) ? boxInput(part.boxes.find((b) => b.id === id)!) : '')} />
          )}
          <ul className="asit-boxes">
            {part.boxes
              .filter((b) => !(myTable && inTable.has(b.id)))
              .map((b) => (
                <li key={b.id} className="asit-box">
                  {(b.label || part.boxes.length > 1) && <span className="asit-box__label">{b.label ?? b.id}</span>}
                  {boxInput(b)}
                  {b.unit && !isChoiceCard(b, mode) && <span className="asit-box__unit">{b.unit}</span>}
                </li>
              ))}
          </ul>
        </>
      )}

      {card && (
        <ChoiceCard
          box={card}
          title={part.boxes.length > 1 ? (card.label ?? card.id) : label}
          seed={`${pupil}:${sitting}:${part.id}:${card.id}`}
          picked={value(card.id)}
          onPick={(text) => {
            setBox(card.id, text, true);
            setCard(null);
          }}
          onClose={() => setCard(null)}
        />
      )}
      <span className="asit-sr">{assessment.title}</span>
    </article>
  );
}

/** What a picked option looks like on the part (its picture too, for the shaded shapes). */
function OptionFace({ box, text }: { box: AnswerBox; text: string }) {
  const option = box.options?.find((o) => o.text === text);
  return (
    <span className="asit-face">
      {option?.diagram && <Diagram diagram={option.diagram} />}
      <span>{text}</span>
    </span>
  );
}

/**
 * The pop-up question card for multiple choice (James prefers these): big buttons, shuffled for this pupil, keys 1 to 4.
 * Picking closes it; nothing says right or wrong.
 */
function ChoiceCard({ box, title, seed, picked, onPick, onClose }: { box: AnswerBox; title: string; seed: string; picked: string; onPick: (text: string) => void; onClose: () => void }) {
  const options = useMemo(() => shuffledOptions(box.options ?? [], seed), [box, seed]);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= options.length) onPick(options[n - 1].text);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [options, onPick, onClose]);
  return (
    <div className="asit-modal" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="asit-modal__card" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p className="asit-modal__ask">Choose one.</p>
        <div className={`asit-options${options.some((o) => o.diagram) ? ' asit-options--pics' : ''}`}>
          {options.map((o, i) => (
            <button
              key={o.text}
              ref={i === 0 ? first : undefined}
              type="button"
              className={`asit-option${picked === o.text ? ' asit-option--picked' : ''}`}
              aria-pressed={picked === o.text}
              onClick={() => onPick(o.text)}
            >
              <span className="asit-option__key" aria-hidden="true">
                {i + 1}
              </span>
              {o.diagram && <Diagram diagram={o.diagram} />}
              <span className="asit-option__text">{o.text}</span>
            </button>
          ))}
        </div>
        <button type="button" className="asit-btn asit-btn--light asit-modal__close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

/** The last screen: every paper question to hand in. */
function HandInList({ parts, closed }: { parts: PartRef[]; closed: boolean }) {
  return (
    <div className="asit-card asit-card--centre">
      <h1>{closed ? 'Your teacher has ended the assessment' : 'All handed in!'}</h1>
      <p className="asit-lead">{closed ? 'Your answers were saved.' : 'Thank you. Your answers are with your teacher.'}</p>
      {parts.length > 0 ? (
        <>
          <p className="asit-lead">
            <strong>Hand your paper sheet to your teacher.</strong> Check it has your name and these {parts.length === 1 ? 'question' : `${parts.length} questions`}:
          </p>
          <ul className="asit-handin">
            {parts.map(({ question, part }) => (
              <li key={part.id}>{partLabel(question, part)}</li>
            ))}
          </ul>
        </>
      ) : (
        <p className="asit-lead">There was no paper sheet this time.</p>
      )}
      <p>
        <Link className="asit-btn asit-btn--light" to="/">
          Back to the hub
        </Link>
      </p>
    </div>
  );
}
