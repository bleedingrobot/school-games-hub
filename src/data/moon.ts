/**
 * Moon Touchdown's talking to the server (docs/MOON-PLAN.md). The `moon` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/moon/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type MoonBackend } from '../games/moon/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveMoon: MoonBackend = fromServer(async (body) => {
  return askGameFunction('moon', body, 'Moon Touchdown couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchMoonEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['moon_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Moon Touchdown settings.');
  return (row as Record<string, unknown>).moon_enabled === true;
}

/** Saves the switch (teacher_set_moon, in the server migration). */
export async function saveMoonEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_moon' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
