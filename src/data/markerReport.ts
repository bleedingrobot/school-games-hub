/**
 * The progress marker report's data (migration 20261227115523_marker_report_literacy.sql: maths, literacy and spelling tests in one call). Every teacher at a pupil's school may
 * read it; the database logs a view by a teacher who doesn't teach the pupil.
 */
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';
import type { FactRow, ReportPupil, SpellingTests } from '../../shared/report/markerEvidence';

function fail(error: { code?: string; message?: string } | null, fallback: string): never {
  if (error?.code && ['22023', '42501'].includes(error.code) && error.message && !error.message.includes('permission denied')) {
    throw new FriendlyError(error.message);
  }
  throw new FriendlyError(fallback);
}

export interface SchoolPupil {
  id: string;
  name: string;
  realName: string | null;
  year: number | null;
  classes: string[];
}

const text = (v: unknown) => (typeof v === 'string' && v ? v : null);
const names = (v: unknown) => (Array.isArray(v) ? v.filter((c): c is string => typeof c === 'string') : []);
const yearOf = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) ? v : null);

/** Every pupil at the teacher's school, by real name. */
export async function fetchSchoolPupils(): Promise<SchoolPupil[]> {
  const { data, error } = await supabase.rpc('teacher_school_pupils');
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load the pupils.');
  return (data as Record<string, unknown>[])
    .filter((p) => typeof p?.id === 'string')
    .map((p) => ({ id: p.id as string, name: text(p.name) ?? 'A pupil', realName: text(p.realName), year: yearOf(p.year), classes: names(p.classes) }));
}

const isFact = (f: unknown): f is FactRow =>
  Array.isArray(f) && typeof f[0] === 'string' && typeof f[1] === 'number' && typeof f[2] === 'number' && typeof f[3] === 'number';

const factRows = (v: unknown): FactRow[] =>
  Array.isArray(v) ? v.filter(isFact).map((f): FactRow => [f[0], f[1], f[2], f[3], typeof f[4] === 'string' ? f[4] : null]) : [];

function spellingOf(v: unknown): SpellingTests | null {
  const s = v as Partial<Record<keyof SpellingTests, unknown>> | null;
  if (typeof s?.tests !== 'number' || typeof s.words !== 'number' || typeof s.right !== 'number' || s.tests < 1) return null;
  return { tests: s.tests, words: s.words, right: s.right, last: text(s.last) };
}

/** The records behind the report, for up to 40 pupils. */
export async function fetchMarkerReport(students: string[]): Promise<ReportPupil[]> {
  const { data, error } = await supabase.rpc('teacher_marker_report', { students });
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load the report.');
  return (data as Record<string, unknown>[])
    .filter((p) => typeof p?.id === 'string')
    .map((p) => ({
      id: p.id as string,
      name: text(p.name) ?? 'A pupil',
      realName: text(p.realName),
      year: yearOf(p.year),
      yearBy: text(p.yearBy),
      classes: names(p.classes),
      facts: factRows(p.facts),
      literacy: factRows(p.literacy),
      spelling: spellingOf(p.spelling),
    }));
}
