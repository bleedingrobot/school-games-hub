/**
 * Maths Assessments stage 2: the database calls (migration 20261201072712_assessments_live.sql). Saved picks and the
 * sitting for the teacher; joining, saving and handing in for the pupil. Every call goes through a function that checks
 * who is asking; no table is read directly.
 */
import type { PartMode } from '../../shared/assessments/types';
import { MARKS, type AutoMark, type Flag, type Mark } from '../../shared/assessments/marking';
import type { SittingData } from '../../shared/assessments/report';
import { readAnswers, type PartAnswer } from '../../shared/assessments/sitting';
import { supabase } from '../lib/supabase';
import { FriendlyError } from '../data/profile';

function fail(error: { code?: string; message?: string } | null, fallback: string): never {
  if (error?.code && ['22023', '42501', '55000'].includes(error.code) && error.message && !error.message.includes('permission denied')) {
    throw new FriendlyError(error.message);
  }
  throw new FriendlyError(fallback);
}

const text = (v: unknown) => (typeof v === 'string' ? v : '');
const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const modesOf = (v: unknown): Record<string, PartMode> => {
  const out: Record<string, PartMode> = {};
  if (v && typeof v === 'object')
    for (const [k, m] of Object.entries(v as Record<string, unknown>)) if (m === 'auto' || m === 'choice' || m === 'teacher' || m === 'paper') out[k] = m;
  return out;
};
const assessmentOf = (v: unknown): 'y5' | 'y6' => (v === 'y6' ? 'y6' : 'y5');

// ---- Saved picks (teacher) ----

export interface SavedPick {
  id: number;
  assessment: 'y5' | 'y6';
  name: string;
  chosen: string[];
  modes: Record<string, PartMode>;
}

export async function fetchSavedPicks(): Promise<SavedPick[]> {
  const { data, error } = await supabase.rpc('assessment_selections_mine');
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load your saved choices.');
  return (data as Record<string, unknown>[]).map((s) => ({
    id: Number(s.id),
    assessment: assessmentOf(s.assessment),
    name: text(s.name) || 'Saved choice',
    chosen: ids(s.chosen),
    modes: modesOf(s.modes),
  }));
}

/** Save a new pick (id null) or change one. Returns its id. */
export async function savePick(id: number | null, pick: Omit<SavedPick, 'id'>): Promise<number> {
  const { data, error } = await supabase.rpc('assessment_selection_save', {
    sel: id,
    assessment: pick.assessment,
    sel_name: pick.name,
    chosen: pick.chosen,
    modes: pick.modes,
  });
  if (error || data === null) fail(error, 'We couldn’t save that. Try again.');
  return Number(data);
}

export async function deletePick(id: number): Promise<void> {
  const { error } = await supabase.rpc('assessment_selection_delete', { sel: id });
  if (error) fail(error, 'We couldn’t delete that. Try again.');
}

// ---- The sitting (teacher) ----

export async function openSitting(classId: string, assessment: 'y5' | 'y6', chosen: string[], modes: Record<string, PartMode>): Promise<{ id: number; code: string }> {
  const { data, error } = await supabase.rpc('assessment_open', { target_class: classId, assessment, chosen, modes });
  if (error || !data || typeof data !== 'object') fail(error, 'We couldn’t start it. Try again.');
  const d = data as Record<string, unknown>;
  return { id: Number(d.id), code: text(d.code) };
}

export interface SittingRow {
  id: number;
  assessment: 'y5' | 'y6';
  code: string;
  open: boolean;
  openedAt: string;
  parts: number;
  pupils: number;
  mine: boolean;
}

export async function fetchClassSittings(classId: string): Promise<SittingRow[]> {
  const { data, error } = await supabase.rpc('assessment_class_sittings', { target_class: classId });
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load this class’s assessments.');
  return (data as Record<string, unknown>[]).map((s) => ({
    id: Number(s.id),
    assessment: assessmentOf(s.assessment),
    code: text(s.code),
    open: s.open === true,
    openedAt: text(s.openedAt),
    parts: Number(s.parts) || 0,
    pupils: Number(s.pupils) || 0,
    mine: s.mine === true,
  }));
}

