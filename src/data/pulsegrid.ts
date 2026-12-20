/**
 * Pulse Grid’s talking to the server (docs/PULSEGRID-PLAN.md). The `pulsegrid` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/pulsegrid/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PulseGridBackend } from '../games/pulsegrid/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const livePulseGrid: PulseGridBackend = fromServer(async (body) => {
  return askGameFunction('pulsegrid', body, 'Pulse Grid couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchPulseGridEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['pulsegrid_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Pulse Grid settings.');
  return (row as Record<string, unknown>).pulsegrid_enabled === true;
}

/** Saves the switch (teacher_set_pulsegrid, in the server migration). */
export async function savePulseGridEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_pulsegrid' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
