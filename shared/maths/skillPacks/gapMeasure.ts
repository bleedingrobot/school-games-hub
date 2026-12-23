/**
 * Gap skills, measure card (docs/plans/ladder-gaps/PLAN.md, James 23 Dec 2026): Year 6 thousandths, decimal stories, enough
 * money, sensible measures, kinds of triangle and angles inside a shape. One typed number or one tap of four.
 *
 *   decimals-3       dec3:add  dec3:take
 *   decimal-stories  decst:take  decst:add  decst:times (slow)
 *   money-y6         mony6:total (slow)  mony6:enough (slow)
 *   measure-sense    sense:about  sense:unit
 *   triangle-types   tritype:name  tritype:sides
 *   inside-angles    inang:tri (slow)  inang:quad (slow)
 *
 * Decimals are built from whole numbers of thousandths, tenths or cents so no float dust gets in.
 */
import { dollars, int, isInt, pickOne, show, tidy, type Family } from '../banded';
import type { Figure } from '../figure';
import { oneKey, say, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick, talk } from './pickKit';
import type { Y6Row } from './y6Row';

const THOU_TAGS = ['MS.Y6.NUM.RN.P10'];
const CASH_TAGS = ['MS.Y6.NUM.FM.P2'];
const SENSE_TAGS = ['MS.Y6.MEA.ME.P2'];
const TRI_TAGS = ['MS.Y6.GEO.SH.P1'];
const INSIDE_TAGS = ['MS.Y6.GEO.SH.P2'];

// ---------------------------------------------------------------- decimals-3

/** b is some thousandths (1 to 9) or some hundredths (10 to 90, counted in thousandths). */
const smallStep = (b: number) => isInt(b, 1, 9) || (isInt(b, 10, 90) && b % 10 === 0);
const rollStep = (r: () => number) => int(r, 1, 9) * (r() < 0.7 ? 1 : 10);
const place = (b: number) => (b < 10 ? 1 : 10);

function thousandths(a: number, op: '+' | '−', b: number, result: number, named: Named) {
  const parts = [show(a / 1000), op, show(b / 1000), '=', '?'];
  const scaled = Object.fromEntries(Object.entries(named).map(([why, n]) => [why, n / 1000]));
  return withMistakes({ parts, spoken: talk(parts), answer: tidy(result / 1000), input: 'decimal' as const }, scaled);
}

const dec3Add = oneKey(
  'dec3:add',
  'Adding thousandths (0.125 + 0.004)',
  THOU_TAGS,
  2,
  (_k, r) => [int(r, 101, 899), rollStep(r)],
  (_k, [a, b]) => {
    if (!isInt(a, 101, 899) || a % 10 === 0 || !smallStep(b) || (Math.floor(a / place(b)) % 10) + b / place(b) > 9) return null;
    return thousandths(a, '+', b, a + b, {
      'added in the next column': a + b * 10,
      'added two columns along': a + b * 100,
      'took away instead': a - b,
      'one thousandth too many': a + b + 1,
      'one thousandth too few': a + b - 1,
    });
  },
);

const dec3Take = oneKey(
  'dec3:take',
  'Taking away thousandths (1 − 0.001, 0.129 − 0.004)',
  THOU_TAGS,
  2,
  (_k, r) => (r() < 0.3 ? [1000, int(r, 1, 9)] : [int(r, 102, 999), rollStep(r)]),
  (_k, [a, b]) => {
    if (a === 1000) {
      if (!isInt(b, 1, 9)) return null;
      return thousandths(a, '−', b, a - b, {
        'took hundredths': a - b * 10,
        'took tenths': a - b * 100,
        'added instead': a + b,
        'one thousandth too few': a - b - 1,
        'one thousandth too many': a - b + 1,
      });
    }
    // No swapping: each digit taken is there to take.
    if (!isInt(a, 102, 999) || a % 10 === 0 || !smallStep(b) || Math.floor(a / place(b)) % 10 < b / place(b)) return null;
    return thousandths(a, '−', b, a - b, {
      'took from the next column': a - b * 10,
      'added instead': a + b,
      'one thousandth too many': a - b + 1,
      'one thousandth too few': a - b - 1,
    });
  },
);

// ---------------------------------------------------------------- decimal-stories

