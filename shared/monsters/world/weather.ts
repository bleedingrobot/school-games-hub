/**
 * Today's weather in each area, and the "rare monster spotted today" note (docs/MONSTERS-QUESTS-PLAN.md
 * section 8). Both come from the New Zealand date only, so the whole class sees the same weather and
 * the same rare monster on the same day, and the server can work them out too. No clock: pass the day in.
 */
import { formAt, RARE_FAMILIES, speciesOf } from '../monsterBook';
import type { TypeId } from '../types';

export type Weather = 'sunny' | 'rain' | 'wind' | 'fog' | 'snow' | SpaceWeather;
/** Space weather on Planet Numora (docs/plans/monsters-alien-world/PLAN.md section 8, stage AW.7). */
export type SpaceWeather = 'meteor' | 'moons' | 'storm' | 'calm';

/** EASY TO EDIT: which weathers each area can have (a name twice is twice as likely), and which type each brings out. */
export const WEATHER = {
  byArea: {
    1: ['sunny', 'sunny', 'rain', 'wind', 'fog'],
    2: ['sunny', 'sunny', 'rain', 'wind'],
    3: ['sunny', 'sunny', 'wind', 'fog'],
    4: ['sunny', 'snow', 'snow', 'wind', 'fog'],
    5: ['fog', 'fog', 'rain', 'sunny'],
    6: ['sunny', 'rain', 'wind', 'fog'],
    // Planet Numora: the same space weather list in every region.
    8: ['meteor', 'moons', 'storm', 'calm', 'calm'],
    9: ['meteor', 'moons', 'storm', 'calm', 'calm'],
    10: ['meteor', 'moons', 'storm', 'calm', 'calm'],
    11: ['meteor', 'moons', 'storm', 'calm', 'calm'],
    12: ['meteor', 'moons', 'storm', 'calm', 'calm'],
    13: ['meteor', 'moons', 'storm', 'calm', 'calm'],
  } as Record<number, Weather[]>,
  /** The types that turn up more in this weather, and how much more. */
  brings: { sunny: ['fire'], rain: ['water'], wind: ['leaf'], fog: ['spark'], snow: ['ice'], meteor: ['crystal', 'gravity'], moons: [], storm: ['plasma', 'void'], calm: [] } as Record<Weather, readonly TypeId[]>,
  boost: 2,
  /** Weather that makes uncommon and rare monsters turn up more (a meteor shower a little, a double-moon night twice as much). */
  rares: { meteor: 1.5, moons: 2 } as Partial<Record<Weather, number>>,
  /** The spotted family is this many times as likely in its area today. */
  spottedBoost: 2,
};

export const WEATHER_LABEL: Record<Weather, string> = { sunny: 'Sunny', rain: 'Rain', wind: 'Windy', fog: 'Foggy', snow: 'Snow', meteor: 'Meteor shower', moons: 'Double-moon night', storm: 'Star storm', calm: 'Calm skies' };

export const SPACE_WEATHERS: readonly SpaceWeather[] = ['meteor', 'moons', 'storm', 'calm'];

/** A small, steady number from a string (FNV-1a). */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/** The weather in an area (1 to 6, or a bonus area's main area) on a NZ day ("2026-11-02"). Towns are always sunny. */
export function weatherFor(day: string, area: number): Weather {
  const list = WEATHER.byArea[area];
  if (!list) return 'sunny';
  return list[hash(`${day}:weather:${area}`) % list.length];
}

/**
 * Where each uncommon and rare family is first met: its area, and the places in that area it lives, for "spotted today".
 * A table rather than worked out from the maps, so the home page can show it without loading them (areas.test.ts checks it).
 */
export const SPOT_HOMES: Readonly<Record<string, { area: number; place: string }>> = {
  placepetal: { area: 1, place: 'Kauri Bush' },
  carrycrab: { area: 2, place: 'Shell Beach and Lagoon Isle' },
  squaremander: { area: 2, place: 'Shell Beach' },
  remaindeer: { area: 2, place: 'Shell Beach and Lagoon Isle' },
  denomibolt: { area: 2, place: 'Shell Beach and Lagoon Isle' },
  centipebble: { area: 2, place: 'Shell Beach' },
  kilokiwi: { area: 3, place: 'Steam Valley' },
  plustoise: { area: 2, place: 'Lagoon Isle' },
  arraydillo: { area: 3, place: 'Steam Valley' },
  shareseal: { area: 2, place: 'Lagoon Isle' },
  quarterowl: { area: 2, place: 'Lagoon Isle' },
  tuatenth: { area: 3, place: 'Steam Valley' },
};

/** Today's spotted monster, the same for the whole class: one uncommon or rare family, twice as likely in its area today. */
export function spottedToday(day: string): { family: string; area: number; place: string } {
  const families = Object.keys(SPOT_HOMES);
  const family = families[hash(`${day}:spotted`) % families.length];
  return { family, ...SPOT_HOMES[family] };
}

/** The "spotted today" line for the notice board and the home page card. */
export function spottedNote(day: string): string {
  const s = spottedToday(day);
  const rare = RARE_FAMILIES[s.family] ? 'rare' : 'uncommon';
  const at = /^(Shell Beach|Lagoon Isle)/.test(s.place) ? 'on' : 'in';
  return `Spotted today: ${rare === 'rare' ? 'a rare' : 'an uncommon'} ${speciesOf(formAt(s.family, 1)).name} ${at} ${s.place}!`;
}

/** What changes the wild odds today in one area: its weather and the spotted family, if it lives here. */
export interface Today {
  weather: Weather;
  spotted?: string;
}
