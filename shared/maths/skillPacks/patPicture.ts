/**
 * PAT Maths gap skills, the picture card (docs/plans/ladder-pat/PLAN.md, James's picks 5 Dec 2026 NZ). One tap of four, or one
 * typed number, small tidy numbers (docs/plans/ladder-7-8/BUILD-SPEC.md).
 *
 * Types:
 *   fraction-group  fgrp:part  fgrp:not
 *   coins-make      coinm:make  coinm:change
 *   cube-stack      cube4:stack  cube4:layers     (both two-step: 12 s)
 *   calendar        cal3:week  cal3:next  cal3:before
 *   turns-lr        turn3:arrow  turn3:face  turn3:twice
 *   symmetry        symm:letter  symm:mirror
 *   likely-y4       lik4:least  lik4:most  lik4:word
 */
import { int, isInt, type Family } from '../banded';
import { bagLabel, type BagColour, type BagFigure, type Figure } from '../figure';
import { oneKey, withMistakes } from './generatedKit';
import { frac, goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const mod = (n: number, m: number) => ((n % m) + m) % m;

// ---------------------------------------------------------------- fraction-group: what fraction of the group?

const FG_TAGS = ['MS.Y3.NUM.RN.P1', 'MS.Y3.NUM.RN.K2'];
/** Two different things (never two colours: a colour-blind child must still be able to tell them apart). */
export const GROUP_PAIRS: readonly [string, string, string, string][] = [
  ['🍎', 'apples', '🍌', 'bananas'],
  ['🐱', 'cats', '🐶', 'dogs'],
  ['🐟', 'fish', '🐢', 'turtles'],
  ['⚽', 'balls', '🧸', 'teddies'],
  ['⭐', 'stars', '🌙', 'moons'],
  ['🚗', 'cars', '🚲', 'bikes'],
];

/** The row of things: the asked kind first, last, or taking turns with the other kind. */
function groupRow(asked: string, other: string, k: number, n: number, mix: number): string {
  const rest = n - k;
  if (mix === 0) return asked.repeat(k) + other.repeat(rest);
  if (mix === 1) return other.repeat(rest) + asked.repeat(k);
  let a = k;
  let o = rest;
  let row = '';
  while (a > 0 || o > 0) {
    if (a > 0) {
      row += asked;
      a--;
    }
    if (o > 0) {
      row += other;
      o--;
    }
  }
  return row;
}

const goodGroup = (pair: number, n: number, k: number, ask: number, mix: number) => isInt(pair, 0, GROUP_PAIRS.length - 1) && isInt(n, 3, 8) && isInt(k, 1, n - 1) && isInt(ask, 0, 1) && isInt(mix, 0, 2);

function groupFamily(key: string, not: boolean): Family {
  return oneKey(
    key,
    not ? 'Fraction of a group that are NOT one kind (3 of 5 are apples: 2/5 are not)' : 'Fraction of a group that are one kind (2 of 5 are apples: 2/5)',
    FG_TAGS,
    7,
    (_k, r) => {
      const n = int(r, 3, 8);
      return [int(r, 0, GROUP_PAIRS.length - 1), n, int(r, 1, n - 1), int(r, 0, 1), int(r, 0, 2), ...rollPick(r)];
    },
    (_k, [pair, n, k, ask, mix, slot, salt]) => {
      if (!goodGroup(pair, n, k, ask, mix) || !goodPick(slot, salt)) return null;
      const [e1, w1, e2, w2] = GROUP_PAIRS[pair];
      const [asked, askedWord, other] = ask === 0 ? [e1, w1, e2] : [e2, w2, e1];
      const mine = not ? n - k : k; // what the question counts
      const rest = n - mine;
      const named: Record<string, string> = {
        [not ? 'counted the ones that are the kind' : 'counted the ones that are the other kind']: frac(rest, n),
        'put the other kind on the bottom': frac(mine, rest),
        'one more on the bottom': frac(mine, n + 1),
        'put 1 on the top': frac(1, n),
        'said a half': frac(1, 2),
        'put the other count on the top and the first on the bottom': frac(rest, mine),
        'counted one too many': frac(mine + 1, n),
      };
      const word = not ? `not ${askedWord}` : askedWord;
      const made = pick(
        {
          parts: [groupRow(asked, other, k, n, mix), word, '=', '?'],
          spoken: `There are ${n} things in the group. What fraction of the group are ${word}?`,
          fact: `${frac(mine, n)} of the group are ${word}`,
        },
        frac(mine, n),
        named,
        { slot, salt },
      );
      return made ? { ...made, prompt: not ? `What fraction of the group are NOT ${askedWord}?` : `What fraction of the group are ${askedWord}?` } : null;
    },
  );
}

const fgFamilies = [groupFamily('fgrp:part', false), groupFamily('fgrp:not', true)];

// ---------------------------------------------------------------- coins-make: which coins make an amount?

const CM_TAGS = ['MS.Y3.NUM.FM.P1', 'MS.Y3.NUM.FM.P2'];
/** NZ coins, biggest first (there is no 5c coin any more). */
export const COIN_VALUES = [200, 100, 50, 20, 10] as const;
export const coinLabel = (c: number) => (c >= 100 ? `$${c / 100}` : `${c}c`);
/** An amount as written: 70c, $3, $2.40. */
export const moneyLabel = (c: number) => (c < 100 ? `${c}c` : c % 100 === 0 ? `$${c / 100}` : `$${(c / 100).toFixed(2)}`);
const spokenMoney = (c: number) => (c < 100 ? `${c} cents` : `${Math.floor(c / 100)} ${c < 200 ? 'dollar' : 'dollars'}${c % 100 ? ` ${c % 100} cents` : ''}`);
/** A set of coins as a choice: "50c + 20c" (biggest first). */
export const setLabel = (set: readonly number[]) => [...set].sort((a, b) => b - a).map(coinLabel).join(' + ');

/** Every set of `min` to `max` coins worth `amount`, in a fixed order (biggest coins first). */
function coinSets(amount: number, min: number, max: number): number[][] {
  const out: number[][] = [];
  const go = (left: number, from: number, set: number[]) => {
    if (left === 0) {
      if (set.length >= min) out.push(set);
      return;
    }
    if (set.length === max) return;
    for (let i = from; i < COIN_VALUES.length; i++) if (COIN_VALUES[i] <= left) go(left - COIN_VALUES[i], i, [...set, COIN_VALUES[i]]);
  };
  go(amount, 0, []);
  return out;
}

const overlap = (a: readonly number[], b: readonly number[]) => {
  const left = [...b];
  let n = 0;
  for (const c of a) {
    const at = left.indexOf(c);
    if (at >= 0) {
      n++;
      left.splice(at, 1);
    }
  }
  return n;
};

/** Wrong sets: worth 10c, 20c or 50c too much or too little, built to look like the right one. */
function offSets(amount: number, right: readonly number[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [delta, name] of [[10, '10c'], [-10, '10c'], [20, '20c'], [-20, '20c'], [50, '50c'], [-50, '50c']] as const) {
    const total = amount + delta;
    if (total < 10 || total > 600) continue;
    const sets = coinSets(total, 1, 3);
    if (!sets.length) continue;
    const best = sets.reduce((a, b) => (overlap(b, right) > overlap(a, right) ? b : a));
    out[`a set worth ${name} ${delta > 0 ? 'too much' : 'too little'} (${setLabel(best)})`] = setLabel(best);
  }
  return out;
}

const makeFamily = oneKey('coinm:make', 'Which coins make an amount (70c: 50c + 20c)', CM_TAGS, 4, (_k, r) => [int(r, 2, 50), int(r, 0, 5), ...rollPick(r)], (_k, [tens, variant, slot, salt]) => {
  if (!isInt(tens, 2, 50) || !isInt(variant, 0, 5) || !goodPick(slot, salt)) return null;
  const amount = tens * 10;
  const sets = coinSets(amount, 2, 3);
  if (!sets.length) return null;
  const right = sets[variant % sets.length];
  const made = pick(
    { parts: ['Which coins make exactly', moneyLabel(amount), '?'], spoken: `Which coins make exactly ${spokenMoney(amount)}?`, fact: `${setLabel(right)} makes ${moneyLabel(amount)}` },
    setLabel(right),
    offSets(amount, right),
    { slot, salt },
  );
  return made ? { ...made, prompt: `Which coins add up to exactly ${moneyLabel(amount)}?` } : null;
});

/**
 * What is bought in "Milk costs $3.40", by price, so the thing fits what it costs (James, 6 Dec 2026: "Change to a lolly,
 * not a pie, unrealistic context"): under $1, $1 to $2.90, $3 and up. The rolled index picks within the price's list.
 */
export const SHOP_THINGS = ['Milk', 'A pie', 'Bread', 'A sandwich', 'A toy car', 'A drink bottle'] as const;
const CHEAP_THINGS = ['A lolly', 'A sticker', 'A balloon', 'An eraser', 'A lollipop', 'A bouncy ball'] as const;
const MIDDLE_THINGS = ['An ice block', 'A pencil', 'A juice box', 'A bread roll', 'A muffin', 'A notebook'] as const;
const shopThing = (thing: number, price: number) => (price < 100 ? CHEAP_THINGS : price < 300 ? MIDDLE_THINGS : SHOP_THINGS)[thing];

const goodChange = (thing: number, pay: number, ct: number) => isInt(thing, 0, SHOP_THINGS.length - 1) && isInt(pay, 1, 5) && isInt(ct, 1, 25) && pay * 100 - ct * 10 >= 30;

const changeFamily = oneKey(
  'coinm:change',
  'Which coins are the change (milk $2.30, pay $3: 50c + 20c)',
  CM_TAGS,
  6,
  (_k, r) => {
    for (;;) {
      const pay = [1, 2, 3, 5][int(r, 0, 3)];
      const ct = int(r, 1, pay === 5 ? 25 : 9);
      if (goodChange(0, pay, ct)) return [int(r, 0, SHOP_THINGS.length - 1), pay, ct, int(r, 0, 5), ...rollPick(r)];
    }
  },
  (_k, [thing, pay, ct, variant, slot, salt]) => {
    if (!goodChange(thing, pay, ct) || !isInt(variant, 0, 5) || !goodPick(slot, salt)) return null;
    const price = pay * 100 - ct * 10;
    const change = ct * 10;
    const sets = coinSets(change, 1, 3);
    if (!sets.length) return null;
    const right = sets[variant % sets.length];
    const named = offSets(change, right);
    // The cents of the price made into coins: the change is what is left, not what was spent.
    const spent = price % 100;
    if (spent > 0 && spent !== change) {
      const cents = coinSets(spent, 1, 3)[0];
      if (cents) named['made the cents of the price into coins'] = setLabel(cents);
    }
    const made = pick(
      {
        parts: [`${shopThing(thing, price)} costs ${moneyLabel(price)}`, `You pay ${moneyLabel(pay * 100)}`, 'Change', '=', '?'],
        spoken: `${shopThing(thing, price)} costs ${spokenMoney(price)}. You pay ${spokenMoney(pay * 100)}. Which coins are your change?`,
        fact: `The change is ${setLabel(right)}`,
      },
      setLabel(right),
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: 'Which coins are your change?' } : null;
  },
);

const cmFamilies = [makeFamily, changeFamily];

// ---------------------------------------------------------------- cube-stack: counting cubes in a stack

const CS_TAGS = ['MS.Y5.MEA.ME.P5'];

const stack = oneKey(
  'cube4:stack',
  'Cubes in a stack (3 long, 2 wide, 2 high: 12)',
  CS_TAGS,
  3,
  (_k, r) => {
    for (;;) {
      const [l, w, h] = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)];
      if (l * w * h >= 6 && l * w * h <= 36) return [l, w, h];
    }
  },
  (_k, [l, w, h]) => {
    if (!isInt(l, 1, 4) || !isInt(w, 1, 4) || !isInt(h, 1, 4) || l * w * h < 6 || l * w * h > 36) return null;
    const layer = l * w;
    const figure: Figure = { kind: 'cuboid', length: String(l), width: String(w), height: String(h) };
    const made = withMistakes(
      {
        parts: ['Cubes in the stack', '=', '?'],
        spoken: `A stack of cubes is ${l} long, ${w} wide and ${h} high. How many cubes are in the stack?`,
        answer: l * w * h,
        prompt: `A stack of cubes: ${l} long, ${w} wide, ${h} high.`,
        figure,
      },
      { 'added the three sides': l + w + h, 'counted one layer only': layer, 'one layer too few': layer * (h - 1), 'one layer too many': layer * (h + 1), 'only length times height': l * h, 'only width times height': w * h },
      { ok: (n) => n > 0 },
    );
    return made;
  },
);

