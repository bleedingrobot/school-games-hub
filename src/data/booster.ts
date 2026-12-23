/** Booster Draft talking to the server (docs/BOOSTER-PLAN.md): the class tables' `booster` function and the teachers' switch. */
import type { TableBackend } from '../games/booster/backend';
import { DuoError } from '../duo/backend';
import { askGameFunction } from '../lib/gameFunction';
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { liveDuo } from './duo';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

async function ask<T>(body: object): Promise<T> {
  const r = await askGameFunction('booster', body, 'The class table couldn’t be reached. Check the internet and try again.');
  if (r.status === 200) return r.body as T;
  throw new DuoError(typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.', typeof r.body.code === 'string' ? r.body.code : undefined);
}
export const liveBooster: TableBackend = {
  duo: liveDuo('booster'),
  rooms: () => ask({ type: 'rooms' }),
  join: (room, watch) => ask({ type: 'join', room, watch }),
  finish: (end) => ask({ type: 'finish', end }),
};

export async function fetchBoosterEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['booster_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Booster Draft settings.');
  return (row as Record<string, unknown>).booster_enabled === true;
}

/** Saves the switch (teacher_set_booster, in the server migration). */
export async function saveBoosterEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_booster' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
