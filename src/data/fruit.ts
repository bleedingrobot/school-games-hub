/**
 * Fruit Slice Party’s talking to the server (docs/FRUIT-PLAN.md). The `fruit` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/fruit/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type FruitBackend } from '../games/fruit/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveFruit: FruitBackend = fromServer(async (body) => {
  return askGameFunction('fruit', body, 'Fruit Slice Party couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchFruitEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['fruit_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Fruit Slice Party settings.');
  return (row as Record<string, unknown>).fruit_enabled === true;
}

/** Saves the switch (teacher_set_fruit, in the server migration). */
export async function saveFruitEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_fruit' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
