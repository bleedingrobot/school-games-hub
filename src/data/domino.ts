/**
 * Domino Topple's talking to the server (docs/DOMINO-PLAN.md). The `domino` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/domino/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type DominoBackend } from '../games/domino/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveDomino: DominoBackend = fromServer(async (body) => {
  return askGameFunction('domino', body, 'Domino Topple couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchDominoEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['domino_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Domino Topple settings.');
  return (row as Record<string, unknown>).domino_enabled === true;
}

/** Saves the switch (teacher_set_domino, in the server migration). */
export async function saveDominoEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_domino' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
