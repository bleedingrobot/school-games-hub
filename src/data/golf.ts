/**
 * Mini Golf’s talking to the server (docs/GOLF-PLAN.md). The `golf` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/golf/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type GolfBackend } from '../games/golf/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveGolf: GolfBackend = fromServer(async (body) => {
  return askGameFunction('golf', body, 'Mini Golf couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchGolfEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['golf_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Mini Golf settings.');
  return (row as Record<string, unknown>).golf_enabled === true;
}

/** Saves the switch (teacher_set_golf, in the server migration). */
export async function saveGolfEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_golf' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
