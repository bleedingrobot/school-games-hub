/**
 * Year 2 ladder skills: Measure and money (docs/plans/ladder-y2/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 *
 * Fluency only: one typed number or one tap of four in about 8 seconds, easy tidy numbers. Nothing is two-step, so
 * Y2_MEASURE_SLOW_KEYS is empty.
 *
 * Types:
 *   coins-notes     : coin2:most  coin2:same  note2:add  coin2:in-dollar
 *   clock-quarters  : clk2:read  clk2:say
 *   months-seasons  : mon2:after  mon2:before  mon2:nth  mon2:season
 *   time-units-y2   : tim2:fact  tim2:longer
 */
import { int, isInt, tidy, type Family, type Made } from '../banded';
import type { Figure } from '../figure';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const COIN_TAGS = ['MS.Y2.NUM.FM.P1', 'MS.Y2.NUM.FM.P2'];
const CLOCK_TAGS = ['MS.Y2.MEA.ME.P8'];
const MONTH_TAGS = ['MS.Y2.MEA.ME.P6', 'MS.Y2.MEA.ME.P9', 'MS.Y2.MEA.ME.P10'];
const UNIT_TAGS = ['MS.Y2.MEA.ME.P7'];

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** A typed question: whole-number answer, wrong choices only from named slips (and never zero). */
function typed(base: { parts: string[]; spoken: string; answer: number; prompt?: string; figure?: Figure }, named: Named): Made | null {
  return withMistakes({ ...base, answer: tidy(base.answer) }, named, { ok: (n) => n > 0 });
}

/** A pick question with a prompt and (optionally) a picture. */
function tap(made: Made | null, extra: { prompt?: string; figure?: Figure }): Made | null {
  return made && { ...made, ...extra };
}

// ---------------------------------------------------------------- coins-notes

/** New Zealand coins (in cents) and notes (in dollars), smallest first. */
const COINS: [string, number][] = [['10c', 10], ['20c', 20], ['50c', 50], ['$1', 100], ['$2', 200]];
const NOTES: [string, number][] = [['$5', 5], ['$10', 10], ['$20', 20], ['$50', 50], ['$100', 100]];
const numberOf = (label: string) => Number(label.replace(/\D/g, ''));

/** "Which coin is worth the most?": four of the five coins (or notes). 50c looks bigger than $1 but is worth less. */
const most = oneKey(
  'coin2:most',
  'Which coin or note is worth the most',
  COIN_TAGS,
  4,
  (_k, r) => [int(r, 0, 1), int(r, 0, 4), ...rollPick(r)],
  (_k, [kind, omit, slot, salt]) => {
    if (!isInt(kind, 0, 1) || !isInt(omit, 0, 4) || !goodPick(slot, salt)) return null;
    const set = (kind === 0 ? COINS : NOTES).filter((_, i) => i !== omit);
    const right = set[set.length - 1][0];
    const named: Record<string, string> = {};
    for (const [label] of set.slice(0, -1)) {
      named[numberOf(label) > numberOf(right) ? `went by the bigger number, ${label}` : `picked ${label}`] = label;
    }
    const what = kind === 0 ? 'coin' : 'note';
    const made = pick(
      { parts: [`The ${what} worth the most`, 'is', '?'], spoken: `Which ${what} is worth the most?`, fact: `${right} is worth the most` },
      right,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: `Which ${what} is worth the most?` });
  },
);

/** [what is said, cents or dollars (as shown), how many coins at most, is it dollars]. */
const SAME: [string, number, number, boolean][] = [['10c', 10, 10, false], ['20c', 20, 5, false], ['50c', 50, 2, false], ['$1', 1, 5, true], ['$2', 2, 5, true]];

/** "3 coins of 20c make ?c" and "3 coins of $2 make $?". */
const same = oneKey(
  'coin2:same',
  'Coins of the same kind (3 coins of 20c)',
  COIN_TAGS,
  2,
  (_k, r) => {
    const c = int(r, 0, 4);
    return [c, int(r, 2, SAME[c][2])];
  },
  (_k, [c, n]) => {
    if (!isInt(c, 0, 4) || !isInt(n, 2, SAME[c]?.[2] ?? 0)) return null;
    const [coin, v, , dollars] = SAME[c];
    const a = v * n;
    const parts = dollars ? [`${n} coins of ${coin}`, 'make', '$', '?'] : [`${n} coins of ${coin}`, 'make', '?', 'c'];
    const unit = dollars ? 'dollars' : 'cents';
    return typed(
      { parts, spoken: `${n} coins of ${v} ${dollars ? plural(v, 'dollar', 'dollars') : 'cents'} make how many ${unit}?`, answer: a },
      {
        'added the number of coins to the coin': n + v,
        'one coin too many': v * (n + 1),
        'one coin too few': v * (n - 1),
        'gave the one coin': v,
        'gave the number of coins': n,
        'counted in tens': 10 * n,
        'left a zero off': a / 10,
      },
    );
  },
);

