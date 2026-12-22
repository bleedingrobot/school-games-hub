/** The 30 courses of Tandem Drift, and the Long Road that never ends (docs/TANDEM-PLAN.md). */
import { Builder, type Course, type Kind, type Part } from './course';

export const WORLDS = ['Sunny Farm', 'Lakeside', 'Snowy Pass', 'Red Canyon', 'Night Fair'] as const;
export const A_WORLD = 6;
/** The course number of the Long Road. */
export const LONG = 0;

/** `par`: seconds for the fast star. `parts`: what the road is made of, each with a size from 1 to 4. */
export interface Spec { name: string; par: number; parts: string; seed?: number }
export const COURSES: readonly Spec[] = [
  // ---- Sunny Farm
  { name: 'First Drive', par: 50, parts: 'bends:1 boost:1 bends:1 sweep:1' },
  { name: 'Hay Bale Bend', par: 60, parts: 'bends:1 slalom:1 sweep:1 slalom:1 bends:1' },
  { name: 'Sheep Street', par: 60, parts: 'bends:1 sheep:1 hill:1 sheep:1 sweep:1' },
  { name: 'Muddy Tyres', par: 60, parts: 'bends:2 mud:1 corners:1 mud:2 boost:1' },
  { name: 'Mind the Train', par: 75, parts: 'sweep:1 gate:1 bends:2 slalom:1 gate:1 hill:1' },
  { name: 'The Farm Rally', par: 95, parts: 'bends:2 sheep:2 jump:1 swap:1 mud:2 hairpin:1 gate:1 boost:2' },
  // ---- Lakeside
  { name: 'Plank Bridge', par: 60, parts: 'bends:2 bridge:1 sweep:1 bridge:1 bends:1' },
  { name: 'Splash Jump', par: 55, parts: 'bends:1 jump:1 corners:1 jump:2 sweep:2' },
  { name: 'Swap Shore', par: 65, parts: 'bends:2 swap:1 slalom:1 swap:1 bridge:1 boost:1' },
  { name: 'Barrel Bay', par: 60, parts: 'slalom:2 split:1 hairpin:1 slalom:2 jump:1' },
  { name: 'Windy Pier', par: 60, parts: 'bends:2 wind:1 hill:2 wind:2 corners:1' },
  { name: 'The Lake Loop', par: 95, parts: 'boost:1 jump:2 bridge:2 swap:1 split:2 hairpin:2 wind:1 jump:3' },
  // ---- Snowy Pass
  { name: 'Slippery Start', par: 60, parts: 'bends:1 ice:1 hill:1 ice:2 bends:2' },
  { name: 'Snowball Alley', par: 55, parts: 'sweep:1 roll:1 corners:1 roll:2 boost:1' },
  { name: 'Snowman Slalom', par: 65, parts: 'slalom:2 ice:2 slalom:3 hill:2 sweep:2' },
  { name: 'Ice Tunnel', par: 65, parts: 'bends:2 tunnel:1 ice:3 tunnel:2 jump:2 hairpin:1' },
  { name: 'Switchback Mountain', par: 80, parts: 'hill:3 hairpin:1 hairpin:2 swap:1 hairpin:2 hill:3' },
  { name: 'The Big Freeze', par: 100, parts: 'roll:2 ice:3 bridge:2 swap:1 jump:3 slalom:3 tunnel:2 ice:4' },
  // ---- Red Canyon
  { name: 'Dusty Trail', par: 60, parts: 'bends:3 mud:2 corners:2 boost:2 hill:2' },
  { name: 'Canyon Leap', par: 65, parts: 'jump:2 sweep:2 jump:3 hairpin:2 jump:3' },
  { name: 'Rolling Rocks', par: 65, parts: 'roll:2 corners:2 split:2 roll:3 bends:3' },
  { name: 'Ledge Road', par: 65, parts: 'bridge:2 swap:1 bridge:3 wind:2 swap:1 bridge:2' },
  { name: 'Runaway Railway', par: 85, parts: 'gate:2 tunnel:2 hill:3 gate:2 slalom:3 boost:2' },
  { name: 'The Grand Canyon', par: 100, parts: 'corners:2 jump:4 roll:3 swap:1 bridge:3 mud:3 tunnel:3 jump:4' },
  // ---- Night Fair
  { name: 'Bouncy Boulevard', par: 55, parts: 'bends:2 bounce:1 slalom:2 bounce:2 sweep:3' },
  { name: 'Swing Time', par: 60, parts: 'boost:2 swing:1 corners:2 swing:2 split:2' },
  { name: 'Swap Disco', par: 80, parts: 'swap:1 slalom:2 swap:1 bends:3 swap:1 bounce:2 swap:1 sweep:2' },
  { name: 'Turbo Lane', par: 80, parts: 'boost:4 jump:4 boost:3 wind:3 hairpin:2 boost:3' },
  { name: 'Ghost Train', par: 75, parts: 'tunnel:3 gate:2 swing:2 swap:1 tunnel:3 roll:3 bridge:2' },
  { name: 'The Grand Tandem', par: 115, parts: 'sheep:2 jump:4 swap:1 ice:3 bridge:3 swap:1 swing:3 bounce:2 hairpin:3 boost:4' },
];

