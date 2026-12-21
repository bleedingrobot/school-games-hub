/**
 * Hyper Ping Pong's talking to the server (docs/PINGPONG-PLAN.md). The `pingpong` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/pingpong/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PingPongBackend } from '../games/pingpong/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const livePingPong: PingPongBackend = fromServer(async (body) => {
  return askGameFunction('pingpong', body, 'Hyper Ping Pong couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchPingPongEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['pingpong_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Hyper Ping Pong settings.');
  return (row as Record<string, unknown>).pingpong_enabled === true;
}

/** Saves the switch (teacher_set_pingpong, in the server migration). */
export async function savePingPongEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_pingpong' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
