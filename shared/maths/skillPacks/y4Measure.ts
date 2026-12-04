/**
 * Year 4 card (Measure), docs/plans/ladder-y4/PLAN.md. Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 *
 * Fluency and instant recall only (James): one typed number or one tap of four in about 8 seconds, easy tidy numbers,
 * nothing to stop and work out. Nothing here is two-step, so Y4_MEASURE_SLOW_KEYS is empty.
 *
 * Types:
 *   time-days-weeks : days4:weeks  days4:hours  days4:minutes
 *   metric-mixed    : mix4:cm  mix4:ml  mix4:g
 *   turns-degrees   : turn4:deg  turn4:name
 *   polygon-sides   : poly4:sides  poly4:name
 *   clock-minute    : clk4:read
 *   time-past-to    : pt4:to  pt4:quarter  pt4:words
 */
import { int, isInt, tidy, type Family, type Made } from '../banded';
import type { Figure } from '../figure';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const DAYS_TAGS = ['MS.Y4.MEA.ME.P11'];
const MIX_TAGS = ['MS.Y4.MEA.ME.P2'];
const TURN_TAGS = ['MS.Y4.MEA.ME.P8'];
const POLY_TAGS = ['MS.Y4.GEO.SH.P1'];
const CLOCK_TAGS = ['MS.Y3.MEA.ME.P7', 'MS.Y4.MEA.ME.P9'];
const PASTTO_TAGS = ['MS.Y3.MEA.ME.P7', 'MS.Y4.MEA.ME.P9'];

const pad = (n: number) => String(n).padStart(2, '0');
const wrap12 = (h: number) => ((h - 1 + 12) % 12) + 1;
const clockTime = (h: number, m: number) => `${h}:${pad(m)}`;
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** A typed question: whole-number answer, wrong choices only from named slips (and never zero). */
function typed(base: { parts: string[]; spoken: string; answer: number; prompt?: string; figure?: Figure }, named: Named): Made | null {
  return withMistakes({ ...base, answer: tidy(base.answer) }, named, { ok: (n) => n > 0 });
}

/** A pick question with a prompt and (optionally) a picture. */
function tap(made: Made | null, extra: { prompt?: string; figure?: Figure }): Made | null {
  return made && { ...made, ...extra };
}

// ---------------------------------------------------------------- time-days-weeks

/** "3 weeks = ? days": a week is 7 days. */
const weeks = oneKey(
  'days4:weeks',
  'Weeks to days (3 weeks)',
  DAYS_TAGS,
  1,
  (_k, r) => [int(r, 1, 4)],
  (_k, [k]) => {
    if (!isInt(k, 1, 4)) return null;
    const a = 7 * k;
    return typed(
      { parts: [`${k} ${plural(k, 'week', 'weeks')}`, '=', '?', 'days'], spoken: `${k} ${plural(k, 'week', 'weeks')} equals how many days?`, answer: a },
      { 'used 5 days in a week': 5 * k, 'used 6 days in a week': 6 * k, 'used 10 days in a week': 10 * k, 'used 8 days in a week': 8 * k, 'added 7 to the weeks': k + 7, 'gave the weeks': k },
    );
  },
);

