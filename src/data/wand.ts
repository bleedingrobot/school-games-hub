/**
 * Wand Duel's talking to the server (docs/WAND-PLAN.md). The `wand` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/wand/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type WandBackend } from '../games/wand/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveWand: WandBackend = fromServer(async (body) => {
  return askGameFunction('wand', body, 'Wand Duel couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchWandEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['wand_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Wand Duel settings.');
  return (row as Record<string, unknown>).wand_enabled === true;
}

/** Saves the switch (teacher_set_wand, in the server migration). */
export async function saveWandEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_wand' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
