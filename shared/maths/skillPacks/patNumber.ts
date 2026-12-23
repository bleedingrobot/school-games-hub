/**
 * PAT Maths gap skills (patNumber), docs/plans/ladder-pat/PLAN.md. James's picks 5 Dec 2026 NZ. Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says. Fluency only: one typed number or one tap of four, friendly numbers.
 * These close gaps found in a real PAT Maths test: every question here is our own (never a copy of a PAT item).
 *
 * Types:
 *   order-numbers   ord3:list  ord3:between
 *   tens-in         tensin:tens  tensin:money  tensin:hundreds
 *   ordinals-big    ordb:after  ordb:line
 *   add-2digit      add2d:add  add2d:take  add2d:take1                       (all 12 s)
 *   story-100       sty3:add  sty3:take  sty3:three  sty3:times  sty3:share  (all 12 s)
 *   tidy-tricks     tidy:minus99  tidy:plus98 (12 s)  tidy:which
 */
import { int, isInt, show, type Family } from '../banded';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const plain = (n: number) => String(n);
const pickFrom = <T>(r: () => number, list: readonly T[]): T => list[int(r, 0, list.length - 1)];
const dig = (n: number, unit: number) => Math.floor(n / unit) % 10;

/** 1st, 2nd, 3rd, 4th ... 11th, 12th, 13th ... 21st, 22nd, 23rd ... 111th, 112th, 113th. */
export function ordinal(n: number): string {
  const last2 = n % 100;
  if (last2 >= 11 && last2 <= 13) return `${n}th`;
  const last = n % 10;
  return `${n}${last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th'}`;
}

const GIRLS = ['Aroha', 'Mere', 'Ana', 'Kiri', 'Mia'];
const BOYS = ['Tama', 'Sione', 'Leo', 'Sam'];
const NAMES = [...GIRLS, ...BOYS];
/** The pronoun for NAMES[i]: the first five are girls. */
const subj = (i: number) => (i < GIRLS.length ? 'she' : 'he');

// ---------------------------------------------------------------- order-numbers: a whole list in order, and a number between

const ORD_TAGS = ['MS.Y3.NUM.NS.P2'];

/** Four numbers from 10 to 999, smallest first, at least 3 apart. */
const goodFour = (a: number, b: number, c: number, d: number) =>
  [a, b, c, d].every((n) => isInt(n, 10, 999)) && b - a >= 3 && c - b >= 3 && d - c >= 3;

function rollFour(r: () => number): number[] {
  for (;;) {
    const threeDigit = pickFrom(r, [0, 1, 1, 2, 2, 3]);
    const pool = [
      ...Array.from({ length: 4 - threeDigit }, () => int(r, 10, 99)),
      ...Array.from({ length: threeDigit }, () => int(r, 100, 499)),
    ].sort((x, y) => x - y);
    if (goodFour(pool[0], pool[1], pool[2], pool[3])) return pool;
  }
}

const listLabel = (xs: number[]) => xs.join(', ');

const listFamily = oneKey(
  'ord3:list',
  'Putting four numbers in order (smallest to largest)',
  ORD_TAGS,
  6,
  (_k, r) => [...rollFour(r), ...rollPick(r)],
  (_k, [a, b, c, d, slot, salt]) => {
    if (!goodFour(a, b, c, d) || !goodPick(slot, salt)) return null;
    const right = [a, b, c, d];
    const swap = (i: number) => {
      const x = [...right];
      [x[i], x[i + 1]] = [x[i + 1], x[i]];
      return x;
    };
    // Read like words: 105 sorts before 38 because 1 comes before 3.
    const byFirstDigit = [...right].sort((x, y) => (String(x) < String(y) ? -1 : String(x) > String(y) ? 1 : 0));
    const made = pick(
      {
        parts: ['Smallest to largest', '=', '?'],
        spoken: 'Which list goes from smallest to largest?',
        fact: `Smallest to largest: ${listLabel(right)}`,
      },
      listLabel(right),
      {
        'put the largest first': listLabel([...right].reverse()),
        'looked at the first digit only': listLabel(byFirstDigit),
        'swapped the first two': listLabel(swap(0)),
        'swapped the middle two': listLabel(swap(1)),
        'swapped the last two': listLabel(swap(2)),
      },
      { slot, salt },
    );
    return made ? { ...made, prompt: 'Which list goes from smallest to largest?' } : null;
  },
);