/** "2 days = ? hours" (1 or 2 days) and "48 hours = ? days" (24, 48 or 72): a day is 24 hours. */
const hours = oneKey(
  'days4:hours',
  'Days and hours (2 days, 48 hours)',
  DAYS_TAGS,
  2,
  (_k, r) => {
    const dir = int(r, 0, 1);
    return [dir, int(r, 1, dir === 0 ? 2 : 3)];
  },
  (_k, [dir, n]) => {
    if (!isInt(dir, 0, 1) || !isInt(n, 1, dir === 0 ? 2 : 3)) return null;
    if (dir === 0) {
      return typed(
        { parts: [`${n} ${plural(n, 'day', 'days')}`, '=', '?', 'hours'], spoken: `${n} ${plural(n, 'day', 'days')} equals how many hours?`, answer: 24 * n },
        { 'used 12 hours in a day': 12 * n, 'used 60 hours in a day': 60 * n, 'used 20 hours in a day': 20 * n, 'used 100 hours in a day': 100 * n, 'gave the days': n, 'used 10 hours in a day': 10 * n },
      );
    }
    const h = 24 * n;
    return typed(
      { parts: [`${h} hours`, '=', '?', 'days'], spoken: `${h} hours equals how many days?`, answer: n },
      { 'used 12 hours in a day': h / 12, 'used 8 hours in a day': h / 8, 'used 6 hours in a day': h / 6, 'gave the hours': h, 'one day too many': n + 1, 'two days too many': n + 2 },
    );
  },
);

/** "2 minutes = ? seconds" (1 to 3 minutes) and "120 seconds = ? minutes": a minute is 60 seconds. */
const minutes = oneKey(
  'days4:minutes',
  'Minutes and seconds (2 minutes, 120 seconds)',
  DAYS_TAGS,
  2,
  (_k, r) => [int(r, 0, 1), int(r, 1, 3)],
  (_k, [dir, n]) => {
    if (!isInt(dir, 0, 1) || !isInt(n, 1, 3)) return null;
    if (dir === 0) {
      return typed(
        { parts: [`${n} ${plural(n, 'minute', 'minutes')}`, '=', '?', 'seconds'], spoken: `${n} ${plural(n, 'minute', 'minutes')} equals how many seconds?`, answer: 60 * n },
        { 'used 100 seconds in a minute': 100 * n, 'used 10 seconds in a minute': 10 * n, 'used 30 seconds in a minute': 30 * n, 'gave the minutes': n, 'one minute too many': 60 * (n + 1), 'one minute too few': 60 * (n - 1) },
      );
    }
    const s = 60 * n;
    return typed(
      { parts: [`${s} seconds`, '=', '?', 'minutes'], spoken: `${s} seconds equals how many minutes?`, answer: n },
      { 'gave the seconds': s, 'divided by 10': s / 10, 'divided by 30': s / 30, 'one minute too many': n + 1, 'two minutes too many': n + 2, 'divided by 20': s / 20 },
    );
  },
);

// ---------------------------------------------------------------- metric-mixed

/** [big unit, small unit, small units in one big unit, how the big unit is said, how the small unit is said]. */
const MIX: Record<string, [string, string, number, [string, string], [string, string]]> = {
  cm: ['m', 'cm', 100, ['metre', 'metres'], ['centimetre', 'centimetres']],
  ml: ['L', 'mL', 1000, ['litre', 'litres'], ['millilitre', 'millilitres']],
  g: ['kg', 'g', 1000, ['kilogram', 'kilograms'], ['gram', 'grams']],
};

/** `big` of the big unit and `small` left over: "1 m 23 cm = ? cm", "2 L 500 mL = ? mL", or (small 0) "3 kg = ? g". */
function mixed(kind: 'cm' | 'ml' | 'g', big: number, small: number): Made | null {
  const [B, S, per, bigWords, smallWords] = MIX[kind];
  const tens = kind === 'cm';
  if (small === 0) {
    if (!isInt(big, 2, 9)) return null;
  } else {
    // Tens of cm for a tidy sum; hundreds of mL and g only.
    if (!isInt(big, 1, 4)) return null;
    if (tens ? !isInt(small, 10, 99) : small % 100 !== 0 || !isInt(small / 100, 1, 9)) return null;
  }
  const a = big * per + small;
  const shown = small === 0 ? `${big} ${B}` : `${big} ${B} ${small} ${S}`;
  const said = small === 0 ? `${big} ${plural(big, ...bigWords)}` : `${big} ${plural(big, ...bigWords)} ${small} ${plural(small, ...smallWords)}`;
  const named: Named =
    small === 0
      ? { [`gave the ${B}`]: big, 'used 10 for each': 10 * big, 'used 100 for each': 100 * big, 'used 1000 for each': 1000 * big, 'used 10 000 for each': 10000 * big }
      : {
          [`forgot the ${B}`]: small,
          'added the two numbers': big + small,
          'one zero too few': (big * per) / 10 + small,
          'one zero too many': big * per * 10 + small,
          'wrote the small number first': Number(`${small}${big}`),
        };
  return typed({ parts: [shown, '=', '?', S], spoken: `${said} equals how many ${smallWords[1]}?`, answer: a }, named);
}