/** Two or three notes: "$10 + $10 + $5 = $?". At most $100, and never just $5s (those are Year 4's whole dollars). */
const noteSum = (i: number, j: number, k: number) => NOTES[i][1] + NOTES[j][1] + (k === 0 ? 0 : NOTES[k - 1][1]);
const notesOk = (i: number, j: number, k: number) =>
  isInt(i, 0, 3) && isInt(j, 0, i) && isInt(k, 0, 4) && (k === 0 || k - 1 <= j) && noteSum(i, j, k) <= 100 && i >= 1;

/** "$10 + $10 + $5 = $?": the notes, biggest first. */
const noteAdd = oneKey(
  'note2:add',
  'Adding notes ($10 + $10 + $5)',
  COIN_TAGS,
  3,
  (_k, r) => {
    for (;;) {
      const [i, j, k] = [int(r, 1, 3), int(r, 0, 3), int(r, 0, 4)];
      if (notesOk(i, j, k)) return [i, j, k];
    }
  },
  (_k, [i, j, k]) => {
    if (!notesOk(i, j, k)) return null;
    const values = [NOTES[i][1], NOTES[j][1], ...(k === 0 ? [] : [NOTES[k - 1][1]])];
    const total = values.reduce((a, b) => a + b, 0);
    const parts: string[] = [];
    values.forEach((v, n) => parts.push(...(n === 0 ? [`$${v}`] : ['+', `$${v}`])));
    parts.push('=', '$', '?');
    const last = values[values.length - 1];
    return typed(
      { parts, spoken: `${values.map((v) => `${v} dollars`).join(' plus ')} equals how many dollars?`, answer: total },
      {
        'left the last note out': total - last,
        'left the first note out': total - values[0],
        'five dollars too many': total + 5,
        'five dollars too few': total - 5,
        'ten dollars too many': total + 10,
        'ten dollars too few': total - 10,
        'counted every note as ten': 10 * values.length,
        'counted the notes': values.length,
      },
    );
  },
);

/** [coin in cents, the amount in dollars]. */
const FIT: [number, number][] = [[10, 1], [20, 1], [50, 1], [50, 2], [100, 2]];
const showCoin = (c: number) => (c >= 100 ? `$${c / 100}` : `${c}c`);

/** "$1 = ? coins of 10c". */
const inDollar = oneKey(
  'coin2:in-dollar',
  'How many coins make a dollar ($1 = ? coins of 10c)',
  COIN_TAGS,
  1,
  (_k, r) => [int(r, 0, 4)],
  (_k, [f]) => {
    if (!isInt(f, 0, 4)) return null;
    const [c, d] = FIT[f];
    const a = (100 * d) / c;
    return typed(
      { parts: [`$${d}`, '=', '?', `coins of ${showCoin(c)}`], spoken: `${d} ${plural(d, 'dollar', 'dollars')} equals how many coins of ${c >= 100 ? `${c / 100} dollar` : `${c} cents`}?`, answer: a },
      {
        'gave the coin': c >= 100 ? c / 100 : c,
        'gave the cents in the dollars': 100 * d,
        'one coin too many': a + 1,
        'one coin too few': a - 1,
        'doubled it': 2 * a,
        'gave the dollars': d,
        'halved it': a / 2,
      },
    );
  },
);

// ---------------------------------------------------------------- clock-quarters

const wrap12 = (h: number) => ((h - 1 + 12) % 12) + 1;
const CLOCK_PROMPT = 'What time does the clock show?';

