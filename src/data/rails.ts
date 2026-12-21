/**
 * Rail Builder’ talking to the server (docs/RAILS-PLAN.md). The `rails` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/rails/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type RailsBackend } from '../games/rails/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveRails: RailsBackend = fromServer(async (body) => {
  return askGameFunction('rails', body, 'Rail Builder couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchRailsEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['rails_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Rail Builder settings.');
  return (row as Record<string, unknown>).rails_enabled === true;
}

/** Saves the switch (teacher_set_rails, in the server migration). */
export async function saveRailsEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_rails' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
