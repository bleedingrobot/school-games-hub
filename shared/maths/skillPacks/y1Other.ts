/**
 * Year 1 ladder skills: patterns, time and shape (docs/plans/ladder-y1/PLAN.md). Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says. Every one is a tap of four, read aloud: five-year-olds can't type words.
 *
 * Types:
 *   pattern-repeat   rep1:next  rep1:gap
 *   days-week        day1:after  day1:before  day1:tomorrow
 *   ordinals         ord1:next  ord1:row
 *   shapes-2d-3d     shp1:name  shp1:sides  shp1:solid
 *   oclock           oc1:read  oc1:digital  oc1:later
 */
import { int, isInt, type Family, type Made } from '../banded';
import type { Figure } from '../figure';
import { oneKey, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const tap = (made: Made | null, extra: { prompt?: string; figure?: Figure }): Made | null => made && { ...made, ...extra };

// ---------------------------------------------------------------- pattern-repeat: repeating patterns of three

const REP_TAGS = ['MS.Y1.ALG.ER.P3'];
/** Sets of things a pattern is made from, with the word Bella says for each. */
export const PATTERN_SETS: { show: string; say: string }[][] = [
  // Each colour has its own shape too (red square, blue diamond …), so a colour-blind child can still see the pattern (4 Dec 2026).
  [{ show: '🟥', say: 'red' }, { show: '🔷', say: 'blue' }, { show: '💚', say: 'green' }, { show: '⭐', say: 'yellow' }, { show: '🟣', say: 'purple' }],
  [{ show: '🐱', say: 'cat' }, { show: '🐶', say: 'dog' }, { show: '🐟', say: 'fish' }, { show: '🐦', say: 'bird' }, { show: '🐸', say: 'frog' }],
  [{ show: '▲', say: 'triangle' }, { show: '●', say: 'circle' }, { show: '■', say: 'square' }, { show: '★', say: 'star' }, { show: '♥', say: 'heart' }],
];
/** The 60 ways to pick an ordered unit of three from five, and the one left out that is not in the pattern. */
const UNITS: [number, number, number, number][] = [];
for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) {
  if (a === b || b === c || a === c) continue;
  const out = [0, 1, 2, 3, 4].find((x) => x !== a && x !== b && x !== c)!;
  UNITS.push([a, b, c, out]);
}

/** A pattern of `shown` things then the blank (next), or with the blank at `gap`. */
function pattern(set: number, unit: number, length: number, gap: number | null, slot: number, salt: number): Made | null {
  if (!isInt(set, 0, PATTERN_SETS.length - 1) || !isInt(unit, 0, UNITS.length - 1) || !goodPick(slot, salt)) return null;
  const things = PATTERN_SETS[set];
  const [a, b, c, out] = UNITS[unit];
  const seq = Array.from({ length }, (_, i) => things[[a, b, c][i % 3]]);
  const at = gap ?? length - 1;
  const right = seq[at];
  const before = at > 0 ? seq[at - 1] : null;
  const named: Record<string, string> = {};
  if (before) named['said the one before again'] = before.show;
  named['went back to the start'] = things[a].show === right.show ? things[b].show : things[a].show;
  named['picked one that is not in the pattern'] = things[out].show;
  const others = [a, b, c].map((i) => things[i]).filter((t) => t.show !== right.show);
  for (const t of others) if (!Object.values(named).includes(t.show)) named[`picked ${t.say}`] = t.show;
  const parts = seq.map((t, i) => (i === at ? '?' : t.show) + (i < length - 1 ? ',' : ''));
  const said = seq.map((t, i) => (i === at ? 'blank' : t.say));
  const made = pick(
    {
      parts,
      spoken: gap === null ? `${said.slice(0, -1).join(', ')}. What comes next?` : `${said.join(', ')}. What is missing?`,
      fact: `The pattern goes ${[a, b, c].map((i) => things[i].say).join(', ')}, again and again, so it is ${right.say} ${right.show}`,
    },
    right.show,
    named,
    { slot, salt },
  );
  return tap(made, { prompt: gap === null ? 'What comes next?' : 'What is missing?' });
}