const layers = oneKey(
  'cube4:layers',
  'Cubes in layers (2 layers of 6 cubes: 12)',
  CS_TAGS,
  2,
  (_k, r) => {
    for (;;) {
      const [n, per] = [int(r, 2, 4), int(r, 4, 9)];
      if (n * per <= 36) return [n, per];
    }
  },
  (_k, [n, per]) => {
    if (!isInt(n, 2, 4) || !isInt(per, 4, 9) || n * per > 36) return null;
    return withMistakes(
      {
        parts: ['Cubes in all', '=', '?'],
        spoken: `A stack has ${n} layers. Each layer has ${per} cubes. How many cubes are in the stack?`,
        answer: n * per,
        prompt: `A stack has ${n} layers. Each layer has ${per} cubes.`,
      },
      { 'added the two numbers': n + per, 'counted one layer only': per, 'one layer too few': per * (n - 1), 'one layer too many': per * (n + 1), 'counted the layers twice': n * n },
      { ok: (x) => x > 0 },
    );
  },
);

const csFamilies = [stack, layers];

// ---------------------------------------------------------------- calendar: using a calendar

const CAL_TAGS = ['MS.Y3.MEA.ME.P6', 'MS.Y4.MEA.ME.P11'];
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
/** Months with 30 or 31 days (February has its own rules and is left out). */
const LONG_MONTHS = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const day = (i: number) => DAY_NAMES[mod(i, 7)];

