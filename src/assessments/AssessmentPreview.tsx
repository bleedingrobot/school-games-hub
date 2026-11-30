/**
 * Maths > Assessments (/teacher/:classId/maths/assessments): stage 1 of the maths assessments (docs/ASSESSMENTS-PLAN.md).
 * A teacher-only look at both assessments: every part with its mode, marker, answer, accepted answers, the misconception
 * each wrong choice catches, and the marking notes. Parts can be ticked on or off and switched mode, and the paper sheet is
 * made from exactly those choices. Nothing is saved yet and nothing runs live: that is stage 2.
 *
 * ?a=y5|y6 picks the assessment. ?print=1 opens straight into print mode (the sheet only), ?print=all with every part that
 * can go on paper switched to paper: used to make the sample PDF.
 */
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router';
import { ASSESSMENTS, allParts, canBePaper, markerInfo, modeIn, modesFor, paperSheetParts, partLabel, strandOf, type Selection } from '../../shared/assessments';
import type { AnswerBox, Assessment, Part, PartMode, Question } from '../../shared/assessments/types';
import { Diagram } from './diagrams';
import { PaperSheet, PRINT_NOTE } from './PaperSheet';
import { boxAnswer, MODE_LABEL, ModeBadge, TableView } from './parts';
import './assessments.css';

const PRINTING = 'asmt-printing';

function everyPart(a: Assessment): Set<string> {
  return new Set(allParts(a).map((r) => r.part.id));
}

export function AssessmentPreview() {
  const [params, setParams] = useSearchParams();
  const assessment = ASSESSMENTS.find((a) => a.id === params.get('a')) ?? ASSESSMENTS[0];
  const printParam = params.get('print');
  const [chosen, setChosen] = useState<Set<string>>(() => everyPart(assessment));
  const [modes, setModes] = useState<Record<string, PartMode>>(() =>
    printParam === 'all' ? Object.fromEntries(allParts(assessment).filter((r) => canBePaper(r.part)).map((r) => [r.part.id, 'paper' as PartMode])) : {},
  );
  useEffect(() => {
    setChosen(everyPart(assessment));
    if (printParam !== 'all') setModes({});
  }, [assessment, printParam]);

  const selection: Selection = useMemo(() => ({ chosen, modes }), [chosen, modes]);
  const sheet = useMemo(() => paperSheetParts(assessment, selection), [assessment, selection]);
  const counts = useMemo(() => {
    const c: Record<PartMode, number> = { auto: 0, choice: 0, teacher: 0, paper: 0 };
    for (const { part } of allParts(assessment)) if (chosen.has(part.id)) c[modeIn(selection, part)]++;
    return c;
  }, [assessment, chosen, selection]);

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

  const total = chosen.size;
  const noPaper = sheet.length === 0;

  return (
    <section className="panel asmt" aria-labelledby="asmt-title">
      <h2 id="asmt-title" className="panel__title">
        Assessments <span className="asmt__stage">preview</span>
      </h2>
      <p className="asmt__intro">
        The Year 5 and Year 6 maths assessments, part by part: how each part is answered, its progress marker, the answer, and for multiple choice the misconception
        each wrong option catches. Tick parts on or off to see the paper sheet change. Running an assessment with a class comes next; nothing here is saved or
        shown to pupils.
      </p>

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

      <div className="asmt__summary" aria-live="polite">
        <strong>{total} parts chosen:</strong>
        {(Object.keys(MODE_LABEL) as PartMode[]).map((m) => (
          <span key={m}>
            <ModeBadge mode={m} /> {counts[m]}
          </span>
        ))}
        <button type="button" className="button button--light" onClick={() => setChosen(everyPart(assessment))}>
          All on
        </button>
        <button type="button" className="button button--light" onClick={() => setChosen(new Set())}>
          All off
        </button>
      </div>

      <div className="asmt__print">
        <button type="button" className="button button--primary" onClick={print} disabled={noPaper} aria-describedby="asmt-print-why">
          Print paper sheet ({sheet.length} {sheet.length === 1 ? 'part' : 'parts'})
        </button>
        <span id="asmt-print-why" className="asmt__print-why">
          {noPaper ? 'No paper parts are chosen, so there is nothing to print.' : PRINT_NOTE}
        </span>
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
            </header>
            {questions.map((q) => (
              <QuestionCard key={q.n} assessment={assessment} question={q} chosen={chosen} selection={selection} toggle={toggle} setMode={setMode} />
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
  toggle,
  setMode,
}: {
  assessment: Assessment;
  question: Question;
  chosen: Set<string>;
  selection: Selection;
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
        const on = chosen.has(part.id);
        return (
          <div key={part.id} className={`asmt-part${on ? '' : ' asmt-part--off'}`}>
            <div className="asmt-part__head">
              <label className="asmt-check">
                <input type="checkbox" checked={on} onChange={(e) => toggle([part.id], e.target.checked)} aria-label={`Use ${partLabel(question, part)}`} />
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
