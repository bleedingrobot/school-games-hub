/**
 * Maths > Assessments (/teacher/:classId/maths/assessments; docs/ASSESSMENTS-PLAN.md). Stage 1: every part of both
 * assessments with its mode, marker, answer, accepted answers, the misconception each wrong choice catches and the
 * marking notes. Stage 2: the teacher's pick (parts, questions, markers, strands; modes; "leave out" switches; saved
 * choices), the paper sheet made from it, and Start, which runs it live (?run=<sitting>, TeacherRun.tsx).
 *
 * ?a=y5|y6 picks the assessment. ?print=1 opens straight into print mode (the sheet only), ?print=all with every part that
 * can go on paper switched to paper: used to make the sample PDF.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams, useSearchParams } from 'react-router';
import { ASSESSMENTS, allParts, canBePaper, markerInfo, modeIn, modesFor, paperSheetParts, partLabel, strandOf, type Selection } from '../../shared/assessments';
import { effectiveSelection, leftOut, pickSummary, type LeaveOut } from '../../shared/assessments/sitting';
import type { AnswerBox, Assessment, Part, PartMode, Question, Strand } from '../../shared/assessments/types';
import { deletePick, fetchClassMarking, fetchClassSittings, fetchSavedPicks, openSitting, savePick, type MarkingRow, type SavedPick, type SittingRow } from './data';
import { TeacherRun } from './TeacherRun';
import { MarkingScreen } from './MarkingScreen';
import { Diagram } from './diagrams';
import { PaperSheet, PRINT_NOTE } from './PaperSheet';
import { boxAnswer, MODE_LABEL, ModeBadge, TableView } from './parts';
import './assessments.css';

const PRINTING = 'asmt-printing';
const STRANDS: Strand[] = ['Number', 'Algebra', 'Measurement', 'Geometry', 'Statistics', 'Probability'];

function everyPart(a: Assessment): Set<string> {
  return new Set(allParts(a).map((r) => r.part.id));
}

const sittingTime = (iso: string) =>
  new Date(iso).toLocaleString('en-NZ', { weekday: 'short', hour: 'numeric', minute: '2-digit' });

export function AssessmentPreview() {
  const { classId = '' } = useParams<{ classId: string }>();
  const [params, setParams] = useSearchParams();
  const back = () => setParams({ a: params.get('a') ?? 'y5' }, { replace: true });
  const mark = Number(params.get('mark'));
  if (Number.isSafeInteger(mark) && mark > 0) return <MarkingScreen sitting={mark} onBack={back} />;
  const run = Number(params.get('run'));
  if (Number.isSafeInteger(run) && run > 0) {
    return <TeacherRun sitting={run} onBack={back} onMark={() => setParams({ a: params.get('a') ?? 'y5', mark: String(run) })} />;
  }
  return <AssessmentPicker classId={classId} />;
}

const NO_LEAVE: LeaveOut = { marking: false, paper: false };

/**
 * The picker: tick parts, whole questions, markers or strands; switch modes; the two "leave out" switches; the running
 * summary; saved choices; the paper sheet; and Start, which gives the class a join code.
 */
