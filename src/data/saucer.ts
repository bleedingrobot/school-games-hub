/**
 * Saucer Snatch's talking to the server (docs/SAUCER-PLAN.md). The `saucer` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/saucer/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SaucerBackend } from '../games/saucer/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSaucer: SaucerBackend = fromServer(async (body) => {
  return askGameFunction('saucer', body, 'Saucer Snatch couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSaucerEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['saucer_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Saucer Snatch settings.');
  return (row as Record<string, unknown>).saucer_enabled === true;
}

/** Saves the switch (teacher_set_saucer, in the server migration). */
export async function saveSaucerEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_saucer' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