/** "Short hand between 3 and 4, long hand on the 6: ?" with the clock: half past 3. */
const read = oneKey(
  'clk2:read',
  'Read half past and quarter past on a clock',
  CLOCK_TAGS,
  4,
  (_k, r) => [int(r, 1, 12), int(r, 0, 1), ...rollPick(r)],
  (_k, [h, q, slot, salt]) => {
    if (!isInt(h, 1, 12) || !isInt(q, 0, 1) || !goodPick(slot, salt)) return null;
    const next = wrap12(h + 1);
    const before = wrap12(h - 1);
    const say = q === 0 ? 'half past' : 'quarter past';
    const right = `${say} ${h}`;
    const named: Record<string, string> = {
      'read the hour as the next one': `${say} ${next}`,
      'read the hour as the one before': `${say} ${before}`,
      [q === 0 ? 'used quarter past for half past' : 'used half past for quarter past']: `${q === 0 ? 'quarter' : 'half'} past ${h}`,
      'forgot the long hand': `${h} o'clock`,
    };
    if (h !== (q === 0 ? 6 : 3)) named['read the long hand number as the hour'] = `${say} ${q === 0 ? 6 : 3}`;
    const parts = [q === 0 ? `Short hand between ${h} and ${next},` : `Short hand just past ${h},`, `long hand on the ${q === 0 ? 6 : 3}:`, '?'];
    const made = pick(
      {
        parts,
        spoken: `${q === 0 ? `The short hand is between ${h} and ${next}.` : `The short hand is just past ${h}.`} The long hand is on the ${q === 0 ? 6 : 3}. What time does the clock show?`,
        fact: `The clock shows ${right}`,
      },
      right,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: CLOCK_PROMPT, figure: { kind: 'clock', hour: h, minute: q === 0 ? 30 : 15 } });
  },
);

/** "Half past 4 is 4:?" and "Quarter past 7 is 7:?". */
const say = oneKey(
  'clk2:say',
  'Half past and quarter past in numbers (half past 4 is 4:?)',
  CLOCK_TAGS,
  2,
  (_k, r) => [int(r, 0, 1), int(r, 1, 12)],
  (_k, [q, h]) => {
    if (!isInt(q, 0, 1) || !isInt(h, 1, 12)) return null;
    const words = q === 0 ? 'Half past' : 'Quarter past';
    const named: Named =
      q === 0
        ? { 'used quarter past': 15, 'used quarter to': 45, 'said half is 50': 50, 'wrote the hour as the minutes': h, 'said half is 25': 25 }
        : { 'used half past': 30, 'used quarter to': 45, 'said a quarter is 25': 25, 'wrote the hour as the minutes': h, 'said a quarter is 5': 5 };
    return typed(
      { parts: [`${words} ${h}`, 'is', `${h}:`, '?'], prompt: 'On a digital clock', spoken: `${words} ${h} is ${h} and how many minutes?`, answer: q === 0 ? 30 : 15 },
      named,
    );
  },
);

// ---------------------------------------------------------------- months-seasons

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const month = (i: number) => MONTHS[((i % 12) + 12) % 12];
const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

/** "The month after March is ?" (m is 0 to 11). */
const after = oneKey(
  'mon2:after',
  'The month after (after March)',
  MONTH_TAGS,
  3,
  (_k, r) => [int(r, 0, 11), ...rollPick(r)],
  (_k, [m, slot, salt]) => {
    if (!isInt(m, 0, 11) || !goodPick(slot, salt)) return null;
    const right = month(m + 1);
    const made = pick(
      { parts: [`The month after ${month(m)}`, 'is', '?'], spoken: `The month after ${month(m)} is which month?`, fact: `The month after ${month(m)} is ${right}` },
      right,
      { 'gave the same month': month(m), 'went back a month': month(m - 1), 'skipped a month': month(m + 2), 'went back two months': month(m - 2) },
      { slot, salt },
    );
    return tap(made, { prompt: 'Which month comes next?' });
  },
);

/** "The month before March is ?". */
const before = oneKey(
  'mon2:before',
  'The month before (before March)',
  MONTH_TAGS,
  3,
  (_k, r) => [int(r, 0, 11), ...rollPick(r)],
  (_k, [m, slot, salt]) => {
    if (!isInt(m, 0, 11) || !goodPick(slot, salt)) return null;
    const right = month(m - 1);
    const made = pick(
      { parts: [`The month before ${month(m)}`, 'is', '?'], spoken: `The month before ${month(m)} is which month?`, fact: `The month before ${month(m)} is ${right}` },
      right,
      { 'gave the same month': month(m), 'went on a month': month(m + 1), 'skipped a month': month(m - 2), 'went on two months': month(m + 2) },
      { slot, salt },
    );
    return tap(made, { prompt: 'Which month comes just before?' });
  },
);