const mixRoll = (kind: 'cm' | 'ml' | 'g') => (_k: string, r: () => number) => {
  const whole = int(r, 0, 2) === 0;
  if (whole) return [int(r, 2, 9), 0];
  return [int(r, 1, 4), kind === 'cm' ? int(r, 10, 99) : 100 * int(r, 1, 9)];
};

const cm = oneKey('mix4:cm', 'Metres and centimetres (1 m 23 cm in cm)', MIX_TAGS, 2, mixRoll('cm'), (_k, [b, s]) => mixed('cm', b, s));
const ml = oneKey('mix4:ml', 'Litres and millilitres (2 L 500 mL in mL)', MIX_TAGS, 2, mixRoll('ml'), (_k, [b, s]) => mixed('ml', b, s));
const gr = oneKey('mix4:g', 'Kilograms and grams (1 kg 500 g in g)', MIX_TAGS, 2, mixRoll('g'), (_k, [b, s]) => mixed('g', b, s));

// ---------------------------------------------------------------- turns-degrees

/** [what the turn is called on the screen, its label as a pick, degrees]. */
const TURNS: [string, string, number][] = [
  ['A quarter turn', 'quarter', 90],
  ['A half turn', 'half', 180],
  ['A three-quarter turn', 'three-quarter', 270],
  ['A whole turn', 'whole', 360],
];

/** The angle picture for a turn under a whole one (a whole turn is back where you began: nothing to draw). */
const turnFigure = (deg: number): { figure?: Figure } => (deg < 360 ? { figure: { kind: 'angle', degrees: deg } } : {});

/** "A quarter turn is ?°". */
const deg = oneKey(
  'turn4:deg',
  'Degrees in a turn (a quarter turn)',
  TURN_TAGS,
  1,
  (_k, r) => [int(r, 0, 3)],
  (_k, [i]) => {
    if (!isInt(i, 0, 3)) return null;
    const [name, , d] = TURNS[i];
    const named: Named = {};
    for (const [, label, od] of TURNS) if (od !== d) named[`gave the ${label} turn`] = od;
    return withMistakes({ parts: [name, 'is', '?°'], spoken: `${name} is how many degrees?`, answer: d, ...turnFigure(d) }, named);
  },
);

/** "270° is a ? turn": quarter, half, three-quarter or whole. */
const turnName = oneKey(
  'turn4:name',
  'Name of a turn from degrees (270°)',
  TURN_TAGS,
  3,
  (_k, r) => [int(r, 0, 3), ...rollPick(r)],
  (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, 3) || !goodPick(slot, salt)) return null;
    const [, right, d] = TURNS[i];
    const named: Record<string, string> = {};
    for (const [, label] of TURNS) if (label !== right) named[`mixed up ${right} with ${label}`] = label;
    const made = pick({ parts: [`${d}°`, 'is a', '?', 'turn'], spoken: `${d} degrees is what kind of turn?`, fact: `${d}° is a ${right} turn` }, right, named, { slot, salt });
    return tap(made, { prompt: 'What kind of turn is it?', ...turnFigure(d) });
  },
);

// ---------------------------------------------------------------- polygon-sides

