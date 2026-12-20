/**
 * CatDuck Pinball’s talking to the server (docs/CATDUCK-PLAN.md). The `catduck` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/catduck/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type CatDuckBackend } from '../games/catduck/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveCatDuck: CatDuckBackend = fromServer(async (body) => {
  return askGameFunction('catduck', body, 'CatDuck Pinball couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchCatDuckEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['catduck_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the CatDuck Pinball settings.');
  return (row as Record<string, unknown>).catduck_enabled === true;
}

/** Saves the switch (teacher_set_catduck, in the server migration). */
export async function saveCatDuckEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_catduck' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
