/**
 * Maths > Progress markers (/teacher/:classId/maths/markers?pupil=…): pick a pupil, see the evidence the maths ladder
 * gives towards each NZC progress marker, and print it. Any teacher may open any pupil at their own school (James,
 * 20 and 29 Nov 2026); the database logs a view of a pupil they don't teach. Pupils never see this page.
 */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchMarkerReport, fetchSchoolPupils, type SchoolPupil } from '../data/markerReport';
import { markerReport, type ReportPupil } from '../../shared/report/markerEvidence';
import { useTeacherClass } from '../teacher/TeacherClass';
import { MarkerReportView } from './MarkerReportView';
import './markers.css';

const nzToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date());

export function ProgressMarkers() {
  const { ready } = useTeacherClass();
  const [params, setParams] = useSearchParams();
  const picked = params.get('pupil');
  const [pupils, setPupils] = useState<SchoolPupil[] | null>(null);
  const [search, setSearch] = useState('');
  const [data, setData] = useState<ReportPupil | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [otherYears, setOtherYears] = useState(false);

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

  const report = useMemo(() => (data ? markerReport(data) : null), [data]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (pupils ?? []).filter((p) => p.id === picked || !q || `${p.realName ?? ''} ${p.name} ${p.classes.join(' ')}`.toLowerCase().includes(q));
  }, [pupils, search, picked]);

  return (
    <section className="panel markers" aria-labelledby="markers-title">
      <h2 id="markers-title" className="panel__title">
        Progress markers
      </h2>
      <p className="markers__intro">
        What a pupil’s maths ladder answers say about each progress marker. Pick any pupil in the school. Opening a pupil you don’t teach is noted in the school’s
        log.
      </p>
      <div className="markers__pick">
        <label htmlFor="markers-search">Find</label>
        <input id="markers-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or class" autoComplete="off" />
        <label htmlFor="markers-pupil">Pupil</label>
        <select id="markers-pupil" value={picked ?? ''} onChange={(e) => setParams(e.target.value ? { pupil: e.target.value } : {}, { replace: true })}>
          <option value="">{pupils ? `Choose from ${shown.length}` : 'Loading…'}</option>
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
        {report && (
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
      {picked && !report && !failed && (
        <p className="markers__loading" role="status">
          Loading…
        </p>
      )}
      {report && <MarkerReportView report={report} today={nzToday()} otherYears={otherYears} />}
    </section>
  );
}
