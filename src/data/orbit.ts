/**
 * Spellbound Orbit's talking to the server (docs/ORBIT-PLAN.md). The `orbit` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/orbit/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type OrbitBackend } from '../games/orbit/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveOrbit: OrbitBackend = fromServer(async (body) => {
  return askGameFunction('orbit', body, 'Spellbound Orbit couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchOrbitEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['orbit_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Spellbound Orbit settings.');
  return (row as Record<string, unknown>).orbit_enabled === true;
}

/** Saves the switch (teacher_set_orbit, in the server migration). */
export async function saveOrbitEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_orbit' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
