/**
 * Echo Cave's talking to the server (docs/ECHO-PLAN.md). The `echo` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/echo/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type EchoBackend } from '../games/echo/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveEcho: EchoBackend = fromServer(async (body) => {
  return askGameFunction('echo', body, 'Echo Cave couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchEchoEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['echo_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Echo Cave settings.');
  return (row as Record<string, unknown>).echo_enabled === true;
}

/** Saves the switch (teacher_set_echo, in the server migration). */
export async function saveEchoEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_echo' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