const repFamilies = [
  oneKey('rep1:next', 'What comes next in a pattern of three (red, blue, green, red, blue, ?)', REP_TAGS, 5, (_k, r) => [int(r, 0, 2), int(r, 0, UNITS.length - 1), int(r, 5, 7), ...rollPick(r)], (_k, [set, unit, length, slot, salt]) =>
    isInt(length, 5, 7) ? pattern(set, unit, length, null, slot, salt) : null,
  ),
  oneKey('rep1:gap', 'What is missing in a pattern of three (cat, dog, fish, cat, ?, fish)', ['MS.Y1.ALG.ER.P4'], 5, (_k, r) => [int(r, 0, 2), int(r, 0, UNITS.length - 1), int(r, 3, 5), ...rollPick(r)], (_k, [set, unit, gap, slot, salt]) =>
    isInt(gap, 3, 5) ? pattern(set, unit, 6, gap, slot, salt) : null,
  ),
];

// ---------------------------------------------------------------- days-week: days of the week

const DAY_TAGS = ['MS.6M.MEA.ME.P3'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const day = (i: number) => DAYS[((i % 7) + 7) % 7];

/** The day after (way 1) or before (way −1) day `d`: the slips are going the wrong way, two days, and the same day. */
function dayPick(d: number, way: 1 | -1, slot: number, salt: number, parts: string[], spoken: string, fact: string): Made | null {
  if (!isInt(d, 0, 6) || !goodPick(slot, salt)) return null;
  return pick({ parts, spoken, fact }, day(d + way), { 'went the wrong way': day(d - way), 'went two days': day(d + 2 * way), 'said the same day': day(d) }, { slot, salt });
}

const dayFamilies = [
  oneKey('day1:after', 'The day after (Tuesday → Wednesday)', ['MS.6M.MEA.ME.P3'], 3, (_k, r) => [int(r, 0, 6), ...rollPick(r)], (_k, [d, slot, salt]) =>
    tap(dayPick(d, 1, slot, salt, ['The day after', DAYS[d] ?? '', 'is', '?'], `What is the day after ${DAYS[d]}?`, `The day after ${DAYS[d]} is ${day(d + 1)}`), { prompt: 'Days of the week' }),
  ),
  oneKey('day1:before', 'The day before (Monday → Sunday)', DAY_TAGS, 3, (_k, r) => [int(r, 0, 6), ...rollPick(r)], (_k, [d, slot, salt]) =>
    tap(dayPick(d, -1, slot, salt, ['The day before', DAYS[d] ?? '', 'is', '?'], `What is the day before ${DAYS[d]}?`, `The day before ${DAYS[d]} is ${day(d - 1)}`), { prompt: 'Days of the week' }),
  ),
  /** "Today is Friday. Tomorrow is ?" and "Today is Friday. Yesterday was ?". */
  oneKey('day1:tomorrow', 'Tomorrow and yesterday (today is Friday)', ['MS.Y1.MEA.ME.P7'], 4, (_k, r) => [int(r, 0, 6), int(r, 0, 1), ...rollPick(r)], (_k, [d, back, slot, salt]) => {
    if (!isInt(back, 0, 1) || !isInt(d, 0, 6)) return null;
    const word = back ? 'Yesterday was' : 'Tomorrow is';
    const made = dayPick(d, back ? -1 : 1, slot, salt, [`Today is ${DAYS[d]}.`, word, '?'], `Today is ${DAYS[d]}. ${back ? 'What day was yesterday?' : 'What day is tomorrow?'}`, `Today is ${DAYS[d]}, so ${word.toLowerCase()} ${day(d + (back ? -1 : 1))}`);
    return tap(made, { prompt: 'Days of the week' });
  }),
];

// ---------------------------------------------------------------- ordinals: first to tenth

const ORD_TAGS = ['MS.Y1.NUM.NS.P3'];
export const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
export const ORDINAL_WORDS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];

