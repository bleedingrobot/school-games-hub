/**
 * Scrapyard (docs/IRON-PLAN.md, section 5): the Scrap Cup's home. A long start straight with boost pads, a banked
 * sweeper, Crusher Alley (two presses slamming on a beat, each over one half of the road), a left kink, the shortcut
 * through a stack of crushed cars (the inside lane is narrow but short), the car-carrier jump over a pit on the back
 * straight, and a magnet crane dragging cars sideways in the last bend.
 */
import type { TrackDef } from '../track';

export const SCRAPYARD: TrackDef = {
  id: 'scrapyard',
  name: 'Scrapyard',
  width: 7.5,
  points: [
    [0, 0],
    [90, 0],
    [170, 0],
    [225, 25, 0, 8, -0.1],
    [245, 80, 0, 8, -0.1],
    [225, 135, 0, 7.5],
    [170, 160, 0, 7.5],
    [110, 165, 0, 7.5],
    [40, 175, 1],
    [-10, 200, 2],
    [-70, 205, 2, 12],
    [-125, 175, 1, 12],
    [-150, 120, 0, 8],
    [-150, 60, 0, 8],
    [-125, 15, 0, 8, -0.08],
    [-70, 0],
  ],
  pads: [
    { cp: 1, at: 0, lat: -3.5, length: 8, half: 2.5 },
    { cp: 1, at: 0, lat: 3.5, length: 8, half: 2.5 },
    { cp: 12, at: 2, lat: 0, length: 8, half: 3 },
  ],
  jumps: [{ cp: 12, at: 18, rise: 16, height: 2.8, gap: 10 }],
  cans: [
    { cp: 2, at: 0, lat: -4 },
    { cp: 2, at: 0, lat: 4 },
    { cp: 5, at: 10, lat: 4.5, big: true },
    { cp: 8, at: 10, lat: 0 },
    { cp: 10, at: 25, lat: 8.5, big: true },
    { cp: 14, at: 20, lat: -3 },
  ],
  crates: [
    { cp: 1, at: 40, count: 4 },
    { cp: 5, at: 30, count: 4 },
    { cp: 9, at: 10, count: 3 },
    { cp: 13, at: 25, count: 4 },
  ],
  boxes: [
    // The crushed-car stack the shortcut squeezes past (the inside, right-hand lane).
    { cp: 10, at: 22, lat: 3, halfWidth: 2.4, halfLength: 13, height: 4.5, kind: 'container' },
  ],
  circles: [
    { cp: 3, at: 6, lat: -9, r: 1.2, kind: 'tyres' },
    { cp: 7, at: 30, lat: 0, r: 0.8, kind: 'barrel' },
    { cp: 13, at: 5, lat: 7, r: 1.2, kind: 'tyres' },
  ],
  hazards: [
    { kind: 'crusher', cp: 6, at: 12, lat: -3.6, half: 3.6, length: 7, period: 96, on: 66 },
    { kind: 'crusher', cp: 7, at: 22, lat: 3.6, half: 3.6, length: 7, period: 96, on: 66 },
    { kind: 'magnet', cp: 14, at: 0, lat: 0, half: 8, length: 34, period: 150, on: 90, power: 6 },
  ],
  shortcut: { cp: 10, at: 9, length: 26, lat: 9 },
};
