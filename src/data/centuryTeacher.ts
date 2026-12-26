/** Century Club for teachers: the class's week for the Progress tab (`teacher_century_week`) and the class switch. */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** One pupil's school week (Monday to Friday, New Zealand dates): answers counted each day and whether each day reached 100. */
export interface CenturyWeek {
  days: number[];
  done: boolean[];
  /** How many of each day's answers were literacy. */
  literacy?: number[];
}

/** The class's week, by pupil id. */
export async function fetchCenturyWeek(classId: string): Promise<Record<string, CenturyWeek>> {
  const { data, error } = await supabase.rpc('teacher_century_week' as never, { target_class: classId } as never);
  if (error || !data || typeof data !== 'object') throw new FriendlyError('We couldn’t load Century Club.');
  return data as Record<string, CenturyWeek>;
}

/** Is Century Club on for the class? On unless a teacher turned it off. */
export async function fetchCenturyEnabled(classId: string): Promise<boolean> {
  const row = await readSettings(['century_enabled'], classId);
  if (!row) throw new Error('We couldn’t load this setting.');
  return row.century_enabled !== false;
}

export async function saveCenturyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_century' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

/** The dot for a day: ● reached 100, ◐ answered some, ○ none. */
export const centuryDot = (answered: number, done: boolean): string => (done ? '●' : answered > 0 ? '◐' : '○');

export const weekTotal = (w: CenturyWeek): number => w.days.reduce((a, b) => a + b, 0);