const goodWeek = (d: number, d0: number, k: number, off: number) => isInt(d, 0, 6) && isInt(d0, 1, 7) && isInt(k, 1, 3) && isInt(off, 0, 2) && d0 + 7 * k + off - 1 <= 28;

const week = oneKey(
  'cal3:week',
  'Day of the month from another date (the 3rd is Wednesday: the 17th)',
  CAL_TAGS,
  6,
  (_k, r) => {
    for (;;) {
      const p = [int(r, 0, 6), int(r, 1, 7), int(r, 1, 3), [0, 1, 1, 2][int(r, 0, 3)]];
      if (goodWeek(p[0], p[1], p[2], p[3])) return [...p, ...rollPick(r)];
    }
  },
  (_k, [d, d0, k, offCode, slot, salt]) => {
    if (!goodWeek(d, d0, k, offCode) || !goodPick(slot, salt)) return null;
    const date = d0 + 7 * k + (offCode - 1);
    const right = mod(d + offCode - 1, 7);
    const named: Record<string, string> = {
      'one day too early': day(right - 1),
      'one day too late': day(right + 1),
      'two days too late': day(right + 2),
      'two days too early': day(right - 2),
    };
    const made = pick(
      { parts: [`The ${ordinal(d0)} is a ${DAY_NAMES[d]}`, `The ${ordinal(date)} is a`, '?'], spoken: `The ${ordinal(d0)} is a ${DAY_NAMES[d]}. What day is the ${ordinal(date)}?`, fact: `The ${ordinal(date)} is a ${day(right)}` },
      day(right),
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: `What day is the ${ordinal(date)}?` } : null;
  },
);

