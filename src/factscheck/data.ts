/**
 * Teacher-run basic facts checks (migration 20261201160000_facts_check_sittings.sql, James 1 Dec 2026): the teacher starts a
 * check for a class, pupils type its code in the Lobby, and the code stays open a week. Term dates (admin) drive the week 5
 * and week 10 reminder on Today. Every call goes through a function that checks who is asking.
 */
import { supabase } from '../lib/supabase';
import { FriendlyError } from '../data/profile';
import type { Term } from './terms';

function fail(error: { code?: string; message?: string } | null, fallback: string): never {
  if (error?.code && ['22023', '42501', '55000'].includes(error.code) && error.message && !error.message.includes('permission denied')) {
    throw new FriendlyError(error.message);
  }
  throw new FriendlyError(fallback);
}

const text = (v: unknown) => (typeof v === 'string' ? v : '');
const when = (v: unknown) => (typeof v === 'string' ? v : null);

// ---- Term dates ----

function termsOf(data: unknown): Term[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((t) => ({ starts: text((t as Record<string, unknown>).starts), ends: text((t as Record<string, unknown>).ends) }))
    .filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.starts) && /^\d{4}-\d{2}-\d{2}$/.test(t.ends));
}

/** The school's term dates (any teacher). None when they can't be read: the reminder just doesn't show. */
export async function fetchSchoolTerms(): Promise<Term[]> {
  const { data, error } = await supabase.rpc('school_terms');
  if (error) return [];
  return termsOf(data);
}

export async function fetchAdminTerms(): Promise<Term[]> {
  const { data, error } = await supabase.rpc('admin_school_terms');
  if (error) fail(error, 'We couldn’t load the term dates.');
  return termsOf(data);
}

export async function saveAdminTerms(year: number, terms: Term[]): Promise<void> {
  const { error } = await supabase.rpc('admin_set_school_terms', { term_year: year, terms });
  if (error) fail(error, 'We couldn’t save the term dates.');
}

// ---- The teacher ----

export interface CheckSitting {
  id: number;
  code: string;
  open: boolean;
  openedAt: string;
  endedAt: string | null;
  joined: number;
  done: number;
}

export async function openFactsCheck(classId: string): Promise<{ id: number; code: string }> {
  const { data, error } = await supabase.rpc('facts_check_open', { target_class: classId });
  if (error || !data) fail(error, 'We couldn’t start the check. Try again.');
  const d = data as Record<string, unknown>;
  return { id: Number(d.id), code: text(d.code) };
}

export async function fetchClassCheckSittings(classId: string): Promise<CheckSitting[]> {
  const { data, error } = await supabase.rpc('facts_check_class_sittings', { target_class: classId });
  if (error) fail(error, 'We couldn’t load the class’s checks.');
  return (Array.isArray(data) ? data : []).map((raw) => {
    const s = raw as Record<string, unknown>;
    return {
      id: Number(s.id),
      code: text(s.code),
      open: s.open === true,
      openedAt: text(s.openedAt),
      endedAt: when(s.endedAt),
      joined: Number(s.joined) || 0,
      done: Number(s.done) || 0,
    };
  });
}

export interface CheckPupilRow {
  id: string;
  name: string;
  realName: string;
  joinedAt: string | null;
  doneAt: string | null;
}

export interface CheckView {
  id: number;
  code: string;
  open: boolean;
  openedAt: string;
  endedAt: string | null;
  classId: string;
  className: string;
  pupils: CheckPupilRow[];
}

export async function fetchCheckView(sitting: number): Promise<CheckView> {
  const { data, error } = await supabase.rpc('facts_check_teacher_view', { target: sitting });
  if (error || !data) fail(error, 'We couldn’t load the check.');
  const d = data as Record<string, unknown>;
  return {
    id: Number(d.id),
    code: text(d.code),
    open: d.open === true,
    openedAt: text(d.openedAt),
    endedAt: when(d.endedAt),
    classId: text(d.classId),
    className: text(d.className),
    pupils: (Array.isArray(d.pupils) ? d.pupils : []).map((raw) => {
      const p = raw as Record<string, unknown>;
      return { id: text(p.id), name: text(p.name), realName: text(p.realName), joinedAt: when(p.joinedAt), doneAt: when(p.doneAt) };
    }),
  };
}

export async function endFactsCheck(sitting: number): Promise<void> {
  const { error } = await supabase.rpc('facts_check_end', { target: sitting });
  if (error) fail(error, 'We couldn’t end the check. Try again.');
}

// ---- The pupil ----

export interface PupilCheckState {
  id: number;
  open: boolean;
  done: boolean;
}

const stateOf = (data: unknown): PupilCheckState | null => {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  return { id: Number(d.id), open: d.open === true, done: d.done === true };
};

/** The Lobby's code box: an open check of my class with this code (joining it), or null. */
export async function joinFactsCheck(code: string): Promise<PupilCheckState | null> {
  const { data, error } = await supabase.rpc('facts_check_join', { join_code: code });
  if (error) return null;
  return stateOf(data);
}

/** Training opened with ?check=: is it one of my class's, still open, and have I done it? Null if it can't be read. */
export async function fetchPupilCheckState(sitting: number): Promise<PupilCheckState | null> {
  const { data, error } = await supabase.rpc('facts_check_pupil_state', { target: sitting });
  if (error) return null;
  return stateOf(data);
}