/** [sides, name]: 11 (hendecagon) is left out. */
const POLYGONS: [number, string][] = [
  [3, 'triangle'], [4, 'quadrilateral'], [5, 'pentagon'], [6, 'hexagon'], [7, 'heptagon'], [8, 'octagon'], [9, 'nonagon'], [10, 'decagon'], [12, 'dodecagon'],
];

/** The other shapes, nearest first (by place in the list). */
const neighbours = (i: number, count: number) =>
  POLYGONS.map((p, k) => [p, k] as const)
    .filter(([, k]) => k !== i)
    .sort((a, b) => Math.abs(a[1] - i) - Math.abs(b[1] - i) || a[1] - b[1])
    .slice(0, count)
    .map(([p]) => p);

/** "An octagon has ? sides". */
const sides = oneKey(
  'poly4:sides',
  'Sides of a named shape (an octagon)',
  POLY_TAGS,
  1,
  (_k, r) => [int(r, 0, 8)],
  (_k, [i]) => {
    if (!isInt(i, 0, 8)) return null;
    const [n, name] = POLYGONS[i];
    const a = name === 'octagon' ? 'An' : 'A';
    const named: Named = {};
    for (const [on, oname] of neighbours(i, 4)) named[`mixed up with a ${oname}`] = on;
    return withMistakes({ parts: [`${a} ${name}`, 'has', '?', 'sides'], spoken: `How many sides has ${a.toLowerCase()} ${name}?`, answer: n }, named);
  },
);

/** A plain picture for the shapes the figure kit can draw. */
const POLY_FIGURE: Record<number, Figure> = {
  3: { kind: 'shape', name: 'equilateral' },
  4: { kind: 'shape', name: 'square' },
  5: { kind: 'shape', name: 'pentagon' },
  6: { kind: 'shape', name: 'hexagon' },
  8: { kind: 'shape', name: 'octagon' },
};

/** "A shape with 6 sides is a ?": hexagon, with its neighbours as the other choices. */
const polyName = oneKey(
  'poly4:name',
  'Name of a shape from its sides (6 sides)',
  POLY_TAGS,
  3,
  (_k, r) => [int(r, 0, 8), ...rollPick(r)],
  (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, 8) || !goodPick(slot, salt)) return null;
    const [n, name] = POLYGONS[i];
    const named: Record<string, string> = {};
    for (const [, oname] of neighbours(i, 4)) named[`mixed up ${name} with ${oname}`] = oname;
    const made = pick({ parts: [`A shape with ${n} sides`, 'is a', '?'], spoken: `A shape with ${n} sides is a what?`, fact: `A shape with ${n} sides is a ${name}` }, name, named, { slot, salt });
    return tap(made, { prompt: 'What is the shape called?', ...(POLY_FIGURE[n] ? { figure: POLY_FIGURE[n] } : {}) });
  },
);

// ---------------------------------------------------------------- clock-minute

const CLOCK_PROMPT = 'What time does the clock show?';

/** "Short hand between 4 and 5, long hand 2 marks past the 7: ?": a time to the nearest minute (4:37). */
const read = oneKey(
  'clk4:read',
  'Read a clock to the minute (4:37)',
  CLOCK_TAGS,
  5,
  (_k, r) => [int(r, 1, 12), int(r, 0, 11), int(r, 1, 4), ...rollPick(r)],
  (_k, [h, f, e, slot, salt]) => {
    if (!isInt(h, 1, 12) || !isInt(f, 0, 11) || !isInt(e, 1, 4) || !goodPick(slot, salt)) return null;
    const m = 5 * f + e;
    const next = wrap12(h + 1);
    const right = clockTime(h, m);
    const number = f === 0 ? 12 : f;
    const parts = [`Short hand between ${h} and ${next},`, `long hand ${e} ${plural(e, 'mark', 'marks')} past the ${number}:`, '?'];
    const named: Record<string, string> = {
      'read the hour as the next one': clockTime(next, m),
      'counted the minutes the wrong way from 12': clockTime(h, 60 - m),
      'swapped the two hands': clockTime(wrap12(f), (h * 5) % 60),
      'left off the little marks': clockTime(h, 5 * f),
      'read the minute hand number as minutes': clockTime(h, number),
    };
    if (5 * f - e > 0) named['counted the marks back from the number'] = clockTime(h, 5 * f - e);
    const made = pick(
      {
        parts,
        spoken: `The short hand is between ${h} and ${next}. The long hand is ${e} ${plural(e, 'mark', 'marks')} past the ${number}. What time does the clock show?`,
        fact: `Short hand between ${h} and ${next}, long hand ${e} ${plural(e, 'mark', 'marks')} past the ${number} is ${right}`,
      },
      right,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: CLOCK_PROMPT, figure: { kind: 'clock', hour: h, minute: m } });
  },
);