const next = oneKey(
  'cal3:next',
  'Day after the last day of a month (30 June is Monday: 1 July)',
  CAL_TAGS,
  4,
  (_k, r) => [LONG_MONTHS[int(r, 0, LONG_MONTHS.length - 1)], int(r, 0, 6), ...rollPick(r)],
  (_k, [m, d, slot, salt]) => {
    if (!LONG_MONTHS.includes(m) || !isInt(d, 0, 6) || !goodPick(slot, salt)) return null;
    const n = MONTH_DAYS[m];
    const after = MONTH_NAMES[(m + 1) % 12];
    const named: Record<string, string> = {
      'stayed on the same day': DAY_NAMES[d],
      'jumped two days': day(d + 2),
      'went back a day': day(d - 1),
      'jumped three days': day(d + 3),
    };
    const made = pick(
      {
        parts: [`${MONTH_NAMES[m]} has ${n} days`, `${n} ${MONTH_NAMES[m]} is a ${DAY_NAMES[d]}`, `1 ${after} is a`, '?'],
        spoken: `${MONTH_NAMES[m]} has ${n} days. ${n} ${MONTH_NAMES[m]} is a ${DAY_NAMES[d]}. What day is 1 ${after}?`,
        fact: `1 ${after} is a ${day(d + 1)}`,
      },
      day(d + 1),
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: `What day is 1 ${after}?` } : null;
  },
);

export const KIDS = ['Mere', 'Tama', 'Aroha', 'Hemi', 'Ana', 'Sam'] as const;

