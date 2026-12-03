/**
 * Pipi's Hidden Shells' talking to the server (docs/PIPI-PLAN.md, section 3). The `pipi` server function keeps the pupil's
 * beach, makes each challenge from their maths records and replays it. The preview uses the browser-only trial instead
 * (trialBackend in src/games/pipi/backend.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type PipiBackend } from '../games/pipi/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';
import type { WrongKind } from '../../shared/pipi/round';
import { juniorClass } from './juniorClasses';

/** The real school server. */
export const livePipi: PipiBackend = fromServer(async (body) => {
  return askGameFunction('pipi', body, 'The beach couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export interface PipiSettings {
  enabled: boolean;
  /** The help in the sand (the frame and the outlines of the hiding pipi), on unless the teacher turns it off. */
  help: boolean;
}

export async function fetchPipiSettings(classId?: string | null): Promise<PipiSettings> {
  const row = await readSettings(['pipi_enabled', 'pipi_help'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Pipi’s Hidden Shells settings.');
  return { enabled: row.pipi_enabled === true, help: row.pipi_help !== false };
}

export const fetchPipiEnabled = async (classId?: string | null) => (await fetchPipiSettings(classId)).enabled;

/** Saves one setting or both (teacher_set_pipi leaves out the other). */
export async function savePipiSetting(change: Partial<PipiSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_pipi', {
    enabled: change.enabled ?? null, help: change.help ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

/** The teacher's Games table line for a class. */
export async function fetchPipiClass(classId: string): Promise<{ players: number; pearls: number }> {
  const data = await juniorClass<{ players: number; pearls: number }>(classId, 'pipi');
  if (!data) throw new FriendlyError('We couldn’t load Pipi’s Hidden Shells for this class.');
  return data;
}

export interface PipiStudent {
  daysDone: number;
  lastShellDay: string | null;
  /** The furthest level reached: 1 (wholes 3 to 5), 2 (6 and 7) or 3 (8 to 10). */
  reached: 1 | 2 | 3;
  lastPlayed: string;
  /** The commonest kind of first wrong choice in their last ten finished challenges (at least three, no tie); null when none stands out, or for rounds saved before this was kept. */
  slip?: WrongKind | null;
}

/** One student's beach, or null if they haven't played. */
export async function fetchPipiStudent(student: string): Promise<PipiStudent | null> {
  const { data, error } = await supabase.rpc('teacher_pipi_student', { student });
  if (error) throw new FriendlyError('We couldn’t load Pipi’s Hidden Shells for this student.');
  return (data ?? null) as PipiStudent | null;
}