// James, 14 Dec 2026: the two numbers closer together, and an even gap so the middle is a whole number (no halves in Help me).
const goodBetween = (lo: number, gap: number, off: number) => isInt(lo, 12, 490) && isInt(gap, 6, 14) && gap % 2 === 0 && isInt(off, 2, gap - 2);

const betweenFamily = oneKey(
  'ord3:between',
  'The number in between (which number is between 36 and 46?)',
  ORD_TAGS,
  5,
  (_k, r) => {
    for (;;) {
      const lo = int(r, 0, 3) === 0 ? int(r, 100, 490) : int(r, 12, 90);
      const gap = 2 * int(r, 3, 7);
      const off = int(r, 2, gap - 2);
      if (goodBetween(lo, gap, off)) return [lo, gap, off, ...rollPick(r)];
    }
  },
  (_k, [lo, gap, off, slot, salt]) => {
    if (!goodBetween(lo, gap, off) || !goodPick(slot, salt)) return null;
    const hi = lo + gap;
    const right = lo + off;
    const prompt = `Which number is between ${lo} and ${hi}?`;
    const made = pick(
      { parts: ['In between', '=', '?'], spoken: prompt, fact: `${right} is between ${lo} and ${hi}` },
      plain(right),
      {
        'gave the smaller number': plain(lo),
        'gave the bigger number': plain(hi),
        'a number just below': plain(lo - 5),
        'a number just above': plain(hi + 5),
      },
      { slot, salt },
    );
    return made ? { ...made, prompt } : null;
  },
);

const orderFamilies = [listFamily, betweenFamily];

// ---------------------------------------------------------------- tens-in: how many tens or hundreds in a number

const TENS_TAGS = ['MS.Y4.NUM.NS.P1'];

const goodTens = (n: number, kind: number) => isInt(kind, 0, 1) && isInt(n, 101, 999) && (kind === 0 ? n % 10 === 0 : n % 10 !== 0);

const tensFamily = oneKey(
  'tensin:tens',
  'How many tens in a number (340 → 34, packs of 10 from 528 → 52)',
  TENS_TAGS,
  2,
  (_k, r) => {
    for (;;) {
      const kind = int(r, 0, 1);
      const n = kind === 0 ? 10 * int(r, 11, 99) : int(r, 101, 999);
      if (goodTens(n, kind)) return [n, kind];
    }
  },
  (_k, [n, kind]) => {
    if (!goodTens(n, kind)) return null;
    const answer = Math.floor(n / 10);
    const prompt = kind === 0 ? `How many tens are in ${n}?` : `How many packs of 10 can you make from ${n}?`;
    const named: Named = {
      'gave the tens digit only': dig(n, 10),
      'gave the number itself': n,
      'put a zero on the end': n * 10,
      'counted the hundreds': Math.floor(n / 100),
    };
    if (kind === 1) named['rounded up'] = answer + 1;
    return withMistakes(
      { parts: [plain(n), '=', '?', kind === 0 ? 'tens' : 'packs of 10'], prompt, spoken: prompt, answer, fact: `${n} has ${answer} tens` },
      named,
    );
  },
);

const goodMoney = (n: number) => isInt(n, 110, 490) && n % 10 === 0;

const moneyFamily = oneKey(
  'tensin:money',
  'How many $10 notes make an amount ($160 → 16)',
  TENS_TAGS,
  1,
  (_k, r) => [10 * int(r, 11, 49)],
  (_k, [n]) => {
    if (!goodMoney(n)) return null;
    const answer = n / 10;
    const prompt = `How many $10 notes make $${n}?`;
    return withMistakes(
      { parts: [`$${n}`, '=', '?', '$10 notes'], prompt, spoken: `How many ten dollar notes make ${n} dollars?`, answer, fact: `$${n} is ${answer} notes of $10` },
      {
        'gave the tens digit only': dig(n, 10),
        'gave the amount itself': n,
        'put a zero on the end': n * 10,
        'one note too many': answer + 1,
        'one note too few': answer - 1,
      },
    );
  },
);

const goodHundreds = (n: number) => isInt(n, 1100, 9900) && n % 100 === 0;

