/**
 * Night Docks (docs/IRON-PLAN.md, section 5): the Harbour Cup's home, always in the rain (less grip in the bends). A long
 * quayside straight, a container swinging across the road on a crane, the shortcut through a container ship's hold (a
 * narrow inside lane past a container stack), and the loading-ramp jump.
 */
import type { TrackDef } from '../track';

export const DOCKS: TrackDef = {
  id: 'docks',
  name: 'Night Docks',
  width: 8,
  wet: true,
  points: [
    [0, 0],
    [110, 0],
    [200, 0],
    [250, 40, 0, 8, -0.1],
    [255, 100, 0, 8, -0.1],
    [220, 145],
    [160, 152],
    [90, 155],
    [40, 185, 0, 12],
    [-20, 200, 0, 12],
    [-80, 185, 1],
    [-122, 148, 2],
    [-140, 88, 2],
    [-135, 30, 0, 8, -0.08],
    [-90, 0],
  ],
  pads: [
    { cp: 1, at: 0, lat: -4, length: 8, half: 2.5 },
    { cp: 1, at: 0, lat: 4, length: 8, half: 2.5 },
    { cp: 13, at: 30, lat: 0, length: 8, half: 3 },
  ],
  jumps: [{ cp: 11, at: 20, rise: 18, height: 3.2, gap: 12 }],
  cans: [
    { cp: 2, at: 0, lat: 0 },
    { cp: 4, at: 20, lat: 5, big: true },
    { cp: 7, at: 10, lat: -4 },
    { cp: 9, at: 10, lat: 9, big: true },
    { cp: 13, at: 10, lat: -3 },
  ],
  crates: [
    { cp: 1, at: 40, count: 4 },
    { cp: 5, at: 20, count: 4 },
    { cp: 10, at: 10, count: 4 },
    { cp: 13, at: 45, count: 4 },
  ],
  boxes: [
    // The container stack in the ship's hold: the shortcut is the narrow lane on its inside.
    { cp: 8, at: 30, lat: -3.5, halfWidth: 2.4, halfLength: 14, height: 5.2, kind: 'container' },
    { cp: 3, at: 25, lat: -9.5, halfWidth: 1.2, halfLength: 3, height: 2.6, kind: 'container' },
  ],
  circles: [
    { cp: 12, at: 20, lat: 7, r: 0.9, kind: 'barrel' },
  ],
  hazards: [
    { kind: 'swing', cp: 6, at: 25, lat: 0, half: 6.5, length: 6, period: 150, on: 0 },
  ],
  shortcut: { cp: 8, at: 15, length: 32, lat: -8 },
};
