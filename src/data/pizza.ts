/**
 * Block City Pizza Dash's talking to the server (docs/PIZZA-PLAN.md). The `pizza` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/pizza/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PizzaBackend } from '../games/pizza/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const livePizza: PizzaBackend = fromServer(async (body) => {
  return askGameFunction('pizza', body, 'Block City Pizza Dash couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchPizzaEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['pizza_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Block City Pizza Dash settings.');
  return (row as Record<string, unknown>).pizza_enabled === true;
}

/** Saves the switch (teacher_set_pizza, in the server migration). */
export async function savePizzaEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_pizza' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