const before = oneKey(
  'cal3:before',
  'A week before a date (20 May: 13 May)',
  CAL_TAGS,
  5,
  (_k, r) => [int(r, 0, KIDS.length - 1), int(r, 0, 11), int(r, 15, 21), ...rollPick(r)],
  (_k, [kid, m, date, slot, salt]) => {
    if (!isInt(kid, 0, KIDS.length - 1) || !isInt(m, 0, 11) || !isInt(date, 15, 21) || !goodPick(slot, salt)) return null;
    const month = MONTH_NAMES[m];
    const at = (n: number) => `${n} ${month}`;
    const named: Record<string, string> = {
      'went back one day, not a week': at(date - 1),
      'went forward a week': at(date + 7),
      'went back two weeks': at(date - 14),
      'went back six days': at(date - 6),
      'went back eight days': at(date - 8),
    };
    const made = pick(
      {
        parts: [`${KIDS[kid]}'s birthday is ${at(date)}`, 'One week before is', '?'],
        spoken: `${KIDS[kid]}'s birthday is ${at(date)}. What date is one week before?`,
        fact: `One week before ${at(date)} is ${at(date - 7)}`,
      },
      at(date - 7),
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: 'What date is one week before?' } : null;
  },
);

const calFamilies = [week, next, before];

// ---------------------------------------------------------------- turns-lr: left, right and turns

const TURN_TAGS = ['MS.Y3.MEA.ME.P5', 'MS.Y3.GEO.PW.P1'];
export const ARROWS: readonly [string, string][] = [['⬆️', 'up'], ['➡️', 'right'], ['⬇️', 'down'], ['⬅️', 'left']];
export const arrowLabel = (i: number) => `${ARROWS[mod(i, 4)][0]} ${ARROWS[mod(i, 4)][1]}`;
export const TURN_NAMES = ['quarter turn', 'half turn', 'three-quarter turn'] as const;

const arrow = oneKey(
  'turn3:arrow',
  'Where an arrow points after a turn (up arrow, quarter turn clockwise: right)',
  TURN_TAGS,
  5,
  (_k, r) => [int(r, 0, 3), int(r, 1, 3), int(r, 0, 1), ...rollPick(r)],
  (_k, [start, amount, dir, slot, salt]) => {
    if (!isInt(start, 0, 3) || !isInt(amount, 1, 3) || !isInt(dir, 0, 1) || !goodPick(slot, salt)) return null;
    const step = dir === 0 ? amount : -amount;
    const turn = `${TURN_NAMES[amount - 1]} ${dir === 0 ? 'clockwise' : 'anticlockwise'}`;
    const named: Record<string, string> = {
      'turned the other way': arrowLabel(start - step),
      'did not turn': arrowLabel(start),
      'turned a quarter turn clockwise': arrowLabel(start + 1),
      'turned a quarter turn anticlockwise': arrowLabel(start - 1),
      'turned a half turn': arrowLabel(start + 2),
    };
    const made = pick(
      {
        parts: [`Arrow ${ARROWS[start][0]}`, turn, '?'],
        spoken: `An arrow points ${ARROWS[start][1]}. It makes a ${turn}. Which way does it point now?`,
        fact: `The arrow points ${arrowLabel(start + step)}`,
      },
      arrowLabel(start + step),
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: 'Which way does the arrow point after the turn?' } : null;
  },
);

export const COMPASS_WORDS = ['north', 'east', 'south', 'west'] as const;
/** The turns in "Turn right" and "Turn right, then right again": the sum of quarter turns (right is +1). */
export const FACE_TURNS: readonly [string, number][] = [
  ['Turn right', 1],
  ['Turn left', -1],
  ['Turn right, then right again', 2],
  ['Turn left, then left again', -2],
];

const face = oneKey(
  'turn3:face',
  'Which way you face after a turn (face north, turn right: east)',
  TURN_TAGS,
  4,
  (_k, r) => [int(r, 0, 3), int(r, 0, FACE_TURNS.length - 1), ...rollPick(r)],
  (_k, [d, t, slot, salt]) => {
    if (!isInt(d, 0, 3) || !isInt(t, 0, FACE_TURNS.length - 1) || !goodPick(slot, salt)) return null;
    const [text, net] = FACE_TURNS[t];
    const word = (i: number) => COMPASS_WORDS[mod(i, 4)];
    const named: Record<string, string> = {
      'did not turn': word(d),
      'turned the wrong way': word(d - net),
      'went a quarter turn right': word(d + 1),
      'went a quarter turn left': word(d - 1),
      'went half way round': word(d + 2),
    };
    const made = pick(
      { parts: [`You face ${COMPASS_WORDS[d]}`, text, 'Now you face', '?'], spoken: `You face ${COMPASS_WORDS[d]}. ${text}. Which way do you face now?`, fact: `You face ${word(d + net)}` },
      word(d + net),
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: 'Which way are you facing now?' } : null;
  },
);

