/**
 * Rocket Cars's talking to the server (docs/ROCKETCARS-PLAN.md). The `rocketcars` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/rocketcars/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type RocketCarsBackend } from '../games/rocketcars/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveRocketCars: RocketCarsBackend = fromServer(async (body) => {
  return askGameFunction('rocketcars', body, 'Rocket Cars couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchRocketCarsEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['rocketcars_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Rocket Cars settings.');
  return (row as Record<string, unknown>).rocketcars_enabled === true;
}

/** Saves the switch (teacher_set_rocketcars, in the server migration). */
export async function saveRocketCarsEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_rocketcars' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
