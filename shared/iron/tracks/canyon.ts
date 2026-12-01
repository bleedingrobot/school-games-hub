/**
 * Desert Canyon (docs/IRON-PLAN.md, section 5): the Dust Cup's home. A narrow, twisty canyon road with two rockfall
 * stretches (a shadow warns, then a rock lands somewhere across the road), the broken bridge jump on the high straight,
 * the slot-canyon shortcut (a narrow inside lane past a rock pillar), and dust storms that roll through (they only cut
 * sight).
 */
import type { TrackDef } from '../track';

export const CANYON: TrackDef = {
  id: 'canyon',
  name: 'Desert Canyon',
  width: 7,
  dust: true,
  points: [
    [0, 0],
    [80, 0],
    [150, -10],
    [210, 10, 0, 7],
    [240, 60, 1, 7, -0.08],
    [230, 120, 2],
    [190, 165, 3],
    [130, 182, 4],
    [60, 186, 4],
    [10, 162, 3, 11],
    [-30, 122, 2, 11],
    [-80, 110, 1],
    [-140, 122, 0],
    [-185, 82, 0, 7, -0.1],
    [-180, 25, 0],
    [-130, 0],
    [-60, -5],
  ],
  pads: [
    { cp: 1, at: 10, lat: 0, length: 8, half: 3 },
    { cp: 7, at: 2, lat: 0, length: 8, half: 3 },
  ],
  jumps: [{ cp: 7, at: 22, rise: 16, height: 3, gap: 12 }],
  cans: [
    { cp: 2, at: 10, lat: -3 },
    { cp: 4, at: 20, lat: 4, big: true },
    { cp: 9, at: 30, lat: 7.5, big: true },
    { cp: 12, at: 20, lat: 0 },
    { cp: 15, at: 20, lat: 3 },
  ],
  crates: [
    { cp: 1, at: 40, count: 4 },
    { cp: 6, at: 10, count: 3 },
    { cp: 11, at: 20, count: 4 },
    { cp: 14, at: 20, count: 3 },
  ],
  boxes: [],
  circles: [
    // The rock pillar the slot canyon squeezes past (inside, right-hand lane).
    { cp: 9, at: 26, lat: 3.4, r: 3.2, kind: 'rock' },
    { cp: 3, at: 10, lat: -8, r: 1.4, kind: 'rock' },
    { cp: 13, at: 25, lat: 8, r: 1.5, kind: 'rock' },
  ],
  hazards: [
    { kind: 'rock', cp: 5, at: 0, lat: 0, half: 7, length: 26, period: 105, on: 45 },
    { kind: 'rock', cp: 12, at: 8, lat: 0, half: 7, length: 26, period: 105, on: 45 },
  ],
  shortcut: { cp: 9, at: 10, length: 30, lat: 8 },
};
