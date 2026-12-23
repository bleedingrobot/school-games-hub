/** Tiny Weather in the hub, on the school's `weather` server function (src/data/weather.ts). */
import { liveWeather } from '../../data/weather';
import { WeatherGame } from './WeatherGame';

export function WeatherPlay() {
  return <WeatherGame backend={liveWeather} />;
}
