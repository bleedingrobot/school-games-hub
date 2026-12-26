/**
 * Progress markers (/teacher/:classId/maths/markers?pupil=…, on the Maths and the Literacy side): pick a pupil, see what the maths and
 * literacy ladders give towards each NZC progress marker, in maths, reading, writing or all three, and print it. Any teacher may open any pupil at their own school (James,
 * 20 and 29 Nov 2026); the database logs a view of a pupil they don't teach. Pupils never see this page.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchMarkerReport, fetchSchoolPupils, type SchoolPupil } from '../data/markerReport';
import type { ReportPupil } from '../../shared/report/markerEvidence';
import { useTeacherClass } from '../teacher/TeacherClass';
import { useTeacherSubject } from '../teacher/teacherSubject';
import { MarkerReportView, SUBJECT_NAMES, type AssessmentColumn, type MarkerSubject } from './MarkerReportView';

// Maths assessment reports and each pupil's assessment column (docs/ASSESSMENTS-PLAN.md stage 4): loaded only when used.
const ReportScreen = lazy(() => import('../assessments/ReportScreen').then((m) => ({ default: m.ReportScreen })));
const loadColumn = (pupil: string) => import('../assessments/markerColumn').then((m) => m.loadAssessmentColumn(pupil));
const loadSittings = () => import('../assessments/data').then((m) => m.fetchSchoolSittings());
type Sitting = Awaited<ReturnType<typeof loadSittings>>[number];
const sittingWhen = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
import './markers.css';

const nzToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date());

type Showing = MarkerSubject | 'all';
const SHOWING: readonly Showing[] = ['maths', 'reading', 'writing', 'all'];
const EVERY_SUBJECT: readonly MarkerSubject[] = ['maths', 'reading', 'writing'];

export function ProgressMarkers() {
  const [side] = useTeacherSubject();
  // The page opens on the side the teacher is on; a pick here holds until they swap sides.
  const [pick, setPick] = useState<{ side: string; show: Showing } | null>(null);
  const showing: Showing = pick?.side === side ? pick.show : side === 'literacy' ? 'reading' : 'maths';
  const subjects = useMemo(() => (showing === 'all' ? EVERY_SUBJECT : [showing]), [showing]);
  const { ready } = useTeacherClass();
  const [params, setParams] = useSearchParams();
  const picked = params.get('pupil');
  const [pupils, setPupils] = useState<SchoolPupil[] | null>(null);
  const [search, setSearch] = useState('');
  const [data, setData] = useState<ReportPupil | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [otherYears, setOtherYears] = useState(false);
  const [column, setColumn] = useState<AssessmentColumn | null>(null);
  const [sittings, setSittings] = useState<Sitting[]>([]);
  const reportId = Number(params.get('assessment'));
  const reportOpen = Number.isSafeInteger(reportId) && reportId > 0;

  useEffect(() => {
    if (!ready) return;
    let current = true;
    loadSittings().then(
      (s) => current && setSittings(s),
      () => current && setSittings([]),
    );
    return () => {
      current = false;
    };
  }, [ready]);

  useEffect(() => {
    setColumn(null);
    if (!ready || !picked) return;
    let current = true;
    loadColumn(picked).then(
      (c) => current && setColumn(c),
      () => current && setColumn({}),
    );
    return () => {
      current = false;
    };
  }, [ready, picked]);

  useEffect(() => {
    if (!ready) return;
    let current = true;
    fetchSchoolPupils().then(
      (p) => current && setPupils(p),
      (e: Error) => current && setFailed(e.message),
    );
    return () => {
      current = false;
    };
  }, [ready]);

  useEffect(() => {
    setData(null);
    if (!ready || !picked) return;
    let current = true;
    setFailed(null);
    fetchMarkerReport([picked]).then(
      (list) => current && (list[0] ? setData(list[0]) : setFailed('We couldn’t find that pupil.')),
      (e: Error) => current && setFailed(e.message),
    );
    return () => {
      current = false;
    };
  }, [ready, picked]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (pupils ?? []).filter((p) => p.id === picked || !q || `${p.realName ?? ''} ${p.name} ${p.classes.join(' ')}`.toLowerCase().includes(q));
  }, [pupils, search, picked]);

  if (reportOpen) {
    return (
      <Suspense fallback={<p className="markers__loading">Loading…</p>}>
        <ReportScreen sitting={reportId} onBack={() => setParams(picked ? { pupil: picked } : {}, { replace: true })} />
      </Suspense>
    );
  }
  const sortedSittings = [...sittings].sort((a, b) => Number(b.mine) - Number(a.mine));

  return (
    <section className="panel markers" aria-labelledby="markers-title">
      <h2 id="markers-title" className="panel__title">
        Progress markers
      </h2>
      <p className="markers__intro">
        What a pupil’s maths and literacy answers say about each progress marker. Pick any pupil in the school. Opening a pupil you don’t teach is noted in the
        school’s log. A strong link means the skill is what the marker asks; a partial link is one part of it.
      </p>
      {subjects.includes('maths') && sortedSittings.length > 0 && (
        <details className="markers__assessments">
          <summary>Maths assessment reports ({sortedSittings.length})</summary>
          <p>Class grids, misconceptions and a report for each child from the Year 5 and Year 6 maths assessments.</p>
          <ul>
            {sortedSittings.map((s) => (
              <li key={s.id}>
                <button type="button" className="button" onClick={() => setParams({ assessment: String(s.id) })}>
                  Open
                </button>{' '}
                {s.assessment === 'y6' ? 'Year 6' : 'Year 5'} assessment, {s.className ?? 'no class'}, {sittingWhen(s.openedAt)} · {s.pupils}{' '}
                {s.pupils === 1 ? 'pupil' : 'pupils'}
                {s.open ? ' (still running)' : ''}
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="markers__subjects" role="group" aria-label="Show">
        {SHOWING.map((s) => (
          <button key={s} type="button" aria-pressed={s === showing} onClick={() => setPick({ side, show: s })}>
            {s === 'all' ? 'All' : SUBJECT_NAMES[s]}
          </button>
        ))}
      </div>
      <div className="markers__pick">
        <label htmlFor="markers-search">Find</label>
        <input id="markers-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or class" autoComplete="off" />
        <label htmlFor="markers-pupil">Pupil</label>
        <select id="markers-pupil" value={picked ?? ''} onChange={(e) => setParams(e.target.value ? { pupil: e.target.value } : {}, { replace: true })}>
          <option value="">{pupils ? `Choose a pupil (${shown.length})` : 'Loading…'}</option>
          {shown.map((p) => (
            <option key={p.id} value={p.id}>
              {p.realName ?? p.name}
              {p.classes.length ? ` (${p.classes.join(', ')})` : ''}
            </option>
          ))}
        </select>
        <label className="markers__other">
          <input type="checkbox" checked={otherYears} onChange={(e) => setOtherYears(e.target.checked)} /> Show other years
        </label>
        {data && (
          <button type="button" className="button" onClick={() => window.print()}>
            Print
          </button>
        )}
      </div>
      {failed && (
        <p className="markers__error" role="alert">
          {failed}
        </p>
      )}
      {picked && !data && !failed && (
        <p className="markers__loading" role="status">
          Loading…
        </p>
      )}
      {data && <MarkerReportView pupil={data} subjects={subjects} today={nzToday()} otherYears={otherYears} assessments={column} />}
    </section>
  );
}