export interface Taker {
  id: string;
  name: string;
  realName: string;
  answered: number;
  atPart: string | null;
  seenAt: string;
  handedInAt: string | null;
}

export interface TeacherView {
  id: number;
  assessment: 'y5' | 'y6';
  code: string;
  open: boolean;
  openedAt: string;
  chosen: string[];
  modes: Record<string, PartMode>;
  pupils: Taker[];
}

export async function fetchTeacherView(sitting: number): Promise<TeacherView> {
  const { data, error } = await supabase.rpc('assessment_teacher_view', { target: sitting });
  if (error || !data || typeof data !== 'object') fail(error, 'We couldn’t load the assessment.');
  const d = data as Record<string, unknown>;
  return {
    id: Number(d.id),
    assessment: assessmentOf(d.assessment),
    code: text(d.code),
    open: d.open === true,
    openedAt: text(d.openedAt),
    chosen: ids(d.chosen),
    modes: modesOf(d.modes),
    pupils: (Array.isArray(d.pupils) ? (d.pupils as Record<string, unknown>[]) : []).map((p) => ({
      id: text(p.id),
      name: text(p.name) || 'A pupil',
      realName: text(p.realName),
      answered: Number(p.answered) || 0,
      atPart: typeof p.atPart === 'string' ? p.atPart : null,
      seenAt: text(p.seenAt),
      handedInAt: typeof p.handedInAt === 'string' ? p.handedInAt : null,
    })),
  };
}

export async function endSitting(sitting: number): Promise<void> {
  const { error } = await supabase.rpc('assessment_end', { target: sitting });
  if (error) fail(error, 'We couldn’t end it. Try again.');
}

// ---- The pupil ----

export interface PupilState {
  id: number;
  assessment: 'y5' | 'y6';
  chosen: string[];
  modes: Record<string, PartMode>;
  open: boolean;
  handedIn: boolean;
  atPart: string | null;
  answers: Record<string, PartAnswer>;
}

function pupilState(data: unknown): PupilState | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  return {
    id: Number(d.id),
    assessment: assessmentOf(d.assessment),
    chosen: ids(d.chosen),
    modes: modesOf(d.modes),
    open: d.open === true,
    handedIn: d.handedIn === true,
    atPart: typeof d.atPart === 'string' ? d.atPart : null,
    answers: readAnswers(d.answers),
  };
}

/** The Lobby's code box: an open assessment with this code joins it (or carries on); null when there is none. */
export async function joinAssessment(code: string): Promise<PupilState | null> {
  const { data, error } = await supabase.rpc('assessment_join', { join_code: code });
  if (error) fail(error, 'We couldn’t join. Try again.');
  return pupilState(data);
}

export async function fetchMine(sitting: number): Promise<PupilState | null> {
  const { data, error } = await supabase.rpc('assessment_mine', { target: sitting });
  if (error) fail(error, 'We couldn’t load your answers. Try again.');
  return pupilState(data);
}

export type SaveResult = 'ok' | 'closed' | 'handed-in' | 'not-joined';
const result = (v: unknown): SaveResult => (v === 'closed' || v === 'handed-in' || v === 'not-joined' ? v : 'ok');

export async function saveAnswer(sitting: number, part: string | null, answer: PartAnswer | null, atPart: string | null): Promise<SaveResult> {
  const { data, error } = await supabase.rpc('assessment_save', { target: sitting, part, answer, at_part: atPart });
  if (error) fail(error, 'Not saved yet.');
  return result(data);
}

export async function handIn(sitting: number): Promise<SaveResult> {
  const { data, error } = await supabase.rpc('assessment_hand_in', { target: sitting });
  if (error) fail(error, 'We couldn’t hand it in. Try again.');
  return result(data);
}

