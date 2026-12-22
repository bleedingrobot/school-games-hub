/**
 * Bite's talking to the server (docs/BITE-PLAN.md). The `bite` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/bite/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BiteBackend } from '../games/bite/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBite: BiteBackend = fromServer(async (body) => {
  return askGameFunction('bite', body, 'Bite couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBiteEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['bite_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Bite settings.');
  return (row as Record<string, unknown>).bite_enabled === true;
}

/** Saves the switch (teacher_set_bite, in the server migration). */
export async function saveBiteEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_bite' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
