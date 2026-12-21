/**
 * Paper Plane’s talking to the server (docs/PLANE-PLAN.md). The `plane` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/plane/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PlaneBackend } from '../games/plane/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const livePlane: PlaneBackend = fromServer(async (body) => {
  return askGameFunction('plane', body, 'Paper Plane couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchPlaneEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['plane_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Paper Plane settings.');
  return (row as Record<string, unknown>).plane_enabled === true;
}

/** Saves the switch (teacher_set_plane, in the server migration). */
export async function savePlaneEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_plane' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