// ---------------------------------------------------------------- time-past-to

/** "7:50 is ? minutes to 8": minutes in fives, with the clock. */
const toHour = oneKey(
  'pt4:to',
  'Minutes to the next hour (7:50)',
  PASTTO_TAGS,
  2,
  (_k, r) => [int(r, 1, 12), int(r, 0, 4)],
  (_k, [h, k]) => {
    if (!isInt(h, 1, 12) || !isInt(k, 0, 4)) return null;
    const m = 35 + 5 * k;
    const next = wrap12(h + 1);
    const a = 60 - m;
    return typed(
      {
        parts: [clockTime(h, m), 'is', '?', `minutes to ${next}`],
        spoken: `${h}:${pad(m)} is how many minutes to ${next}?`,
        figure: { kind: 'clock', hour: h, minute: m },
        answer: a,
      },
      { 'gave the minutes': m, 'took the minutes from 100': 100 - m, 'counted from half past': m - 30, 'counted five too many': a + 5, 'counted five too few': a - 5, 'counted ten too many': a + 10 },
    );
  },
);

/** [what is said, minutes after the hour]. */
const QUARTERS: [string, number][] = [['Quarter to', 45], ['Quarter past', 15], ['Half past', 30]];

/** "Quarter to 4 is 3:?", "Quarter past 4 is 4:?", "Half past 4 is 4:?". */
const quarter = oneKey(
  'pt4:quarter',
  'Quarter and half past or to (quarter to 4)',
  PASTTO_TAGS,
  2,
  (_k, r) => [int(r, 0, 2), int(r, 1, 12)],
  (_k, [t, h]) => {
    if (!isInt(t, 0, 2) || !isInt(h, 1, 12)) return null;
    const [say, a] = QUARTERS[t];
    const hour = t === 0 ? wrap12(h - 1) : h;
    const named: Named =
      t === 0
        ? { 'mixed up to and past': 15, 'used half past': 30, 'said a quarter is 25': 25, 'wrote the hour as the minutes': h }
        : t === 1
          ? { 'mixed up past and to': 45, 'used half past': 30, 'said a quarter is 25': 25, 'wrote the hour as the minutes': h }
          : { 'used a quarter past': 15, 'used a quarter to': 45, 'said half is 50': 50, 'wrote the hour as the minutes': h };
    return typed(
      { parts: [`${say} ${h}`, 'is', `${hour}:`, '?'], prompt: 'On a digital clock', spoken: `${say} ${h} is the same as ${hour} and how many minutes, on a digital clock?`, answer: a },
      named,
    );
  },
);

/** [how many minutes, shown] for the "25 past 3" words. */
const MINUTE_WORDS = [5, 10, 20, 25];