/** A story in tenths: what happens, the answer line, and its unit. */
export const TAKE_STORIES: readonly ((a: string, b: string) => [string, string, string])[] = [
  (a, b) => [`A rope is ${a} m long. Ben cuts off ${b} m. How long is the rope now?`, 'The rope is now', 'm long.'],
  (a, b) => [`A ribbon is ${a} m long. Ari cuts off ${b} m. How long is the ribbon now?`, 'The ribbon is now', 'm long.'],
  (a, b) => [`A jug has ${a} L of juice. Mere pours out ${b} L. How much juice is left?`, 'There is', 'L of juice left.'],
  (a, b) => [`A bag has ${a} kg of flour. Kiri uses ${b} kg. How much flour is left?`, 'There is', 'kg of flour left.'],
];
export const ADD_STORIES: readonly ((a: string, b: string) => [string, string, string])[] = [
  (a, b) => [`One bag weighs ${a} kg. Another weighs ${b} kg. How much do they weigh together?`, 'Together they weigh', 'kg.'],
  (a, b) => [`Tui walks ${a} km, then ${b} km more. How far does Tui walk?`, 'Tui walks', 'km.'],
  (a, b) => [`Leo joins a ${a} m rope to a ${b} m rope. How long is it now?`, 'It is now', 'm long.'],
  (a, b) => [`Mix ${a} L of juice with ${b} L of water. How much drink is that?`, 'That makes', 'L of drink.'],
];
export const TIMES_STORIES: readonly ((n: number, v: string) => [string, string, string])[] = [
  (n, v) => [`${n} bottles each hold ${v} L of water. How much water is that altogether?`, 'Altogether there is', 'L of water.'],
  (n, v) => [`${n} bags of apples each weigh ${v} kg. How much do they weigh altogether?`, 'Altogether they weigh', 'kg.'],
  (n, v) => [`Ari runs ${n} laps. Each lap is ${v} km. How far does Ari run?`, 'Ari runs', 'km.'],
  (n, v) => [`Mere cuts ${n} pieces of string. Each is ${v} m long. How much string is that?`, 'That is', 'm of string.'],
];
const TIMES_TENTHS = [2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 25];
const tenths = (t: number) => show(t / 10);

function story([prompt, before, after]: [string, string, string], answer: number, named: Named) {
  const parts = [before, '?', after];
  const scaled = Object.fromEntries(Object.entries(named).map(([why, n]) => [why, n / 10]));
  const spoken = prompt
    .replace(/(\d+)\.(\d+)/g, (m) => say(Number(m)))
    .replace(/ kg\b/g, ' kilograms')
    .replace(/ km\b/g, ' kilometres')
    .replace(/ m\b/g, ' metres')
    .replace(/ L\b/g, ' litres');
  const made = withMistakes({ parts, spoken, answer: tidy(answer / 10), input: 'decimal' as const }, scaled);
  return made ? { ...made, prompt } : null;
}

const storyTake = oneKey(
  'decst:take',
  'Decimal story: taking away tenths (a 2.5 m rope, cut 0.5 m)',
  THOU_TAGS,
  3,
  (_k, r) => {
    const a = int(r, 12, 59);
    return [int(r, 0, TAKE_STORIES.length - 1), a, int(r, 2, Math.min(a - 3, 29))];
  },
  (_k, [s, a, b]) => {
    if (!isInt(s, 0, TAKE_STORIES.length - 1) || !isInt(a, 12, 59) || !isInt(b, 2, Math.min(a - 3, 29)) || a % 10 === 0 || b % 10 === 0) return null;
    return story(TAKE_STORIES[s](tenths(a), tenths(b)), a - b, {
      'added instead': a + b,
      'took the smaller digit from the bigger in each place': 10 * Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) + Math.abs((a % 10) - (b % 10)),
      'one whole too many': a - b + 10,
      'one tenth too many': a - b + 1,
      'one tenth too few': a - b - 1,
    });
  },
);

const storyAdd = oneKey(
  'decst:add',
  'Decimal story: adding tenths (bags of 1.2 kg and 0.6 kg)',
  THOU_TAGS,
  3,
  (_k, r) => [int(r, 0, ADD_STORIES.length - 1), int(r, 3, 29), int(r, 3, 19)],
  (_k, [s, a, b]) => {
    if (!isInt(s, 0, ADD_STORIES.length - 1) || !isInt(a, 3, 29) || !isInt(b, 3, 19) || a % 10 === 0 || b % 10 === 0) return null;
    return story(ADD_STORIES[s](tenths(a), tenths(b)), a + b, {
      'did not carry the tenths into a whole': 10 * (Math.floor(a / 10) + Math.floor(b / 10)) + (((a % 10) + (b % 10)) % 10),
      'took away instead': Math.abs(a - b),
      'one whole too many': a + b + 10,
      'one tenth too many': a + b + 1,
      'one tenth too few': a + b - 1,
    });
  },
);