// ---- Marking (stage 3) ----

export interface MarkingRow {
  id: number;
  assessment: 'y5' | 'y6';
  open: boolean;
  openedAt: string;
  parts: number;
  pupils: number;
  teacherMarks: number;
  waiting: number;
}

/** The class's sittings to mark, the last 120 days. */
export async function fetchClassMarking(classId: string): Promise<MarkingRow[]> {
  const { data, error } = await supabase.rpc('assessment_class_marking', { target_class: classId });
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load this class’s assessments.');
  return (data as Record<string, unknown>[]).map((s) => ({
    id: Number(s.id),
    assessment: assessmentOf(s.assessment),
    open: s.open === true,
    openedAt: text(s.openedAt),
    parts: Number(s.parts) || 0,
    pupils: Number(s.pupils) || 0,
    teacherMarks: Number(s.teacherMarks) || 0,
    waiting: Number(s.waiting) || 0,
  }));
}

export interface StoredMark {
  auto: AutoMark | null;
  flags: Flag[];
  mark: Mark | null;
}

export interface Review {
  id: number;
  assessment: 'y5' | 'y6';
  code: string;
  open: boolean;
  openedAt: string;
  chosen: string[];
  modes: Record<string, PartMode>;
  pupils: { id: string; name: string; realName: string; handedInAt: string | null }[];
  answers: Record<string, Record<string, PartAnswer>>;
  marks: Record<string, Record<string, StoredMark>>;
}

const markOf = (v: unknown): Mark | null => (typeof v === 'string' && (MARKS as readonly string[]).includes(v) ? (v as Mark) : null);
const flagsOf = (v: unknown): Flag[] =>
  Array.isArray(v)
    ? v.flatMap((f) => (f && typeof f === 'object' && typeof (f as Flag).why === 'string' ? [{ box: text((f as Flag).box), answer: text((f as Flag).answer), why: (f as Flag).why }] : []))
    : [];

/** Everything the review screen needs for one sitting. */
export async function fetchReview(sitting: number): Promise<Review> {
  const { data, error } = await supabase.rpc('assessment_review', { target: sitting });
  if (error || !data || typeof data !== 'object') fail(error, 'We couldn’t load the answers.');
  const d = data as Record<string, unknown>;
  const answers: Review['answers'] = {};
  for (const [pupil, a] of Object.entries((d.answers as Record<string, unknown>) ?? {})) answers[pupil] = readAnswers(a);
  const marks: Review['marks'] = {};
  for (const [pupil, parts] of Object.entries((d.marks as Record<string, Record<string, Record<string, unknown>>>) ?? {})) {
    marks[pupil] = {};
    for (const [part, m] of Object.entries(parts ?? {})) {
      const auto = m?.auto === 'waiting' ? 'waiting' : markOf(m?.auto);
      marks[pupil][part] = { auto, flags: flagsOf(m?.flags), mark: markOf(m?.mark) };
    }
  }
  return {
    id: Number(d.id),
    assessment: assessmentOf(d.assessment),
    code: text(d.code),
    open: d.open === true,
    openedAt: text(d.openedAt),
    chosen: ids(d.chosen),
    modes: modesOf(d.modes),
    pupils: (Array.isArray(d.pupils) ? (d.pupils as Record<string, unknown>[]) : []).map((p) => ({
      id: text(p.id),
      name: text(p.name) || 'A pupil',
      realName: text(p.realName),
      handedInAt: typeof p.handedInAt === 'string' ? p.handedInAt : null,
    })),
    answers,
    marks,
  };
}

/** Keep the app's marks and the misconceptions they found (only rows that changed are sent). */
export async function recordAutoMarks(sitting: number, rows: { pupil: string; part: string; auto: AutoMark; flags: Flag[] }[]): Promise<void> {
  if (!rows.length) return;
  const { error } = await supabase.rpc('assessment_record_auto', { target: sitting, auto_rows: rows });
  if (error) fail(error, 'The app’s marks weren’t saved.');
}

