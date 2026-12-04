/**
 * Year 3 ladder skills: fractions, time and measure (docs/plans/ladder-y3/PLAN.md, James's picks 4 Dec 2026, batch 2).
 * Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says: one tap or one typed number, small tidy numbers.
 *
 * Types:
 *   fraction-names       fn3:shaded  fn3:unshaded  fn3:whole
 *   count-fractions      cf3:on  cf3:back
 *   fraction-half-whole  hw3:half  hw3:whole  hw3:bottom
 *   time-facts           tf3:short  tf3:long
 *   units-y3             un3:length  un3:mass  un3:capacity
 *   area-squares         ar3:count
 */
import { int, isInt, spokenFraction, type Family } from '../banded';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { frac, goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const plain = (n: number) => String(n);
const PART_WORDS: Record<number, string> = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths', 12: 'twelfths' };
const BOTTOMS = [2, 3, 4, 5, 6, 8, 10];

// ---------------------------------------------------------------- fraction-names: what fraction is shaded?

const FN_TAGS = ['MS.Y3.NUM.RN.P1', 'MS.Y3.NUM.RN.K2'];
const goodShaded = (d: number, n: number) => BOTTOMS.includes(d) && isInt(n, 1, d - 1);

function shadedFamily(key: string, unshaded: boolean): Family {
  return oneKey(
    key,
    unshaded ? 'The fraction not shaded (3 of 8 shaded: 5/8 not shaded)' : 'The fraction shaded (3 of 8 parts: 3/8)',
    FN_TAGS,
    4,
    (_k, r) => {
      const d = BOTTOMS[int(r, 0, BOTTOMS.length - 1)];
      return [d, int(r, 1, d - 1), ...rollPick(r)];
    },
    (_k, [d, n, slot, salt]) => {
      if (!goodShaded(d, n) || !goodPick(slot, salt)) return null;
      const k = unshaded ? d - n : n;
      const other = d - k;
      const named: Record<string, string> = {
        [unshaded ? 'gave the shaded part' : 'gave the part not shaded']: frac(other, d),
        [unshaded ? 'not shaded over shaded' : 'shaded over not shaded']: frac(k, other),
        'one part too many': frac(k + 1, d),
        'one part too few': frac(k - 1, d),
        'counted one part too many altogether': frac(k, d + 1),
      };
      const word = unshaded ? 'not shaded' : 'shaded';
      const made = pick(
        { parts: [unshaded ? 'Not shaded' : 'Shaded', '=', '?'], spoken: `A shape has ${d} equal parts. ${n} ${n === 1 ? 'is' : 'are'} shaded. What fraction is ${word}?`, fact: `${frac(k, d)} is ${word}` },
        frac(k, d),
        named,
        { slot, salt },
      );
      return made ? { ...made, prompt: `${d} equal parts, ${n} shaded. What fraction is ${word}?`, figure: { kind: 'spinner', parts: d, shaded: n } } : null;
    },
  );
}

const fnFamilies = [
  shadedFamily('fn3:shaded', false),
  shadedFamily('fn3:unshaded', true),
  oneKey('fn3:whole', 'How many parts make a whole (sixths in a whole: 6)', FN_TAGS, 1, (_k, r) => [BOTTOMS[int(r, 0, BOTTOMS.length - 1)]], (_k, [d]) => {
    if (!BOTTOMS.includes(d)) return null;
    const word = PART_WORDS[d];
    return withMistakes(
      { parts: ['How many', word, 'make a whole?', '?'], spoken: `How many ${word} make a whole?`, answer: d, fact: `${d} ${word} make a whole` },
      { 'gave 1': 1, 'one too many': d + 1, 'one too few': d - 1, 'doubled it': d * 2, 'halved it': d / 2 },
    );
  }),
];

// ---------------------------------------------------------------- count-fractions: counting in unit fractions up to 1

const CF_TAGS = ['MS.Y3.NUM.RN.P2'];
/** Three of 1/d, 2/d, ... d/d in a row (going on) and the next, never past one whole or below one part. */
const goodCount = (d: number, s: number, back: boolean) => BOTTOMS.includes(d) && d >= 3 && (back ? isInt(s, 4, d) : isInt(s, 1, d - 3));

function countFamily(key: string, back: boolean): Family {
  return oneKey(
    key,
    back ? 'Counting back in fractions (5/6, 4/6, 3/6, ?)' : 'Counting on in fractions (1/5, 2/5, 3/5, ?)',
    CF_TAGS,
    4,
    (_k, r) => {
      for (;;) {
        const d = BOTTOMS[int(r, 0, BOTTOMS.length - 1)];
        const s = back ? int(r, 4, d) : int(r, 1, Math.max(1, d - 3));
        if (goodCount(d, s, back)) return [d, s, ...rollPick(r)];
      }
    },
    (_k, [d, s, slot, salt]) => {
      if (!goodCount(d, s, back) || !goodPick(slot, salt)) return null;
      const sign = back ? -1 : 1;
      const shown = [0, 1, 2].map((i) => s + sign * i);
      const next = shown[2] + sign;
      const named: Record<string, string> = {
        'repeated the last one': frac(shown[2], d),
        'went the wrong way': frac(shown[2] - sign, d),
        'jumped two': frac(next + sign, d),
        'changed the bottom number': frac(next, d + sign),
        'counted the bottom too': frac(next, d + 1),
      };
      const made = pick({ parts: [...shown.map((n) => `${frac(n, d)},`), '?'], spoken: `${shown.map((n) => spokenFraction(`${n}/${d}`)).join(', ')}, what comes next?`, fact: `${shown.map((n) => frac(n, d)).join(', ')}, ${frac(next, d)}` }, frac(next, d), named, { slot, salt });
      return made ? { ...made, prompt: 'What comes next?' } : null;
    },
  );
}

const cfFamilies = [countFamily('cf3:on', false), countFamily('cf3:back', true)];

// ---------------------------------------------------------------- fraction-half-whole: a half and a whole, named many ways

const HW_TAGS = ['MS.Y3.NUM.RN.P5', 'MS.Y3.NUM.RN.K6'];

const hwFamilies = [
  oneKey('hw3:half', 'Which fraction is a half? (3/6, 3/5, 1/3, 2/8)', HW_TAGS, 3, (_k, r) => [int(r, 2, 5), ...rollPick(r)], (_k, [n, slot, salt]) => {
    if (!isInt(n, 2, 5) || !goodPick(slot, salt)) return null;
    const d = 2 * n;
    const named: Record<string, string> = {
      'one more on the bottom': frac(n, d - 1),
      'one less on the bottom': frac(n, d + 1),
      'one more on the top': frac(n + 1, d),
      'one less on the top': frac(n - 1, d),
      'a quarter, not a half': frac(n, 4 * n),
    };
    const made = pick({ parts: ['½', '=', '?'], spoken: 'Which fraction is the same as one half?', fact: `${frac(n, d)} = ½` }, frac(n, d), named, { slot, salt });
    return made ? { ...made, prompt: 'Which is the same as one half?' } : null;
  }),
  oneKey('hw3:whole', 'A whole written as a fraction (5/5 = 1)', HW_TAGS, 1, (_k, r) => [BOTTOMS[int(r, 0, BOTTOMS.length - 1)]], (_k, [d]) => {
    if (!BOTTOMS.includes(d)) return null;
    return withMistakes(
      { parts: [frac(d, d), '=', '?'], spoken: `${d} ${PART_WORDS[d]} equals how many wholes?`, answer: 1, fact: `${frac(d, d)} = 1` },
      { 'gave the top': d, 'thought it was nothing': 0, 'added top and bottom': 2 * d, 'two wholes': 2 },
    );
  }),
  oneKey('hw3:bottom', 'A half with a missing bottom (4/8 = 1/?)', HW_TAGS, 1, (_k, r) => [int(r, 2, 6)], (_k, [n]) => {
    if (!isInt(n, 2, 6)) return null;
    const named: Named = { 'gave the top': n, 'gave the bottom': 2 * n, 'gave 1': 1, 'one too many': 3 };
    return withMistakes({ parts: [frac(n, 2 * n), '=', '1/?'], spoken: `${n} ${PART_WORDS[2 * n] ?? `out of ${2 * n}`} equals 1 over what?`, answer: 2, fact: `${frac(n, 2 * n)} = 1/2` }, named);
  }),
];

// ---------------------------------------------------------------- time-facts: facts to know

const TF_TAGS = ['MS.Y3.MEA.ME.K7', 'MS.Y3.MEA.ME.K8', 'MS.Y3.MEA.ME.K9', 'MS.Y3.MEA.ME.K10', 'MS.Y3.MEA.ME.K13', 'MS.Y3.MEA.ME.P6', 'MS.Y3.MEA.ME.P8'];
/** [small unit, big unit, how many]: "Seconds in a minute". */
export const TIME_FACTS_SHORT: readonly [string, string, number][] = [
  ['Seconds', 'a minute', 60],
  ['Minutes', 'an hour', 60],
  ['Hours', 'a day', 24],
  ['Days', 'a week', 7],
  ['Minutes', 'half an hour', 30],
  ['Minutes', 'a quarter of an hour', 15],
];
export const TIME_FACTS_LONG: readonly [string, string, number][] = [
  ['Months', 'a year', 12],
  ['Weeks', 'a year', 52],
  ['Days', 'a year', 365],
  ['Days', 'a leap year', 366],
  ['Years', 'a decade', 10],
  ['Years', 'a century', 100],
  ['Years', 'a millennium', 1000],
];
const ALL_FACT_NUMBERS = [7, 10, 12, 15, 24, 30, 52, 60, 100, 365, 366, 1000];

function factFamily(key: string, list: readonly [string, string, number][]): Family {
  return oneKey(key, `${list === TIME_FACTS_SHORT ? 'Seconds, minutes, hours and days' : 'Months, weeks, days and years'} (${list[0][0].toLowerCase()} in ${list[0][1]})`, TF_TAGS, 1, (_k, r) => [int(r, 0, list.length - 1)], (_k, [i]) => {
    if (!isInt(i, 0, list.length - 1)) return null;
    const [small, big, answer] = list[i];
    // The wrong choices are the other time facts, the ones a pupil mixes up.
    const near = ALL_FACT_NUMBERS.filter((x) => x !== answer).sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
    const named: Named = Object.fromEntries(near.slice(0, 5).map((x) => [`mixed it up with another time fact (${x})`, x]));
    return withMistakes({ parts: [small, 'in', big, '=', '?'], spoken: `How many ${small.toLowerCase()} are in ${big}?`, answer, fact: `${small} in ${big} = ${answer}` }, named);
  });
}

const tfFamilies = [factFamily('tf3:short', TIME_FACTS_SHORT), factFamily('tf3:long', TIME_FACTS_LONG)];

// ---------------------------------------------------------------- units-y3: which unit? (James: "will need amazing help")

const UN_TAGS = ['MS.Y3.MEA.ME.P1'];
/** [question, amount, right unit]. Every amount is about right for a real thing. */
export const UNIT_THINGS: Record<'length' | 'mass' | 'capacity', readonly [string, number, string][]> = {
  length: [
    ['A pencil is about', 15, 'cm'],
    ['A door is about', 2, 'm'],
    ['A book is about', 25, 'cm'],
    ['A bus is about', 12, 'm'],
    ['A rubber is about', 5, 'cm'],
    ['A classroom is about', 9, 'm'],
    ['A fork is about', 20, 'cm'],
    ['A swimming pool is about', 25, 'm'],
  ],
  mass: [
    ['An apple weighs about', 150, 'g'],
    ['A bag of flour weighs about', 1, 'kg'],
    ['A dog weighs about', 20, 'kg'],
    ['A pencil weighs about', 5, 'g'],
    ['A watermelon weighs about', 4, 'kg'],
    ['A slice of bread weighs about', 30, 'g'],
    ['A bike weighs about', 12, 'kg'],
    ['A biscuit weighs about', 10, 'g'],
  ],
  capacity: [
    ['A bath holds about', 150, 'L'],
    ['A teaspoon holds about', 5, 'mL'],
    ['A bucket holds about', 10, 'L'],
    ['A cup holds about', 250, 'mL'],
    ['A drink can holds about', 330, 'mL'],
    ['A watering can holds about', 8, 'L'],
    ['A glass holds about', 200, 'mL'],
    ['A paddling pool holds about', 500, 'L'],
  ],
};
const PAIRS: Record<string, string> = { cm: 'm', m: 'cm', g: 'kg', kg: 'g', mL: 'L', L: 'mL' };
const OTHER_KINDS: Record<string, [string, string]> = { length: ['kg', 'mL'], mass: ['cm', 'L'], capacity: ['g', 'm'] };

function unitFamily(key: string, kind: 'length' | 'mass' | 'capacity'): Family {
  const list = UNIT_THINGS[kind];
  return oneKey(key, `Choosing the unit for ${kind} (${list[0][0].toLowerCase()} ${list[0][1]} ${list[0][2]})`, UN_TAGS, 3, (_k, r) => [int(r, 0, list.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, list.length - 1) || !goodPick(slot, salt)) return null;
    const [text, amount, unit] = list[i];
    const [x, y] = OTHER_KINDS[kind];
    const named: Record<string, string> = { 'the other unit for the same thing': PAIRS[unit], 'a unit for a different thing': x, 'a unit for another different thing': y };
    const made = pick({ parts: [text, plain(amount), '?'], spoken: `${text} ${amount} what?`, fact: `${text} ${amount} ${unit}` }, unit, named, { slot, salt });
    return made ? { ...made, prompt: 'Which unit fits?' } : null;
  });
}

