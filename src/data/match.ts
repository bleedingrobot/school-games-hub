/**
 * Musical Match Saga’s talking to the server (docs/MATCH-PLAN.md). The `match` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/match/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type MatchBackend } from '../games/match/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveMatch: MatchBackend = fromServer(async (body) => {
  return askGameFunction('match', body, 'Musical Match Saga couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchMatchEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['match_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Musical Match Saga settings.');
  return (row as Record<string, unknown>).match_enabled === true;
}

/** Saves the switch (teacher_set_match, in the server migration). */
export async function saveMatchEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_match' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