export const PLACES = ['hall', 'gym', 'library', 'office', 'pool'] as const;
/** [what is said, the net quarter turns right]. */
export const TWICE_TURNS: readonly [string, number][] = [
  ['Turn right, then right again', 2],
  ['Turn left, then left again', 2],
  ['Turn right, then turn left', 0],
  ['Turn left, then turn right', 0],
];

const twice = oneKey(
  'turn3:twice',
  'Facing after two turns (turn right, then right again: away from it)',
  TURN_TAGS,
  4,
  (_k, r) => [int(r, 0, PLACES.length - 1), int(r, 0, TWICE_TURNS.length - 1), ...rollPick(r)],
  (_k, [place, t, slot, salt]) => {
    if (!isInt(place, 0, PLACES.length - 1) || !isInt(t, 0, TWICE_TURNS.length - 1) || !goodPick(slot, salt)) return null;
    const p = PLACES[place];
    const [text, net] = TWICE_TURNS[t];
    const at = `towards the ${p}`;
    const away = `away from the ${p}`;
    const rightSide = 'sideways, to the right';
    const leftSide = 'sideways, to the left';
    const right = net === 2 ? away : at;
    const named: Record<string, string> = {
      'did not turn': at,
      'turned only once, to the right': rightSide,
      'turned only once, to the left': leftSide,
      'turned right round': away,
    };
    const made = pick(
      { parts: [`You face the ${p}`, text, 'Now you face', '?'], spoken: `You face the ${p}. ${text}. Which way do you face now?`, fact: `You face ${right}` },
      right,
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: 'Which way are you facing now?' } : null;
  },
);

const turnFamilies = [arrow, face, twice];

// ---------------------------------------------------------------- symmetry: letters and mirror pictures

const SYM_TAGS = ['MS.Y4.GEO.SH.P2', 'MS.Y3.GEO.SR.P1'];
/** Letters with a line of symmetry straight down the middle, and letters without one (a hard-to-see slant or turn is not a fold). */
export const FOLD_LETTERS = ['A', 'H', 'I', 'M', 'O', 'T', 'U', 'V', 'W', 'X', 'Y'] as const;
export const NO_FOLD_LETTERS = ['F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'] as const;

const letter = oneKey(
  'symm:letter',
  'Which letter matches when folded down the middle (A, not F)',
  SYM_TAGS,
  4,
  (_k, r) => [int(r, 0, FOLD_LETTERS.length - 1), int(r, 0, NO_FOLD_LETTERS.length - 1), ...rollPick(r)],
  (_k, [at, rot, slot, salt]) => {
    if (!isInt(at, 0, FOLD_LETTERS.length - 1) || !isInt(rot, 0, NO_FOLD_LETTERS.length - 1) || !goodPick(slot, salt)) return null;
    const right = FOLD_LETTERS[at];
    const named: Record<string, string> = {};
    for (let i = 0; i < NO_FOLD_LETTERS.length; i++) {
      const l = NO_FOLD_LETTERS[(i + rot) % NO_FOLD_LETTERS.length];
      named[`${l} does not fold to match`] = l;
    }
    const made = pick({ parts: ['Folded down the middle', '?'], spoken: 'Which letter matches when it is folded down the middle?', fact: `${right} matches when folded down the middle` }, right, named, { slot, salt });
    return made ? { ...made, prompt: 'Which letter matches when folded down the middle?' } : null;
  },
);

/** [picture, its mirror picture, two turned pictures that are not mirrors]. */
export const MIRRORS: readonly [string, string, string, string][] = [
  ['▶', '◀', '▲', '▼'],
  ['◀', '▶', '▲', '▼'],
  ['👉', '👈', '👆', '👇'],
  ['👈', '👉', '👆', '👇'],
  ['↗', '↖', '↘', '↙'],
  ['↖', '↗', '↙', '↘'],
  ['↘', '↙', '↗', '↖'],
  ['↙', '↘', '↖', '↗'],
];

/** How each mirror picture is said aloud (a voice cannot read ▶ or ↗). */
const MIRROR_WORDS: Record<string, string> = {
  '▶': 'a right-pointing triangle', '◀': 'a left-pointing triangle', '👉': 'a hand pointing right', '👈': 'a hand pointing left',
  '↗': 'an arrow pointing up and right', '↖': 'an arrow pointing up and left', '↘': 'an arrow pointing down and right', '↙': 'an arrow pointing down and left',
};

