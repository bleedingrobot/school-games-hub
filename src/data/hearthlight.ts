/**
 * Hearthlight solo's talking to the server (docs/HEARTHLIGHT-PLAN.md). The `hearthlight` function makes and marks every
 * question and keeps the game's own save text. The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type HearthlightBackend } from '../games/hearthlight/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveHearthlight: HearthlightBackend = fromServer(async (body) => {
  return askGameFunction('hearthlight', body, 'Hearthlight couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchHearthlightEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['hearthlight_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Hearthlight settings.');
  return (row as Record<string, unknown>).hearthlight_enabled === true;
}

/** Saves the switch (teacher_set_hearthlight, in the server migration). */
export async function saveHearthlightEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_hearthlight' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
