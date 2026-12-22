/**
 * Pom Patrol's talking to the server (docs/POM-PLAN.md). The `pom` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/pom/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PomBackend } from '../games/pom/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const livePom: PomBackend = fromServer(async (body) => {
  return askGameFunction('pom', body, 'Pom Patrol couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchPomEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['pom_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Pom Patrol settings.');
  return (row as Record<string, unknown>).pom_enabled === true;
}

/** Saves the switch (teacher_set_pom, in the server migration). */
export async function savePomEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_pom' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