const unFamilies = [unitFamily('un3:length', 'length'), unitFamily('un3:mass', 'mass'), unitFamily('un3:capacity', 'capacity')];

// ---------------------------------------------------------------- area-squares: count the squares in a rectangle

const AR_TAGS = ['MS.Y3.MEA.ME.P4'];
const ROWS = [2, 3, 4, 5];
const goodArea = (rows: number, cols: number) => ROWS.includes(rows) && isInt(cols, 2, 10);

const arFamilies = [
  oneKey('ar3:count', 'Area by counting squares (3 rows of 5 squares)', AR_TAGS, 2, (_k, r) => [ROWS[int(r, 0, ROWS.length - 1)], int(r, 2, 10)], (_k, [rows, cols]) => {
    if (!goodArea(rows, cols)) return null;
    const answer = rows * cols;
    const made = withMistakes(
      { parts: ['Area', '=', '?', 'squares'], spoken: `A rectangle is ${rows} rows of ${cols} squares. How many squares is its area?`, answer, fact: `${rows} rows of ${cols} = ${answer} squares` },
      { 'added the rows and the squares in a row': rows + cols, 'counted the outside (perimeter)': 2 * (rows + cols), 'one row too many': answer + cols, 'one row too few': answer - cols, 'counted one row': cols },
    );
    return made ? { ...made, prompt: `A rectangle of squares: ${rows} rows of ${cols}.` } : null;
  }),
];

