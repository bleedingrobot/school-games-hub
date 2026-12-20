/**
 * Atelier Air Hockey’s talking to the server (docs/HOCKEY-PLAN.md). The `hockey` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/hockey/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type HockeyBackend } from '../games/hockey/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveHockey: HockeyBackend = fromServer(async (body) => {
  return askGameFunction('hockey', body, 'Atelier Air Hockey couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchHockeyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['hockey_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Atelier Air Hockey settings.');
  return (row as Record<string, unknown>).hockey_enabled === true;
}

/** Saves the switch (teacher_set_hockey, in the server migration). */
export async function saveHockeyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_hockey' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
