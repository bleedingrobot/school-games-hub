/**
 * Year 4 ladder skills: Fraction card (docs/plans/ladder-y4/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 * James: Year 4 is fluency and instant recall only. Easy, tidy numbers, one number or one tap, nothing to work out.
 *
 * Types:
 *   tenths-compare         tc4:biggest  tc4:smallest
 *   fraction-compare-same  fc4:bottom  fc4:bottom-small  fc4:top  fc4:top-small
 *   fraction-add-same      fa4:add  fa4:past  fa4:take
 *   money-y4               cash4:total  cash4:times  cash4:change  cash4:coins
 */
import { int, isInt, pickOne, spokenFraction, type Family, type Made } from '../banded';
import { oneKey, withMistakes } from './generatedKit';
import { frac, goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

/** k different items of a list, in a random order. */
const sample = <T>(r: () => number, items: readonly T[], k: number): T[] => {
  const left = [...items];
  const out: T[] = [];
  while (out.length < k) out.push(left.splice(int(r, 0, left.length - 1), 1)[0]);
  return out;
};
const allDifferent = (xs: readonly number[]) => new Set(xs).size === xs.length;

// ---------------------------------------------------------------- tenths-compare: biggest and smallest of four tenths

const TC_TAGS = ['MS.Y4.NUM.RN.P1', 'MS.Y4.NUM.RN.P2'];
/** A tenth as the screen shows it: bit 1 is a decimal (0.7), bit 0 is a fraction (7/10). */
const tenth = (t: number, asDecimal: boolean) => (asDecimal ? `0.${t}` : `${t}/10`);

function tenthsFamily(key: string, biggest: boolean): Family {
  const word = biggest ? 'biggest' : 'smallest';
  return oneKey(
    key,
    `The ${word} of four tenths (0.7, 4/10, 0.5, 3/10)`,
    TC_TAGS,
    7,
    (_k, r) => [...sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 4), int(r, 1, 14), ...rollPick(r)],
    (_k, params) => {
      const ts = params.slice(0, 4);
      const [mask, slot, salt] = params.slice(4);
      if (!ts.every((t) => isInt(t, 1, 9)) || !allDifferent(ts) || !isInt(mask, 1, 14) || !goodPick(slot, salt)) return null;
      const labels = ts.map((t, i) => tenth(t, ((mask >> i) & 1) === 1));
      const target = biggest ? Math.max(...ts) : Math.min(...ts);
      const opposite = biggest ? Math.min(...ts) : Math.max(...ts);
      const right = labels[ts.indexOf(target)];
      const named: Record<string, string> = {};
      ts.forEach((t, i) => {
        if (t === target) return;
        const label = labels[i];
        const isFraction = label.includes('/');
        const why =
          t === opposite ? `picked the ${biggest ? 'smallest' : 'biggest'} instead (${label})`
          : isFraction ? `thought ${label} was ${biggest ? 'big' : 'small'} because of the 10 on the bottom`
          : `compared ${label} with the fractions by its look, not its tenths`;
        named[why] = label;
      });
      const made = pick({ parts: [biggest ? 'Biggest' : 'Smallest', '=', '?'], spoken: `Which of these is the ${word}?`, fact: `${right} is the ${word}` }, right, named, { slot, salt });
      return made ? { ...made, prompt: `Which is ${word}?` } : null;
    },
  );
}

// ---------------------------------------------------------------- fraction-compare-same: same bottom, or same top of 1

const FC_TAGS = ['MS.Y4.NUM.RN.P6'];
const SAME_BOTTOMS = [5, 6, 7, 8, 9, 10, 12];
const UNIT_BOTTOMS = [2, 3, 4, 5, 6, 8, 10, 12];

const compareMade = (labels: string[], target: number, values: number[], slot: number, salt: number, biggest: boolean, slip: (i: number) => string): Made | null => {
  const word = biggest ? 'biggest' : 'smallest';
  const at = values.indexOf(target);
  const named: Record<string, string> = {};
  labels.forEach((label, i) => {
    if (i !== at) named[slip(i)] = label;
  });
  const made = pick({ parts: [biggest ? 'Biggest' : 'Smallest', '=', '?'], spoken: `Which of these fractions is the ${word}?`, fact: `${labels[at]} is the ${word}` }, labels[at], named, { slot, salt });
  return made ? { ...made, prompt: `Which fraction is ${word}?` } : null;
};