const ordFamilies = [
  /** "After 3rd comes ?" → 4th. */
  oneKey('ord1:next', 'What comes after 3rd?', ORD_TAGS, 3, (_k, r) => [int(r, 1, 8), ...rollPick(r)], (_k, [i, slot, salt]) => {
    if (!isInt(i, 1, 8) || !goodPick(slot, salt)) return null;
    const made = pick(
      { parts: ['After', ORDINALS[i], 'comes', '?'], spoken: `What comes after ${ORDINAL_WORDS[i]}?`, fact: `After ${ORDINALS[i]} comes ${ORDINALS[i + 1]}` },
      ORDINALS[i + 1],
      { 'said the same place': ORDINALS[i], 'went back one': ORDINALS[i - 1], ...(i + 2 < ORDINALS.length ? { 'skipped one': ORDINALS[i + 2] } : { 'went back two': ORDINALS[i - 2] }) },
      { slot, salt },
    );
    return tap(made, { prompt: 'First, second, third …' });
  }),
  /** "🐱 🐶 🐟 🐦 🐸: the 2nd from the left is ?" → 🐶. */
  oneKey('ord1:row', 'Which one is 2nd in a row?', ORD_TAGS, 4, (_k, r) => [int(r, 0, UNITS.length - 1), int(r, 1, 4), ...rollPick(r)], (_k, [unit, k, slot, salt]) => {
    if (!isInt(unit, 0, UNITS.length - 1) || !isInt(k, 1, 4) || !goodPick(slot, salt)) return null;
    const animals = PATTERN_SETS[1];
    const [a, b, c, out] = UNITS[unit];
    const rest = [0, 1, 2, 3, 4].find((x) => ![a, b, c, out].includes(x))!;
    const row = [a, b, c, out, rest].map((i) => animals[i]);
    const named: Record<string, string> = {
      'counted one too far': row[k].show,
      'counted from the right': row[5 - k].show,
    };
    if (k >= 2) named['counted one too few'] = row[k - 2].show;
    for (const t of row) if (t !== row[k - 1] && !Object.values(named).includes(t.show)) named[`picked the ${t.say}`] = t.show;
    const made = pick(
      { parts: [row.map((t) => t.show).join(' '), `The ${ORDINALS[k - 1]} is`, '?'], spoken: `Counting from the left: ${row.map((t) => t.say).join(', ')}. Which one is ${ORDINAL_WORDS[k - 1]}?`, fact: `The ${ORDINALS[k - 1]} from the left is the ${row[k - 1].say} ${row[k - 1].show}` },
      row[k - 1].show,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: 'Count from the left' });
  }),
];

// ---------------------------------------------------------------- shapes-2d-3d: naming flat and solid shapes

const SHP_TAGS = ['MS.Y1.GEO.SH.P1'];
/** The flat shapes: name, how it's described in words, and its picture. */
export const FLAT: { name: string; clue: string; sides: number; figure: Figure }[] = [
  { name: 'circle', clue: 'Round, with no corners', sides: 0, figure: { kind: 'circle' } },
  { name: 'triangle', clue: '3 straight sides', sides: 3, figure: { kind: 'shape', name: 'equilateral' } },
  { name: 'square', clue: '4 sides, all the same', sides: 4, figure: { kind: 'shape', name: 'square' } },
  { name: 'rectangle', clue: '4 sides, 2 long and 2 short', sides: 4, figure: { kind: 'shape', name: 'rectangle' } },
];
/** The solids: name and an everyday thing shaped like it. */
export const SOLIDS: { name: string; like: string[] }[] = [
  { name: 'cube', like: ['a dice', 'a sugar lump', 'a toy block'] },
  { name: 'sphere', like: ['a ball', 'an orange', 'a marble'] },
  { name: 'cylinder', like: ['a tin can', 'a candle', 'a drink bottle'] },
  { name: 'cone', like: ['a party hat', 'a wafer for ice cream', 'a witch’s hat'] },
];

