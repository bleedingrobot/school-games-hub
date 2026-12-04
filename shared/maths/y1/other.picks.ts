/** Year 1 patterns, time and shape card: pick questions whose right choice is a word, a picture or a time. Checked from the screen text. */
import { expect } from 'vitest';

type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
const day = (name: string, step: number) => DAYS[(DAYS.indexOf(name) + step + 7) % 7];
const hour12 = (h: number) => ((h - 1 + 12) % 12) + 1;
const hourOf = (label: string) => Number(/^(\d+) o’clock$/.exec(label)?.[1] ?? NaN);

const only = (want: string): Check => (parts, _p, right, wrong) => {
  expect(right, parts.join(' ')).toBe(want);
  expect(wrong, parts.join(' ')).not.toContain(want);
};
const by = (rightOf: (parts: string[]) => string): Check => (parts, p, right, wrong) => only(rightOf(parts))(parts, p, right, wrong);

/** A repeating pattern: the thing at the blank is the thing three places before or after it. */
const pattern = by((parts) => {
  const items = parts.map((t) => t.replace(/,$/, ''));
  const at = items.indexOf('?');
  return items[at - 3] ?? items[at + 3];
});

const SOLID: Record<string, string> = {
  'A dice': 'cube', 'A sugar lump': 'cube', 'A toy block': 'cube', 'A ball': 'sphere', 'An orange': 'sphere', 'A marble': 'sphere',
  'A tin can': 'cylinder', 'A candle': 'cylinder', 'A drink bottle': 'cylinder', 'A party hat': 'cone', 'A wafer for ice cream': 'cone', 'A witch’s hat': 'cone',
};
const FLAT: Record<string, string> = { 'Round, with no corners': 'circle', '3 straight sides': 'triangle', '4 sides, all the same': 'square', '4 sides, 2 long and 2 short': 'rectangle' };

export const PICK_CHECKS: Record<string, Check> = {
  'rep1:next': pattern,
  'rep1:gap': pattern,
  'day1:after': by((p) => day(p[1], 1)),
  'day1:before': by((p) => day(p[1], -1)),
  'day1:tomorrow': by((p) => day(/^Today is (\w+)\.$/.exec(p[0])![1], p[1] === 'Tomorrow is' ? 1 : -1)),
  'ord1:next': by((p) => ORD[ORD.indexOf(p[1]) + 1]),
  'ord1:row': by((p) => [...p[0].split(' ')][ORD.indexOf(/^The (\S+) is$/.exec(p[1])![1])]),
  'shp1:name': by((p) => FLAT[p[0]]),
  'shp1:solid': by((p) => SOLID[p[0]]),
  'oc1:read': by((p) => `${Number(/^Short hand on (\d+),$/.exec(p[0])![1])} o’clock`),
  'oc1:digital': by((p) => `${hourOf(p[0])}:00`),
  'oc1:later': by((p) => `${hour12(hourOf(p[1]) + (p[0].endsWith('after') ? 1 : -1))} o’clock`),
};