const storyTimes = oneKey(
  'decst:times',
  'Decimal story: equal amounts (4 bottles of 0.5 L)',
  THOU_TAGS,
  3,
  (_k, r) => [int(r, 0, TIMES_STORIES.length - 1), int(r, 2, 6), pickOne(r, TIMES_TENTHS)],
  (_k, [s, n, v]) => {
    if (!isInt(s, 0, TIMES_STORIES.length - 1) || !isInt(n, 2, 6) || !TIMES_TENTHS.includes(v)) return null;
    return story(TIMES_STORIES[s](n, tenths(v)), n * v, {
      'added the two numbers': n * 10 + v,
      'put the decimal point in the wrong place': (n * v) / 10,
      'did not use the decimal point': n * v * 10,
      'one lot too many': (n + 1) * v,
      'one lot too few': (n - 1) * v,
    });
  },
);

// ---------------------------------------------------------------- money-y6

/** Things to buy: one, many, and a sensible price range in 10c steps ($2.50 is 25). */
export const BUYS: readonly (readonly [string, string, number, number])[] = [
  ['ticket', 'tickets', 25, 95],
  ['pie', 'pies', 35, 65],
  ['drink', 'drinks', 15, 45],
  ['ice block', 'ice blocks', 12, 35],
  ['muffin', 'muffins', 22, 48],
  ['comic', 'comics', 35, 85],
];
const HAVE = [10, 20, 30, 50];
/** Prices end in 20c, 50c or 80c. */
const goodPrice = (i: number, p: number) => isInt(p, BUYS[i][2], BUYS[i][3]) && [2, 5, 8].includes(p % 10);
const rollPrice = (r: () => number, i: number) => {
  for (;;) {
    const p = int(r, BUYS[i][2], BUYS[i][3]);
    if (goodPrice(i, p)) return p;
  }
};
const price = (p: number) => dollars(p * 10);
/** "$2" or "$2.50", from 10c units. */
const money = (units: number) => (units % 10 === 0 ? `$${units / 10}` : price(units));
const spokenPrice = (p: number) => `${Math.floor(p / 10)} dollars${p % 10 ? ` ${(p % 10) * 10}` : ''}`;

const total = oneKey(
  'mony6:total',
  'Cost of several things (3 tickets at $2.50)',
  CASH_TAGS,
  3,
  (_k, r) => {
    const i = int(r, 0, BUYS.length - 1);
    return [i, int(r, 2, 6), rollPrice(r, i)];
  },
  (_k, [i, n, p]) => {
    if (!isInt(i, 0, BUYS.length - 1) || !isInt(n, 2, 6) || !goodPrice(i, p)) return null;
    const [one, many] = BUYS[i];
    const whole = Math.floor(p / 10);
    const cents = p % 10;
    const made = withMistakes(
      { parts: [`${n} ${many} cost`, '$', '?'], spoken: `Each ${one} costs ${spokenPrice(p)}. How much do ${n} ${many} cost?`, answer: tidy((n * p) / 10), input: 'decimal' },
      {
        'did not carry the cents into dollars': n * whole + ((n * cents) % 10) / 10,
        'ignored the cents': n * whole,
        'added the cents only once': n * whole + cents / 10,
        'one too many': ((n + 1) * p) / 10,
        'one too few': ((n - 1) * p) / 10,
      },
    );
    return made ? { ...made, prompt: `Each ${one} costs ${price(p)}. How much do ${n} ${many} cost?` } : null;
  },
);

/** "Yes, $2 left" or "No, $2 short", from what is left over in 10c units. */
const verdict = (left: number) => (left > 0 ? `Yes, ${money(left)} left` : `No, ${money(-left)} short`);
const goodBuy = (have: number, n: number, p: number) => {
  const left = have * 10 - n * p;
  return left !== 0 && Math.abs(left) <= 100;
};

