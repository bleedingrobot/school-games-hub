import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { WEATHER_ABOUT, saveWeatherClassSwitch, useWeatherCells, useWeatherClassSwitch, useWeatherSummary } from './teacher';
import { weatherOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const WeatherPlay = lazy(() => import('./WeatherPlay').then((m) => ({ default: m.WeatherPlay })));

/** A smiling cloud raining on a flower, with the sun behind it. */
function WeatherIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7fcdf2" />
      <circle cx="47" cy="17" r="10" fill="#ffc933" />
      <path d="M0 52 q16 -9 32 -4 t32 -2 v4 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#79c456" />
      <path d="M32 59 v-9" stroke="#2f7d3a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="49" r="4.5" fill="#ff6f8d" />
      <circle cx="32" cy="49" r="1.8" fill="#ffe04d" />
      <path d="M20 40 l-1.5 5 M29 40 l-1 4 M41 40 l-1.5 5" stroke="#2f86d6" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M15 37 a9 9 0 0 1 1 -18 a12 12 0 0 1 22 -3 a10 10 0 0 1 11 21 z" fill="#fff" stroke="#5f7fae" strokeWidth="1.6" />
      <circle cx="26" cy="26" r="2" fill="#1f3a5f" />
      <circle cx="36" cy="26" r="2" fill="#1f3a5f" />
      <path d="M27.5 30 q3.5 3.5 7 0" fill="none" stroke="#1f3a5f" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="21.5" cy="30" r="2.2" fill="#ff9fb2" />
      <circle cx="40.5" cy="30" r="2.2" fill="#ff9fb2" />
    </svg>
  );
}

/**
 * Tiny Weather (docs/WEATHER-PLAN.md; id weather): a small cloud looks after a village with rain, wind, snow, shade and
 * lightning, through 36 forecasts and an endless Forever Day (our own game). A big drink, a rainbow, one more chance, each
 * cloud friend and double sunbeams need a right answer; the `weather` server function makes and marks every question from
 * the pupil's maths focus, and keeps the forecasts (in order, 4 on the first day and then two new ones a day). On the
 * dashboard while `weatherOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const weather: GameDefinition = {
  order: 1120,
  on: weatherOn,
  id: 'weather',
  name: 'Tiny Weather',
  tagline: 'Be a small cloud and keep the village happy',
  colours: ['#2f8fd0', '#1f5f8f'],
  Icon: WeatherIcon,
  Play: WeatherPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useWeatherClassSwitch, save: saveWeatherClassSwitch, about: WEATHER_ABOUT },
    useSummary: useWeatherSummary,
    progressColumns: { note: 'forecasts finished', useCells: useWeatherCells },
  },
};

export { weatherOn } from './switch';

export default weather;