const hundredsFamily = oneKey(
  'tensin:hundreds',
  'How many hundreds in a number (boxes of 100 from 3 700 → 37)',
  TENS_TAGS,
  1,
  (_k, r) => [100 * int(r, 11, 99)],
  (_k, [n]) => {
    if (!goodHundreds(n)) return null;
    const answer = n / 100;
    const prompt = `How many boxes of 100 can you fill from ${show(n)}?`;
    return withMistakes(
      { parts: [show(n), '=', '?', 'boxes of 100'], prompt, spoken: `How many boxes of 100 can you fill from ${n}?`, answer, fact: `${show(n)} fills ${answer} boxes of 100` },
      {
        'gave the hundreds digit only': dig(n, 100),
        'gave the thousands digit only': Math.floor(n / 1000),
        'gave the number itself': n,
        'counted tens instead': n / 10,
        'one box too many': answer + 1,
        'one box too few': answer - 1,
      },
    );
  },
);

const tensInFamilies = [tensFamily, moneyFamily, hundredsFamily];

// ---------------------------------------------------------------- ordinals-big: 21st, 34th, 111th

const ORDB_TAGS = ['MS.Y3.NUM.NS.P1'];

const goodAfter = (n: number) => isInt(n, 11, 120);

const afterFamily = oneKey(
  'ordb:after',
  'What comes after (after 39th comes 40th)',
  ORDB_TAGS,
  3,
  (_k, r) => [int(r, 0, 4) === 0 ? int(r, 100, 120) : int(r, 11, 99), ...rollPick(r)],
  (_k, [n, slot, salt]) => {
    if (!goodAfter(n) || !goodPick(slot, salt)) return null;
    const made = pick(
      { parts: ['After', ordinal(n), 'comes', '?'], spoken: `What comes after ${ordinal(n)}?`, fact: `After ${ordinal(n)} comes ${ordinal(n + 1)}` },
      ordinal(n + 1),
      {
        'said the same place': ordinal(n),
        'went back one': ordinal(n - 1),
        'skipped one': ordinal(n + 2),
        'went on ten': ordinal(n + 10),
      },
      { slot, salt },
    );
    return made;
  },
);

/** A starts at place n; B is k places behind (dir 0) or k places in front (dir 1). Both places are past tenth. */
const goodLine = (a: number, b: number, n: number, k: number, dir: number) =>
  isInt(a, 0, NAMES.length - 1) && isInt(b, 0, NAMES.length - 1) && a !== b && isInt(dir, 0, 1) && isInt(k, 2, 9) && isInt(n, 12, 98) && n - k >= 11 && n + k <= 120;

const lineFamily = oneKey(
  'ordb:line',
  'Places in a line (Sam is 25th, Mia is 6 places behind → 31st)',
  ORDB_TAGS,
  7,
  (_k, r) => {
    for (;;) {
      const a = int(r, 0, NAMES.length - 1);
      const b = int(r, 0, NAMES.length - 1);
      const n = int(r, 12, 98);
      const k = int(r, 2, 9);
      const dir = int(r, 0, 1);
      if (goodLine(a, b, n, k, dir)) return [a, b, n, k, dir, ...rollPick(r)];
    }
  },
  (_k, [a, b, n, k, dir, slot, salt]) => {
    if (!goodLine(a, b, n, k, dir) || !goodPick(slot, salt)) return null;
    const behind = dir === 0;
    const right = behind ? n + k : n - k;
    const wrongWay = behind ? n - k : n + k;
    const prompt = `${NAMES[a]} is ${ordinal(n)} in the line. ${NAMES[b]} is ${k} places ${behind ? 'behind' : 'in front'}.`;
    const made = pick(
      { parts: [`${NAMES[b]} is`, '?'], spoken: `${prompt} What place is ${NAMES[b]} in?`, fact: `${NAMES[b]} is ${ordinal(right)}` },
      ordinal(right),
      {
        'went the wrong way': ordinal(wrongWay),
        'one place too far': ordinal(right + 1),
        'one place too short': ordinal(right - 1),
        'gave the first place': ordinal(n),
      },
      { slot, salt },
    );
    return made ? { ...made, prompt } : null;
  },
);

const ordinalFamilies = [afterFamily, lineFamily];

// ---------------------------------------------------------------- add-2digit: adding and taking away 2-digit numbers

const ADD_TAGS = ['MS.Y3.NUM.OP.P2'];