const enough = oneKey(
  'mony6:enough',
  'Is there enough money? (4 pies at $4.50 with $20)',
  CASH_TAGS,
  6,
  (_k, r) => {
    const short = r() < 0.5;
    for (;;) {
      const i = int(r, 0, BUYS.length - 1);
      const have = pickOne(r, HAVE);
      const n = int(r, 2, 6);
      const p = rollPrice(r, i);
      if (goodBuy(have, n, p) && have * 10 < n * p === short) return [i, have, n, p, ...rollPick(r)];
    }
  },
  (_k, [i, have, n, p, slot, salt]) => {
    if (!isInt(i, 0, BUYS.length - 1) || !HAVE.includes(have) || !isInt(n, 2, 6) || !goodPrice(i, p) || !goodBuy(have, n, p) || !goodPick(slot, salt)) return null;
    const [one, many] = BUYS[i];
    const left = have * 10 - n * p;
    const right = verdict(left);
    const other = verdict(-left);
    const slips: [string, number][] = [
      ['ignored the cents', have * 10 - n * (p - (p % 10))],
      ['one too few', have * 10 - (n - 1) * p],
      ['one too many', have * 10 - (n + 1) * p],
      ['gave the cost, not the difference', Math.sign(left) * n * p],
      ['only bought one', have * 10 - p],
    ];
    const kept = slips.filter(([, v], at) => v !== 0 && verdict(v) !== right && verdict(v) !== other && slips.findIndex(([, w]) => w === v) === at);
    if (kept.length < 2) return null;
    // Always the same amount with the other answer, then two real slips.
    const named: Record<string, string> = { 'yes and no the wrong way round': other };
    for (let j = 0; j < 2; j++) {
      const [why, v] = kept[(salt + j) % kept.length];
      named[why] = verdict(v);
    }
    const prompt = `You have $${have}. Each ${one} costs ${price(p)}. Can you buy ${n} ${many}?`;
    const made = pick({ parts: ['The answer is', '?'], spoken: `You have ${have} dollars. Each ${one} costs ${spokenPrice(p)}. Can you buy ${n} ${many}?`, fact: `${n} ${many} cost ${money(n * p)}: ${right}` }, right, named, { slot, salt });
    return made ? { ...made, prompt } : null;
  },
);

// ---------------------------------------------------------------- measure-sense

export type Measure = 'heavy' | 'long' | 'holds';
export interface About {
  ask: string;
  kind: Measure;
  right: string;
  /** Ten or more times out, so only one choice is sensible. */
  wrong: [string, string, string];
}

export const ABOUT: readonly About[] = [
  { ask: 'how heavy is a full 1 litre bottle of milk', kind: 'heavy', right: '1 kg', wrong: ['100 g', '10 kg', '1 g'] },
  { ask: 'how heavy is an apple', kind: 'heavy', right: '150 g', wrong: ['2 g', '15 kg', '150 kg'] },
  { ask: 'how heavy is a paper clip', kind: 'heavy', right: '1 g', wrong: ['100 g', '1 kg', '10 kg'] },
  { ask: 'how heavy is a child aged 10', kind: 'heavy', right: '35 kg', wrong: ['350 g', '3 kg', '350 kg'] },
  { ask: 'how heavy is a car', kind: 'heavy', right: '1500 kg', wrong: ['15 g', '150 g', '15 kg'] },
  { ask: 'how heavy is a loaf of bread', kind: 'heavy', right: '700 g', wrong: ['7 g', '7 kg', '70 kg'] },
  { ask: 'how heavy is a pet cat', kind: 'heavy', right: '4 kg', wrong: ['4 g', '40 g', '400 kg'] },
  { ask: 'how long is a new pencil', kind: 'long', right: '18 cm', wrong: ['18 mm', '18 m', '180 cm'] },
  { ask: 'how tall is a classroom door', kind: 'long', right: '2 m', wrong: ['20 cm', '20 m', '2 km'] },
  { ask: 'how wide is your little fingernail', kind: 'long', right: '1 cm', wrong: ['1 mm', '10 cm', '1 m'] },
  { ask: 'how long is a rugby field', kind: 'long', right: '100 m', wrong: ['100 cm', '10 m', '100 km'] },
  { ask: 'how tall is a grown-up', kind: 'long', right: '170 cm', wrong: ['17 cm', '17 m', '170 m'] },
  { ask: 'how long is a car', kind: 'long', right: '4 m', wrong: ['4 cm', '40 m', '4 km'] },
  { ask: 'how thick is a coin', kind: 'long', right: '2 mm', wrong: ['2 cm', '20 cm', '2 m'] },
  { ask: 'how much does a teaspoon hold', kind: 'holds', right: '5 mL', wrong: ['500 mL', '5 L', '50 L'] },
  { ask: 'how much does a drinking glass hold', kind: 'holds', right: '250 mL', wrong: ['2 mL', '25 L', '250 L'] },
  { ask: 'how much does a bath hold', kind: 'holds', right: '150 L', wrong: ['150 mL', '2 L', `${show(15000)} L`] },
  { ask: 'how much does a bucket hold', kind: 'holds', right: '10 L', wrong: ['10 mL', '100 mL', '1000 L'] },
  { ask: 'how much does a can of soft drink hold', kind: 'holds', right: '350 mL', wrong: ['3 mL', '35 mL', '35 L'] },
];

