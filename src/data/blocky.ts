/**
 * Blocky Survivors's talking to the server (docs/BLOCKY-PLAN.md). The `blocky` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/blocky/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BlockyBackend } from '../games/blocky/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBlocky: BlockyBackend = fromServer(async (body) => {
  return askGameFunction('blocky', body, 'Blocky Survivors couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBlockyEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['blocky_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Blocky Survivors settings.');
  return (row as Record<string, unknown>).blocky_enabled === true;
}

/** Saves the switch (teacher_set_blocky, in the server migration). */
export async function saveBlockyEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_blocky' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
