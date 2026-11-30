/**
 * Maths assessment reports (Maths > Progress markers ?assessment=<sitting>; docs/ASSESSMENTS-PLAN.md stage 4). Fills the
 * window and prints cleanly. Three views of one sitting, all by fixed rules (shared/assessments/report.ts):
 * - Class: children down the side, markers across the top; then how the class did on each part, weakest first.
 * - Misconceptions: grouped, most children first ("6 children added the denominators: …").
 * - Each child: every marker with its parts, the child's answers and marks, and the level as evidence towards it.
 * Any teacher at the school may open it; a view of a pupil they don't teach is noted in the school's log. Pupils never see it.
 */
import { useEffect, useMemo, useState } from 'react';
import { getAssessment, markerInfo, modeIn, partLabel } from '../../shared/assessments';
import { MARK_LABEL, type AutoMark } from '../../shared/assessments/marking';
import { buildReport, CUT_OFFS, LEVEL_LABEL, LEVEL_SHORT, misconceptionGroups, partStats, type Built, type MarkerLevel, type PupilReport } from '../../shared/assessments/report';
import type { PartAnswer } from '../../shared/assessments/sitting';
import type { Part } from '../../shared/assessments/types';
import { fetchReport, type ReportData } from './data';
import { ModeBadge } from './parts';
import './report.css';

type Tab = 'class' | 'mistakes' | 'child';
const shortId = (id: string) => id.replace('MA.', '');
const dayOf = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const nameOf = (p: { realName: string; name: string }) => p.realName || p.name;

export function ReportScreen({ sitting, onBack }: { sitting: number; onBack: () => void }) {
  const [data, setData] = useState<ReportData | null>(null);
  const [problem, setProblem] = useState('');
  const [tab, setTab] = useState<Tab>('class');
  const [child, setChild] = useState<string>('');

  useEffect(() => {
    let live = true;
    fetchReport(sitting).then(
      (d) => live && setData(d),
      (e) => live && setProblem(e instanceof Error ? e.message : 'We couldn’t load the report.'),
    );
    return () => {
      live = false;
    };
  }, [sitting]);

  // The window covers the hub; when printing, only the report shows (report.css).
  useEffect(() => {
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = 'hidden';
    document.body.classList.add('arep-open');
    return () => {
      html.style.overflow = was;
      document.body.classList.remove('arep-open');
    };
  }, []);

  const assessment = data ? getAssessment(data.assessment) : undefined;
  const built = useMemo(() => (data && assessment ? buildReport(assessment, data) : null), [data, assessment]);

  if (!data || !assessment || !built) {
    return (
      <div className="arep">
        <header className="arep__top">
          <button type="button" className="arep__back" onClick={onBack}>
            ← Back
          </button>
          <span className="arep__title">Assessment report</span>
        </header>
        <p className="arep__empty" role={problem ? 'alert' : 'status'}>
          {problem || 'Loading the report…'}
        </p>
      </div>
    );
  }

  const waiting = built.pupils.reduce((n, p) => n + p.markers.flatMap((m) => m.parts).filter((x) => x.final === 'waiting').length, 0);
  const shownChildren = child ? built.pupils.filter((p) => p.pupil.id === child) : built.pupils;

  return (
    <div className="arep">
      <header className="arep__top">
        <button type="button" className="arep__back" onClick={onBack}>
          ← Back
        </button>
        <span className="arep__title">
          {assessment.title}
          {data.className ? `, ${data.className}` : ''} · {dayOf(data.openedAt)}
        </span>
        <div className="arep__tabs" role="tablist" aria-label="Report">
          {(
            [
              ['class', 'Class'],
              ['mistakes', 'Misconceptions'],
              ['child', 'Each child'],
            ] as const
          ).map(([t, label]) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'arep__tab arep__tab--on' : 'arep__tab'} onClick={() => setTab(t)}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'child' && (
          <select className="arep__pick" value={child} onChange={(e) => setChild(e.target.value)} aria-label="Child">
            <option value="">Every child (prints one a page)</option>
            {built.pupils.map((p) => (
              <option key={p.pupil.id} value={p.pupil.id}>
                {nameOf(p.pupil)}
              </option>
            ))}
          </select>
        )}
        <button type="button" className="arep__print" onClick={() => window.print()}>
          Print
        </button>
      </header>
      <main className="arep__main">
        {waiting > 0 && (
          <p className="arep__waiting">
            {waiting} {waiting === 1 ? 'part is' : 'parts are'} still waiting for teacher marking. They show as waiting, never as wrong.
          </p>
        )}
        {built.pupils.length === 0 && <p className="arep__empty">Nobody sat this assessment.</p>}
        {tab === 'class' && built.pupils.length > 0 && <ClassView built={built} title={`${assessment.title}${data.className ? `, ${data.className}` : ''}`} when={dayOf(data.openedAt)} />}
        {tab === 'mistakes' && built.pupils.length > 0 && <Mistakes built={built} title={assessment.title} when={dayOf(data.openedAt)} />}
        {tab === 'child' && shownChildren.map((p) => <ChildReport key={p.pupil.id} built={built} me={p} when={dayOf(data.openedAt)} answers={data.answers[p.pupil.id] ?? {}} />)}
        <Footer />
      </main>
    </div>
  );
}