/** "About 1 kg" read out in full words. */
const UNIT_WORDS: Record<string, string> = { g: 'grams', kg: 'kilograms', mm: 'millimetres', cm: 'centimetres', m: 'metres', km: 'kilometres', mL: 'millilitres', L: 'litres' };

const about = oneKey(
  'sense:about',
  'About how heavy, long or much? (a bottle of milk is 1 kg)',
  SENSE_TAGS,
  3,
  (_k, r) => [int(r, 0, ABOUT.length - 1), ...rollPick(r)],
  (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, ABOUT.length - 1) || !goodPick(slot, salt)) return null;
    const a = ABOUT[i];
    const holds = a.kind === 'holds';
    const prompt = `About ${a.ask}?`;
    const choices = [a.right, ...a.wrong].map((l) => l.replace(/ (\w+)$/, (_m, u: string) => ` ${UNIT_WORDS[u]}`));
    const made = pick(
      { parts: [holds ? 'It holds about' : 'It is about', '?'], spoken: `${prompt} ${[...choices].sort().join(', or ')}?`, fact: `It ${holds ? 'holds' : 'is'} about ${a.right}` },
      a.right,
      { 'first sensible-measure slip': a.wrong[0], 'second sensible-measure slip': a.wrong[1], 'third sensible-measure slip': a.wrong[2] },
      { slot, salt },
    );
    return made ? { ...made, prompt } : null;
  },
);

const LENGTHS = ['millimetres', 'centimetres', 'metres', 'kilometres'];
export const UNIT_SETS: Record<Measure, readonly string[]> = {
  long: LENGTHS,
  heavy: ['grams', 'kilograms', 'litres', 'metres'],
  holds: ['millilitres', 'litres', 'grams', 'centimetres'],
};
/** What is being measured, the kind of measuring, and the best unit. */
export const UNIT_THINGS: readonly (readonly [string, Measure, string])[] = [
  ['the length of a classroom', 'long', 'metres'],
  ['the length of a pencil', 'long', 'centimetres'],
  ['the thickness of a coin', 'long', 'millimetres'],
  ['the trip from Auckland to Wellington', 'long', 'kilometres'],
  ['the length of an ant', 'long', 'millimetres'],
  ['the width of a book', 'long', 'centimetres'],
  ['the length of a swimming pool', 'long', 'metres'],
  ['the length of a long river', 'long', 'kilometres'],
  ['the weight of a bag of potatoes', 'heavy', 'kilograms'],
  ['the weight of a letter', 'heavy', 'grams'],
  ['the weight of a big dog', 'heavy', 'kilograms'],
  ['the weight of a slice of bread', 'heavy', 'grams'],
  ['the water in a bath', 'holds', 'litres'],
  ['the petrol in a car’s tank', 'holds', 'litres'],
  ['a spoonful of medicine', 'holds', 'millilitres'],
  ['the juice in a small cup', 'holds', 'millilitres'],
];

const unit = oneKey(
  'sense:unit',
  'Which unit is best? (a classroom is measured in metres)',
  SENSE_TAGS,
  3,
  (_k, r) => [int(r, 0, UNIT_THINGS.length - 1), ...rollPick(r)],
  (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, UNIT_THINGS.length - 1) || !goodPick(slot, salt)) return null;
    const [thing, kind, right] = UNIT_THINGS[i];
    const others = UNIT_SETS[kind].filter((u) => u !== right);
    const prompt = `Which unit is best for ${thing}?`;
    const made = pick({ parts: ['The best unit is', '?'], spoken: prompt, fact: `We use ${right} for ${thing}` }, right, { 'first other unit': others[0], 'second other unit': others[1], 'third other unit': others[2] }, { slot, salt });
    return made ? { ...made, prompt } : null;
  },
);

