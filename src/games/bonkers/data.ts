/**
 * Smash Quest's talking to the server (docs/BONKERS-PLAN.md): the `bonkers` function makes each adventure's fights and
 * questions, marks every answer once and replays the adventure to save it. The teacher's switch is at the foot.
 */
import { supabase } from '../../lib/supabase';
import { askGameFunction } from '../../lib/gameFunction';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import { fromServer, type BonkersBackend } from './backend';

/** The real school server. */
export const liveBonkers: BonkersBackend = fromServer(async (body) => {
  return askGameFunction('bonkers', body, 'Smash Quest couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBonkersEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['bonkers_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Smash Quest settings.');
  return (row as Record<string, unknown>).bonkers_enabled !== false;
}

/** Saves the switch (teacher_set_bonkers, in the server migration). */
export async function saveBonkersEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_bonkers' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
