/**
 * Reading the settings of one class for the Teacher page's class picker.
 *
 * A student (or a teacher with no picker) reads the one settings row that applies to them straight from the table; the
 * database only lets them see that one. That row is read whole (a signed-in person may read every column) and remembered
 * for 5 minutes (settingsMemory.ts), so every switch on every page shares one request. A teacher who has picked a class
 * reads that class's row through a function that checks they teach it. Either way the caller gets the row, or null if it
 * could not be read.
 *
 * A picked class's row is shared too (3 Dec 2026): the Games and Progress tabs ask for it once per game row, about 40 times
 * each on opening, and it is the same row every time. Callers within CLASS_KEEP_MS of each other share one request; a
 * failed read is not kept, and every saved setting (forgetSettings) drops it at once.
 */
import { supabase } from '../lib/supabase';
import { applyReleases } from './gameReleases';
import { forgetSettings, onSettingsForgotten, rememberedSettings, replaceSettingsIfChanged, type SettingsRow } from './settingsMemory';

export type { SettingsRow };

/** The whole row, and with it which games haven't come out yet (gameReleases.ts; the database works `releases` out for the reader). */
const OWN_ROW = '*,releases';

/** `maxAgeMs` (pupils' row only) is how old a remembered row may be before it is read again; the default is 5 minutes.
 * `columns` are the ones the caller uses; with no class picked the whole row comes back (it is shared by every caller). */
export async function readSettings(_columns: string[], classId?: string | null, maxAgeMs?: number): Promise<SettingsRow | null> {
  if (classId) return classRow(classId);
  return rememberedSettings(async () => {
    const { data, error } = await supabase.from('app_settings').select(OWN_ROW).maybeSingle();
    if (error || !data) return null;
    return applyReleases(data as unknown as SettingsRow);
  }, maxAgeMs);
}

/** How long a picked class's row is shared between callers. Short, so a change made on another device shows soon. */
export const CLASS_KEEP_MS = 10_000;
const classRows = new Map<string, { at: number; row: Promise<SettingsRow | null> }>();
onSettingsForgotten(() => classRows.clear());

function classRow(classId: string): Promise<SettingsRow | null> {
  const hit = classRows.get(classId);
  if (hit && Date.now() - hit.at < CLASS_KEEP_MS) return hit.row;
  const entry = {
    at: Date.now(),
    row: (async (): Promise<SettingsRow | null> => {
      const { data, error } = await supabase.rpc('teacher_class_settings', { target_class: classId });
      if (error || !data || typeof data !== 'object') return null;
      return data as SettingsRow;
    })(),
  };
  classRows.set(classId, entry);
  // A failed read (null or thrown) is not kept, so the next caller asks again.
  const drop = () => { if (classRows.get(classId) === entry) classRows.delete(classId); };
  entry.row.then((row) => { if (!row) drop(); }, drop);
  return entry.row;
}

/** Reads the person's own row afresh (one request) and says whether it differs from the remembered one; if so it is replaced. */
export async function refreshSettings(): Promise<boolean> {
  const { data, error } = await supabase.from('app_settings').select(OWN_ROW).maybeSingle();
  return !error && !!data && replaceSettingsIfChanged(applyReleases(data as unknown as SettingsRow));
}

/** Whether students in this class may pick their own maths focus (the switch is on unless it was turned off). */
export async function fetchStudentsChooseFocus(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['students_choose_focus'], classId);
  return row?.students_choose_focus !== false;
}

export async function saveStudentsChooseFocus(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_students_choose_focus', { enabled, target_class: classId });
  forgetSettings();
  if (error) throw new Error(error.message);
}