// ---------------------------------------------------------------- triangle-types

export const TRI_NAMES = ['equilateral', 'isosceles', 'scalene', 'right-angled'] as const;
const sides = (angles: [string, string, string], equal: 'two' | 'three'): Figure => ({ kind: 'triangle', angles, equal });
/** For each kind, two clues and the picture that goes with each. */
export const TRI_CLUES: readonly (readonly [string, Figure])[][] = [
  [
    ['All 3 sides are the same length.', sides(['', '', ''], 'three')],
    ['All 3 angles are 60°.', sides(['60°', '60°', '60°'], 'three')],
  ],
  [
    ['Only 2 sides are the same length.', sides(['', '', ''], 'two')],
    ['Only 2 angles are the same size.', sides(['70°', '70°', '40°'], 'two')],
  ],
  [
    ['All 3 sides are different lengths.', { kind: 'shape', name: 'scalene' }],
    ['No two sides are the same length.', { kind: 'shape', name: 'scalene' }],
  ],
  [
    ['It is named for its square corner.', { kind: 'shape', name: 'right-triangle' }],
    ['It is named for its 90° angle.', { kind: 'shape', name: 'right-triangle' }],
  ],
];

const triName = oneKey(
  'tritype:name',
  'Naming a triangle (all sides the same is equilateral)',
  TRI_TAGS,
  4,
  (_k, r) => [int(r, 0, TRI_NAMES.length - 1), int(r, 0, 1), ...rollPick(r)],
  (_k, [t, v, slot, salt]) => {
    if (!isInt(t, 0, TRI_NAMES.length - 1) || !isInt(v, 0, 1) || !goodPick(slot, salt)) return null;
    const [clue, figure] = TRI_CLUES[t][v];
    const right = TRI_NAMES[t];
    const others = TRI_NAMES.filter((n) => n !== right);
    const prompt = `${clue} Which kind of triangle is it?`;
    const made = pick(
      { parts: ['The triangle is', '?'], spoken: prompt.replace(/°/g, ' degrees'), fact: `The triangle is ${right}` },
      right,
      { [`mixed it up with ${others[0]}`]: others[0], [`mixed it up with ${others[1]}`]: others[1], [`mixed it up with ${others[2]}`]: others[2] },
      { slot, salt },
    );
    return made ? { ...made, prompt, figure } : null;
  },
);

/** [kind, what is counted, how many]. */
export const TRI_COUNTS: readonly (readonly [string, 'sides' | 'angles', number])[] = [
  ['an isosceles', 'sides', 2],
  ['an equilateral', 'sides', 3],
  ['a scalene', 'sides', 0],
  ['an isosceles', 'angles', 2],
  ['an equilateral', 'angles', 3],
  ['a scalene', 'angles', 0],
];

const triSides = oneKey(
  'tritype:sides',
  'Equal sides and angles of a kind of triangle',
  TRI_TAGS,
  1,
  (_k, r) => [int(r, 0, TRI_COUNTS.length - 1)],
  (_k, [i]) => {
    if (!isInt(i, 0, TRI_COUNTS.length - 1)) return null;
    const [kind, what, count] = TRI_COUNTS[i];
    const prompt = `How many equal ${what} does ${kind} triangle have?`;
    const named: Named = { 'none of them': 0, 'thought of isosceles': 2, 'thought of equilateral': 3, 'one match counted once': 1 };
    const made = withMistakes({ parts: ['It has', '?', `equal ${what}.`], spoken: prompt, answer: count }, named);
    return made ? { ...made, prompt } : null;
  },
);

// ---------------------------------------------------------------- inside-angles

const deg = (n: number) => `${n}°`;
const tens = (r: () => number, lo: number, hi: number) => 10 * int(r, lo / 10, hi / 10);
const goodTen = (n: number, lo: number, hi: number) => isInt(n, lo, hi) && n % 10 === 0;

