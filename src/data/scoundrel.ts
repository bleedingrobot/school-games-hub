/**
 * Dungeon Scoundrel's talking to the server (docs/SCOUNDREL-PLAN.md). The `scoundrel` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/scoundrel/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ScoundrelBackend } from '../games/scoundrel/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveScoundrel: ScoundrelBackend = fromServer(async (body) => {
  return askGameFunction('scoundrel', body, 'Dungeon Scoundrel couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchScoundrelEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['scoundrel_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Dungeon Scoundrel settings.');
  return (row as Record<string, unknown>).scoundrel_enabled === true;
}

/** Saves the switch (teacher_set_scoundrel, in the server migration). */
export async function saveScoundrelEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_scoundrel' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
