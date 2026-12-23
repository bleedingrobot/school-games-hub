/**
 * Fold's talking to the server (docs/FOLD-PLAN.md). The `fold` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/fold/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type FoldBackend } from '../games/fold/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveFold: FoldBackend = fromServer(async (body) => {
  return askGameFunction('fold', body, 'Fold couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchFoldEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['fold_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Fold settings.');
  return (row as Record<string, unknown>).fold_enabled === true;
}

/** Saves the switch (teacher_set_fold, in the server migration). */
export async function saveFoldEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_fold' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