function sameBottomFamily(key: string, biggest: boolean): Family {
  return oneKey(
    key,
    `The ${biggest ? 'biggest' : 'smallest'} of fractions with the same bottom (3/8, 5/8, 1/8, 7/8)`,
    FC_TAGS,
    7,
    (_k, r) => {
      const d = pickOne(r, SAME_BOTTOMS);
      return [d, ...sample(r, Array.from({ length: d - 1 }, (_, i) => i + 1), 4), ...rollPick(r)];
    },
    (_k, params) => {
      const [d, ...rest] = params;
      const tops = rest.slice(0, 4);
      const [slot, salt] = rest.slice(4);
      if (!SAME_BOTTOMS.includes(d) || !tops.every((t) => isInt(t, 1, d - 1)) || !allDifferent(tops) || !goodPick(slot, salt)) return null;
      const target = biggest ? Math.max(...tops) : Math.min(...tops);
      const opposite = biggest ? Math.min(...tops) : Math.max(...tops);
      return compareMade(
        tops.map((t) => frac(t, d)),
        target,
        tops,
        slot,
        salt,
        biggest,
        (i) => (tops[i] === opposite ? `picked the ${biggest ? 'smallest' : 'biggest'} instead (${frac(tops[i], d)})` : `picked ${frac(tops[i], d)}, not the ${biggest ? 'biggest' : 'smallest'} top number`),
      );
    },
  );
}

function sameTopFamily(key: string, biggest: boolean): Family {
  return oneKey(
    key,
    `The ${biggest ? 'biggest' : 'smallest'} of fractions with 1 on the top (1/3, 1/5, 1/2, 1/8)`,
    FC_TAGS,
    6,
    (_k, r) => [...sample(r, UNIT_BOTTOMS, 4), ...rollPick(r)],
    (_k, params) => {
      const bottoms = params.slice(0, 4);
      const [slot, salt] = params.slice(4);
      if (!bottoms.every((b) => UNIT_BOTTOMS.includes(b)) || !allDifferent(bottoms) || !goodPick(slot, salt)) return null;
      // The biggest unit fraction has the smallest bottom number, and the smallest has the biggest.
      const target = biggest ? Math.min(...bottoms) : Math.max(...bottoms);
      const opposite = biggest ? Math.max(...bottoms) : Math.min(...bottoms);
      return compareMade(
        bottoms.map((b) => frac(1, b)),
        target,
        bottoms,
        slot,
        salt,
        biggest,
        (i) => (bottoms[i] === opposite ? `thought the ${biggest ? 'bigger' : 'smaller'} bottom number is the ${biggest ? 'bigger' : 'smaller'} fraction (${frac(1, bottoms[i])})` : `went by the bottom number being ${biggest ? 'big' : 'small'} (${frac(1, bottoms[i])})`),
      );
    },
  );
}

// ---------------------------------------------------------------- fraction-add-same: 2/8 + 3/8 = ?/8, 5/8 + 6/8 = 1 ?/8, 7/5 − 3/5 = ?/5

const FA_TAGS = ['MS.Y4.NUM.RN.P9'];
const ADD_BOTTOMS = [3, 4, 5, 6, 8, 10];

const faAdd = oneKey(
  'fa4:add',
  'Adding fractions with the same bottom (2/8 + 3/8 = ?/8)',
  FA_TAGS,
  3,
  (_k, r) => {
    const d = pickOne(r, ADD_BOTTOMS);
    const a = int(r, 1, d - 2);
    return [d, a, int(r, 1, d - 1 - a)];
  },
  (_k, [d, a, b]) => {
    if (!ADD_BOTTOMS.includes(d) || !isInt(a, 1, d - 2) || !isInt(b, 1, d - 1 - a)) return null;
    const parts = [frac(a, d), '+', frac(b, d), '=', `?/${d}`];
    const total = a + b;
    return withMistakes(
      { parts, spoken: `${spokenFraction(`${a}/${d}`)} plus ${spokenFraction(`${b}/${d}`)} equals ${spokenFraction(`?/${d}`)}?`, answer: total, fact: `${frac(a, d)} + ${frac(b, d)} = ${frac(total, d)}` },
      { 'added the bottoms too': 2 * d, 'multiplied the tops': a * b, 'took away instead': Math.abs(a - b), 'gave the bottom': d, 'one too many': total + 1, 'one too few': total - 1 },
    );
  },
);

