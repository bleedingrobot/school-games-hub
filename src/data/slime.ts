/**
 * Slime Tamer's talking to the server (docs/SLIME-PLAN.md). The `slime` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/slime/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SlimeBackend } from '../games/slime/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSlime: SlimeBackend = fromServer(async (body) => {
  return askGameFunction('slime', body, 'Slime Tamer couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSlimeEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['slime_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Slime Tamer settings.');
  return (row as Record<string, unknown>).slime_enabled === true;
}

/** Saves the switch (teacher_set_slime, in the server migration). */
export async function saveSlimeEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_slime' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