/** "The 5th month is ?" (n is 1 to 12). */
const nth = oneKey(
  'mon2:nth',
  'Which month is the 5th',
  MONTH_TAGS,
  3,
  (_k, r) => [int(r, 1, 12), ...rollPick(r)],
  (_k, [n, slot, salt]) => {
    if (!isInt(n, 1, 12) || !goodPick(slot, salt)) return null;
    const right = MONTHS[n - 1];
    const named: Record<string, string> = {};
    if (n > 1) named['counted one too few'] = MONTHS[n - 2];
    if (n < 12) named['counted one too many'] = MONTHS[n];
    if (n > 2) named['counted two too few'] = MONTHS[n - 3];
    if (n < 11) named['counted two too many'] = MONTHS[n + 1];
    named['counted from December'] = MONTHS[12 - n];
    const made = pick(
      { parts: [`The ${ORDINAL[n - 1]} month`, 'is', '?'], spoken: `The ${ORDINAL[n - 1]} month of the year is which month?`, fact: `The ${ORDINAL[n - 1]} month is ${right}` },
      right,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: 'Count the months from January.' });
  },
);

const SEASONS = ['Summer', 'Autumn', 'Winter', 'Spring'];
/** New Zealand: Summer is Dec, Jan, Feb; Autumn Mar, Apr, May; Winter Jun, Jul, Aug; Spring Sep, Oct, Nov. */
const SEASON_OF = ['Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter', 'Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer'];

/** "July is in ?": winter in New Zealand. */
const season = oneKey(
  'mon2:season',
  'The New Zealand season of a month (July)',
  MONTH_TAGS,
  3,
  (_k, r) => [int(r, 0, 11), ...rollPick(r)],
  (_k, [m, slot, salt]) => {
    if (!isInt(m, 0, 11) || !goodPick(slot, salt)) return null;
    const right = SEASON_OF[m];
    const i = SEASONS.indexOf(right);
    const named: Record<string, string> = {
      'used the Northern Hemisphere season': SEASONS[(i + 2) % 4],
      'picked the season before': SEASONS[(i + 3) % 4],
      'picked the season after': SEASONS[(i + 1) % 4],
    };
    const made = pick(
      { parts: [`${month(m)} is in`, '?'], spoken: `${month(m)} is in which season in New Zealand?`, fact: `${right} is the season for ${month(m)} in New Zealand` },
      right,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: 'Which season is it in New Zealand?' });
  },
);

// ---------------------------------------------------------------- time-units-y2

/** [what is shown, the unit, the answer, mistakes]. */
const FACTS: [string, string, number, Named][] = [
  ['1 year', 'months', 12, { 'used the 4 seasons': 4, 'used 10': 10, 'used the days in a week': 7, 'used the weeks in a year': 52, 'one too many': 13, 'one too few': 11, 'used 24': 24 }],
  ['1 hour', 'minutes', 60, { 'used 100': 100, 'used 30': 30, 'used 12': 12, 'used the hours in a day': 24, 'used 50': 50, 'used 10': 10 }],
  ['1 day', 'hours', 24, { 'used the hours on a clock': 12, 'used the minutes in an hour': 60, 'used 10': 10, 'used 100': 100, 'one too many': 25, 'used the days in a week': 7 }],
  ['half an hour', 'minutes', 30, { 'gave the whole hour': 60, 'used a quarter hour': 15, 'used 50': 50, 'used 25': 25, 'used 20': 20, 'used 12': 12 }],
];

/** "1 year has ? months". */
const fact = oneKey(
  'tim2:fact',
  'Months in a year, minutes in an hour, hours in a day',
  UNIT_TAGS,
  1,
  (_k, r) => [int(r, 0, 3)],
  (_k, [f]) => {
    if (!isInt(f, 0, 3)) return null;
    const [what, unit, a, named] = FACTS[f];
    return typed({ parts: [what, 'has', '?', unit], spoken: `${what} has how many ${unit}?`, answer: a }, named);
  },
);

