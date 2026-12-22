/**
 * Blob Knight's talking to the server (docs/BLOB-PLAN.md). The `blob` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/blob/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type BlobBackend } from '../games/blob/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveBlob: BlobBackend = fromServer(async (body) => {
  return askGameFunction('blob', body, 'Blob Knight couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchBlobEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['blob_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Blob Knight settings.');
  return (row as Record<string, unknown>).blob_enabled === true;
}

/** Saves the switch (teacher_set_blob, in the server migration). */
export async function saveBlobEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_blob' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
