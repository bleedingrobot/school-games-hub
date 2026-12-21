/**
 * Magic Star Adventure's talking to the server (docs/MAGICSTAR-PLAN.md). The `magicstar` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/magicstar/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type MagicStarBackend } from '../games/magicstar/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveMagicStar: MagicStarBackend = fromServer(async (body) => {
  return askGameFunction('magicstar', body, 'Magic Star Adventure couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchMagicStarEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['magicstar_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Magic Star Adventure settings.');
  return (row as Record<string, unknown>).magicstar_enabled === true;
}

/** Saves the switch (teacher_set_magicstar, in the server migration). */
export async function saveMagicStarEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_magicstar' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