const mirror = oneKey(
  'symm:mirror',
  'Picture in a mirror (▶ becomes ◀)',
  SYM_TAGS,
  3,
  (_k, r) => [int(r, 0, MIRRORS.length - 1), ...rollPick(r)],
  (_k, [i, slot, salt]) => {
    if (!isInt(i, 0, MIRRORS.length - 1) || !goodPick(slot, salt)) return null;
    const [shape, mirrored, turnA, turnB] = MIRRORS[i];
    const named: Record<string, string> = { 'said it does not change': shape, 'turned it a quarter turn': turnA, 'turned it the other quarter turn': turnB };
    const made = pick({ parts: [shape, 'in a mirror is', '?'], spoken: `The mirror flips left and right. What does ${MIRROR_WORDS[shape] ?? 'the picture'} look like in a mirror?`, fact: `${shape} in a mirror is ${mirrored}` }, mirrored, named, { slot, salt });
    return made ? { ...made, prompt: `What does ${shape} look like in a mirror?` } : null;
  },
);

const symFamilies = [letter, mirror];

// ---------------------------------------------------------------- likely-y4: most and least likely

const LK_TAGS = ['MS.Y5.PRO.EP.P2'];
/** Five colours, each with its own shape in the picture and on the choices (colour-blind safe, James 5 Dec 2026). */
const BAG_COLOURS: readonly BagColour[] = ['red', 'blue', 'green', 'yellow', 'purple'];

/** Four colours with four different counts, in the order the bag lists them. */
const goodBag = (from: number, counts: number[]) => isInt(from, 0, 4) && counts.length === 4 && counts.every((c) => isInt(c, 1, 8)) && new Set(counts).size === 4 && counts.reduce((a, b) => a + b, 0) <= 14;

