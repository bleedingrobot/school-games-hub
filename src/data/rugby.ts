/**
 * Rugby Goal Kick's talking to the server (docs/RUGBY-PLAN.md). The `rugby` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/rugby/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type RugbyBackend } from '../games/rugby/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveRugby: RugbyBackend = fromServer(async (body) => {
  return askGameFunction('rugby', body, 'Rugby Goal Kick couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchRugbyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['rugby_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Rugby Goal Kick settings.');
  return (row as Record<string, unknown>).rugby_enabled === true;
}

/** Saves the switch (teacher_set_rugby, in the server migration). */
export async function saveRugbyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_rugby' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