/** Read aloud the same way as fa4:add ("8 tenths plus 1 tenth"), not "5 over 6". */
const PAST_WORDS: Record<number, [string, string]> = { 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'] };
const pastOk = (d: number, a: number, b: number) => ADD_BOTTOMS.includes(d) && isInt(a, 2, d - 1) && isInt(b, 2, d - 1) && a + b > d && a + b - d <= d - 1;
const faPast = oneKey(
  'fa4:past',
  'Adding past one whole (5/8 + 6/8 = 1 ?/8)',
  FA_TAGS,
  3,
  (_k, r) => {
    for (;;) {
      const d = pickOne(r, ADD_BOTTOMS);
      const a = int(r, 2, d - 1);
      const b = int(r, 2, d - 1);
      if (pastOk(d, a, b)) return [d, a, b];
    }
  },
  (_k, [d, a, b]) => {
    if (!pastOk(d, a, b)) return null;
    const parts = [frac(a, d), '+', frac(b, d), '=', `1 ?/${d}`];
    const left = a + b - d;
    return withMistakes(
      { parts, spoken: PAST_WORDS[d] ? `${a} ${a === 1 ? PAST_WORDS[d][0] : PAST_WORDS[d][1]} plus ${b} ${b === 1 ? PAST_WORDS[d][0] : PAST_WORDS[d][1]} equals 1 whole and how many ${PAST_WORDS[d][1]}?` : `${a} over ${d} plus ${b} over ${d} equals 1 and what over ${d}?`, answer: left, fact: `${frac(a, d)} + ${frac(b, d)} = 1 ${frac(left, d)}` },
      { 'gave the whole top number': a + b, 'gave the bottom': d, 'took away instead': Math.abs(a - b), 'added the bottoms too': 2 * d, 'one too many': left + 1, 'one too few': left - 1 },
    );
  },
);

const takeOk = (d: number, a: number, b: number) => ADD_BOTTOMS.includes(d) && isInt(a, d + 1, Math.min(2 * d - 1, d + 4)) && isInt(b, 1, d - 1) && a - b >= 1 && a - b < d; // the answer is less than a whole
const faTake = oneKey(
  'fa4:take',
  'Taking away fractions with the same bottom (7/5 − 3/5 = ?/5)',
  FA_TAGS,
  3,
  (_k, r) => {
    for (;;) {
      const d = pickOne(r, ADD_BOTTOMS);
      const a = int(r, d + 1, Math.min(2 * d - 1, d + 4));
      const b = int(r, 1, d - 1);
      if (takeOk(d, a, b)) return [d, a, b];
    }
  },
  (_k, [d, a, b]) => {
    if (!takeOk(d, a, b)) return null;
    const parts = [frac(a, d), '−', frac(b, d), '=', `?/${d}`];
    const left = a - b;
    return withMistakes(
      { parts, spoken: `${spokenFraction(`${a}/${d}`)} minus ${spokenFraction(`${b}/${d}`)} equals ${spokenFraction(`?/${d}`)}?`, answer: left, fact: `${frac(a, d)} − ${frac(b, d)} = ${frac(left, d)}` },
      { 'added instead': a + b, 'gave the bottom': d, 'gave the first top': a, 'took the bottoms away too': a - b - d, 'one too many': left + 1, 'one too few': left - 1, 'took the second top off the bottom': d - b },
    );
  },
);

// ---------------------------------------------------------------- money-y4: whole dollars

const CASH_TAGS = ['MS.Y4.NUM.FM.P1', 'MS.Y4.NUM.FM.P2'];
/** "1 dollar", "5 dollars". */
const dl = (n: number) => `${n} dollar${n === 1 ? "" : "s"}`;
const ITEMS = ['books', 'pens', 'apples', 'rulers', 'cards', 'stickers'];
/** The things for each price, so $10 is a book and $2 a pen, never a $10 apple (James, 6 Dec 2026: realistic prices). */
const ITEMS_AT: Record<number, string[]> = {
  2: ['pens', 'apples', 'packs of stickers', 'rulers'],
  3: ['rulers', 'muffins', 'notebooks', 'packs of cards'],
  4: ['notebooks', 'sandwiches', 'packs of pens', 'ice creams'],
  5: ['books', 'sandwiches', 'toy cars', 'packs of pens'],
  10: ['books', 'T-shirts', 'kites', 'board games'],
};
const itemAt = (p: number, i: number) => (ITEMS_AT[p] ?? ITEMS)[i % (ITEMS_AT[p] ?? ITEMS).length];
const PRICES = [2, 3, 4, 5, 10];

const totalOk = (a: number, b: number, c: number) => isInt(a, 1, 9) && isInt(b, 1, 9) && isInt(c, 1, 9) && a + b + c <= 20;
const cashTotal = oneKey(
  'cash4:total',
  'Adding three whole-dollar amounts ($4 + $7 + $3)',
  CASH_TAGS,
  3,
  (_k, r) => {
    for (;;) {
      const [a, b, c] = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
      if (totalOk(a, b, c)) return [a, b, c];
    }
  },
  (_k, [a, b, c]) => {
    if (!totalOk(a, b, c)) return null;
    const parts = [`$${a}`, '+', `$${b}`, '+', `$${c}`, '=', '$', '?'];
    const total = a + b + c;
    return withMistakes(
      { parts, spoken: `${dl(a)} plus ${dl(b)} plus ${dl(c)} equals how many dollars?`, answer: total, fact: `$${a} + $${b} + $${c} = $${total}` },
      { 'left one out': total - c, 'left the first one out': total - a, 'one dollar too many': total + 1, 'one dollar too few': total - 1, 'ten dollars too many': total + 10, 'ten dollars too few': total - 10, 'put the digits side by side': a * 10 + b },
    );
  },
);

const cashTimes = oneKey(
  'cash4:times',
  'Lots of the same price (3 books at $5 each)',
  CASH_TAGS,
  3,
  (_k, r) => [int(r, 2, 5), pickOne(r, PRICES), int(r, 0, ITEMS.length - 1)],
  (_k, [n, p, i]) => {
    if (!isInt(n, 2, 5) || !PRICES.includes(p) || !isInt(i, 0, ITEMS.length - 1)) return null;
    const parts = [`${n}`, '×', `$${p}`, '=', '$', '?'];
    const total = n * p;
    return withMistakes(
      {
        parts,
        prompt: `${n} ${itemAt(p, i)} at $${p} each. How much altogether?`,
        spoken: `${n} ${itemAt(p, i)} at ${dl(p)} each. How many dollars altogether?`,
        answer: total,
        fact: `${n} ${itemAt(p, i)} at $${p} each cost $${total}`,
      },
      { 'added instead': n + p, 'gave the price of one': p, 'gave the number of things': n, 'one lot too many': total + p, 'one lot too few': total - p, 'one dollar too many': total + 1, 'one dollar too few': total - 1 },
    );
  },
);

const NOTES = [10, 20];
const changeOk = (pay: number, cost: number) => NOTES.includes(pay) && (pay === 10 ? isInt(cost, 1, 9) : isInt(cost, 11, 19));
const cashChange = oneKey(
  'cash4:change',
  'Change from $10 or $20 ($20 for $13)',
  CASH_TAGS,
  2,
  (_k, r) => {
    const pay = pickOne(r, NOTES);
    return [pay, pay === 10 ? int(r, 1, 9) : int(r, 11, 19)];
  },
  (_k, [pay, cost]) => {
    if (!changeOk(pay, cost)) return null;
    const parts = [`$${pay}`, '−', `$${cost}`, '=', '$', '?'];
    const change = pay - cost;
    return withMistakes(
      {
        parts,
        prompt: 'What is the change?',
        spoken: `You pay ${dl(pay)} for something that costs ${dl(cost)}. What is the change in dollars?`,
        answer: change,
        fact: `Change from $${pay} for $${cost} is $${change}`,
      },
      { 'gave the price': cost, 'added instead': pay + cost, 'one dollar too many': change + 1, 'one dollar too few': change - 1, 'ten dollars too many': change + 10, 'gave the note': pay },
    );
  },
);

/** Coin sizes (cents) and the dollars they are asked in: 20c in $1, 50c in $2. */
const COINS: Record<number, number[]> = { 10: [1, 2], 20: [1, 2], 50: [1, 2, 3] };
const cashCoins = oneKey(
  'cash4:coins',
  'How many coins make a dollar amount (20c coins in $1)',
  CASH_TAGS,
  2,
  (_k, r) => {
    const coin = pickOne(r, Object.keys(COINS).map(Number));
    return [coin, pickOne(r, COINS[coin])];
  },
  (_k, [coin, dol]) => {
    if (!Object.hasOwn(COINS, coin) || !COINS[coin].includes(dol)) return null;
    const count = (dol * 100) / coin;
    const parts = ['?', '×', `${coin}c`, '=', `$${dol}`];
    return withMistakes(
      {
        parts,
        prompt: `How many ${coin}c coins make $${dol}?`,
        spoken: `How many ${coin} cent coins make ${dol} dollar${dol === 1 ? '' : 's'}?`,
        answer: count,
        fact: `${count} coins of ${coin}c make $${dol}`,
      },
      { 'gave the size of the coin': coin, 'gave the cents in the dollars': dol * 100, 'one coin too many': count + 1, 'one coin too few': count - 1, 'doubled it': count * 2, 'counted the coins for one dollar': 100 / coin, 'divided the dollars by the coin': dol },
    );
  },
);

// ---------------------------------------------------------------- the lot

export const Y4_FRACTION_FAMILIES: Record<string, Family> = Object.fromEntries(
  [
    tenthsFamily('tc4:biggest', true),
    tenthsFamily('tc4:smallest', false),
    sameBottomFamily('fc4:bottom', true),
    sameBottomFamily('fc4:bottom-small', false),
    sameTopFamily('fc4:top', true),
    sameTopFamily('fc4:top-small', false),
    faAdd,
    faPast,
    faTake,
    cashTotal,
    cashTimes,
    cashChange,
    cashCoins,
  ].map((f) => [f.keys[0], f]),
);

export const Y4_FRACTION_SKILL_KEYS: Record<string, readonly string[]> = {
  'tenths-compare': ['tc4:biggest', 'tc4:smallest'],
  'fraction-compare-same': ['fc4:bottom', 'fc4:top', 'fc4:bottom-small', 'fc4:top-small'],
  'fraction-add-same': ['fa4:add', 'fa4:past', 'fa4:take'],
  'money-y4': ['cash4:total', 'cash4:times', 'cash4:change', 'cash4:coins'],
};

/** None of these are two-step: each is one fact or one tap. */
export const Y4_FRACTION_SLOW_KEYS: string[] = [];

export const Y4_FRACTION_LADDER: Y6Row[] = [
  { id: 'tenths-compare', label: 'Comparing tenths', tiny: 'Comparing tenths', stage: 'fractions-decimals-percentages', after: 'tenths', tags: TC_TAGS, year: 4 },
  { id: 'fraction-compare-same', label: 'Comparing fractions with the same top or bottom', tiny: 'Compare fractions', stage: 'fractions-decimals-percentages', after: 'fraction-bonds', tags: FC_TAGS, year: 4 },
  { id: 'fraction-add-same', label: 'Adding fractions with the same bottom', tiny: 'Add same bottoms', stage: 'fractions-decimals-percentages', after: 'fraction-compare-same', tags: FA_TAGS, year: 4 },
  { id: 'money-y4', label: 'Money in whole dollars', tiny: 'Whole dollar money', stage: 'fractions-decimals-percentages', after: 'round-10-100', tags: CASH_TAGS, year: 4 },
];
