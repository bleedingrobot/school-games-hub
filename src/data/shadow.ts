/**
 * Shadow Shift's talking to the server (docs/SHADOW-PLAN.md). The `shadow` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/shadow/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ShadowBackend } from '../games/shadow/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveShadow: ShadowBackend = fromServer(async (body) => {
  return askGameFunction('shadow', body, 'Shadow Shift couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchShadowEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['shadow_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Shadow Shift settings.');
  return (row as Record<string, unknown>).shadow_enabled === true;
}

/** Saves the switch (teacher_set_shadow, in the server migration). */
export async function saveShadowEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_shadow' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