const shpFamilies = [
  /** A flat shape with its picture and its clue: tap its name. */
  oneKey('shp1:name', 'Name a flat shape (circle, triangle, square, rectangle)', SHP_TAGS, 3, (_k, r) => [int(r, 0, 3), ...rollPick(r)], (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, 3) || !goodPick(slot, salt)) return null;
    const s = FLAT[i];
    const named = Object.fromEntries(FLAT.filter((o) => o !== s).map((o) => [`mixed it up with a ${o.name}`, o.name]));
    const made = pick({ parts: [s.clue, 'is a', '?'], spoken: `${s.clue}. What is this shape called?`, fact: `${s.clue}: a ${s.name}` }, s.name, named, { slot, salt });
    return tap(made, { prompt: 'What is this shape called?', figure: s.figure });
  }),
  /** "A triangle has ? sides", "A square has ? corners". */
  oneKey('shp1:sides', 'Sides and corners of a flat shape (a triangle has ? sides)', SHP_TAGS, 2, (_k, r) => [int(r, 1, 3), int(r, 0, 1)], (_k, [i, corners]) => {
    if (!isInt(i, 1, 3) || !isInt(corners, 0, 1)) return null;
    const s = FLAT[i];
    const what = corners ? 'corners' : 'sides';
    const other = s.sides === 3 ? 4 : 3;
    return withMistakes(
      { parts: [`A ${s.name}`, 'has', '?', what], spoken: `How many ${what} does a ${s.name} have?`, answer: s.sides, figure: s.figure, fact: `A ${s.name} has ${s.sides} ${what}` },
      { [`mixed it up with a ${s.sides === 3 ? 'square' : 'triangle'}`]: other, 'counted one twice': s.sides + 1, 'missed one': s.sides - 1, 'counted the sides and corners together': 2 * s.sides },
      { ok: (n) => n > 0 },
    );
  }),
  /** "Shaped like a ball: ?" → sphere. */
  oneKey('shp1:solid', 'Name a solid shape from a thing (a ball is a sphere)', SHP_TAGS, 4, (_k, r) => [int(r, 0, 3), int(r, 0, 2), ...rollPick(r)], (_k, [i, j, slot, salt]) => {
    if (!isInt(i, 0, 3) || !isInt(j, 0, 2) || !goodPick(slot, salt)) return null;
    const s = SOLIDS[i];
    const named = Object.fromEntries(SOLIDS.filter((o) => o !== s).map((o) => [`mixed it up with a ${o.name}`, o.name]));
    const like = s.like[j];
    const made = pick({ parts: [`${like[0].toUpperCase()}${like.slice(1)}`, 'is shaped like a', '?'], spoken: `What shape is ${like}?`, fact: `${like[0].toUpperCase()}${like.slice(1)} is shaped like a ${s.name}` }, s.name, named, { slot, salt });
    return tap(made, { prompt: 'What solid shape is it?' });
  }),
];

// ---------------------------------------------------------------- oclock: o'clock times

const OC_TAGS = ['MS.Y1.MEA.ME.P5'];
const wrap12 = (h: number) => ((h - 1 + 12) % 12) + 1;
const oclock = (h: number) => `${h} o’clock`;
const OC_PROMPT = 'What time does the clock show?';