/** Both 2-digit; the ones add to 10 or more (a ten is carried) and the total stays within 99. */
const goodAdd = (a: number, b: number) => isInt(a, 13, 89) && isInt(b, 13, 89) && (a % 10) + (b % 10) >= 10 && Math.floor(a / 10) + Math.floor(b / 10) + 1 <= 9;
/** 2-digit take 2-digit: the ones need renaming (72 − 37), and the answer is at least 5. */
const goodTake = (a: number, b: number) => isInt(a, 31, 99) && isInt(b, 12, 89) && a % 10 >= 1 && a % 10 < b % 10 && Math.floor(a / 10) > Math.floor(b / 10) && a - b >= 5;
/** 2-digit take 1-digit across a ten (43 − 8): the answer stays 2-digit. */
const goodTake1 = (a: number, b: number) => isInt(a, 21, 99) && isInt(b, 4, 9) && a % 10 >= 1 && a % 10 < b && a - b >= 10;

const addFamilies = [
  oneKey(
    'add2d:add',
    'Adding 2-digit numbers across a ten (38 + 24)',
    ADD_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const a = int(r, 13, 89);
        const b = int(r, 13, 89);
        if (goodAdd(a, b)) return [a, b];
      }
    },
    (_k, [a, b]) => {
      if (!goodAdd(a, b)) return null;
      const answer = a + b;
      return withMistakes(
        { parts: [plain(a), '+', plain(b), '=', '?'], spoken: `${a} plus ${b} equals what?`, answer, fact: `${a} + ${b} = ${answer}` },
        {
          'forgot the carried ten': answer - 10,
          'carried the ten twice': answer + 10,
          'wrote the tens then the ones': (Math.floor(a / 10) + Math.floor(b / 10)) * 100 + (a % 10) + (b % 10),
          'took away instead': Math.abs(a - b),
          'added the ones and dropped the tens': (a % 10) + (b % 10),
        },
      );
    },
  ),
  oneKey(
    'add2d:take',
    'Taking away 2-digit numbers with renaming (72 − 37)',
    ADD_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const a = int(r, 31, 99);
        const b = int(r, 12, 89);
        if (goodTake(a, b)) return [a, b];
      }
    },
    (_k, [a, b]) => {
      if (!goodTake(a, b)) return null;
      const answer = a - b;
      return withMistakes(
        { parts: [plain(a), '−', plain(b), '=', '?'], spoken: `${a} take away ${b} equals what?`, answer, fact: `${a} − ${b} = ${answer}` },
        {
          'took the smaller digit from the bigger': (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + (b % 10) - (a % 10),
          'forgot to rename a ten': answer + 10,
          'took the ten off twice': answer - 10,
          'added instead': a + b,
        },
      );
    },
  ),
  oneKey(
    'add2d:take1',
    'Taking a 1-digit number from a 2-digit number across a ten (43 − 8)',
    ADD_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const a = int(r, 21, 99);
        const b = int(r, 4, 9);
        if (goodTake1(a, b)) return [a, b];
      }
    },
    (_k, [a, b]) => {
      if (!goodTake1(a, b)) return null;
      const answer = a - b;
      return withMistakes(
        { parts: [plain(a), '−', plain(b), '=', '?'], spoken: `${a} take away ${b} equals what?`, answer, fact: `${a} − ${b} = ${answer}` },
        {
          'took the smaller digit from the bigger': Math.floor(a / 10) * 10 + b - (a % 10),
          'forgot to rename a ten': answer + 10,
          'took the ten off twice': answer - 10,
          'added instead': a + b,
          'one too many': answer + 1,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- story-100: one-step stories to 100

const STORY_TAGS = ['MS.Y3.NUM.OP.P2'];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Add scenes: the verb for the first and the second amount. */
const ADD_SCENES = [
  { thing: 'apples', first: (n: string, a: number) => `${n} picks ${a} apples.`, second: (p: string, b: number) => `Then ${p} picks ${b} more.` },
  { thing: 'stickers', first: (n: string, a: number) => `${n} has ${a} stickers.`, second: (p: string, b: number) => `Then ${p} gets ${b} more.` },
  { thing: 'shells', first: (n: string, a: number) => `${n} finds ${a} shells.`, second: (p: string, b: number) => `Then ${p} finds ${b} more.` },
  { thing: 'cards', first: (n: string, a: number) => `${n} has ${a} cards.`, second: (p: string, b: number) => `${cap(p)} is given ${b} more.` },
  { thing: 'books', first: (n: string, a: number) => `${n} reads ${a} books.`, second: (p: string, b: number) => `Then ${p} reads ${b} more.` },
];

const goodStoryAdd = (s: number, nm: number, a: number, b: number) => isInt(s, 0, ADD_SCENES.length - 1) && isInt(nm, 0, NAMES.length - 1) && isInt(a, 21, 69) && isInt(b, 11, 39) && a + b <= 99;

const stAdd = oneKey(
  'sty3:add',
  'A story that adds two amounts (36 apples, then 27 more)',
  STORY_TAGS,
  4,
  (_k, r) => {
    for (;;) {
      const p = [int(r, 0, ADD_SCENES.length - 1), int(r, 0, NAMES.length - 1), int(r, 21, 69), int(r, 11, 39)];
      if (goodStoryAdd(p[0], p[1], p[2], p[3])) return p;
    }
  },
  (_k, [s, nm, a, b]) => {
    if (!goodStoryAdd(s, nm, a, b)) return null;
    const sc = ADD_SCENES[s];
    const answer = a + b;
    const prompt = `${sc.first(NAMES[nm], a)} ${sc.second(subj(nm), b)}`;
    return withMistakes(
      { parts: [cap(sc.thing), 'altogether', '=', '?'], prompt, spoken: `${prompt} How many ${sc.thing} altogether?`, answer, fact: `${answer} ${sc.thing} altogether` },
      { 'took away instead': a - b, 'forgot the carried ten': (a % 10) + (b % 10) >= 10 ? answer - 10 : answer + 10, 'gave the first amount': a, 'gave the second amount': b, 'carried the ten twice': answer + 10 },
    );
  },
);

const TAKE_SCENES = [
  { thing: 'People', first: (a: number) => `There are ${a} people on a bus.`, second: (_p: string, b: number) => `${b} get off.`, label: 'People now' },
  { thing: 'Fish', first: (a: number) => `There are ${a} fish in a tank.`, second: (_p: string, b: number) => `${b} are sold.`, label: 'Fish left' },
  { thing: 'Stickers', first: (a: number, n = '') => `${n} has ${a} stickers.`, second: (p: string, b: number) => `${cap(p)} gives ${b} away.`, label: 'Stickers left' },
  { thing: 'Eggs', first: (a: number) => `A shop has ${a} eggs.`, second: (_p: string, b: number) => `${b} are sold today.`, label: 'Eggs left' },
  { thing: 'Cards', first: (a: number, n = '') => `${n} has ${a} cards.`, second: (p: string, b: number) => `${cap(p)} loses ${b}.`, label: 'Cards left' },
];

const goodStoryTake = (s: number, nm: number, a: number, b: number) => isInt(s, 0, TAKE_SCENES.length - 1) && isInt(nm, 0, NAMES.length - 1) && isInt(a, 41, 99) && isInt(b, 12, 39) && a - b >= 10;

const stTake = oneKey(
  'sty3:take',
  'A story that takes away (64 on a bus, 28 get off)',
  STORY_TAGS,
  4,
  (_k, r) => {
    for (;;) {
      const p = [int(r, 0, TAKE_SCENES.length - 1), int(r, 0, NAMES.length - 1), int(r, 41, 99), int(r, 12, 39)];
      if (goodStoryTake(p[0], p[1], p[2], p[3])) return p;
    }
  },
  (_k, [s, nm, a, b]) => {
    if (!goodStoryTake(s, nm, a, b)) return null;
    const sc = TAKE_SCENES[s];
    const answer = a - b;
    const prompt = `${sc.first(a, NAMES[nm])} ${sc.second(subj(nm), b)}`;
    return withMistakes(
      { parts: [sc.label, '=', '?'], prompt, spoken: `${prompt} How many ${sc.thing.toLowerCase()} are left?`, answer, fact: `${answer} ${sc.thing.toLowerCase()} are left` },
      {
        'added instead': a + b,
        'gave the first amount': a,
        'gave the second amount': b,
        'took the smaller digit from the bigger': (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10)),
        'forgot to rename a ten': a % 10 < b % 10 ? answer + 10 : answer - 10,
      },
    );
  },
);

const THREE_SCENES = [
  { thing: 'pages', make: (n: string, a: number, b: number, c: number) => `${n} reads ${a} pages on Monday, ${b} on Tuesday and ${c} on Wednesday.` },
  { thing: 'shells', make: (n: string, a: number, b: number, c: number) => `${n} finds ${a} shells, then ${b}, then ${c}.` },
  { thing: 'stickers', make: (n: string, a: number, b: number, c: number) => `${n} gets ${a} stickers, then ${b}, then ${c}.` },
  { thing: 'cards', make: (n: string, a: number, b: number, c: number) => `${n} has ${a} red cards, ${b} blue cards and ${c} green cards.` },
  { thing: 'marbles', make: (n: string, a: number, b: number, c: number) => `${n} has ${a} marbles, then wins ${b}, then wins ${c}.` },
];

const goodThree = (s: number, nm: number, a: number, b: number, c: number) =>
  isInt(s, 0, THREE_SCENES.length - 1) && isInt(nm, 0, NAMES.length - 1) && [a, b, c].every((n) => isInt(n, 5, 20)) && a + b + c <= 50 && a + b + c >= 25;

const stThree = oneKey(
  'sty3:three',
  'A story that adds three amounts (14 pages, then 8, then 13)',
  STORY_TAGS,
  5,
  (_k, r) => {
    for (;;) {
      const p = [int(r, 0, THREE_SCENES.length - 1), int(r, 0, NAMES.length - 1), int(r, 5, 20), int(r, 5, 20), int(r, 5, 20)];
      if (goodThree(p[0], p[1], p[2], p[3], p[4])) return p;
    }
  },
  (_k, [s, nm, a, b, c]) => {
    if (!goodThree(s, nm, a, b, c)) return null;
    const sc = THREE_SCENES[s];
    const answer = a + b + c;
    const prompt = sc.make(NAMES[nm], a, b, c);
    return withMistakes(
      { parts: [cap(sc.thing), 'altogether', '=', '?'], prompt, spoken: `${prompt} How many ${sc.thing} altogether?`, answer, fact: `${answer} ${sc.thing} altogether` },
      {
        'left out the first number': b + c,
        'left out the second number': a + c,
        'left out the last number': a + b,
        'forgot the carried ten': answer - 10,
        'carried the ten twice': answer + 10,
      },
    );
  },
);

const TIMES_SCENES = [
  { group: 'plates', thing: 'biscuits', on: 'on each plate' },
  { group: 'bags', thing: 'marbles', on: 'in each bag' },
  { group: 'boxes', thing: 'pencils', on: 'in each box' },
  { group: 'vases', thing: 'flowers', on: 'in each vase' },
  { group: 'trays', thing: 'muffins', on: 'on each tray' },
  { group: 'baskets', thing: 'apples', on: 'in each basket' },
];

/** The tables met by the time this skill comes up (James, 24 Dec 2026): one number in every times story is a 2, 5 or 10. */
const MET_TABLES = [2, 5, 10];

const goodTimes = (s: number, nm: number, g: number, e: number) => isInt(s, 0, TIMES_SCENES.length - 1) && isInt(nm, 0, NAMES.length - 1) && isInt(g, 2, 10) && isInt(e, 2, 10);

const stTimes = oneKey(
  'sty3:times',
  'A story with equal groups (5 plates with 6 biscuits on each)',
  STORY_TAGS,
  4,
  (_k, r) => {
    const pair = [pickFrom(r, MET_TABLES), int(r, 2, 10)];
    if (r() < 0.5) pair.reverse();
    return [int(r, 0, TIMES_SCENES.length - 1), int(r, 0, NAMES.length - 1), ...pair];
  },
  (_k, [s, nm, g, e]) => {
    if (!goodTimes(s, nm, g, e)) return null;
    const sc = TIMES_SCENES[s];
    const answer = g * e;
    const prompt = `${NAMES[nm]} has ${g} ${sc.group} with ${e} ${sc.thing} ${sc.on}.`;
    return withMistakes(
      { parts: [cap(sc.thing), 'altogether', '=', '?'], prompt, spoken: `${prompt} How many ${sc.thing} altogether?`, answer, fact: `${answer} ${sc.thing} altogether` },
      { 'added the two numbers': g + e, 'one group too many': (g + 1) * e, 'one group too few': (g - 1) * e, 'one in each too many': g * (e + 1), 'one in each too few': g * (e - 1) },
    );
  },
);

const SHARE_SCENES = [
  { make: (n: number, d: number) => `${n} kids sit in ${d} equal rows.`, label: 'In each row', say: 'How many kids are in each row?' },
  { make: (n: number, d: number) => `${n} sweets are shared equally between ${d} friends.`, label: 'Each friend gets', say: 'How many sweets does each friend get?' },
  { make: (n: number, d: number) => `${n} eggs go into ${d} equal boxes.`, label: 'In each box', say: 'How many eggs are in each box?' },
  { make: (n: number, d: number) => `${n} pencils are shared equally between ${d} pots.`, label: 'In each pot', say: 'How many pencils are in each pot?' },
  { make: (n: number, d: number) => `${n} cards are dealt equally to ${d} players.`, label: 'Each player gets', say: 'How many cards does each player get?' },
];

const goodShare = (s: number, d: number, q: number) => isInt(s, 0, SHARE_SCENES.length - 1) && isInt(d, 2, 10) && isInt(q, 2, 10);

const stShare = oneKey(
  'sty3:share',
  'A story that shares equally (18 kids in 3 equal rows)',
  STORY_TAGS,
  3,
  (_k, r) => [int(r, 0, SHARE_SCENES.length - 1), pickFrom(r, MET_TABLES), int(r, 2, 10)],
  (_k, [s, d, q]) => {
    if (!goodShare(s, d, q)) return null;
    const sc = SHARE_SCENES[s];
    const n = d * q;
    const prompt = sc.make(n, d);
    return withMistakes(
      { parts: [sc.label, '=', '?'], prompt, spoken: `${prompt} ${sc.say}`, answer: q, fact: `${q} each` },
      { 'gave the total': n, 'gave the number of groups': d, 'took away instead': n - d, 'added instead': n + d, 'one too many': q + 1, 'one too few': q - 1 },
    );
  },
);

const storyFamilies = [stAdd, stTake, stThree, stTimes, stShare];

// ---------------------------------------------------------------- tidy-tricks: take 99 or add 98 by tidying to 100

const TIDY_TAGS = ['MS.Y4.NUM.OP.P1', 'MS.Y4.NUM.OP.K1'];

const goodMinus99 = (a: number) => isInt(a, 110, 399);
const goodPlus98 = (a: number, b: number) => isInt(a, 110, 399) && (b === 98 || b === 99);

const tidyMinus = oneKey(
  'tidy:minus99',
  'Taking away 99 (123 − 99)',
  TIDY_TAGS,
  1,
  (_k, r) => [int(r, 110, 399)],
  (_k, [a]) => {
    if (!goodMinus99(a)) return null;
    const answer = a - 99;
    return withMistakes(
      { parts: [plain(a), '−', '99', '=', '?'], spoken: `${a} take away 99 equals what?`, answer, fact: `${a} − 99 = ${answer}` },
      {
        'took 100 and forgot to give 1 back': a - 100,
        'took 1 more instead of giving 1 back': a - 101,
        'took 90 instead': a - 90,
        'took 9 instead': a - 9,
      },
    );
  },
);

const tidyPlus = oneKey(
  'tidy:plus98',
  'Adding 98 or 99 (256 + 98)',
  TIDY_TAGS,
  2,
  (_k, r) => [int(r, 110, 399), pickFrom(r, [98, 98, 99])],
  (_k, [a, b]) => {
    if (!goodPlus98(a, b)) return null;
    const answer = a + b;
    return withMistakes(
      { parts: [plain(a), '+', plain(b), '=', '?'], spoken: `${a} plus ${b} equals what?`, answer, fact: `${a} + ${b} = ${answer}` },
      {
        'added 100 and forgot to take some back': a + 100,
        'took the wrong amount back': a + 100 + (100 - b),
        'added 90 instead': a + 90,
        'added only the ones': a + (b % 10),
      },
    );
  },
);

/** b is just under (or over) a round ten: 38 = 40 − 2, 29 = 30 − 1. */
const goodWhich = (add: number, a: number, round: number, k: number) =>
  isInt(add, 0, 1) && isInt(round, 20, 80) && round % 10 === 0 && isInt(k, 1, 2) && isInt(a, 41, 99) && (add === 1 ? a + round - k <= 150 : a - round >= 1);

const whichFamily = oneKey(
  'tidy:which',
  'Which way works (65 − 38: 65 − 40 + 2)',
  TIDY_TAGS,
  6,
  (_k, r) => {
    for (;;) {
      const add = int(r, 0, 1);
      const round = 10 * int(r, 2, 8);
      const k = int(r, 1, 2);
      const a = int(r, 41, 99);
      if (goodWhich(add, a, round, k)) return [add, a, round, k, ...rollPick(r)];
    }
  },
  (_k, [add, a, round, k, slot, salt]) => {
    if (!goodWhich(add, a, round, k) || !goodPick(slot, salt)) return null;
    const b = round - k;
    const tens = round - 10;
    const ones = b - tens;
    const sign = add === 1 ? '+' : '−';
    const other = add === 1 ? '−' : '+';
    const sum = `${a} ${sign} ${b}`;
    // The right way: do the round number, then fix up by the k you went too far.
    const right = `${a} ${sign} ${round} ${other} ${k}`;
    const named: Record<string, string> =
      add === 1
        ? {
            'fixed up the wrong way': `${a} + ${round} + ${k}`,
            'took the round number away': `${a} − ${round} + ${k}`,
            'took the ones away': `${a} + ${tens} − ${ones}`,
            'took away the round number and the ones': `${a} − ${round} − ${k}`,
          }
        : {
            'fixed up the wrong way': `${a} − ${round} − ${k}`,
            'added the ones instead': `${a} − ${tens} + ${ones}`,
            'added the round number': `${a} + ${round} − ${k}`,
            'added both': `${a} + ${round} + ${k}`,
          };
    const prompt = `Which way works for ${sum}?`;
    const made = pick({ parts: [sum, '=', '?'], spoken: `Which way works for ${a} ${add === 1 ? 'plus' : 'take away'} ${b}?`, fact: `${right} is the same as ${sum}` }, right, named, { slot, salt });
    return made ? { ...made, prompt } : null;
  },
);

const tidyFamilies = [tidyMinus, tidyPlus, whichFamily];

// ---------------------------------------------------------------- the lot

export const PAT_NUMBER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...orderFamilies, ...tensInFamilies, ...ordinalFamilies, ...addFamilies, ...storyFamilies, ...tidyFamilies].map((f) => [f.keys[0], f]),
);