// ---------------------------------------------------------------- the lot

export const Y3_MEASURE_FAMILIES: Record<string, Family> = Object.fromEntries([...fnFamilies, ...cfFamilies, ...hwFamilies, ...tfFamilies, ...unFamilies, ...arFamilies].map((f) => [f.keys[0], f]));

export const Y3_MEASURE_SKILL_KEYS: Record<string, readonly string[]> = {
  'fraction-names': ['fn3:shaded', 'fn3:unshaded', 'fn3:whole'],
  'count-fractions': ['cf3:on', 'cf3:back'],
  'fraction-half-whole': ['hw3:half', 'hw3:whole', 'hw3:bottom'],
  'time-facts': ['tf3:short', 'tf3:long'],
  'units-y3': ['un3:length', 'un3:mass', 'un3:capacity'],
  'area-squares': ['ar3:count'],
};

export const Y3_MEASURE_SLOW_KEYS: string[] = [];

export const Y3_MEASURE_LADDER: Y6Row[] = [
  { id: 'fraction-names', label: 'Naming fractions from a picture', tiny: 'Naming fractions', stage: 'fractions-decimals-percentages', after: 'unit-fraction-of', tags: FN_TAGS, year: 3 },
  { id: 'count-fractions', label: 'Counting in fractions up to 1', tiny: 'Count in fractions', stage: 'fractions-decimals-percentages', after: 'fraction-names', tags: CF_TAGS, year: 3 },
  { id: 'fraction-half-whole', label: 'Fractions that are a half or a whole', tiny: 'Halves and wholes', stage: 'fractions-decimals-percentages', after: 'count-fractions', tags: HW_TAGS, year: 3 },
  { id: 'area-squares', label: 'Area by counting squares', tiny: 'Area in squares', stage: 'measurement-geometry', after: 'pattern-times', tags: AR_TAGS, year: 3 },
  { id: 'time-facts', label: 'Time facts to know', tiny: 'Time facts', stage: 'measurement-geometry', after: 'polygon-sides', tags: TF_TAGS, year: 3 },
  { id: 'units-y3', label: 'Choosing cm or m, g or kg, mL or L', tiny: 'Which unit?', stage: 'measurement-geometry', after: 'time-facts', tags: UN_TAGS, year: 3 },
];
