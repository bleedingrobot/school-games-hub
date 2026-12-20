/**
 * Whisker Trap’s talking to the server (docs/WHISKER-PLAN.md). The `whisker` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/whisker/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type WhiskerBackend } from '../games/whisker/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveWhisker: WhiskerBackend = fromServer(async (body) => {
  return askGameFunction('whisker', body, 'Whisker Trap couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchWhiskerEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['whisker_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Whisker Trap settings.');
  return (row as Record<string, unknown>).whisker_enabled === true;
}

/** Saves the switch (teacher_set_whisker, in the server migration). */
export async function saveWhiskerEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_whisker' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
