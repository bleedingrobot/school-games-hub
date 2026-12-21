/**
 * Menagerie's talking to the server (docs/MENAGERIE-PLAN.md). The `menagerie` function makes and marks every question. The
 * preview uses the browser-only trial instead (src/games/menagerie/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type MenagerieBackend } from '../games/menagerie/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveMenagerie: MenagerieBackend = fromServer(async (body) => {
  return askGameFunction('menagerie', body, 'Menagerie couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchMenagerieEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['menagerie_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Menagerie settings.');
  return (row as Record<string, unknown>).menagerie_enabled === true;
}

/** Saves the switch (teacher_set_menagerie, in the server migration). */
export async function saveMenagerieEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_menagerie' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
