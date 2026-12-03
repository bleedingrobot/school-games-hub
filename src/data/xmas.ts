/**
 * Christmas Spirit (docs/plans/xmas-spirit/PLAN.md, migration 20261204071553_xmas_spirit.sql). Everything that counts is
 * worked out on the server; these only read it.
 */
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';

export interface XmasProgress {
  id: string;
  count: number;
  target: number;
  done: boolean;
}

export interface MyXmas {
  today: string;
  challenges: XmasProgress[];
  /** Challenges finished by everyone at my school (the Spirit meter). */
  school: number;
  /** How many at my school have finished all 10. */
  legends: number;
}

export interface TeacherXmas {
  today: string;
  /** Started by a school admin and not stopped. */
  running: boolean;
  school: number;
  pupils: { id: string; done: string[]; counts: Record<string, number> }[];
}

/** Null when I'm not in it (not Years 4 to 6) or it isn't December 2026. */
export async function fetchMyXmas(): Promise<MyXmas | null> {
  const { data, error } = await supabase.rpc('my_xmas');
  if (error) throw new FriendlyError('We couldn’t load Christmas Spirit.');
  return (data as MyXmas | null) ?? null;
}

export async function fetchTeacherXmas(classId: string): Promise<TeacherXmas> {
  const { data, error } = await supabase.rpc('teacher_xmas_class', { target_class: classId });
  if (error || !data) throw new FriendlyError(error?.message?.includes('your classes') ? error.message : 'We couldn’t load Christmas Spirit.');
  return data as TeacherXmas;
}

export interface AdminXmas {
  today: string;
  running: boolean;
  startedOn: string | null;
  stoppedAt: string | null;
  school: number;
  players: number;
  legends: number;
}

export async function fetchAdminXmas(): Promise<AdminXmas> {
  const { data, error } = await supabase.rpc('admin_xmas');
  if (error || !data) throw new FriendlyError('We couldn’t load Christmas Spirit.');
  return data as AdminXmas;
}

/** School admins only (the server checks). */
export async function setXmasRunning(on: boolean): Promise<void> {
  const { error } = await supabase.rpc(on ? 'admin_start_xmas' : 'admin_stop_xmas');
  if (error) throw new FriendlyError(error.message || 'That didn’t work. Please try again.');
}
