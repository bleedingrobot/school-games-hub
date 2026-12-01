/**
 * Admin > Ladder timing (James, 2 Dec 2026; migration 20261202091436_ladder_timing.sql): the skills a school admin switched
 * between timed and untimed, and switching them. The defaults are in shared/maths/untimed.ts.
 */
import { supabase } from '../lib/supabase';
import { setTiming, type TimingChoice } from '../../shared/maths/untimed';
import { FriendlyError } from './profile';

/** A switched skill with who switched it and when. */
export interface TimingRow extends TimingChoice {
  changedAt: string;
  changedBy: string;
}

export function parseTimingRows(raw: unknown): TimingRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    if (!r || typeof r !== 'object') return [];
    const o = r as Record<string, unknown>;
    if (typeof o.skill !== 'string' || typeof o.untimed !== 'boolean') return [];
    return [{ skill: o.skill, untimed: o.untimed, changedAt: typeof o.changedAt === 'string' ? o.changedAt : '', changedBy: typeof o.changedBy === 'string' ? o.changedBy : '' }];
  });
}

export async function fetchTimingRows(): Promise<TimingRow[]> {
  const { data, error } = await supabase.rpc('admin_ladder_timing');
  if (error) throw new FriendlyError(error.code === '42501' ? 'This page is for school admins.' : 'We couldn’t load the ladder timing. Please try again.');
  const rows = parseTimingRows(data);
  // This page's own question boxes (and the teacher's games in this tab) use the new list straight away.
  setTiming(rows);
  return rows;
}

/** Switches skills: true untimed, false timed, null back to the default. */
export async function switchTiming(skills: string[], untimed: boolean | null): Promise<void> {
  const { error } = await supabase.rpc('set_ladder_timing', { skills, make_untimed: untimed });
  if (error) throw new FriendlyError('We couldn’t save that. Please try again.');
}

