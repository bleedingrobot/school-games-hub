/**
 * Test Yard (Stage 2): one test track as a simple shape, about 1 km a lap. A long start straight with boost pads, a
 * banked first corner, a long sweeper, a hilly S-bend, a back straight with a car-carrier jump over a pit, a split
 * round a container stack, a hairpin, and nitro cans along the way. The four real tracks come in Stage 5.
 */
import type { TrackDef } from '../track';

export const TEST_YARD: TrackDef = {
  id: 'testyard',
  name: 'Test Yard',
  width: 7,
  points: [
    [0, 0],
    [80, 0],
    [160, 0],
    [220, 12, 0, 8, -0.1],
    [252, 55, 0, 8, -0.12],
    [246, 112, 0, 7.5, -0.06],
    [208, 152, 1],
    [150, 160, 3],
    [110, 140, 4.5],
    [78, 168, 3],
    [36, 200, 1, 7.5],
    [-24, 212, 0, 7.5],
    [-86, 192, 0, 10],
    [-132, 150, 0, 9, -0.1],
    [-150, 90, 0, 7, -0.12],
    [-122, 38, 0, 7, -0.06],
    [-66, 8],
  ],
  pads: [
    { cp: 1, at: 0, lat: -3.5, length: 8, half: 2.5 },
    { cp: 1, at: 0, lat: 3.5, length: 8, half: 2.5 },
    { cp: 10, at: 10, lat: 0, length: 8, half: 3 },
  ],
  jumps: [{ cp: 11, at: 8, rise: 16, height: 2.6, gap: 9 }],
  cans: [
    { cp: 2, at: 0, lat: -4 },
    { cp: 2, at: 0, lat: 0 },
    { cp: 2, at: 0, lat: 4 },
    { cp: 5, at: 10, lat: 4.5, big: true },
    { cp: 8, at: 6, lat: -3 },
    { cp: 8, at: 6, lat: 3 },
    { cp: 14, at: 12, lat: -4.5, big: true },
    { cp: 15, at: 20, lat: 0 },
  ],
  crates: [
    { cp: 1, at: 40, count: 4 },
    { cp: 6, at: 4, count: 4 },
    { cp: 9, at: 30, count: 3 },
    { cp: 14, at: 30, count: 4 },
  ],
  boxes: [
    { cp: 12, at: 14, lat: 0, halfWidth: 1.4, halfLength: 6, height: 5.2, kind: 'container' },
    { cp: 6, at: 18, lat: -5, halfWidth: 1, halfLength: 1, height: 1.6, kind: 'crate' },
  ],
  circles: [
    { cp: 3, at: 4, lat: -8.5, r: 1.2, kind: 'tyres' },
    { cp: 9, at: 12, lat: 4.5, r: 0.8, kind: 'barrel' },
    { cp: 13, at: 6, lat: 7.5, r: 1.3, kind: 'tyres' },
    { cp: 15, at: 4, lat: -6, r: 1.6, kind: 'rock' },
  ],
};
