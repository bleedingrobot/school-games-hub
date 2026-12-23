/**
 * Tiny Weather's talking to the server (docs/WEATHER-PLAN.md). The `weather` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/weather/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type WeatherBackend } from '../games/weather/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveWeather: WeatherBackend = fromServer(async (body) => {
  return askGameFunction('weather', body, 'Tiny Weather couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchWeatherEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['weather_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Tiny Weather settings.');
  return (row as Record<string, unknown>).weather_enabled === true;
}

/** Saves the switch (teacher_set_weather, in the server migration). */
export async function saveWeatherEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_weather' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
