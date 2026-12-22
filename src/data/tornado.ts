/**
 * Tornado Simulator's talking to the server. The `tornado` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/tornado/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type TornadoBackend } from '../games/tornado/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveTornado: TornadoBackend = fromServer(async (body) => {
  return askGameFunction('tornado', body, 'Tornado Simulator couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchTornadoEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['tornado_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Tornado Simulator settings.');
  return (row as Record<string, unknown>).tornado_enabled === true;
}

/** Saves the switch (teacher_set_tornado, in the server migration). */
export async function saveTornadoEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_tornado' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