export const PAT_NUMBER_SKILL_KEYS: Record<string, readonly string[]> = {
  'order-numbers': ['ord3:list', 'ord3:between'],
  'tens-in': ['tensin:tens', 'tensin:money', 'tensin:hundreds'],
  'ordinals-big': ['ordb:after', 'ordb:line'],
  'add-2digit': ['add2d:add', 'add2d:take', 'add2d:take1'],
  'story-100': ['sty3:add', 'sty3:take', 'sty3:three', 'sty3:times', 'sty3:share'],
  'tidy-tricks': ['tidy:minus99', 'tidy:plus98', 'tidy:which'],
};

/** Two-step types get 12 seconds. */
export const PAT_NUMBER_SLOW_KEYS: string[] = [
  'add2d:add', 'add2d:take', 'add2d:take1',
  'sty3:add', 'sty3:take', 'sty3:three', 'sty3:times', 'sty3:share',
  'tidy:minus99', 'tidy:plus98',
];

export const PAT_NUMBER_LADDER: Y6Row[] = [
  { id: 'order-numbers', label: 'Putting numbers in order', tiny: 'Numbers in order', stage: 'place-value', after: 'odd-even-1000', tags: ORD_TAGS, year: 3 },
  { id: 'tens-in', label: 'How many tens or hundreds in a number', tiny: 'Tens in a number', stage: 'place-value', after: 'order-numbers', tags: TENS_TAGS, year: 4 },
  { id: 'ordinals-big', label: 'Ordinals past tenth', tiny: '21st, 34th …', stage: 'place-value', after: 'tens-in', tags: ORDB_TAGS, year: 3 },
  { id: 'add-2digit', label: 'Adding and taking away 2-digit numbers', tiny: '2-digit + and −', stage: 'early-facts', after: 'missing-y3', tags: ADD_TAGS, year: 3 },
  { id: 'story-100', label: 'Story sums to 100', tiny: 'Story sums', stage: 'early-facts', after: 'add-2digit', tags: STORY_TAGS, year: 3 },
  { id: 'tidy-tricks', label: 'Tidy-number tricks (− 99, + 98)', tiny: 'Tidy-number tricks', stage: 'early-facts', after: 'story-100', tags: TIDY_TAGS, year: 4 },
];
