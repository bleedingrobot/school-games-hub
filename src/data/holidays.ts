/**
 * Holiday quests (docs/plans/holiday-quests/PLAN.md, migration 20261206102927_holiday_quests.sql). Everything that counts
 * is worked out on the server; these only read it.
 */
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';

export interface HolidayProgress {
  id: string;
  count: number;
  target: number;
  done: boolean;
}

export interface MyHoliday {
  quest: string;
  year: number;
  today: string;
  ends: string;
  challenges: HolidayProgress[];
  /** Challenges finished by everyone at my school (the meter). */
  school: number;
  /** How many at my school have finished them all. */
  legends: number;
}

export interface TeacherHoliday {
  quest: string;
  year: number;
  today: string;
  running: boolean;
  school: number;
  pupils: { id: string; challenges: HolidayProgress[] }[];
}

export interface AdminHolidayRow {
  quest: string;
  year: number;
  starts: string;
  ends: string;
  on: boolean;
  onAt: string | null;
  offAt: string | null;
  school: number;
  players: number;
}

/** Null when I'm not in it (not Years 4 to 6), or no quest is on at my school today. */
export async function fetchMyHoliday(): Promise<MyHoliday | null> {
  const { data, error } = await supabase.rpc('my_holiday');
  if (error) throw new FriendlyError('We couldn’t load the holiday quest.');
  return (data as MyHoliday | null) ?? null;
}

/** Null when no quest is on (or just finished with wins) at my school. */
export async function fetchTeacherHoliday(classId: string): Promise<TeacherHoliday | null> {
  const { data, error } = await supabase.rpc('teacher_holiday_class', { target_class: classId });
  if (error) throw new FriendlyError(error.message?.includes('your classes') ? error.message : 'We couldn’t load the holiday quest.');
  return (data as TeacherHoliday | null) ?? null;
}

export async function fetchAdminHolidays(): Promise<{ today: string; quests: AdminHolidayRow[] }> {
  const { data, error } = await supabase.rpc('admin_holidays');
  if (error || !data) throw new FriendlyError('We couldn’t load the holiday quests.');
  return data as { today: string; quests: AdminHolidayRow[] };
}

/** School admins only (the server checks). */
export async function setHolidayOn(quest: string, year: number, on: boolean): Promise<void> {
  const { error } = await supabase.rpc('admin_set_holiday', { which: quest, yr: year, turn_on: on });
  if (error) throw new FriendlyError(error.message || 'That didn’t work. Please try again.');
}
