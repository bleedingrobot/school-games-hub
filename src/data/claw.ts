/**
 * Claw Machine's talking to the server (docs/CLAW-PLAN.md). The `claw` function makes and marks every question. The
 * preview uses the browser-only trial instead (src/games/claw/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ClawBackend } from '../games/claw/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveClaw: ClawBackend = fromServer(async (body) => {
  return askGameFunction('claw', body, 'Claw Machine couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchClawEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['claw_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Claw Machine settings.');
  return (row as Record<string, unknown>).claw_enabled === true;
}

/** Saves the switch (teacher_set_claw, in the server migration). */
export async function saveClawEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_claw' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