export const partsOf = (text: string): Part[] => text.split(' ').map((p) => p.split(':')).map(([k, n]) => [k as Kind, Number(n)]);

/** What the Long Road is made of: easy parts first, then anything. */
const EASY = partsOf('bends:1 sweep:1 slalom:1 hill:1 boost:1 sheep:1 mud:1 corners:1 split:1');
const MORE = partsOf('bends:2 bends:3 corners:2 hairpin:1 hairpin:2 sweep:2 slalom:2 hill:2 jump:1 jump:2 jump:3 bridge:1 bridge:2 sheep:2 gate:1 ice:1 ice:2 mud:2 roll:1 roll:2 boost:2 swing:1 bounce:1 wind:1 split:2 tunnel:1 swap:1 swap:1');
export const LONG_PARTS = 40;
/** A pit stop this often on the Long Road. */
export const LONG_PIT = 5;

export function courseFor(lv: number, seed: number): Course {
  if (lv !== LONG) {
    const spec = COURSES[lv - 1] ?? COURSES[0];
    const b = new Builder(spec.name, Math.floor((lv - 1) / A_WORLD), lv * 101 + (spec.seed ?? 0));
    const parts = partsOf(spec.parts);
    const mid = Math.ceil(parts.length / 2);
    // Golden wheels near the start, the middle and the end, never on a swap gate.
    const can = parts.flatMap(([k], i) => (k === 'swap' ? [] : [i]));
    const wheels = [can[Math.min(1, can.length - 3)], can[Math.floor(can.length / 2)], can[can.length - 1]];
    parts.forEach(([k, n], i) => b.add(k, n, { wheel: wheels.includes(i), pit: i === mid }));
    return b.done();
  }
  const b = new Builder('The Long Road', seed % WORLDS.length, seed);
  const last: Kind[] = [];
  for (let i = 0; i < LONG_PARTS; i++) {
    const from = i < 5 ? EASY : MORE;
    let pick = from[Math.floor(b.next() * from.length)];
    while (last.includes(pick[0])) pick = from[Math.floor(b.next() * from.length)];
    last.push(pick[0]);
    if (last.length > 4) last.shift();
    b.add(pick[0], pick[1], { pit: i > 0 && i % LONG_PIT === 0 });
  }
  return b.done();
}

/** One star to finish, one for all the golden wheels, one for finishing inside the time. */
export const starsFor = (lv: number, wheels: number, ms: number): number => 1 + (wheels >= 3 ? 1 : 0) + (ms <= COURSES[lv - 1].par * 1000 ? 1 : 0);