/** "25 past 3 is: 3:25". */
const words = oneKey(
  'pt4:words',
  'Minutes past and to in words (25 past 3)',
  PASTTO_TAGS,
  5,
  (_k, r) => [int(r, 0, 1), int(r, 0, 3), int(r, 1, 12), ...rollPick(r)],
  (_k, [to, mi, h, slot, salt]) => {
    if (!isInt(to, 0, 1) || !isInt(mi, 0, 3) || !isInt(h, 1, 12) || !goodPick(slot, salt)) return null;
    const m = MINUTE_WORDS[mi];
    const before = wrap12(h - 1);
    const next = wrap12(h + 1);
    const swapped = clockTime(wrap12(m / 5), (h * 5) % 60);
    let right: string;
    let named: Record<string, string>;
    if (to === 0) {
      right = clockTime(h, m);
      named = {
        'used to instead of past': clockTime(before, 60 - m),
        'counted the minutes from 60': clockTime(h, 60 - m),
        'swapped the two hands': swapped,
        'read the hour as the next one': clockTime(next, m),
      };
    } else {
      right = clockTime(before, 60 - m);
      named = {
        'used past instead of to': clockTime(h, m),
        'forgot to go back an hour': clockTime(h, 60 - m),
        'swapped the two hands': swapped,
        'read the hour as the next one': clockTime(next, 60 - m),
      };
    }
    const say = `${m} ${to === 0 ? 'past' : 'to'} ${h}`;
    const made = pick({ parts: [say, 'is', '?'], spoken: `${say} is which time?`, fact: `${say} is ${right}` }, right, named, { slot, salt });
    return tap(made, { prompt: 'Which time is it?' });
  },
);

// ---------------------------------------------------------------- exports

export const Y4_MEASURE_FAMILIES: Record<string, Family> = {
  'days4:weeks': weeks,
  'days4:hours': hours,
  'days4:minutes': minutes,
  'mix4:cm': cm,
  'mix4:ml': ml,
  'mix4:g': gr,
  'turn4:deg': deg,
  'turn4:name': turnName,
  'poly4:sides': sides,
  'poly4:name': polyName,
  'clk4:read': read,
  'pt4:to': toHour,
  'pt4:quarter': quarter,
  'pt4:words': words,
};

export const Y4_MEASURE_SKILL_KEYS: Record<string, readonly string[]> = {
  'time-days-weeks': ['days4:weeks', 'days4:hours', 'days4:minutes'],
  'metric-mixed': ['mix4:cm', 'mix4:ml', 'mix4:g'],
  'turns-degrees': ['turn4:deg', 'turn4:name'],
  'polygon-sides': ['poly4:sides', 'poly4:name'],
  'clock-minute': ['clk4:read'],
  'time-past-to': ['pt4:to', 'pt4:quarter', 'pt4:words'],
};

/** Every type is one step: none needs the longer 12 seconds. */
export const Y4_MEASURE_SLOW_KEYS: string[] = [];

export const Y4_MEASURE_LADDER: Y6Row[] = [
  { id: 'time-days-weeks', label: 'Days, weeks and hours', tiny: 'Days and weeks', stage: 'measurement-geometry', after: 'tables-7', tags: DAYS_TAGS, year: 4 },
  { id: 'metric-mixed', label: 'Metres and centimetres, litres and millilitres, kilograms and grams', tiny: 'Mixed units', stage: 'measurement-geometry', after: 'time-days-weeks', tags: MIX_TAGS, year: 4 },
  { id: 'turns-degrees', label: 'Turns and degrees', tiny: 'Turns and degrees', stage: 'measurement-geometry', after: 'metric-mixed', tags: TURN_TAGS, year: 4 },
  { id: 'polygon-sides', label: 'Shape names up to 12 sides', tiny: 'Shape names', stage: 'measurement-geometry', after: 'turns-degrees', tags: POLY_TAGS, year: 4 },
  { id: 'clock-minute', label: 'Clock to the nearest minute', tiny: 'Clock to the minute', stage: 'measurement-geometry', after: 'clock-read', tags: CLOCK_TAGS, year: 3 },
  { id: 'time-past-to', label: 'Minutes past and minutes to', tiny: 'Minutes past and to', stage: 'measurement-geometry', after: 'clock-minute', tags: PASTTO_TAGS, year: 3 },
];