function bagFamily(key: string, least: boolean): Family {
  return oneKey(
    key,
    least ? 'Least likely colour from a bag (6 red, 3 blue, 2 green, 1 yellow: yellow)' : 'Most likely colour from a bag (6 red, 3 blue, 2 green, 1 yellow: red)',
    LK_TAGS,
    7,
    (_k, r) => {
      for (;;) {
        const counts = [int(r, 1, 8), int(r, 1, 8), int(r, 1, 8), int(r, 1, 8)];
        const from = int(r, 0, 4);
        if (goodBag(from, counts)) return [from, ...counts, ...rollPick(r)];
      }
    },
    (_k, [from, c1, c2, c3, c4, slot, salt]) => {
      const counts = [c1, c2, c3, c4];
      if (!goodBag(from, counts) || !goodPick(slot, salt)) return null;
      const colours = counts.map((_, i) => BAG_COLOURS[(from + i) % 5]);
      const order = counts.map((_, i) => i).sort((a, b) => counts[a] - counts[b]); // fewest first
      const ranked = least ? order : [...order].reverse(); // the answer first
      const right = colours[ranked[0]];
      const named: Record<string, string> = {
        [least ? 'chose the most likely' : 'chose the least likely']: bagLabel(colours[ranked[3]]),
        [least ? 'chose the second least likely' : 'chose the second most likely']: bagLabel(colours[ranked[1]]),
        [least ? 'chose the second most likely' : 'chose the second least likely']: bagLabel(colours[ranked[2]]),
      };
      const list = counts.map((c, i) => `${c} ${colours[i]}`);
      const text = `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
      const word = least ? 'least' : 'most';
      const made = pick(
        { parts: ['A bag has', text, `${least ? 'Least' : 'Most'} likely`, '?'], spoken: `A bag has ${text}. Which colour is ${word} likely to be picked?`, fact: `${bagLabel(right)} is ${word} likely` },
        bagLabel(right),
        named,
        { slot, salt },
      );
      const figure: BagFigure = { kind: 'bag', items: counts.map((n, i) => ({ colour: colours[i], n })) };
      return made ? { ...made, prompt: `Which colour is ${word} likely to be picked?`, figure } : null;
    },
  );
}

export const CHANCE_THINGS: readonly [string, string, string][] = [
  ['cards', 'card', 'a star'],
  ['balls', 'ball', 'a stripe'],
  ['tickets', 'ticket', 'a prize'],
  ['counters', 'counter', 'a spot'],
];
const LK_WORDS = ['impossible', 'unlikely', 'likely', 'certain'] as const;
const goodWord = (n: number, k: number, thing: number) => [4, 5, 6, 8, 10, 12].includes(n) && isInt(k, 0, n) && 2 * k !== n && isInt(thing, 0, CHANCE_THINGS.length - 1);
const wordFor = (n: number, k: number) => (k === 0 ? 'impossible' : k === n ? 'certain' : 2 * k < n ? 'unlikely' : 'likely');
const WORD_SLIPS: Record<string, string> = {
  impossible: 'thought none could be picked',
  unlikely: 'thought a few was impossible or unlikely',
  likely: 'thought most was certain or likely',
  certain: 'thought all was just likely',
};

const word = oneKey(
  'lik4:word',
  'Chance word from a count (2 of 10 cards have a star: unlikely)',
  LK_TAGS,
  5,
  (_k, r) => {
    for (;;) {
      const n = [4, 5, 6, 8, 10, 12][int(r, 0, 5)];
      const kind = int(r, 0, 3);
      const k = kind === 0 ? 0 : kind === 1 ? n : kind === 2 ? int(r, 1, Math.floor((n - 1) / 2)) : int(r, Math.floor(n / 2) + 1, n - 1);
      if (goodWord(n, k, 0)) return [n, k, int(r, 0, CHANCE_THINGS.length - 1), ...rollPick(r)];
    }
  },
  (_k, [n, k, thing, slot, salt]) => {
    if (!goodWord(n, k, thing) || !goodPick(slot, salt)) return null;
    const [many, one, has] = CHANCE_THINGS[thing];
    const right = wordFor(n, k);
    const named: Record<string, string> = {};
    for (const w of LK_WORDS) if (w !== right) named[`${WORD_SLIPS[w]} (${w})`] = w;
    const count = k === 0 ? `None of the ${n} ${many} have ${has}` : k === n ? `All ${n} ${many} have ${has}` : `${k} of ${n} ${many} have ${has}`;
    const pickText = `Picking a ${one} with ${has} is`;
    const made = pick({ parts: [count, pickText, '?'], spoken: `${count}. ${pickText} what?`, fact: `${pickText} ${right}` }, right, named, { slot, salt });
    return made ? { ...made, prompt: 'How likely is it?' } : null;
  },
);

const lkFamilies = [bagFamily('lik4:least', true), bagFamily('lik4:most', false), word];

// ---------------------------------------------------------------- the lot

export const PAT_PICTURE_FAMILIES: Record<string, Family> = Object.fromEntries([...fgFamilies, ...cmFamilies, ...csFamilies, ...calFamilies, ...turnFamilies, ...symFamilies, ...lkFamilies].map((f) => [f.keys[0], f]));

export const PAT_PICTURE_SKILL_KEYS: Record<string, readonly string[]> = {
  'fraction-group': ['fgrp:part', 'fgrp:not'],
  'coins-make': ['coinm:make', 'coinm:change'],
  'cube-stack': ['cube4:stack', 'cube4:layers'],
  calendar: ['cal3:week', 'cal3:next', 'cal3:before'],
  'turns-lr': ['turn3:arrow', 'turn3:face', 'turn3:twice'],
  symmetry: ['symm:letter', 'symm:mirror'],
  'likely-y4': ['lik4:least', 'lik4:most', 'lik4:word'],
};

/** Two-step types (12 s to count as quick): add the layers up, after finding one layer. */
export const PAT_PICTURE_SLOW_KEYS: string[] = ['cube4:stack', 'cube4:layers'];

export const PAT_PICTURE_LADDER: Y6Row[] = [
  { id: 'fraction-group', label: 'What fraction of the group', tiny: 'Fraction of a group', stage: 'fractions-decimals-percentages', after: 'fraction-half-whole', tags: FG_TAGS, year: 3 },
  { id: 'coins-make', label: 'Coins that make an amount', tiny: 'Coins for an amount', stage: 'fractions-decimals-percentages', after: 'estimate-y3', tags: CM_TAGS, year: 3 },
  { id: 'cube-stack', label: 'Counting cubes in a stack', tiny: 'Cubes in a stack', stage: 'measurement-geometry', after: 'area-squares', tags: CS_TAGS, year: 4 },
  { id: 'calendar', label: 'Using a calendar', tiny: 'Using a calendar', stage: 'measurement-geometry', after: 'units-y3', tags: CAL_TAGS, year: 3 },
  { id: 'turns-lr', label: 'Left, right and turns', tiny: 'Left, right, turns', stage: 'measurement-geometry', after: 'calendar', tags: TURN_TAGS, year: 3 },
  { id: 'symmetry', label: 'Lines of symmetry and mirror pictures', tiny: 'Symmetry', stage: 'measurement-geometry', after: 'map-grid', tags: SYM_TAGS, year: 4 },
  { id: 'likely-y4', label: 'Most and least likely', tiny: 'Most, least likely', stage: 'data-chance', after: 'flip-slide-turn', tags: LK_TAGS, year: 4 },
];