/** [big unit, small unit, how many small make one big, counts of the small unit shorter than one big, counts longer than one big]. */
const UNITS: [string, string, number, number[], number[]][] = [
  ['week', 'day', 7, [2, 3, 4, 5, 6], [8, 9, 10]],
  ['hour', 'minute', 60, [10, 20, 30, 40, 50], [90, 100, 120]],
  ['year', 'month', 12, [3, 4, 6, 8, 10], [14, 15, 18]],
];
/** The 10 ways to choose 3 of 5. */
const THREES: number[][] = [[0, 1, 2], [0, 1, 3], [0, 1, 4], [0, 2, 3], [0, 2, 4], [0, 3, 4], [1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]];
const amount = (n: number, unit: string) => `${n} ${plural(n, unit, `${unit}s`)}`;

/** "Which is the longest: 1 week, 3 days, 5 days, 6 days?" (d 0) or "Which is longer than 1 week?" (d 1). */
const longer = oneKey(
  'tim2:longer',
  'Which is longer (1 week or 5 days)',
  UNIT_TAGS,
  6,
  (_k, r) => [int(r, 0, 2), int(r, 0, 1), int(r, 0, 2), int(r, 0, 9), ...rollPick(r)],
  (_k, [u, d, x, c, slot, salt]) => {
    if (!isInt(u, 0, 2) || !isInt(d, 0, 1) || !isInt(x, 0, 2) || !isInt(c, 0, 9) || !goodPick(slot, salt)) return null;
    const [big, small, , shorter, longerThan] = UNITS[u];
    const counts = THREES[c].map((i) => shorter[i]);
    const wrongs = counts.map((n) => amount(n, small));
    const named: Record<string, string> = {};
    if (d === 0) {
      wrongs.forEach((label, i) => {
        named[i === counts.length - 1 ? `went by the biggest number, ${label}` : `picked ${label}, which is shorter`] = label;
      });
      const right = `1 ${big}`;
      const made = pick(
        { parts: ['The longest time', 'is', '?'], spoken: 'Which is the longest time?', fact: `${right} is the longest time` },
        right,
        named,
        { slot, salt },
      );
      return tap(made, { prompt: 'Which is the longest time?' });
    }
    wrongs.forEach((label) => {
      named[`picked ${label}, which is shorter`] = label;
    });
    const right = amount(longerThan[x], small);
    const made = pick(
      { parts: [`Longer than 1 ${big}`, 'is', '?'], spoken: `Which is longer than 1 ${big}?`, fact: `${right} is longer than 1 ${big}` },
      right,
      named,
      { slot, salt },
    );
    return tap(made, { prompt: `Which is longer than 1 ${big}?` });
  },
);

// ---------------------------------------------------------------- exports

export const Y2_MEASURE_FAMILIES: Record<string, Family> = {
  'coin2:most': most,
  'coin2:same': same,
  'note2:add': noteAdd,
  'coin2:in-dollar': inDollar,
  'clk2:read': read,
  'clk2:say': say,
  'mon2:after': after,
  'mon2:before': before,
  'mon2:nth': nth,
  'mon2:season': season,
  'tim2:fact': fact,
  'tim2:longer': longer,
};

export const Y2_MEASURE_SKILL_KEYS: Record<string, readonly string[]> = {
  'coins-notes': ['coin2:most', 'coin2:same', 'note2:add', 'coin2:in-dollar'],
  'clock-quarters': ['clk2:read', 'clk2:say'],
  'months-seasons': ['mon2:after', 'mon2:before', 'mon2:nth', 'mon2:season'],
  'time-units-y2': ['tim2:fact', 'tim2:longer'],
};

/** Every type is one step: none needs the longer 12 seconds. */
export const Y2_MEASURE_SLOW_KEYS: string[] = [];

export const Y2_MEASURE_LADDER: Y6Row[] = [
  { id: 'coins-notes', label: 'New Zealand coins and notes', tiny: 'Coins and notes', stage: 'place-value', after: 'repeat-pattern', tags: COIN_TAGS, year: 2 },
  { id: 'clock-quarters', label: 'Half past and quarter past', tiny: 'Half, quarter past', stage: 'measurement-geometry', after: 'coins-notes', tags: CLOCK_TAGS, year: 2 },
  { id: 'months-seasons', label: 'Months and seasons', tiny: 'Months and seasons', stage: 'measurement-geometry', after: 'clock-quarters', tags: MONTH_TAGS, year: 2 },
  { id: 'time-units-y2', label: 'Months, days, hours and minutes', tiny: 'Time units', stage: 'measurement-geometry', after: 'months-seasons', tags: UNIT_TAGS, year: 2 },
];
