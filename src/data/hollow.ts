/**
 * Harvest Hollow's talking to the server (docs/HOLLOW-PLAN.md). The `hollow` function works out every coin and marks every
 * answer. The preview uses the browser-only trial instead (src/games/hollow/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type HollowBackend } from '../games/hollow/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';
import { shortCache } from '../teacher/shortCache';

/** The real school server. */
export const liveHollow: HollowBackend = fromServer(async (body) => {
  return askGameFunction('hollow', body, 'Harvest Hollow couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchHollowEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['hollow_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Harvest Hollow settings.');
  return (row as Record<string, unknown>).hollow_enabled === true;
}

/** Saves the switch (teacher_set_hollow, in the server migration). */
export async function saveHollowEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_hollow' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

export interface HollowClass {
  players: number;
  /** The highest farm level anyone in the class has reached. */
  level: number;
  /** Orders filled, added up over the class. */
  orders: number;
  rightToday: number;
}

export function fetchHollowClass(classId: string): Promise<HollowClass> {
  return shortCache(`hollow:${classId}`, async () => {
    const { data, error } = await supabase.rpc('teacher_hollow_class' as never, { target_class: classId } as never);
    if (error || !data) throw new FriendlyError('We couldn’t load Harvest Hollow for this class.');
    return data as HollowClass;
  });
}
