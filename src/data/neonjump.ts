/**
 * Neon Jump's talking to the server (docs/NEONJUMP-PLAN.md section 7). The `neonjump` server function makes and marks
 * every question and replays each run's inputs before it saves a time. The preview uses the browser-only trial instead
 * (src/games/neonjump/trial.ts). The teacher's parts are at the foot.
 */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config';
import { supabase } from '../lib/supabase';
import { fromServer, type NeonJumpBackend } from '../games/neonjump/backend';
import type { Progress } from '../../shared/neonjump/collection';
import type { MathsSwitch } from '../../shared/space/mathsSwitch';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveNeonJump: NeonJumpBackend = fromServer(async (body) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { status: 401, body: { error: 'Please sign in again.' } };
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/neonjump`, {
      method: 'POST',
      signal: AbortSignal.timeout(12_000),
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { status: 503, body: { error: 'Neon Jump couldn’t be reached. Check the internet and try again.' } };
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

export interface NeonJumpSettings {
  enabled: boolean;
  maths: MathsSwitch;
}

export async function fetchNeonJumpSettings(classId?: string | null): Promise<NeonJumpSettings> {
  const row = await readSettings(['neonjump_enabled', 'neonjump_maths'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Neon Jump settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.neonjump_maths) ?? 'on';
  return { enabled: row.neonjump_enabled === true, maths };
}

export const fetchNeonJumpEnabled = async (classId?: string | null) => (await fetchNeonJumpSettings(classId)).enabled;

export interface NeonJumpStudent {
  progress: Progress;
  lastPlayed: string;
  /** Finished runs in all. */
  runs: number;
}

/** One student's levels, or null if they haven't played (teacher_neonjump_student). */
export async function fetchNeonJumpStudent(student: string): Promise<NeonJumpStudent | null> {
  const { data, error } = await supabase.rpc('teacher_neonjump_student', { student });
  if (error) throw new FriendlyError('We couldn’t load Neon Jump for this student.');
  return (data ?? null) as NeonJumpStudent | null;
}

/** Saves the switch or the maths setting (teacher_set_neonjump leaves out the other). */
export async function saveNeonJumpSetting(change: Partial<NeonJumpSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_neonjump', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