const insideTri = oneKey(
  'inang:tri',
  'Third angle of a triangle (90°, 60°, ?)',
  INSIDE_TAGS,
  2,
  (_k, r) => [tens(r, 20, 120), tens(r, 20, 90)],
  (_k, [a, b]) => {
    if (!goodTen(a, 20, 120) || !goodTen(b, 20, 90) || !goodTen(180 - a - b, 20, 120)) return null;
    const c = 180 - a - b;
    const prompt = `A triangle has angles of ${deg(a)} and ${deg(b)}. How big is the third angle?`;
    const made = withMistakes(
      { parts: ['The third angle is', '?°'], spoken: prompt.replace(/°/g, ' degrees'), answer: c, figure: { kind: 'triangle', angles: [deg(a), deg(b), '?'] } },
      { 'used 360 for a triangle': 360 - a - b, 'only added the two': a + b, 'took away one angle only': 180 - a, 'ten too many': c + 10, 'ten too few': c - 10 },
    );
    return made ? { ...made, prompt } : null;
  },
);

const insideQuad = oneKey(
  'inang:quad',
  'Fourth angle of a 4-sided shape (90°, 90°, 100°, ?)',
  INSIDE_TAGS,
  3,
  (_k, r) => [tens(r, 50, 130), tens(r, 50, 130), tens(r, 50, 130)],
  (_k, [a, b, c]) => {
    if (![a, b, c].every((n) => goodTen(n, 50, 130)) || !goodTen(360 - a - b - c, 40, 150)) return null;
    const d = 360 - a - b - c;
    const prompt = `Three angles of a 4-sided shape are ${deg(a)}, ${deg(b)} and ${deg(c)}. How big is the last one?`;
    const made = withMistakes(
      { parts: ['The last angle is', '?°'], spoken: prompt.replace(/°/g, ' degrees'), answer: d },
      { 'only added the three': a + b + c, 'left one angle out': 360 - a - b, 'gave how far past 180': a + b + c - 180, 'ten too many': d + 10, 'ten too few': d - 10 },
    );
    return made ? { ...made, prompt } : null;
  },
);

// ---------------------------------------------------------------- the lot

export const GAP_MEASURE_FAMILIES: Record<string, Family> = Object.fromEntries(
  [dec3Add, dec3Take, storyTake, storyAdd, storyTimes, total, enough, about, unit, triName, triSides, insideTri, insideQuad].map((f) => [f.keys[0], f]),
);

export const GAP_MEASURE_SKILL_KEYS: Record<string, readonly string[]> = {
  'decimals-3': ['dec3:add', 'dec3:take'],
  'decimal-stories': ['decst:take', 'decst:add', 'decst:times'],
  'money-y6': ['mony6:total', 'mony6:enough'],
  'measure-sense': ['sense:about', 'sense:unit'],
  'triangle-types': ['tritype:name', 'tritype:sides'],
  'inside-angles': ['inang:tri', 'inang:quad'],
};

export const GAP_MEASURE_SLOW_KEYS: readonly string[] = ['decst:times', 'mony6:total', 'mony6:enough', 'inang:tri', 'inang:quad'];

export const GAP_MEASURE_LADDER: readonly Y6Row[] = [
  { id: 'decimals-3', label: 'Adding and taking away thousandths', tiny: 'Thousandths sums', stage: 'fractions-decimals-percentages', after: 'decimal-order', tags: ['MS.Y6.NUM.RN.P10'] },
  { id: 'decimal-stories', label: 'Decimal stories', tiny: 'Decimal stories', stage: 'fractions-decimals-percentages', after: 'decimals-3', tags: ['MS.Y6.NUM.RN.P10'] },
  { id: 'money-y6', label: 'Is there enough money?', tiny: 'Enough money?', stage: 'fractions-decimals-percentages', after: 'decimal-stories', tags: ['MS.Y6.NUM.FM.P2'] },
  { id: 'measure-sense', label: 'Sensible measures', tiny: 'Sensible measures', stage: 'measurement-geometry', after: 'metric-y6', tags: ['MS.Y6.MEA.ME.P2'] },
  { id: 'triangle-types', label: 'Kinds of triangle', tiny: 'Kinds of triangle', stage: 'measurement-geometry', after: 'angles-y6', tags: ['MS.Y6.GEO.SH.P1'] },
  { id: 'inside-angles', label: 'Angles inside a shape', tiny: 'Angles inside', stage: 'measurement-geometry', after: 'triangle-types', tags: ['MS.Y6.GEO.SH.P2'] },
];
