/**
 * Magic Attic’s talking to the server (docs/ATTIC-PLAN.md). The `attic` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/attic/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type AtticBackend } from '../games/attic/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveAttic: AtticBackend = fromServer(async (body) => {
  return askGameFunction('attic', body, 'Magic Attic couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchAtticEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['attic_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Magic Attic settings.');
  return (row as Record<string, unknown>).attic_enabled === true;
}

/** Saves the switch (teacher_set_attic, in the server migration). */
export async function saveAtticEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_attic' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
