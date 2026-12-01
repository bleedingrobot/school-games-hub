/**
 * Steel Foundry (docs/IRON-PLAN.md, section 5): the Furnace Cup's home. Conveyor belts on the start straight (the left
 * belt runs your way, the right one against you), molten metal pouring on a timer over half the road in two bends, the
 * catwalk shortcut over the furnace (a narrow inside lane past the furnace wall), and the jump across the slag pit.
 */
import type { TrackDef } from '../track';

export const FOUNDRY: TrackDef = {
  id: 'foundry',
  name: 'Steel Foundry',
  width: 7.5,
  points: [
    [0, 0],
    [100, 0],
    [190, 0],
    [240, 30, 0, 8, -0.1],
    [250, 90, 0, 8, -0.1],
    [218, 136, 1],
    [168, 142, 2],
    [122, 116, 3],
    [70, 110, 3, 11.5],
    [30, 140, 2, 11.5],
    [-20, 162, 1],
    [-90, 162, 0, 8],
    [-150, 132, 0, 8, -0.1],
    [-172, 72, 0, 7.5],
    [-142, 20, 0, 8, -0.08],
    [-70, 0],
  ],
  pads: [
    { cp: 9, at: 30, lat: 0, length: 8, half: 3 },
    { cp: 15, at: 20, lat: 0, length: 8, half: 3 },
  ],
  jumps: [{ cp: 10, at: 22, rise: 16, height: 2.6, gap: 11 }],
  cans: [
    { cp: 2, at: 5, lat: 0 },
    { cp: 4, at: 10, lat: 4.5, big: true },
    { cp: 7, at: 10, lat: -3 },
    { cp: 8, at: 20, lat: -8, big: true },
    { cp: 13, at: 20, lat: 3 },
  ],
  crates: [
    { cp: 2, at: 30, count: 4 },
    { cp: 6, at: 15, count: 4 },
    { cp: 11, at: 10, count: 4 },
    { cp: 14, at: 30, count: 3 },
  ],
  boxes: [
    // The furnace wall: the catwalk runs past it on the inside of the bend.
    { cp: 8, at: 12, lat: 3.2, halfWidth: 2.3, halfLength: 12, height: 6, kind: 'crusher' },
  ],
  circles: [
    { cp: 5, at: 10, lat: 7, r: 1.0, kind: 'barrel' },
    { cp: 12, at: 30, lat: -7.5, r: 1.2, kind: 'tyres' },
  ],
  hazards: [
    { kind: 'belt', cp: 1, at: 10, lat: -3.75, half: 3.75, length: 60, period: 30, on: 0, power: 4 },
    { kind: 'belt', cp: 1, at: 10, lat: 3.75, half: 3.75, length: 60, period: 30, on: 0, power: -6 },
    { kind: 'pour', cp: 5, at: 8, lat: -4, half: 3.5, length: 9, period: 120, on: 72 },
    { kind: 'pour', cp: 12, at: 10, lat: 4, half: 3.5, length: 9, period: 120, on: 72 },
  ],
  shortcut: { cp: 8, at: 0, length: 26, lat: 8 },
};
