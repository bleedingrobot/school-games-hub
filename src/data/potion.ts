/**
 * Potion Shop's talking to the server (docs/POTION-PLAN.md). The `potion` function works out every coin and marks every
 * answer. The preview uses the browser-only trial instead (src/games/potion/trial.ts). The teacher's parts are at the foot.
 */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config';
import { supabase } from '../lib/supabase';
import { fromServer, type PotionBackend } from '../games/potion/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';
import { shortCache } from '../teacher/shortCache';

/** The real school server. */
export const livePotion: PotionBackend = fromServer(async (body) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { status: 401, body: { error: 'Please sign in again.' } };
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/potion`, {
      method: 'POST',
      signal: AbortSignal.timeout(12_000),
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { status: 503, body: { error: 'Potion Shop couldn’t be reached. Check the internet and try again.' } };
  }
  let parsed: Record<string, unknown> = {};
  try {
    parsed = (await response.json()) as Record<string, unknown>;
  } catch {
    // An empty or broken reply: the status still says what happened.
  }
  return { status: response.status, body: parsed };
});


// ---------------------------------------------------------------- the teacher's parts

export async function fetchPotionEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['potion_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Potion Shop settings.');
  return (row as Record<string, unknown>).potion_enabled === true;
}

/** Saves the switch (teacher_set_potion, in the server migration). */
export async function savePotionEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_potion' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

export interface PotionClass {
  /** Pupils with a shop. */
  players: number;
  /** The most maker kinds anyone in the class has grown (of 8). */
  kinds: number;
  /** New shops opened, added up over the class. */
  newShops: number;
  /** Right answers today, added up over the class. */
  rightToday: number;
}

/** One read for the class (the Games table). Shared for a few seconds between the teacher page's parts. */
export function fetchPotionClass(classId: string): Promise<PotionClass> {
  return shortCache(`potion:${classId}`, async () => {
    const { data, error } = await supabase.rpc('teacher_potion_class' as never, { target_class: classId } as never);
    if (error || !data) throw new FriendlyError('We couldn’t load Potion Shop for this class.');
    return data as PotionClass;
  });
}
