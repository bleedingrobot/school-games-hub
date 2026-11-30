/**
 * Marking a maths assessment (Maths > Assessments ?mark=<sitting>; docs/ASSESSMENTS-PLAN.md stage 3). Fills the window.
 *
 * The app marks what it can (shared/assessments/marking.ts) as soon as this screen loads the answers, and keeps its marks
 * and the misconceptions it found. The teacher marks by question across the class (fastest) or by child: each card shows
 * the pupil's answer, the key's answer and the marking notes, flags a known misconception, and has the four marks. A part
 * the app can't mark (teacher-marked, paper, a rule it can't check) shows "Waiting for teacher marking", never wrong. Any
 * app mark can be changed; "Use the app's mark" takes the change back. Paper parts are marked here from the sheets.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getAssessment, modeIn, partLabel, type PartRef, type Selection } from '../../shared/assessments';
import { finalMark, MARK_LABEL, MARKS, markPupil, tally, type AutoMark, type Mark, type PartResult } from '../../shared/assessments/marking';
import { isChoiceCard, sittingParts, type PartAnswer } from '../../shared/assessments/sitting';
import type { Part, PartMode } from '../../shared/assessments/types';
import { fetchReview, recordAutoMarks, setTeacherMark, type Review } from './data';
import { Diagram } from './diagrams';
import { boxAnswer, ModeBadge } from './parts';
import './marking.css';

type View = 'question' | 'child';
type Pupil = Review['pupils'][number];

export function MarkingScreen({ sitting, onBack }: { sitting: number; onBack: () => void }) {
  const [review, setReview] = useState<Review | null>(null);
  const [problem, setProblem] = useState('');
  const [teacher, setTeacher] = useState<Record<string, Record<string, Mark | null>>>({});
  const [view, setView] = useState<View>('question');
  const [at, setAt] = useState<string | null>(null);
  const [onlyWaiting, setOnlyWaiting] = useState(false);
  const [note, setNote] = useState('');

  // The window covers the hub; the page behind doesn't scroll.
  useEffect(() => {
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = was;
    };
  }, []);

  useEffect(() => {
    let live = true;
    fetchReview(sitting).then(
      (r) => {
        if (!live) return;
        setReview(r);
        const t: Record<string, Record<string, Mark | null>> = {};
        for (const [pupil, parts] of Object.entries(r.marks)) for (const [part, m] of Object.entries(parts)) if (m.mark) (t[pupil] ??= {})[part] = m.mark;
        setTeacher(t);
      },
      (e) => live && setProblem(e instanceof Error ? e.message : 'We couldn’t load the answers.'),
    );
    return () => {
      live = false;
    };
  }, [sitting]);

  const assessment = review ? getAssessment(review.assessment) : undefined;
  const selection: Selection = useMemo(() => ({ chosen: new Set(review?.chosen ?? []), modes: review?.modes ?? {} }), [review]);
  const parts = useMemo(() => (assessment ? sittingParts(assessment, selection) : []), [assessment, selection]);
  // The app's marks, worked out from the answers each time (fixed rules, so the same every time).
  const results = useMemo(() => {
    const out: Record<string, Record<string, PartResult>> = {};
    if (review) for (const p of review.pupils) out[p.id] = markPupil(parts, selection, review.answers[p.id] ?? {});
    return out;
  }, [review, parts, selection]);

  // Keep the app's marks and misconceptions, for the reports: only the ones that changed since last time.
  useEffect(() => {
    if (!review) return;
    const rows = review.pupils.flatMap((p) =>
      parts.flatMap(({ part }) => {
        const r = results[p.id]?.[part.id];
        const stored = review.marks[p.id]?.[part.id];
        if (!r || (stored && stored.auto === r.auto && JSON.stringify(stored.flags) === JSON.stringify(r.flags))) return [];
        return [{ pupil: p.id, part: part.id, auto: r.auto, flags: r.flags }];
      }),
    );
    recordAutoMarks(review.id, rows).catch(() => setNote('The app’s marks couldn’t be saved just now; they show here anyway.'));
  }, [review, parts, results]);

  const markOf = useCallback(
    (pupil: string, part: string): AutoMark => finalMark(results[pupil]?.[part]?.auto ?? 'not-answered', teacher[pupil]?.[part] ?? undefined),
    [results, teacher],
  );

  const set = async (pupil: string, part: string, mark: Mark | null) => {
    const before = teacher[pupil]?.[part] ?? null;
    setTeacher((t) => ({ ...t, [pupil]: { ...(t[pupil] ?? {}), [part]: mark } }));
    try {
      await setTeacherMark(sitting, pupil, part, mark);
      setNote('');
    } catch (e) {
      setTeacher((t) => ({ ...t, [pupil]: { ...(t[pupil] ?? {}), [part]: before } }));
      setNote(e instanceof Error ? e.message : 'That mark wasn’t saved. Try again.');
    }
  };

  if (!review || !assessment) {
    return (
      <div className="amark">
        <header className="amark__top">
          <button type="button" className="amark__back" onClick={onBack}>
            ← Back
          </button>
          <span className="amark__title">Marking</span>
        </header>
        <p className="amark__empty" role={problem ? 'alert' : 'status'}>
          {problem || 'Loading the answers…'}
        </p>
      </div>
    );
  }

  const waitingAll = review.pupils.reduce((n, p) => n + parts.filter(({ part }) => markOf(p.id, part.id) === 'waiting').length, 0);
  const current =
    view === 'question'
      ? (parts.find((r) => r.part.id === at) ?? parts[0])
      : undefined;
  const child = view === 'child' ? (review.pupils.find((p) => p.id === at) ?? review.pupils[0]) : undefined;
  const pickView = (v: View) => {
    setView(v);
    setAt(null);
  };

  return (
    <div className="amark">
      <header className="amark__top">
        <button type="button" className="amark__back" onClick={onBack}>
          ← Back
        </button>
        <span className="amark__title">Marking: {assessment.title}</span>
        <div className="amark__views" role="tablist" aria-label="Mark by">
          <button type="button" role="tab" aria-selected={view === 'question'} className={view === 'question' ? 'amark__view amark__view--on' : 'amark__view'} onClick={() => pickView('question')}>
            By question
          </button>
          <button type="button" role="tab" aria-selected={view === 'child'} className={view === 'child' ? 'amark__view amark__view--on' : 'amark__view'} onClick={() => pickView('child')}>
            By child
          </button>
        </div>
        <label className="amark__only">
          <input type="checkbox" checked={onlyWaiting} onChange={(e) => setOnlyWaiting(e.target.checked)} /> Only ones to mark
        </label>
        <span className="amark__left">{waitingAll === 0 ? 'All marked ✓' : `${waitingAll} to mark`}</span>
      </header>
      {note && (
        <p className="amark__note" role="alert">
          {note}
        </p>
      )}
      {review.pupils.length === 0 ? (
        <p className="amark__empty">Nobody joined this assessment, so there is nothing to mark.</p>
      ) : (
        <div className="amark__body">
          <nav className="amark__side" aria-label={view === 'question' ? 'Parts' : 'Pupils'}>
            {view === 'question'
              ? parts.map(({ question, part }) => {
                  const marks = review.pupils.map((p) => markOf(p.id, part.id));
                  const t = tally(marks);
                  if (onlyWaiting && t.waiting === 0) return null;
                  return (
                    <button key={part.id} type="button" className={`amark__item${current?.part.id === part.id ? ' amark__item--on' : ''}`} onClick={() => setAt(part.id)}>
                      <span className="amark__item-name">{partLabel(question, part)}</span>
                      <ModeBadge mode={modeIn(selection, part)} quiet />
                      <Tally t={t} />
                    </button>
                  );
                })
              : review.pupils.map((p) => {
                  const t = tally(parts.map(({ part }) => markOf(p.id, part.id)));
                  if (onlyWaiting && t.waiting === 0) return null;
                  return (
                    <button key={p.id} type="button" className={`amark__item${child?.id === p.id ? ' amark__item--on' : ''}`} onClick={() => setAt(p.id)}>
                      <span className="amark__item-name">{p.realName || p.name}</span>
                      {p.realName && <small>{p.name}</small>}
                      <Tally t={t} />
                    </button>
                  );
                })}
          </nav>
          <main className="amark__main">
            {current && (
              <>
                <QuestionHead refPart={current} mode={modeIn(selection, current.part)} />
                {review.pupils
                  .filter((p) => !onlyWaiting || markOf(p.id, current.part.id) === 'waiting')
                  .map((p) => (
                    <AnswerCard
                      key={p.id}
                      title={<PupilName pupil={p} />}
                      part={current.part}
                      mode={modeIn(selection, current.part)}
                      answer={review.answers[p.id]?.[current.part.id]}
                      result={results[p.id]?.[current.part.id]}
                      teacher={teacher[p.id]?.[current.part.id] ?? null}
                      onMark={(m) => void set(p.id, current.part.id, m)}
                    />
                  ))}
              </>
            )}
            {child && (
              <>
                <h2 className="amark__child">
                  <PupilName pupil={child} /> {child.handedInAt ? <span className="amark__handed">Handed in</span> : <span className="amark__handed amark__handed--no">Didn’t hand in</span>}
                </h2>
                {parts
                  .filter(({ part }) => !onlyWaiting || markOf(child.id, part.id) === 'waiting')
                  .map((ref) => (
                    <AnswerCard
                      key={ref.part.id}
                      title={
                        <span>
                          {partLabel(ref.question, ref.part)} <ModeBadge mode={modeIn(selection, ref.part)} quiet />
                        </span>
                      }
                      refPart={ref}
                      part={ref.part}
                      mode={modeIn(selection, ref.part)}
                      answer={review.answers[child.id]?.[ref.part.id]}
                      result={results[child.id]?.[ref.part.id]}
                      teacher={teacher[child.id]?.[ref.part.id] ?? null}
                      onMark={(m) => void set(child.id, ref.part.id, m)}
                    />
                  ))}
              </>
            )}
          </main>
        </div>
      )}
    </div>
  );
}

function PupilName({ pupil }: { pupil: Pupil }) {
  return (
    <span className="amark__pupil">
      <strong>{pupil.realName || pupil.name}</strong>
      {pupil.realName && <small>{pupil.name}</small>}
    </span>
  );
}

function Tally({ t }: { t: Record<AutoMark, number> }) {
  return (
    <span className="amark__tally" aria-label={`${t.correct} correct, ${t.partly} partly, ${t['not-yet']} not yet, ${t['not-answered']} not answered, ${t.waiting} to mark`}>
      <span className="amark__dot amark__dot--correct">{t.correct}</span>
      <span className="amark__dot amark__dot--partly">{t.partly}</span>
      <span className="amark__dot amark__dot--not-yet">{t['not-yet']}</span>
      <span className="amark__dot amark__dot--not-answered">{t['not-answered']}</span>
      {t.waiting > 0 && <span className="amark__dot amark__dot--waiting">{t.waiting} to mark</span>}
    </span>
  );
}

/** The question, its picture, the key and the marking notes, above the class's answers. */
function QuestionHead({ refPart, mode }: { refPart: PartRef; mode: PartMode }) {
  const { question, part } = refPart;
  return (
    <section className="amark__q">
      <h2>
        {partLabel(question, part)} <ModeBadge mode={mode} /> <span className="amark__marker">{question.marker}</span>
      </h2>
      {question.stem && <p>{question.stem}</p>}
      {question.diagrams?.map((d, i) => <Diagram key={i} diagram={d} />)}
      <p className="amark__q-text">
        {part.letter && <strong>({part.letter}) </strong>}
        {mode === 'paper' ? (part.paperText ?? part.text) : part.text}
      </p>
      {part.diagram && <Diagram diagram={part.diagram} />}
      <KeyAndNotes part={part} />
    </section>
  );
}

