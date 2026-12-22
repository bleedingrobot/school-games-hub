/**
 * Every row on the Pulse's games table: the hub's games (registry), the two that live outside it (Quick looks, Basic facts
 * training), grouped like the dashboard, with Activities on their own. The server counts the same ids
 * (pulse_plays, newest in migration 20261129142114_pulse_new_games.sql): a new game must be added there too, or it shows 0 goes.
 */
import { HUB_GAMES } from '../../../shared/hubGames';
import { ALL_GAMES, GAMES } from '../../games/registry';
import type { GameDefinition } from '../../games/types';

export type PulseGroup = 'foundational' | 'no-maths' | 'easy-maths' | 'complex-maths' | 'activities' | 'practice';

export const PULSE_GROUPS: { group: PulseGroup; title: string }[] = [
  { group: 'foundational', title: 'Foundational skills' },
  { group: 'no-maths', title: 'No maths' },
  { group: 'easy-maths', title: 'Easy maths' },
  { group: 'complex-maths', title: 'Complex maths' },
  { group: 'activities', title: 'Activities' },
  { group: 'practice', title: 'Maths practice' },
];

export interface PulseRow {
  id: string;
  name: string;
  tagline: string;
  group: PulseGroup;
  /** The registry game, for its on/off switch; null for Quick looks and training. */
  game: GameDefinition | null;
  inDevelopment: boolean;
  /** What one go is, in the game's words. */
  unit: string;
}

/** What one counted go is, where it isn't "a finished game". */
const UNITS: Record<string, string> = {
  ...Object.fromEntries(HUB_GAMES.map((g) => [g.id, g.pulseUnit])),
  trader: 'days played',
  potion: 'days played',
  bonkers: 'adventures',
  classlive: 'pupils joining a session',
  showdown: 'pupils joining a battle',
  glyph: 'temple goes started',
  orderup: 'sets started',
  'quick-looks': 'sessions',
  training: 'sessions',
  kingdom: 'reigns',
  decree: 'reigns',
  marble: 'runs',
  toonflap: 'runs',
  neonjump: 'runs',
  goblinstorm: 'runs',
  circuit: 'races',
  iron: 'races',
  falcon: 'flights',
  boostball: 'matches',
  cinderwatch: 'battles',
  cozy: 'visits',
  citty: 'adventures',
  snack: 'snack stacks',
  spout: 'brick carts',
  klepto: 'heists',
  boat: 'voyages',
  salvage: 'trips',
  squirm: 'maths sets',
  pulsegrid: 'maths sets',
  catduck: 'maths sets',
  cranky: 'maths sets',
  safari: 'maths sets',
  snowdrift: 'maths sets',
  match: 'maths sets',
  halfpipe: 'maths sets',
  quimble: 'maths sets',
  whisker: 'maths sets',
  hockey: 'maths sets',
  fruit: 'maths sets',
  golf: 'rounds',
  attic: 'maths sets',
  rails: 'maths sets',
  moon: 'missions',
  rugby: 'maths sets',
  discdogs: 'maths sets',
  hotair: 'maths sets',
  parkour: 'maths sets',
  kaiju: 'maths sets',
  skyway: 'maths sets',
  magicstar: 'maths sets',
  fluff: 'maths sets',
  slime: 'maths sets',
  bashers: 'maths sets',
  derby: 'maths sets',
  clay: 'maths sets',
  skybreak: 'maths sets',
  mist: 'races finished',
  pingpong: 'maths sets',
  skijump: 'maths sets',
  blob: 'maths sets',
  hyperforge: 'maths sets',
  pelico: 'maths sets',
  waveriders: 'maths sets',
  overdrive: 'maths sets',
  pizza: 'maths sets',
  roadster: 'maths sets',
  wobble: 'maths sets',
  tanks: 'maths sets',
  wand: 'maths sets',
  menagerie: 'zoo crates',
  claw: 'coin crates',
  doodle: 'courses finished',
  hivebound: 'pouches flown home',
  plane: 'rounds logged',
  crayon: 'levels solved',
  merry: 'walks',
  blocky: 'power sets',
  hearthlight: 'lanterns',
  reel: 'trips',
  hollow: 'days played',
  tinytown: 'carts',
  thrill: 'park grants',
  mine: 'runs',
  starweb: 'skies finished',
  century: 'days played',
};

const EXTRA: PulseRow[] = [
  { id: 'quick-looks', name: 'Quick looks', tagline: 'See small numbers at a glance (subitising)', group: 'foundational', game: null, inDevelopment: false, unit: UNITS['quick-looks'] },
  { id: 'century', name: 'Century Club', tagline: '100 maths ladder questions a day', group: 'practice', game: null, inDevelopment: false, unit: UNITS.century },
  { id: 'training', name: 'Basic facts training', tagline: 'Quick daily practice of the basic facts', group: 'practice', game: null, inDevelopment: false, unit: UNITS.training },
];

const rowOf = (g: GameDefinition): PulseRow => ({
  id: g.id,
  name: g.name,
  tagline: g.tagline,
  group: g.activity ? 'activities' : (g.group ?? 'complex-maths'),
  game: g,
  inDevelopment: g.inDevelopment === true,
  unit: UNITS[g.id] ?? (g.group === 'foundational' ? 'rounds' : 'games'),
});

/** Every game on the hub now, plus any the server counted that isn't switched on in code any more. */
export function pulseRows(countedIds: string[] = []): PulseRow[] {
  const rows = [...GAMES.map(rowOf), ...EXTRA];
  for (const id of countedIds) {
    if (rows.some((r) => r.id === id)) continue;
    const old = ALL_GAMES.find((g) => g.id === id);
    if (old) rows.push(rowOf(old));
  }
  return rows;
}