/** The teacher's mark for one part of one pupil; null goes back to the app's mark. */
export async function setTeacherMark(sitting: number, pupil: string, part: string, mark: Mark | null): Promise<void> {
  const { error } = await supabase.rpc('assessment_set_mark', { target: sitting, who: pupil, part_id: part, new_mark: mark });
  if (error) fail(error, 'That mark wasn’t saved. Try again.');
}

// ---- Reports (stage 4) ----

const teacherMarks = (v: unknown): Record<string, Mark> => {
  const out: Record<string, Mark> = {};
  if (v && typeof v === 'object') for (const [part, m] of Object.entries(v as Record<string, unknown>)) if (markOf(m)) out[part] = markOf(m)!;
  return out;
};

export interface ReportData extends SittingData {
  open: boolean;
  className: string | null;
}

/** One sitting's report. Any teacher at the school; a view of a pupil they don't teach is logged. */
export async function fetchReport(sitting: number): Promise<ReportData> {
  const { data, error } = await supabase.rpc('assessment_report', { target: sitting });
  if (error || !data || typeof data !== 'object') fail(error, 'We couldn’t load the report.');
  const d = data as Record<string, unknown>;
  const answers: Record<string, Record<string, PartAnswer>> = {};
  for (const [pupil, a] of Object.entries((d.answers as Record<string, unknown>) ?? {})) answers[pupil] = readAnswers(a);
  const teacher: Record<string, Record<string, Mark>> = {};
  for (const [pupil, m] of Object.entries((d.teacher as Record<string, unknown>) ?? {})) teacher[pupil] = teacherMarks(m);
  return {
    id: Number(d.id),
    assessment: assessmentOf(d.assessment),
    openedAt: text(d.openedAt),
    open: d.open === true,
    className: typeof d.className === 'string' ? d.className : null,
    chosen: ids(d.chosen),
    modes: modesOf(d.modes),
    pupils: (Array.isArray(d.pupils) ? (d.pupils as Record<string, unknown>[]) : []).map((p) => ({
      id: text(p.id),
      name: text(p.name) || 'A pupil',
      realName: text(p.realName),
      handedInAt: typeof p.handedInAt === 'string' ? p.handedInAt : null,
      classes: ids(p.classes),
    })),
    answers,
    teacher,
  };
}

export interface SchoolSitting {
  id: number;
  assessment: 'y5' | 'y6';
  openedAt: string;
  open: boolean;
  className: string | null;
  mine: boolean;
  pupils: number;
}

/** Every sitting at the school with pupils in it, the last year, newest first. */
export async function fetchSchoolSittings(): Promise<SchoolSitting[]> {
  const { data, error } = await supabase.rpc('assessment_school_sittings');
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load the assessments.');
  return (data as Record<string, unknown>[]).map((s) => ({
    id: Number(s.id),
    assessment: assessmentOf(s.assessment),
    openedAt: text(s.openedAt),
    open: s.open === true,
    className: typeof s.className === 'string' ? s.className : null,
    mine: s.mine === true,
    pupils: Number(s.pupils) || 0,
  }));
}

/** A pupil's assessments for their column in the progress marker report (only their own answers and marks). */
export async function fetchPupilAssessments(pupil: string): Promise<SittingData[]> {
  const { data, error } = await supabase.rpc('teacher_assessment_results', { student: pupil });
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load this pupil’s assessments.');
  return (data as Record<string, unknown>[]).map((s) => ({
    id: Number(s.id),
    assessment: assessmentOf(s.assessment),
    openedAt: text(s.openedAt),
    chosen: ids(s.chosen),
    modes: modesOf(s.modes),
    pupils: [{ id: pupil, name: '', realName: '', handedInAt: typeof s.handedInAt === 'string' ? s.handedInAt : null }],
    answers: { [pupil]: readAnswers(s.answers) },
    teacher: { [pupil]: teacherMarks(s.teacher) },
  }));
}