function AssessmentPicker({ classId }: { classId: string }) {
  const [params, setParams] = useSearchParams();
  const assessment = ASSESSMENTS.find((a) => a.id === params.get('a')) ?? ASSESSMENTS[0];
  const printParam = params.get('print');
  const [chosen, setChosen] = useState<Set<string>>(() => everyPart(assessment));
  const [modes, setModes] = useState<Record<string, PartMode>>(() =>
    printParam === 'all' ? Object.fromEntries(allParts(assessment).filter((r) => canBePaper(r.part)).map((r) => [r.part.id, 'paper' as PartMode])) : {},
  );
  const [leave, setLeave] = useState<LeaveOut>(NO_LEAVE);
  // A saved choice for the other year: applied once that year has loaded.
  const waiting = useRef<SavedPick | null>(null);
  const [usingPick, setUsingPick] = useState<SavedPick | null>(null);
  useEffect(() => {
    const pick = waiting.current;
    waiting.current = null;
    if (pick && pick.assessment === assessment.id) {
      setChosen(new Set(pick.chosen));
      setModes(pick.modes);
      setLeave(NO_LEAVE);
      return;
    }
    setChosen(everyPart(assessment));
    setUsingPick(null);
    if (printParam !== 'all') setModes({});
  }, [assessment, printParam]);

  const selection: Selection = useMemo(() => ({ chosen, modes }), [chosen, modes]);
  const effective = useMemo(() => effectiveSelection(assessment, selection, leave), [assessment, selection, leave]);
  const sheet = useMemo(() => paperSheetParts(assessment, effective), [assessment, effective]);
  const summary = useMemo(() => pickSummary(assessment, effective), [assessment, effective]);

  // Print mode: only the sheet prints (see assessments.css).
  useEffect(() => {
    if (!printParam) return;
    document.body.classList.add(PRINTING);
    return () => document.body.classList.remove(PRINTING);
  }, [printParam]);
  const print = () => {
    document.body.classList.add(PRINTING);
    const done = () => {
      document.body.classList.remove(PRINTING);
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  };

  const toggle = (ids: string[], on: boolean) =>
    setChosen((old) => {
      const next = new Set(old);
      for (const id of ids) if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const setMode = (part: Part, mode: PartMode) => setModes((old) => ({ ...old, [part.id]: mode }));

  // Each marker's questions, answers and notes start folded: open, they made a very long page.
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const openMarker = (id: string) =>
    setOpened((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // ---- Saved choices ----
  const [saved, setSaved] = useState<SavedPick[] | null>(null);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const loadSaved = useCallback(() => {
    fetchSavedPicks().then(setSaved, () => setSaved([]));
  }, []);
  useEffect(loadSaved, [loadSaved]);
  const pickNow = (): Omit<SavedPick, 'id'> => ({
    assessment: assessment.id,
    name: name.trim(),
    chosen: [...effective.chosen],
    modes: { ...(effective.modes ?? {}) },
  });
  const use = (pick: SavedPick) => {
    setUsingPick(pick);
    setName(pick.name);
    setNote(`Using “${pick.name}”.`);
    if (pick.assessment === assessment.id) {
      setChosen(new Set(pick.chosen));
      setModes(pick.modes);
      setLeave(NO_LEAVE);
    } else {
      waiting.current = pick;
      setParams({ a: pick.assessment }, { replace: true });
    }
  };
  const store = async (asNew: boolean) => {
    if (!name.trim()) {
      setNote('Type a name for it first.');
      return;
    }
    setBusy(true);
    try {
      const now = pickNow();
      const id = await savePick(asNew ? null : (usingPick?.id ?? null), now);
      setUsingPick({ id, ...now });
      setNote(`Saved “${now.name}”.`);
      loadSaved();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'We couldn’t save that.');
    } finally {
      setBusy(false);
    }
  };
  const remove = async (pick: SavedPick) => {
    setBusy(true);
    try {
      await deletePick(pick.id);
      if (usingPick?.id === pick.id) setUsingPick(null);
      setNote(`Deleted “${pick.name}”.`);
      loadSaved();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'We couldn’t delete that.');
    } finally {
      setBusy(false);
    }
  };

  // ---- Running it ----
  const [sittings, setSittings] = useState<SittingRow[]>([]);
  const [toMark, setToMark] = useState<MarkingRow[]>([]);
  useEffect(() => {
    if (!classId) return;
    fetchClassSittings(classId).then(setSittings, () => setSittings([]));
    fetchClassMarking(classId).then(setToMark, () => setToMark([]));
  }, [classId]);
  const [starting, setStarting] = useState(false);
  const [startProblem, setStartProblem] = useState('');
  const start = async () => {
    setStarting(true);
    setStartProblem('');
    try {
      const { id } = await openSitting(classId, assessment.id, [...effective.chosen], { ...(effective.modes ?? {}) });
      setParams({ a: assessment.id, run: String(id) });
    } catch (e) {
      setStartProblem(e instanceof Error ? e.message : 'We couldn’t start it. Try again.');
      setStarting(false);
    }
  };

  const noPaper = sheet.length === 0;
  const running = sittings.filter((s) => s.open);
  const ended = sittings.filter((s) => !s.open);
  const markerName = (id: string) => {
    const strand = markerInfo(id)?.strand;
    return strand ? `${id} (${strand})` : id;
  };

  return (
    <section className="panel asmt" aria-labelledby="asmt-title">
      <h2 id="asmt-title" className="panel__title">
        Assessments
      </h2>
      <p className="asmt__intro">
        Pick the parts of the Year 5 or Year 6 maths assessment to use, then start it: pupils type the code in the Lobby and answer on their iPads or
        Chromebooks. They never see marks. Open a marker below to see how each part is answered, its answer and, for multiple choice, the misconception each wrong option catches.
      </p>

      {running.length > 0 && (
        <div className="asmt-running" role="status">
          {running.map((s) => (
            <p key={s.id}>
              <strong>Running now:</strong> {s.assessment === 'y6' ? 'Year 6' : 'Year 5'}, code <strong>{s.code}</strong>, {s.pupils} joined.{' '}
              <button type="button" className="button button--primary" onClick={() => setParams({ a: s.assessment, run: String(s.id) })}>
                Open the teacher screen
              </button>
            </p>
          ))}
        </div>
      )}
      {ended.length > 0 && (
        <details className="asmt-ended">
          <summary>Ended in the last 2 days ({ended.length})</summary>
          {ended.map((s) => (
            <p key={s.id}>
              {s.assessment === 'y6' ? 'Year 6' : 'Year 5'}, started {sittingTime(s.openedAt)}, {s.pupils} joined.{' '}
              <button type="button" className="button" onClick={() => setParams({ a: s.assessment, run: String(s.id) })}>
                Open
              </button>
            </p>
          ))}
        </details>
      )}

      {toMark.length > 0 && (
        <details className="asmt-marking" open={toMark.some((s) => !s.open && s.pupils > 0)}>
          <summary>Mark answers ({toMark.length} {toMark.length === 1 ? 'sitting' : 'sittings'})</summary>
          {toMark.map((s) => (
            <p key={s.id}>
              {s.assessment === 'y6' ? 'Year 6' : 'Year 5'}, {sittingTime(s.openedAt)}, {s.pupils} {s.pupils === 1 ? 'pupil' : 'pupils'}
              {s.open ? ' (still running)' : ''}.{' '}
              <button type="button" className="button button--primary" onClick={() => setParams({ a: s.assessment, mark: String(s.id) })}>
                Mark
              </button>{' '}
              {s.pupils > 0 && (
                <Link className="button" to={`../markers?assessment=${s.id}`} relative="path">
                  Report
                </Link>
              )}
            </p>
          ))}
        </details>
      )}

      <div className="asmt__years" role="tablist" aria-label="Assessment">
        {ASSESSMENTS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={a.id === assessment.id}
            className={`asmt__year${a.id === assessment.id ? ' asmt__year--on' : ''}`}
            onClick={() => setParams({ a: a.id }, { replace: true })}
          >
            {a.title}
          </button>
        ))}
      </div>

      <div className="asmt-saved">
        <span className="asmt-saved__label">Saved choices:</span>
        {saved === null ? (
          <span>Loading…</span>
        ) : saved.length === 0 ? (
          <span className="asmt-saved__none">none yet</span>
        ) : (
          <ul className="asmt-saved__list">
            {saved.map((p) => (
              <li key={p.id} className={usingPick?.id === p.id ? 'asmt-saved__item asmt-saved__item--on' : 'asmt-saved__item'}>
                <button type="button" className="asmt-saved__use" onClick={() => use(p)} disabled={busy}>
                  {p.name}{' '}
                  <small>
                    {p.assessment === 'y6' ? 'Y6' : 'Y5'} · {p.chosen.length} parts
                  </small>
                </button>
                <button type="button" className="asmt-saved__delete" onClick={() => void remove(p)} disabled={busy} aria-label={`Delete ${p.name}`}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        <label className="asmt-saved__name">
          Name <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="e.g. Term 4 number check" />
        </label>
        {usingPick && usingPick.assessment === assessment.id && (
          <button type="button" className="button button--light" disabled={busy} onClick={() => void store(false)}>
            Save changes
          </button>
        )}
        <button type="button" className="button button--light" disabled={busy || summary.parts === 0} onClick={() => void store(true)}>
          Save as new
        </button>
        {note && (
          <span className="asmt-saved__note" role="status">
            {note}
          </span>
        )}
      </div>

      <div className="asmt-switches">
        <label className="asmt-check">
          <input type="checkbox" checked={leave.marking} onChange={(e) => setLeave((l) => ({ ...l, marking: e.target.checked }))} />
          Leave out questions I’d have to mark
        </label>
        <label className="asmt-check">
          <input type="checkbox" checked={leave.paper} onChange={(e) => setLeave((l) => ({ ...l, paper: e.target.checked }))} />
          Leave out the paper questions
        </label>
      </div>

      <div className="asmt-strands" aria-label="Whole strands">
        <span className="asmt-saved__label">Strands:</span>
        {STRANDS.map((strand) => {
          const ids = allParts(assessment)
            .filter((r) => strandOf(r.question) === strand)
            .map((r) => r.part.id);
          if (!ids.length) return null;
          return (
            <label key={strand} className="asmt-check asmt-strand">
              <input type="checkbox" checked={ids.every((id) => chosen.has(id))} onChange={(e) => toggle(ids, e.target.checked)} />
              {strand}
            </label>
          );
        })}
      </div>

      <div className="asmt__summary" aria-live="polite">
        <strong>{summary.parts} parts chosen:</strong>
        <span>
          <ModeBadge mode="auto" /> {summary.auto}
        </span>
        <span>
          <ModeBadge mode="choice" /> {summary.choice}
        </span>
        <span>
          <ModeBadge mode="teacher" /> {summary.teacher}
        </span>
        <span>
          <ModeBadge mode="paper" /> {summary.paper}
        </span>
        <button type="button" className="button button--light" onClick={() => setChosen(everyPart(assessment))}>
          All on
        </button>
        <button type="button" className="button button--light" onClick={() => setChosen(new Set())}>
          All off
        </button>
      </div>
      <p className="asmt__summary-line">
        Marked by the app: <strong>{summary.auto + summary.choice}</strong>. For you to mark: <strong>{summary.teacher}</strong> typed and{' '}
        <strong>{summary.paper}</strong> on paper.
      </p>
      {summary.noEvidence.length > 0 && (
        <p className="asmt__gaps">
          <strong>No evidence this time for:</strong> {summary.noEvidence.map(markerName).join(', ')}
        </p>
      )}

      <div className="asmt__print">
        <button type="button" className="button button--primary" onClick={print} disabled={noPaper} aria-describedby="asmt-print-why">
          Print paper sheet ({sheet.length} {sheet.length === 1 ? 'part' : 'parts'})
        </button>
        <span id="asmt-print-why" className="asmt__print-why">
          {noPaper ? 'No paper parts are chosen, so there is nothing to print.' : PRINT_NOTE}
        </span>
      </div>

      <div className="asmt-start">
        <button type="button" className="button button--primary asmt-start__go" disabled={starting || summary.parts === 0 || !classId} onClick={() => void start()}>
          {starting ? 'Starting…' : `Start with the class (${summary.parts} parts)`}
        </button>
        <span className="asmt__print-why">You get a code; pupils type it in the Lobby. One sitting: it ends when you end it.</span>
        {startProblem && (
          <p className="asmt-run__problem" role="alert">
            {startProblem}
          </p>
        )}
      </div>

      {!noPaper && (
        <details className="asmt__sheet-preview">
          <summary>See the paper sheet</summary>
          <PaperSheet assessment={assessment} parts={sheet} />
        </details>
      )}

      {assessment.markers.map((m) => {
        const info = markerInfo(m.id);
        const questions = m.questions.map((q) => assessment.questions.find((x) => x.n === q)!);
        const ids = questions.flatMap((q) => q.parts.map((p) => p.id));
        return (
          <section key={m.id} className="asmt-marker" aria-label={m.id}>
            <header className="asmt-marker__head">
              <label className="asmt-check">
                <input type="checkbox" checked={ids.every((id) => chosen.has(id))} onChange={(e) => toggle(ids, e.target.checked)} />
                <span className="asmt-marker__id">{m.id}</span>
              </label>
              <span className="asmt-marker__strand">{info?.strand}</span>
              <span className="asmt-marker__text">{info?.text}</span>
              <button type="button" className="button button--light asmt-marker__show" aria-expanded={opened.has(m.id)} onClick={() => openMarker(m.id)}>
                {opened.has(m.id) ? 'Hide' : 'Show'} {questions.length === 1 ? 'question' : `${questions.length} questions`}
              </button>
            </header>
            {opened.has(m.id) && questions.map((q) => (
              <QuestionCard key={q.n} assessment={assessment} question={q} chosen={chosen} selection={selection} leave={leave} toggle={toggle} setMode={setMode} />
            ))}
          </section>
        );
      })}

      {createPortal(
        <div id="asmt-print-root">
          <PaperSheet assessment={assessment} parts={sheet} />
        </div>,
        document.body,
      )}
    </section>
  );
}

function QuestionCard({
  assessment,
  question,
  chosen,
  selection,
  leave,
  toggle,
  setMode,
}: {
  assessment: Assessment;
  question: Question;
  chosen: Set<string>;
  selection: Selection;
  leave: LeaveOut;
  toggle: (ids: string[], on: boolean) => void;
  setMode: (part: Part, mode: PartMode) => void;
}) {
  const key = (boxId: string) => {
    const b = question.parts.flatMap((p) => p.boxes).find((x) => x.id === boxId);
    return b ? boxAnswer(b) : '?';
  };
  const ids = question.parts.map((p) => p.id);
  return (
    <article className="asmt-q">
      <header className="asmt-q__head">
        <label className="asmt-check">
          <input type="checkbox" checked={ids.every((id) => chosen.has(id))} onChange={(e) => toggle(ids, e.target.checked)} />
          <h3>Question {question.n}</h3>
        </label>
        <span className="asmt-q__strand">{strandOf(question)}</span>
        <span className="asmt-q__codes">{question.curriculum.join(' · ')}</span>
      </header>
      {question.stem && <p className="asmt-q__stem">{question.stem}</p>}
      {question.diagrams?.map((d, i) => <Diagram key={i} diagram={d} />)}
      {question.table && <TableView question={question} table={question.table} fill={key} />}
      {question.parts.map((part) => {
        const mode = modeIn(selection, part);
        const out = chosen.has(part.id) && leftOut(selection, part, leave);
        const on = chosen.has(part.id) && !out;
        return (
          <div key={part.id} className={`asmt-part${on ? '' : ' asmt-part--off'}`}>
            <div className="asmt-part__head">
              <label className="asmt-check">
                <input type="checkbox" checked={chosen.has(part.id)} onChange={(e) => toggle([part.id], e.target.checked)} aria-label={`Use ${partLabel(question, part)}`} />
                <strong>{part.id}</strong>
              </label>
              <ModeBadge mode={mode} />
              {modesFor(part).length > 1 && (
                <label className="asmt-part__switch">
                  Use as{' '}
                  <select value={mode} onChange={(e) => setMode(part, e.target.value as PartMode)} aria-label={`How ${partLabel(question, part)} is answered`}>
                    {modesFor(part).map((m) => (
                      <option key={m} value={m}>
                        {MODE_LABEL[m]}
                        {m === part.mode ? ' (default)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {out && <span className="asmt-part__out">Left out by a switch above</span>}
              <span className="asmt-part__marker">{question.marker}</span>
            </div>
            <p className="asmt-part__text">
              {part.letter && <strong>({part.letter}) </strong>}
              {part.text}
            </p>
            {part.paperText && <p className="asmt-part__note">On paper: “{part.paperText}”</p>}
            {part.diagram && <Diagram diagram={part.diagram} />}
            {mode === 'paper' && <p className="asmt-part__paper">Do this one on your paper sheet, {partLabel(question, part)}.</p>}
            <p className="asmt-part__key">
              <span>Key:</span> {part.key}
            </p>
            {part.check && (
              <p className="asmt-part__key">
                <span>Marked by rule:</span>{' '}
                {part.check.kind === 'sequence'
                  ? `each number is ${part.check.step} more than the one before (any start)`
                  : `length + width = ${part.check.halfPerimeter}, not ${part.check.not.join(' × ')}, and area = length × width`}
                . You can change the mark.
              </p>
            )}
            <Boxes part={part} />
            {part.notes && (
              <p className="asmt-part__notes">
                <span>Marking notes:</span> {part.notes}
              </p>
            )}
          </div>
        );
      })}
      <p className="asmt-q__foot">{assessment.title}</p>
    </article>
  );
}

function Boxes({ part }: { part: Part }) {
  return (
    <ul className="asmt-boxes">
      {part.boxes.map((b) => (
        <li key={b.id}>
          <BoxView box={b} many={part.boxes.length > 1} />
        </li>
      ))}
      {part.anyOrder && <li className="asmt-boxes__any">These answers can be in any order.</li>}
    </ul>
  );
}

function BoxView({ box, many }: { box: AnswerBox; many: boolean }) {
  const flags = Object.entries(box.misconceptions ?? {});
  return (
    <div className="asmt-box">
      <div className="asmt-box__line">
        {(many || box.label) && <span className="asmt-box__label">{box.label ?? box.id}</span>}
        <span className="asmt-box__kind">{box.kind}</span>
        {box.kind !== 'choice' && (
          <span className="asmt-box__answer">
            {boxAnswer(box)}
            {box.accept && box.accept.length > 1 && <span className="asmt-box__also"> (also {box.accept.slice(1).join('; ')})</span>}
            {box.unitRequired && <span className="asmt-box__also"> unit needed</span>}
          </span>
        )}
      </div>
      {box.options && (
        <ul className="asmt-options">
          {box.options.map((o) => (
            <li key={o.text} className={o.correct ? 'asmt-option asmt-option--right' : 'asmt-option'}>
              <span className="asmt-option__mark" aria-label={o.correct ? 'right' : 'wrong'}>
                {o.correct ? '✓' : '✗'}
              </span>
              {o.diagram ? (
                <span className="asmt-option__pic">
                  <Diagram diagram={o.diagram} />
                  {o.text}
                </span>
              ) : (
                <span className="asmt-option__text">{o.text}</span>
              )}
              {o.misconception && <span className="asmt-option__why">{o.misconception}</span>}
            </li>
          ))}
        </ul>
      )}
      {flags.length > 0 && (
        <ul className="asmt-flags">
          {flags.map(([answer, why]) => (
            <li key={answer}>
              <span className="asmt-flags__answer">{answer}</span> {why}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