function KeyAndNotes({ part }: { part: Part }) {
  return (
    <>
      <p className="amark__key">
        <span>Key:</span> {part.key}
      </p>
      {part.check && (
        <p className="amark__key">
          <span>Marked by rule:</span>{' '}
          {part.check.kind === 'sequence' ? `each number is ${part.check.step} more than the one before` : `length + width = ${part.check.halfPerimeter}, not ${part.check.not.join(' × ')}, area = length × width`}
        </p>
      )}
      {part.notes && (
        <p className="amark__notes">
          <span>Marking notes:</span> {part.notes}
        </p>
      )}
    </>
  );
}

const ICON: Record<string, string> = { right: '✓', wrong: '✗', blank: '–', unsure: '?' };

function AnswerCard({
  title,
  refPart,
  part,
  mode,
  answer,
  result,
  teacher,
  onMark,
}: {
  title: ReactNode;
  refPart?: PartRef;
  part: Part;
  mode: PartMode;
  answer: PartAnswer | undefined;
  result: PartResult | undefined;
  teacher: Mark | null;
  onMark: (m: Mark | null) => void;
}) {
  const auto = result?.auto ?? 'not-answered';
  const final = finalMark(auto, teacher ?? undefined);
  return (
    <article className={`amark__card amark__card--${final}`}>
      <header className="amark__card-head">
        {title}
        <span className={`amark__final amark__final--${final}`}>{MARK_LABEL[final]}</span>
      </header>
      {refPart && (
        <div className="amark__card-q">
          <p>
            {part.letter && <strong>({part.letter}) </strong>}
            {mode === 'paper' ? (part.paperText ?? part.text) : part.text}
          </p>
          <KeyAndNotes part={part} />
        </div>
      )}
      {mode === 'paper' ? (
        <p className="amark__paper">{answer?.paper ? 'Done on paper ✓: mark it from the sheet.' : 'Not ticked as done on paper: check the sheet.'}</p>
      ) : (
        <ul className="amark__answers">
          {part.boxes.map((b) => {
            const given = answer?.boxes?.[b.id]?.trim() ?? '';
            const r = result?.boxes[b.id] ?? 'blank';
            return (
              <li key={b.id} className={`amark__box amark__box--${r}`}>
                <span className="amark__icon" aria-label={r}>
                  {ICON[r]}
                </span>
                {(b.label || part.boxes.length > 1) && <span className="amark__box-label">{b.label ?? b.id}</span>}
                <span className="amark__given">{given || <em>blank</em>}</span>
                {r === 'wrong' && b.kind !== 'text' && <span className="amark__want">key: {isChoiceCard(b, mode) || b.kind === 'choice' ? (b.options?.find((o) => o.correct)?.text ?? '') : boxAnswer(b)}</span>}
              </li>
            );
          })}
        </ul>
      )}
      {result?.flags.map((f) => (
        <p key={f.box + f.answer} className="amark__flag">
          ⚑ <strong>{f.answer}</strong>: {f.why}
        </p>
      ))}
      <div className="amark__marks" role="group" aria-label="Mark">
        {MARKS.map((m) => (
          <button key={m} type="button" className={`amark__mark amark__mark--${m}${final === m ? ' amark__mark--on' : ''}`} aria-pressed={final === m} onClick={() => onMark(m === auto && !teacher ? null : m)}>
            {MARK_LABEL[m]}
          </button>
        ))}
        {teacher && auto !== 'waiting' && teacher !== auto && (
          <button type="button" className="amark__undo" onClick={() => onMark(null)}>
            Use the app’s mark ({MARK_LABEL[auto]})
          </button>
        )}
        {teacher && auto === 'waiting' && (
          <button type="button" className="amark__undo" onClick={() => onMark(null)}>
            Clear
          </button>
        )}
      </div>
    </article>
  );
}