const ocFamilies = [
  /** The clock: short hand on 3, long hand on 12. Tap 3 o'clock. */
  oneKey('oc1:read', "Read an o'clock time on a clock", OC_TAGS, 3, (_k, r) => [int(r, 1, 11), ...rollPick(r)], (_k, [h, slot, salt]) => {
    if (!isInt(h, 1, 11) || !goodPick(slot, salt)) return null;
    const made = pick(
      { parts: [`Short hand on ${h},`, 'long hand on 12:', '?'], spoken: `The short hand points to ${h}. The long hand points to 12. What time is it?`, fact: `Short hand on ${h}, long hand on 12 is ${oclock(h)}` },
      oclock(h),
      { 'read the long hand': oclock(12), 'one hour on': oclock(wrap12(h + 1)), 'one hour back': oclock(wrap12(h - 1)) },
      { slot, salt },
    );
    return tap(made, { prompt: OC_PROMPT, figure: { kind: 'clock', hour: h, minute: 0 } });
  }),
  /** "4 o'clock on a digital clock is ?" → 4:00. */
  oneKey('oc1:digital', "An o'clock time on a digital clock (4:00)", OC_TAGS, 3, (_k, r) => [int(r, 1, 12), ...rollPick(r)], (_k, [h, slot, salt]) => {
    if (!isInt(h, 1, 12) || !goodPick(slot, salt)) return null;
    const made = pick(
      { parts: [oclock(h), 'on a digital clock is', '?'], spoken: `What does ${h} o'clock look like on a digital clock?`, fact: `${oclock(h)} is ${h}:00` },
      `${h}:00`,
      { 'wrote the 12 as minutes': `${h}:12`, 'one hour on': `${wrap12(h + 1)}:00`, 'one hour back': `${wrap12(h - 1)}:00` },
      { slot, salt },
    );
    return tap(made, { prompt: 'Digital clocks', figure: { kind: 'clock', hour: h, minute: 0 } });
  }),
  /** "1 hour after 7 o'clock is ?" and "1 hour before". */
  oneKey('oc1:later', "One hour after or before an o'clock time", OC_TAGS, 4, (_k, r) => [int(r, 1, 12), int(r, 0, 1), ...rollPick(r)], (_k, [h, back, slot, salt]) => {
    if (!isInt(h, 1, 12) || !isInt(back, 0, 1) || !goodPick(slot, salt)) return null;
    const way = back ? -1 : 1;
    const right = oclock(wrap12(h + way));
    const made = pick(
      { parts: [`1 hour ${back ? 'before' : 'after'}`, oclock(h), 'is', '?'], spoken: `What time is 1 hour ${back ? 'before' : 'after'} ${h} o'clock?`, fact: `1 hour ${back ? 'before' : 'after'} ${oclock(h)} is ${right}` },
      right,
      { 'went the wrong way': oclock(wrap12(h - way)), 'said the same time': oclock(h), 'went 2 hours': oclock(wrap12(h + 2 * way)) },
      { slot, salt },
    );
    // The clock shows the time now (h), not the answer, so the prompt doesn't ask what it shows.
    return tap(made, { prompt: `The clock shows the time now. What time ${back ? 'was it' : 'will it be'}?`, figure: { kind: 'clock', hour: h, minute: 0 } });
  }),
];

// ---------------------------------------------------------------- exports

export const Y1_OTHER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...repFamilies, ...dayFamilies, ...ordFamilies, ...shpFamilies, ...ocFamilies].map((f) => [f.keys[0], f]),
);

export const Y1_OTHER_SKILL_KEYS: Record<string, readonly string[]> = {
  'pattern-repeat': ['rep1:next', 'rep1:gap'],
  'days-week': ['day1:after', 'day1:before', 'day1:tomorrow'],
  ordinals: ['ord1:next', 'ord1:row'],
  'shapes-2d-3d': ['shp1:name', 'shp1:sides', 'shp1:solid'],
  oclock: ['oc1:read', 'oc1:digital', 'oc1:later'],
};

export const Y1_OTHER_SLOW_KEYS: string[] = [];

export const Y1_OTHER_LADDER: Y6Row[] = [
  { id: 'pattern-repeat', label: 'Repeating patterns of three', tiny: 'Repeating patterns', stage: 'algebra', after: 'before-after-20', tags: REP_TAGS, year: 1 },
  { id: 'days-week', label: 'Days of the week', tiny: 'Days of the week', stage: 'measurement-geometry', after: 'pattern-repeat', tags: DAY_TAGS, year: 1 },
  { id: 'ordinals', label: 'First, second, third … tenth', tiny: '1st, 2nd, 3rd', stage: 'place-value', after: 'days-week', tags: ORD_TAGS, year: 1 },
  { id: 'shapes-2d-3d', label: 'Naming flat and solid shapes', tiny: 'Shapes and solids', stage: 'measurement-geometry', after: 'ordinals', tags: SHP_TAGS, year: 1 },
  { id: 'oclock', label: 'O’clock times', tiny: 'O’clock', stage: 'measurement-geometry', after: 'dbl-half-10', tags: OC_TAGS, year: 1 },
];
