/**
 * Valor Party's talking to the server (docs/VALOR-PLAN.md). The `valor` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/valor/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ValorBackend } from '../games/valor/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveValor: ValorBackend = fromServer(async (body) => {
  return askGameFunction('valor', body, 'Valor Party couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchValorEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['valor_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Valor Party settings.');
  return (row as Record<string, unknown>).valor_enabled === true;
}

/** Saves the switch (teacher_set_valor, in the server migration). */
export async function saveValorEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_valor' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
