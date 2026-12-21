/**
 * Roadster Flip's talking to the server (docs/ROADSTER-PLAN.md). The `roadster` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/roadster/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type RoadsterBackend } from '../games/roadster/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveRoadster: RoadsterBackend = fromServer(async (body) => {
  return askGameFunction('roadster', body, 'Roadster Flip couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchRoadsterEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['roadster_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Roadster Flip settings.');
  return (row as Record<string, unknown>).roadster_enabled === true;
}

/** Saves the switch (teacher_set_roadster, in the server migration). */
export async function saveRoadsterEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_roadster' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
