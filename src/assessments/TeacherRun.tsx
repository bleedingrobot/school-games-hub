/**
 * The teacher's screen while an assessment runs (Maths > Assessments ?run=<sitting>): the join code big enough for the
 * class to read, who has joined, how far each pupil has got, who has finished, and End for everyone. Also the paper sheet
 * for exactly this sitting's paper parts. No answers or marks yet: marking is stage 3.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAssessment, paperSheetParts, partLabel, allParts, type Selection } from '../../shared/assessments';
import { sittingParts } from '../../shared/assessments/sitting';
import { pollEvery } from '../lib/calls';
import { endSitting, fetchTeacherView, type Taker, type TeacherView } from './data';
import { PaperSheet, PRINT_NOTE } from './PaperSheet';
import { createPortal } from 'react-dom';

/** How often the teacher screen asks how everyone is going. */
const REFRESH_MS = 4000;
/** A pupil not heard from for this long shows as "not seen lately" (closed the iPad, lost the connection). */
const QUIET_MS = 90_000;

const PRINTING = 'asmt-printing';

export function TeacherRun({ sitting, onBack, onMark }: { sitting: number; onBack: () => void; onMark?: () => void }) {
  const [view, setView] = useState<TeacherView | null>(null);
  const [problem, setProblem] = useState('');
  const [ending, setEnding] = useState(false);
  const [sure, setSure] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setView(await fetchTeacherView(sitting));
      setProblem('');
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'We couldn’t load the assessment.');
    }
  }, [sitting]);
  useEffect(() => pollEvery(REFRESH_MS, refresh), [refresh]);

  const assessment = view ? getAssessment(view.assessment) : undefined;
  const selection: Selection = useMemo(() => ({ chosen: new Set(view?.chosen ?? []), modes: view?.modes ?? {} }), [view]);
  const parts = useMemo(() => (assessment ? sittingParts(assessment, selection) : []), [assessment, selection]);
  const sheet = useMemo(() => (assessment ? paperSheetParts(assessment, selection) : []), [assessment, selection]);
  const labelOf = useMemo(() => {
    const m = new Map<string, string>();
    if (assessment) for (const { question, part } of allParts(assessment)) m.set(part.id, partLabel(question, part));
    return m;
  }, [assessment]);

  const end = async () => {
    setEnding(true);
    try {
      await endSitting(sitting);
      setSure(false);
      await refresh();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'We couldn’t end it. Try again.');
    } finally {
      setEnding(false);
    }
  };

  const print = () => {
    document.body.classList.add(PRINTING);
    const done = () => {
      document.body.classList.remove(PRINTING);
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    window.print();
  };

  if (!view || !assessment) {
    return (
      <section className="panel asmt">
        <button type="button" className="button button--light asmt-run__back" onClick={onBack}>
          ← Back to choosing
        </button>
        <p role={problem ? 'alert' : 'status'}>{problem || 'Loading…'}</p>
      </section>
    );
  }

  const finished = view.pupils.filter((p) => p.handedInAt).length;
  const now = Date.now();
  return (
    <section className="panel asmt asmt-run" aria-labelledby="asmt-run-title">
      <button type="button" className="button button--light asmt-run__back" onClick={onBack}>
        ← Back to choosing
      </button>
      <h2 id="asmt-run-title" className="panel__title">
        {assessment.title} {view.open ? <span className="asmt-run__live">Running</span> : <span className="asmt-run__over">Ended</span>}
      </h2>

      {view.open ? (
        <div className="asmt-run__code" aria-label={`Join code ${view.code}`}>
          <span className="asmt-run__how">Pupils: go to the Lobby and type the code</span>
          <span className="asmt-run__digits">{view.code}</span>
        </div>
      ) : (
        <p className="asmt-run__ended">This assessment has ended. The answers are kept for marking (coming next).</p>
      )}

      <div className="asmt-run__bar">
        <strong>
          {view.pupils.length} joined · {finished} finished · {parts.length} parts
        </strong>
        {onMark && view.pupils.length > 0 && (
          <button type="button" className="button button--primary" onClick={onMark}>
            Mark answers
          </button>
        )}
        <button type="button" className="button button--light" onClick={print} disabled={sheet.length === 0}>
          Print paper sheet ({sheet.length})
        </button>
        {view.open &&
          (sure ? (
            <span className="asmt-run__sure">
              End it for everyone? Pupils can’t carry on after this.{' '}
              <button type="button" className="button asmt-run__danger" disabled={ending} onClick={() => void end()}>
                {ending ? 'Ending…' : 'Yes, end it'}
              </button>{' '}
              <button type="button" className="button button--light" onClick={() => setSure(false)}>
                No
              </button>
            </span>
          ) : (
            <button type="button" className="button button--light asmt-run__end" onClick={() => setSure(true)}>
              End for everyone
            </button>
          ))}
      </div>
      {sheet.length === 0 ? null : <p className="asmt__print-why">{PRINT_NOTE}</p>}
      {problem && <p className="asmt-run__problem" role="alert">{problem}</p>}

      {view.pupils.length === 0 ? (
        <p className="asmt-run__empty">Nobody has joined yet. Put the code on the big screen.</p>
      ) : (
        <ul className="asmt-run__pupils">
          {view.pupils.map((p) => (
            <PupilRow key={p.id} pupil={p} total={parts.length} at={p.atPart ? labelOf.get(p.atPart) : undefined} quiet={!p.handedInAt && view.open && now - Date.parse(p.seenAt) > QUIET_MS} ended={!view.open} />
          ))}
        </ul>
      )}

      {createPortal(
        <div id="asmt-print-root">
          <PaperSheet assessment={assessment} parts={sheet} />
        </div>,
        document.body,
      )}
    </section>
  );
}

function PupilRow({ pupil, total, at, quiet, ended }: { pupil: Taker; total: number; at?: string; quiet: boolean; ended: boolean }) {
  const share = Math.min(1, pupil.answered / Math.max(1, total));
  const status = pupil.handedInAt ? 'Finished' : ended ? 'Didn’t hand in' : quiet ? 'Not seen lately' : 'Working';
  return (
    <li className={`asmt-run__pupil${pupil.handedInAt ? ' asmt-run__pupil--done' : ''}${quiet ? ' asmt-run__pupil--quiet' : ''}`}>
      <span className="asmt-run__name">
        <strong>{pupil.realName || pupil.name}</strong>
        {pupil.realName && <small>{pupil.name}</small>}
      </span>
      <span className="asmt-run__progress" aria-label={`${pupil.answered} of ${total} answered`}>
        <span className="asmt-run__track">
          <span style={{ width: `${share * 100}%` }} />
        </span>
        {pupil.answered}/{total}
      </span>
      <span className="asmt-run__at">{pupil.handedInAt || ended ? '' : at ? `On ${at}` : 'Reading the start'}</span>
      <span className="asmt-run__status">{status}</span>
    </li>
  );
}
