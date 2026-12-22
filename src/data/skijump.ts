/**
 * Extreme Ski Jumping's talking to the server (docs/SKIJUMP-PLAN.md). The `skijump` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/skijump/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SkiJumpBackend } from '../games/skijump/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSkiJump: SkiJumpBackend = fromServer(async (body) => {
  return askGameFunction('skijump', body, 'Extreme Ski Jumping couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSkiJumpEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['skijump_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Extreme Ski Jumping settings.');
  return (row as Record<string, unknown>).skijump_enabled === true;
}

/** Saves the switch (teacher_set_skijump, in the server migration). */
export async function saveSkiJumpEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_skijump' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