function Level({ level, long }: { level: MarkerLevel; long?: boolean }) {
  return <span className={`arep-level arep-level--${level}`}>{long ? LEVEL_LABEL[level] : LEVEL_SHORT[level]}</span>;
}

function MarkChip({ mark }: { mark: AutoMark }) {
  return <span className={`arep-mark arep-mark--${mark}`}>{MARK_LABEL[mark]}</span>;
}

function ClassView({ built, title, when }: { built: Built; title: string; when: string }) {
  const markers = built.assessment.markers.filter((m) => built.pupils.some((p) => p.markers.find((x) => x.id === m.id)?.level !== 'not-assessed'));
  const stats = partStats(built);
  return (
    <section className="arep-sheet" aria-label="Class">
      <h1 className="arep-sheet__title">
        {title} <small>{when}</small>
      </h1>
      <div className="arep-grid-wrap">
        <table className="arep-grid">
          <thead>
            <tr>
              <th scope="col">Child</th>
              {markers.map((m) => (
                <th key={m.id} scope="col" title={markerInfo(m.id)?.text}>
                  {shortId(m.id)}
                  <small>{markerInfo(m.id)?.strand}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {built.pupils.map((p) => (
              <tr key={p.pupil.id}>
                <th scope="row">
                  <strong>{nameOf(p.pupil)}</strong>
                  {p.pupil.realName && <small>{p.pupil.name}</small>}
                </th>
                {markers.map((m) => (
                  <td key={m.id}>
                    <Level level={p.markers.find((x) => x.id === m.id)!.level} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="arep-key">
        Levels are evidence towards each marker from this assessment: <b>Strong</b> at least {CUT_OFFS.strong * 100}% of its parts Correct; <b>Some</b> half or more
        Correct or Partly; <b>Not yet</b> less; <b>Waiting</b> a part still to be marked; <b>–</b> not assessed this time.
      </p>

      <h2 className="arep-sheet__h2">How the class did on each part (weakest first)</h2>
      <table className="arep-parts">
        <thead>
          <tr>
            <th scope="col">Part</th>
            <th scope="col">Marker</th>
            <th scope="col">How</th>
            <th scope="col">Correct</th>
            <th scope="col">Partly</th>
            <th scope="col">Not yet</th>
            <th scope="col">Not answered</th>
            <th scope="col">To mark</th>
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s) => (
            <tr key={s.ref.part.id}>
              <th scope="row">{partLabel(s.ref.question, s.ref.part)}</th>
              <td>{shortId(s.ref.question.marker)}</td>
              <td>
                <ModeBadge mode={modeIn(built.selection, s.ref.part)} quiet />
              </td>
              <td>{s.correct}</td>
              <td>{s.partly}</td>
              <td>{s.notYet}</td>
              <td>{s.notAnswered}</td>
              <td>{s.waiting || ''}</td>
              <td>
                {s.score === null ? (
                  'waiting'
                ) : (
                  <span className="arep-score">
                    <span className="arep-score__bar" style={{ width: `${Math.round(s.score * 100)}%` }} />
                    {Math.round(s.score * 100)}%
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="arep-key">Score: Correct counts 1 and Partly ½, out of the children marked on that part.</p>
    </section>
  );
}

function Mistakes({ built, title, when }: { built: Built; title: string; when: string }) {
  const groups = misconceptionGroups(built);
  return (
    <section className="arep-sheet" aria-label="Misconceptions">
      <h1 className="arep-sheet__title">
        {title}: misconceptions <small>{when}</small>
      </h1>
      {groups.length === 0 ? (
        <p>No known misconceptions showed up in the answers. (They come from wrong multiple-choice options and typed answers the key lists.)</p>
      ) : (
        <ul className="arep-groups">
          {groups.map((g) => (
            <li key={g.marker + g.why}>
              <p className="arep-groups__head">
                <strong>
                  {g.pupils.length} {g.pupils.length === 1 ? 'child' : 'children'}
                </strong>{' '}
                {g.why}
              </p>
              <p className="arep-groups__where">
                {g.parts.map((r) => partLabel(r.question, r.part)).join(', ')} · {shortId(g.marker)}
              </p>
              <p className="arep-groups__who">{g.pupils.map((p) => p.name).join(', ')}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** A part's answer in a line, for the child report. */
function answerText(part: Part, mode: string, answer: PartAnswer | undefined): string {
  if (mode === 'paper') return answer?.paper ? 'On the paper sheet' : 'On the paper sheet (not ticked)';
  const boxes = part.boxes.map((b) => {
    const v = answer?.boxes?.[b.id]?.trim();
    return part.boxes.length > 1 ? `${b.label ?? b.id}: ${v || '–'}` : v || '';
  });
  return boxes.join(' · ') || '(blank)';
}

function ChildReport({ built, me, when, answers }: { built: Built; me: PupilReport; when: string; answers: Record<string, PartAnswer> }) {
  const assessed = me.markers.filter((m) => m.level !== 'not-assessed');
  const notAssessed = me.markers.filter((m) => m.level === 'not-assessed');
  return (
    <section className="arep-sheet arep-child" aria-label={nameOf(me.pupil)}>
      <header className="arep-child__head">
        <div>
          <h1 className="arep-child__name">{nameOf(me.pupil)}</h1>
          <p className="arep-child__facts">
            {me.pupil.realName && <span>{me.pupil.name}</span>}
            {me.pupil.classes?.length ? <span>{me.pupil.classes.join(', ')}</span> : null}
            <span>{me.pupil.handedInAt ? 'Handed in' : 'Didn’t hand in'}</span>
          </p>
        </div>
        <div className="arep-child__right">
          <strong>{built.assessment.title}</strong>
          <span>{when}</span>
        </div>
      </header>
      {assessed.map((m) => {
        const info = markerInfo(m.id);
        return (
          <article key={m.id} className={`arep-marker arep-marker--${m.level}`}>
            <header className="arep-marker__head">
              <span className="arep-marker__id">{shortId(m.id)}</span>
              <span className="arep-marker__strand">{info?.strand}</span>
              <Level level={m.level} long />
            </header>
            <p className="arep-marker__text">{info?.text}</p>
            <table className="arep-marker__parts">
              <tbody>
                {m.parts.map((p) => (
                  <tr key={p.ref.part.id}>
                    <th scope="row">{partLabel(p.ref.question, p.ref.part)}</th>
                    <td className="arep-answer">{answerText(p.ref.part, modeIn(built.selection, p.ref.part), answers[p.ref.part.id])}</td>
                    <td>
                      <MarkChip mark={p.final} />
                      {p.byTeacher && <small className="arep-by"> teacher</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        );
      })}
      {notAssessed.length > 0 && (
        <p className="arep-child__none">
          <b>Not assessed this time:</b> {notAssessed.map((m) => shortId(m.id)).join(', ')}
        </p>
      )}
      {me.flags.length > 0 && (
        <div className="arep-child__flags">
          <b>Misconceptions shown</b>
          <ul>
            {me.flags.map((f) => (
              <li key={f.part.part.id + f.box}>
                {partLabel(f.part.question, f.part.part)}: “{f.answer}”, {f.why}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Footer() {
  return (
    <footer className="arep-foot">
      This is evidence towards each progress marker from one assessment, not proof a marker is met. Made by fixed rules: the app’s marks for typed and
      multiple-choice answers, and the teacher’s marks for the rest and for any mark they changed.
    </footer>
  );
}
