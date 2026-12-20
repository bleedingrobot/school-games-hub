/**
 * Little Lines’ talking to the server (docs/LINES-PLAN.md). The `lines` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/lines/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type LinesBackend } from '../games/lines/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveLines: LinesBackend = fromServer(async (body) => {
  return askGameFunction('lines', body, 'Little Lines couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchLinesEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['lines_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Little Lines settings.');
  return (row as Record<string, unknown>).lines_enabled === true;
}

/** Saves the switch (teacher_set_lines, in the server migration). */
export async function saveLinesEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_lines' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
