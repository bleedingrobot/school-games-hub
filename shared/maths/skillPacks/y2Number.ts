/**
 * Year 2 ladder skills: Number (docs/plans/ladder-y2/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 * James (4 Dec 2026): easy, tidy numbers; fluency only. Year 2 children are 6 to 7.
 *
 * Types:
 *   add-three        add32:pair10  add32:small
 *   add-tens-ones    tens2:add-tens  tens2:sub-tens  tens2:ones
 *   numbers-120      num2:hundred-plus  num2:parts  num2:next
 *   compare-120      cmp2:biggest  cmp2:smallest  cmp2:truefalse
 *   say-numbers      say2:tap  say2:hundred
 *   odd-even-120     odd2:which  odd2:tap-even
 *   missing-20       miss2:add  miss2:sub  miss2:div
 *   story-20         story2:one-step  story2:two-step (12 s)
 *   repeat-pattern   rep2:next  rep2:ahead  rep2:unit
 *
 * Every tap question has exactly four choices (y78.test), so "true or false" is "which one is true?" with four statements,
 * and "is 47 odd or even?" is "tap the odd one" among four numbers.
 */
import { int, isInt, type Family, type Made } from '../banded';
import { oneKey, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const plain = (n: number) => String(n);
const pickFrom = <T>(r: () => number, list: readonly T[]): T => list[int(r, 0, list.length - 1)];
const tap = (made: Made | null, prompt: string): Made | null => made && { ...made, prompt };

const ADD3_TAGS = ['MS.Y2.NUM.OP.P4'];
const TENS_TAGS = ['MS.Y2.NUM.OP.P3', 'MS.Y2.NUM.OP.P6'];
const N120_TAGS = ['MS.Y2.NUM.NS.P1', 'MS.Y2.NUM.OP.P5'];
const CMP_TAGS = ['MS.Y2.NUM.NS.P2', 'MS.Y2.ALG.ER.P1'];
const SAY_TAGS = ['MS.Y2.NUM.NS.P1'];
const ODD_TAGS = ['MS.Y2.NUM.NS.P10'];
const MISS_TAGS = ['MS.Y2.ALG.ER.P2'];
const STORY_TAGS = ['MS.Y2.NUM.OP.P6', 'MS.Y2.NUM.OP.P7'];
const REP_TAGS = ['MS.Y2.ALG.ER.P3'];

// ---------------------------------------------------------------- add-three: a bond to 10, or all three under 10

/** pos says where the single number sits: first, middle or last; the other two make 10. */
const pairOrder = (x: number, o: number, pos: number) => (pos === 0 ? [o, x, 10 - x] : pos === 1 ? [x, o, 10 - x] : [x, 10 - x, o]);
const sumLine = (ns: number[]) => ns.flatMap((n, i) => (i ? ['+', plain(n)] : [plain(n)]));

const add3Families = [
  oneKey(
    'add32:pair10',
    'Adding three numbers, two make 10 (7 + 3 + 6)',
    ADD3_TAGS,
    3,
    (_k, r) => [int(r, 1, 9), int(r, 1, 9), int(r, 0, 2)],
    (_k, [x, o, pos]) => {
      if (!isInt(x, 1, 9) || !isInt(o, 1, 9) || !isInt(pos, 0, 2)) return null;
      const ns = pairOrder(x, o, pos);
      const answer = 10 + o;
      return withMistakes(
        { parts: [...sumLine(ns), '=', '?'], spoken: `${ns.join(' plus ')} equals what?`, answer, fact: `${ns.join(' + ')} = ${answer}` },
        {
          'left out the last number': ns[0] + ns[1],
          'left out the first number': ns[1] + ns[2],
          'left out the middle number': ns[0] + ns[2],
          'one too many': answer + 1,
          'one too few': answer - 1,
          'one ten too many': answer + 10,
        },
      );
    },
  ),
  oneKey(
    'add32:small',
    'Adding three small numbers that make less than 10 (2 + 3 + 1)',
    ADD3_TAGS,
    3,
    (_k, r) => [int(r, 1, 7), int(r, 1, 7), int(r, 1, 7)],
    (_k, [a, b, c]) => {
      if (!isInt(a, 1, 7) || !isInt(b, 1, 7) || !isInt(c, 1, 7) || a + b + c > 9) return null;
      const answer = a + b + c;
      return withMistakes(
        { parts: [...sumLine([a, b, c]), '=', '?'], spoken: `${a} plus ${b} plus ${c} equals what?`, answer, fact: `${a} + ${b} + ${c} = ${answer}` },
        {
          'left out the last number': a + b,
          'left out the first number': b + c,
          'left out the middle number': a + c,
          'one too many': answer + 1,
          'one too few': answer - 1,
          'one ten too many': answer + 10,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- add-tens-ones: tens or ones, never crossing a ten

const tensFamilies = [
  oneKey(
    'tens2:add-tens',
    'Adding tens to a 2-digit number (32 + 20)',
    TENS_TAGS,
    3,
    (_k, r) => [int(r, 1, 8), int(r, 1, 9), int(r, 1, 5)],
    (_k, [t, o, j]) => {
      if (!isInt(t, 1, 8) || !isInt(o, 1, 9) || !isInt(j, 1, 5) || t + j > 9) return null;
      const n = 10 * t + o;
      const answer = n + 10 * j;
      return withMistakes(
        { parts: [plain(n), '+', plain(10 * j), '=', '?'], spoken: `${n} plus ${10 * j} equals what?`, answer, fact: `${n} + ${10 * j} = ${answer}` },
        {
          'added the tens to the ones': n + j,
          'forgot the ones': 10 * (t + j),
          'one ten too many': answer + 10,
          'one ten too few': answer - 10,
          'took away instead': n - 10 * j,
        },
      );
    },
  ),
  oneKey(
    'tens2:sub-tens',
    'Taking away tens from a 2-digit number (74 − 30)',
    TENS_TAGS,
    3,
    (_k, r) => [int(r, 2, 9), int(r, 1, 9), int(r, 1, 5)],
    (_k, [t, o, j]) => {
      if (!isInt(t, 2, 9) || !isInt(o, 1, 9) || !isInt(j, 1, 5) || j > t - 1) return null;
      const n = 10 * t + o;
      const answer = n - 10 * j;
      return withMistakes(
        { parts: [plain(n), '−', plain(10 * j), '=', '?'], spoken: `${n} take away ${10 * j} equals what?`, answer, fact: `${n} − ${10 * j} = ${answer}` },
        {
          'took the tens off the ones': n - j,
          'forgot the ones': 10 * (t - j),
          'one ten too many': answer + 10,
          'one ten too few': answer - 10,
          'added instead': n + 10 * j,
        },
      );
    },
  ),
  oneKey(
    'tens2:ones',
    'Adding or taking away ones, no crossing a ten (45 + 3, 68 − 5)',
    TENS_TAGS,
    4,
    (_k, r) => {
      for (;;) {
        const dir = int(r, 0, 1);
        const t = int(r, 1, 9);
        const o = int(r, 1, 9);
        const k = int(r, 1, 9);
        if (dir === 0 ? o + k <= 9 : k <= o - 1) return [t, o, k, dir];
      }
    },
    (_k, [t, o, k, dir]) => {
      if (!isInt(t, 1, 9) || !isInt(o, 1, 9) || !isInt(k, 1, 9) || !isInt(dir, 0, 1)) return null;
      if (dir === 0 ? o + k > 9 : k > o - 1) return null;
      const n = 10 * t + o;
      const answer = dir === 0 ? n + k : n - k;
      return withMistakes(
        {
          parts: [plain(n), dir === 0 ? '+' : '−', plain(k), '=', '?'],
          spoken: `${n} ${dir === 0 ? 'plus' : 'take away'} ${k} equals what?`,
          answer,
          fact: `${n} ${dir === 0 ? '+' : '−'} ${k} = ${answer}`,
        },
        {
          'changed the tens': dir === 0 ? n + 10 * k : n - 10 * k,
          'did the opposite': dir === 0 ? n - k : n + k,
          'one too many': answer + 1,
          'one too few': answer - 1,
          'one ten too many': answer + 10,
          'one ten too few': answer - 10,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- numbers-120: 100 and a bit, next and before

const AFTER_LIST = [99, 100, 101, 103, 105, 107, 108, 109, 110, 111, 113, 115, 117, 118, 119];
const BEFORE_LIST = [101, 102, 104, 105, 106, 108, 109, 110, 111, 112, 114, 116, 118, 119, 120];

const n120Families = [
  oneKey(
    'num2:hundred-plus',
    'A hundred and some ones (100 + 7)',
    N120_TAGS,
    2,
    (_k, r) => [int(r, 1, 9), int(r, 0, 1)],
    (_k, [o, flip]) => {
      if (!isInt(o, 1, 9) || !isInt(flip, 0, 1)) return null;
      const answer = 100 + o;
      return withMistakes(
        { parts: flip ? [plain(o), '+', '100', '=', '?'] : ['100', '+', plain(o), '=', '?'], spoken: flip ? `${o} plus 100 equals what?` : `100 plus ${o} equals what?`, answer, fact: `100 + ${o} = ${answer}` },
        {
          'put the ones in the tens place': 100 + 10 * o,
          'gave the ones only': o,
          'added a zero': 1000 + o,
          'took away instead': 100 - o,
          'one too many': answer + 1,
          'one ten too many': answer + 10,
        },
      );
    },
  ),
  oneKey(
    'num2:parts',
    'A hundred, a ten and some ones (100 + 10 + 5)',
    N120_TAGS,
    2,
    (_k, r) => [int(r, 1, 9), int(r, 0, 1)],
    (_k, [o, perm]) => {
      if (!isInt(o, 1, 9) || !isInt(perm, 0, 1)) return null;
      const answer = 110 + o;
      const terms = perm === 0 ? [100, 10, o] : [100, o, 10];
      return withMistakes(
        { parts: [...sumLine(terms), '=', '?'], spoken: `${terms.join(' plus ')} equals what?`, answer, fact: `${terms.join(' + ')} = ${answer}` },
        {
          'left out the ten': 100 + o,
          'left out the hundred': 10 + o,
          'put the hundred in the thousands': 1010 + o,
          'one ten too many': answer + 10,
          'one ten too few': answer - 10,
          'one too many': answer + 1,
        },
      );
    },
  ),
  oneKey(
    'num2:next',
    'The number after or before (after 109, before 120)',
    N120_TAGS,
    2,
    (_k, r) => {
      const dir = int(r, 0, 1);
      return [dir, pickFrom(r, dir === 0 ? AFTER_LIST : BEFORE_LIST)];
    },
    (_k, [dir, n]) => {
      if (!isInt(dir, 0, 1) || !(dir === 0 ? AFTER_LIST : BEFORE_LIST).includes(n)) return null;
      const o = n % 10;
      const sign = dir === 0 ? 1 : -1;
      const answer = n + sign;
      const sameTens = dir === 0 ? n - o + ((o + 1) % 10) : n - o + ((o + 9) % 10);
      return withMistakes(
        {
          parts: [dir === 0 ? 'After' : 'Before', plain(n), 'comes', '?'],
          spoken: dir === 0 ? `What comes after ${n}?` : `What comes before ${n}?`,
          answer,
          fact: `${dir === 0 ? 'After' : 'Before'} ${n} is ${answer}`,
        },
        {
          'went the wrong way': n - sign,
          'forgot to change the tens': sameTens,
          'moved a whole ten': n + 10 * sign,
          'moved two': n + 2 * sign,
          'gave the same number': n,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- compare-120: biggest, smallest, which is true

/** t > o: 10t + o, its digits swapped 10o + t, the round 10t, and 100 + t (or 110 + t). */
const goodSet = (t: number, o: number, h: number) => isInt(t, 3, 9) && isInt(o, 1, t - 1) && (h === 100 || h === 110);
const setOf = (t: number, o: number, h: number) => ({ a: 10 * t + o, swap: 10 * o + t, round: 10 * t, big: h + t });
const rollSet = (_k: string, r: () => number) => {
  for (;;) {
    const t = int(r, 3, 9);
    const o = int(r, 1, 9);
    const h = pickFrom(r, [100, 110]);
    if (goodSet(t, o, h)) return [t, o, h, ...rollPick(r)];
  }
};

function extremeFamily(key: string, biggest: boolean): Family {
  const word = biggest ? 'biggest' : 'smallest';
  return oneKey(
    key,
    `The ${word} of four numbers (61, 16, 106, 60)`,
    CMP_TAGS,
    5,
    rollSet,
    (_k, [t, o, h, slot, salt]) => {
      if (!goodSet(t, o, h) || !goodPick(slot, salt)) return null;
      const s = setOf(t, o, h);
      const right = biggest ? s.big : s.swap;
      const named: Record<string, string> = biggest
        ? { 'looked at the first digit only': plain(s.a), 'picked the round number': plain(s.round), 'read the digits the wrong way round': plain(s.swap) }
        : { 'thought the one with a 1 first is smallest': plain(s.big), 'picked the round number': plain(s.round), 'read the digits the wrong way round': plain(s.a) };
      return tap(
        pick(
          {
            parts: [biggest ? 'Biggest' : 'Smallest', '=', '?'],
            spoken: biggest ? 'Which number is bigger than all the others?' : 'Which number is smaller than all the others?',
            fact: `${right} is the ${word}`,
          },
          plain(right),
          named,
          { slot, salt },
        ),
        `Which is the ${word}?`,
      );
    },
  );
}

/** Statement choices: "61 > 16" is true. The shown sign is the one pupils will use. */
const statement = (x: number, sign: '>' | '<' | '=', y: number) => `${x} ${sign} ${y}`;

const trueFalse = oneKey(
  'cmp2:truefalse',
  'Which is true? (16 > 60 or 60 > 16)',
  CMP_TAGS,
  5,
  rollSet,
  (_k, [t, o, h, slot, salt]) => {
    if (!goodSet(t, o, h) || !goodPick(slot, salt)) return null;
    const { a, swap, big } = setOf(t, o, h);
    // The right choice: sign opens to the bigger number. Alternate the pair and the direction by the numbers rolled.
    const [hi, lo] = (t + o) % 2 === 0 ? [a, swap] : [big, a];
    const flip = t % 2 === 0;
    const right = flip ? statement(lo, '<', hi) : statement(hi, '>', lo);
    const named: Record<string, string> = {
      'read the sign the wrong way round': flip ? statement(lo, '>', hi) : statement(hi, '<', lo),
      'put the numbers the wrong way round': flip ? statement(hi, '<', lo) : statement(lo, '>', hi),
      'thought the same digits mean equal': statement(hi, '=', lo),
      'looked at the digits, not the places': flip ? statement(big, '<', swap) : statement(swap, '>', big),
    };
    return tap(
      pick(
        { parts: ['True', '=', '?'], spoken: 'Which one is true? Look at which number is bigger than the other.', fact: `${right} is true` },
        right,
        named,
        { slot, salt },
      ),
      'Which one is true?',
    );
  },
);

const cmpFamilies = [extremeFamily('cmp2:biggest', true), extremeFamily('cmp2:smallest', false), trueFalse];

// ---------------------------------------------------------------- say-numbers: sounds alike

const ONES_W = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEENS_W = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS_W = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** The number word for 1 to 119 (the card's range). */
function words(n: number): string {
  if (n >= 100) return `one hundred and ${words(n - 100)}`;
  if (n >= 20) return TENS_W[Math.floor(n / 10)] + (n % 10 ? ` ${ONES_W[n % 10]}` : '');
  return n >= 10 ? TEENS_W[n - 10] : ONES_W[n];
}

const goodSay = (kind: number, x: number) => (kind === 0 ? isInt(x, 3, 9) : kind === 1 ? isInt(x, 3, 9) : false);

const sayTap = oneKey(
  'say2:tap',
  'Tap the number said (fourteen or forty)',
  SAY_TAGS,
  4,
  (_k, r) => [int(r, 0, 1), int(r, 3, 9), ...rollPick(r)],
  (_k, [kind, d, slot, salt]) => {
    if (!goodSay(kind, d) || !goodPick(slot, salt)) return null;
    const teen = kind === 0;
    const right = teen ? 10 + d : 10 * d;
    const named: Record<string, string> = teen
      ? { 'heard teen as ty': plain(10 * d), 'wrote the digits the wrong way round': plain(10 * d + 1), 'heard only the first part': plain(d) }
      : { 'heard ty as teen': plain(10 + d), 'heard only the first part': plain(d), 'wrote the first digit twice': plain(11 * d) };
    return tap(
      pick({ parts: [words(right), '=', '?'], spoken: `Tap ${words(right)}.`, fact: `${words(right)} is ${right}` }, plain(right), named, { slot, salt }),
      'Tap the number',
    );
  },
);

const goodHundred = (n: number) => isInt(n, 101, 109) || isInt(n, 113, 119);

const sayHundred = oneKey(
  'say2:hundred',
  'Tap the number said (one hundred and six)',
  SAY_TAGS,
  3,
  (_k, r) => [pickFrom(r, [101, 102, 103, 104, 105, 106, 107, 108, 109, 113, 114, 115, 116, 117, 118, 119]), ...rollPick(r)],
  (_k, [n, slot, salt]) => {
    if (!goodHundred(n) || !goodPick(slot, salt)) return null;
    const rest = n - 100;
    const named: Record<string, string> =
      rest < 10
        ? { 'put the ones in the tens place': plain(100 + 10 * rest), 'left out the zero': plain(10 + rest), 'wrote the digits backwards': plain(100 * rest + 1), 'dropped the hundred': plain(rest) }
        : { 'heard teen as ty': plain(100 + 10 * (rest - 10)), 'heard teen as ones': plain(100 + (rest - 10)), 'dropped the hundred': plain(rest), 'wrote the digits backwards': plain(100 * (rest - 10) + 11) };
    return tap(
      pick({ parts: [words(n), '=', '?'], spoken: `Tap ${words(n)}.`, fact: `${words(n)} is ${n}` }, plain(n), named, { slot, salt }),
      'Tap the number',
    );
  },
);

const sayFamilies = [sayTap, sayHundred];

// ---------------------------------------------------------------- odd-even-120: tap the odd or even one

/** R has the parity wanted; `a` is a decoy that has the right look for a tens-digit slip; `b` for an ending slip. */
const tensDigit = (n: number) => Math.floor(n / 10) % 10;

function oddFamily(key: string, odd: boolean): Family {
  const word = odd ? 'odd' : 'even';
  const ok = (n: number, wantOdd: boolean) => isInt(n, 10, 120) && (n % 2 === 1) === wantOdd;
  // a: the other parity but the tens digit looks like R's parity (an even number with an odd tens digit, say 36).
  const goodA = (a: number) => ok(a, !odd) && (odd ? tensDigit(a) % 2 === 1 : tensDigit(a) % 2 === 0);
  // b: an even number ending in 0 (some think 0 is odd), or an odd number ending in 5 (some think 5 is even).
  const goodB = (b: number) => ok(b, !odd) && b % 10 === (odd ? 0 : 5);
  return oneKey(
    key,
    `Tap the ${word} one of four numbers (35, 51, 68, 79)`,
    ODD_TAGS,
    5,
    (_k, r) => {
      for (;;) {
        const R = int(r, 11, 119);
        const a = int(r, 10, 120);
        const b = int(r, 10, 120);
        if (ok(R, odd) && goodA(a) && goodB(b) && new Set([R, a, b, R + 1, R - 1]).size === 5) return [R, a, b, ...rollPick(r)];
      }
    },
    (_k, [R, a, b, slot, salt]) => {
      if (!ok(R, odd) || !goodA(a) || !goodB(b) || !goodPick(slot, salt)) return null;
      const rev = R < 100 ? 10 * (R % 10) + Math.floor(R / 10) : null;
      const named: Record<string, string> = {
        'looked at the tens digit, not the ones': plain(a),
        [odd ? 'thought a number ending in 0 is odd' : 'thought a number ending in 5 is even']: plain(b),
        'tapped the number just after': plain(R + 1),
        'tapped the number just before': plain(R - 1),
      };
      if (rev !== null && rev >= 10 && ok(rev, !odd)) named['swapped the digits'] = plain(rev);
      return tap(
        pick({ parts: [odd ? 'Odd' : 'Even', '=', '?'], spoken: `Which number is ${word}?`, fact: `${R} is ${word}` }, plain(R), named, { slot, salt }),
        `Tap the ${word} one`,
      );
    },
  );
}

const oddFamilies = [oddFamily('odd2:which', true), oddFamily('odd2:tap-even', false)];

// ---------------------------------------------------------------- missing-20: the missing number, within 20

const missFamilies = [
  oneKey(
    'miss2:add',
    'A missing number in an addition (8 + ? = 15)',
    MISS_TAGS,
    3,
    (_k, r) => {
      for (;;) {
        const t = int(r, 6, 20);
        const a = int(r, 2, t - 2);
        return [t, a, int(r, 0, 1)];
      }
    },
    (_k, [t, a, flip]) => {
      if (!isInt(t, 6, 20) || !isInt(a, 2, t - 2) || !isInt(flip, 0, 1)) return null;
      const answer = t - a;
      return withMistakes(
        {
          parts: flip ? ['?', '+', plain(a), '=', plain(t)] : [plain(a), '+', '?', '=', plain(t)],
          spoken: flip ? `What plus ${a} equals ${t}?` : `${a} plus what equals ${t}?`,
          answer,
          fact: `${flip ? `${answer} + ${a}` : `${a} + ${answer}`} = ${t}`,
        },
        {
          'added the two numbers': t + a,
          'gave the number in the sum': a,
          'gave the total': t,
          'one too many': answer + 1,
          'one too few': answer - 1,
          'one ten too many': answer + 10,
        },
      );
    },
  ),
  oneKey(
    'miss2:sub',
    'A missing number in a take away (? − 4 = 9, 15 − ? = 6)',
    MISS_TAGS,
    3,
    (_k, r) => {
      const kind = int(r, 0, 1);
      if (kind === 0) {
        const a = int(r, 2, 9);
        return [kind, a, int(r, 2, 20 - a)];
      }
      const t = int(r, 6, 20);
      return [kind, t, int(r, 2, t - 2)];
    },
    (_k, [kind, x, y]) => {
      if (!isInt(kind, 0, 1)) return null;
      if (kind === 0) {
        // ? − x = y: the missing number is the start
        if (!isInt(x, 2, 9) || !isInt(y, 2, 20 - x)) return null;
        const answer = x + y;
        return withMistakes(
          { parts: ['?', '−', plain(x), '=', plain(y)], spoken: `What take away ${x} equals ${y}?`, answer, fact: `${answer} − ${x} = ${y}` },
          {
            'took away instead of adding': Math.abs(y - x),
            'gave the number in the sum': x,
            'gave the answer shown': y,
            'one too many': answer + 1,
            'one too few': answer - 1,
            'one ten too few': answer - 10,
          },
        );
      }
      // x − ? = y: the missing number is how much was taken
      if (!isInt(x, 6, 20) || !isInt(y, 2, x - 2)) return null;
      const answer = x - y;
      return withMistakes(
        { parts: [plain(x), '−', '?', '=', plain(y)], spoken: `${x} take away what equals ${y}?`, answer, fact: `${x} − ${answer} = ${y}` },
        {
          'added the two numbers': x + y,
          'gave the number in the sum': y,
          'gave the start': x,
          'one too many': answer + 1,
          'one too few': answer - 1,
          'one ten too many': answer + 10,
        },
      );
    },
  ),
  oneKey(
    'miss2:div',
    'A missing number in halves or lots of (half of ? is 6, 2 + 2 + 2 = ? × 2)',
    MISS_TAGS,
    3,
    (_k, r) => {
      for (;;) {
        // Kinds 0 and 1 (10 ÷ ? = 5, ? ÷ 2 = 5) are still made for saved questions, never rolled: ÷ comes with the 2 times table.
        const kind = int(r, 2, 3);
        const d = kind === 3 ? 2 : pickFrom(r, [2, 5, 10]);
        const q = int(r, 2, 10);
        if (kind === 2 ? groupOk(d, q) : divOk(d, q)) return [kind, d, q];
      }
    },
    (_k, [kind, d, q]) => {
      if (!isInt(kind, 0, 3) || ![2, 5, 10].includes(d)) return null;
      if (kind === 2) {
        if (!groupOk(d, q)) return null;
        const parts = [...Array.from({ length: q }, () => plain(d)).flatMap((s, i) => (i ? ['+', s] : [s])), '=', '?', '×', plain(d)];
        return withMistakes(
          { parts, spoken: `${Array.from({ length: q }, () => d).join(' plus ')} equals what times ${d}?`, answer: q, fact: `${d * q} = ${q} × ${d}` },
          { 'gave the total': d * q, 'gave the number added': d, 'one group too many': q + 1, 'one group too few': q - 1, 'counted the plus signs': q - 1 },
        );
      }
      if (!divOk(d, q)) return null;
      const n = d * q;
      if (kind === 3) {
        if (d !== 2) return null;
        return withMistakes(
          { parts: ['Half of', '?', 'is', plain(q)], spoken: `Half of what is ${q}?`, answer: n, fact: `half of ${n} is ${q}` },
          { 'gave the half': q, 'halved again': q / 2, 'one too many': n + 1, 'one too few': n - 1, 'added 2': q + 2 },
        );
      }
      if (kind === 0) {
        return withMistakes(
          { parts: [plain(n), '÷', '?', '=', plain(q)], spoken: `${n} divided by what equals ${q}?`, answer: d, fact: `${n} ÷ ${d} = ${q}` },
          { 'gave the answer shown': q, 'gave the number being shared': n, 'took away instead': n - q, 'added instead': n + q, 'one too many': d + 1, 'one too few': d - 1 },
        );
      }
      return withMistakes(
        { parts: ['?', '÷', plain(d), '=', plain(q)], spoken: `What divided by ${d} equals ${q}?`, answer: n, fact: `${n} ÷ ${d} = ${q}` },
        { 'added the two numbers': d + q, 'gave the divisor': d, 'gave the answer shown': q, 'one lot too many': n + d, 'one lot too few': n - d },
      );
    },
  ),
];

/** n ÷ d = q facts: only ÷2, ÷5, ÷10, with n within 20 and q at least 2. */
function divOk(d: number, q: number): boolean {
  return [2, 5, 10].includes(d) && isInt(q, 2, 10) && d * q <= 20;
}
/** d + d + ... (q times) = ? × d: short enough to show, within 20. */
function groupOk(d: number, q: number): boolean {
  return [2, 5, 10].includes(d) && isInt(q, 2, 4) && d * q <= 20 && (d === 2 ? q >= 3 : true);
}

// ---------------------------------------------------------------- story-20: short stories

const GIRLS = ['Mia', 'Aroha', 'Kiri', 'Ana'];
const BOYS = ['Tama', 'Hemi', 'Manu', 'Liam'];
const NAMES = [...GIRLS, ...BOYS];
const THINGS = ['stickers', 'marbles', 'shells', 'cards', 'stamps', 'books'];
/** Verbs 0 and 1 add, 2 and 3 take away. Every add phrase has "more"; take away phrases do not. */
const VERBS: [string, string][] = [
  ['gets', 'more'],
  ['finds', 'more'],
  ['gives away', ''],
  ['loses', ''],
];

const goodOne = (nm: number, th: number, v: number, s: number, c: number) => {
  if (!isInt(nm, 0, 7) || !isInt(th, 0, 5) || !isInt(v, 0, 3) || !isInt(s, 10, 90) || s % 5 !== 0 || ![5, 10, 20, 30].includes(c)) return false;
  return v < 2 ? s + c <= 100 : s - c >= 5;
};

const oneStep = oneKey(
  'story2:one-step',
  'A story with tens or fives (Mia has 30 stickers and gets 20 more)',
  STORY_TAGS,
  5,
  (_k, r) => {
    for (;;) {
      const nm = int(r, 0, 7);
      const th = int(r, 0, 5);
      const v = int(r, 0, 3);
      const s = 5 * int(r, 2, 18);
      const c = pickFrom(r, [5, 10, 10, 20, 20, 30]);
      if (goodOne(nm, th, v, s, c)) return [nm, th, v, s, c];
    }
  },
  (_k, [nm, th, v, s, c]) => {
    if (!goodOne(nm, th, v, s, c)) return null;
    const name = NAMES[nm];
    const pron = nm < 4 ? 'She' : 'He';
    const add = v < 2;
    const answer = add ? s + c : s - c;
    const [verb, tail] = VERBS[v];
    const prompt = `${name} has ${s} ${THINGS[th]}. ${pron} ${verb} ${c}${tail ? ` ${tail}` : ''}.`;
    return withMistakes(
      {
        parts: [name, 'has', '?', THINGS[th], 'now'],
        prompt,
        spoken: `${prompt} How many ${THINGS[th]} does ${name} have now?`,
        answer,
        fact: `${name} has ${answer} ${THINGS[th]} now`,
      },
      {
        [add ? 'took away instead of adding' : 'added instead of taking away']: add ? s - c : s + c,
        'gave the number at the start': s,
        'gave the number changed': c,
        'one ten too many': answer + 10,
        'one ten too few': answer - 10,
        'one five too many': answer + 5,
        'one five too few': answer - 5,
      },
    );
  },
);

const SCENES = [
  { noun: 'ducks', place: 'on the pond', out: 'fly away', inn: 'come' },
  { noun: 'fish', place: 'in the tank', out: 'swim away', inn: 'swim in' },
  { noun: 'birds', place: 'in the tree', out: 'fly away', inn: 'land there' },
  { noun: 'kids', place: 'on the bus', out: 'get off', inn: 'get on' },
  { noun: 'frogs', place: 'on the log', out: 'hop away', inn: 'hop on' },
];

const goodTwo = (sc: number, kind: number, s: number, b: number, c: number) => {
  if (!isInt(sc, 0, 4) || !isInt(kind, 0, 1) || !isInt(s, 5, 12) || !isInt(b, 2, 5) || !isInt(c, 2, 6)) return false;
  return kind === 0 ? s - b >= 1 && s - b + c <= 20 : s + c <= 20 && s + c - b >= 1;
};

const twoStep = oneKey(
  'story2:two-step',
  'A two-step story within 20 (9 ducks, 3 fly away, then 5 more come)',
  STORY_TAGS,
  5,
  (_k, r) => {
    for (;;) {
      const p = [int(r, 0, 4), int(r, 0, 1), int(r, 5, 12), int(r, 2, 5), int(r, 2, 6)];
      if (goodTwo(p[0], p[1], p[2], p[3], p[4])) return p;
    }
  },
  (_k, [sc, kind, s, b, c]) => {
    if (!goodTwo(sc, kind, s, b, c)) return null;
    const scene = SCENES[sc];
    const answer = s - b + c;
    const first = `${s} ${scene.noun} are ${scene.place}.`;
    const out = `${b} ${scene.out}.`;
    const inn = `${c} more ${scene.inn}.`;
    const prompt = kind === 0 ? `${first} ${out} Then ${inn}` : `${first} ${inn} Then ${out}`;
    return withMistakes(
      {
        parts: [scene.noun.charAt(0).toUpperCase() + scene.noun.slice(1), 'now', '=', '?'],
        prompt,
        spoken: `${prompt} How many ${scene.noun} are there now?`,
        answer,
        fact: `There are ${answer} ${scene.noun} now`,
      },
      {
        'added all three numbers': s + b + c,
        'took away both numbers': s - b - c,
        'did only the first change': kind === 0 ? s - b : s + c,
        'did only the second change': kind === 0 ? s + c : s - b,
        'one too many': answer + 1,
        'one too few': answer - 1,
      },
    );
  },
);

const storyFamilies = [oneStep, twoStep];

// ---------------------------------------------------------------- repeat-pattern: what comes next, what is 2 or 3 on, which part repeats

// Pictures, not letters or colour words, for 6 year olds; each colour has its own shape too, so a colour-blind child can still
// see the pattern (Years 1-3 review, 4 Dec 2026: was A B C D and the words red blue green yellow).
const SETS = [
  ['▲', '●', '■', '★'],
  ['🐱', '🐶', '🐟', '🐦'],
  ['🟥', '🔷', '💚', '🟡'],
];
const SPOKEN_TOKEN: Record<string, string> = {
  '▲': 'triangle', '●': 'circle', '■': 'square', '★': 'star',
  '🐱': 'cat', '🐶': 'dog', '🐟': 'fish', '🐦': 'bird',
  '🟥': 'red', '🔷': 'blue', '💚': 'green', '🟡': 'yellow',
};
const sp = (t: string) => SPOKEN_TOKEN[t] ?? t;

/** The unit's token numbers, padded with zeros to 4 (the params). */
const unitOf = (set: number, L: number, u: number[]) => u.slice(0, L).map((i) => SETS[set][i]);

/** A unit of 2 to 4 tokens that is not itself a shorter pattern repeated (A B A B is just A B). */
function goodUnit(set: number, L: number, u: number[]): boolean {
  if (!isInt(set, 0, 2) || !isInt(L, 2, 4) || u.length !== 4) return false;
  if (u.some((x, i) => !isInt(x, 0, 3) || (i >= L && x !== 0))) return false;
  for (let d = 1; d < L; d++) if (L % d === 0 && u.slice(0, L).every((x, i) => x === u[i % d])) return false;
  return true;
}

const rollUnit = (r: () => number) => {
  for (;;) {
    const set = int(r, 0, 2);
    const L = int(r, 2, 4);
    const u = [0, 1, 2, 3].map((i) => (i < L ? int(r, 0, 3) : 0));
    if (goodUnit(set, L, u)) return [set, L, ...u];
  }
};

/** The shown run: the unit over and over, n items long. */
const run = (unit: string[], n: number) => Array.from({ length: n }, (_, i) => unit[i % unit.length]);
const goodRun = (L: number, n: number, max: number) => isInt(n, 2 * L, max);

function nextFamily(key: string, ahead: boolean): Family {
  const size = ahead ? 10 : 9;
  return oneKey(
    key,
    ahead ? 'A pattern 2 or 3 on from the end (▲ ● ● ▲ ● ● ▲ ● then 2 on)' : 'What comes next in a repeating pattern (▲ ● ● ▲ ● ● ▲ ●)',
    REP_TAGS,
    size,
    (_k, r) => {
      for (;;) {
        const [set, L, ...u] = rollUnit(r);
        const n = int(r, 2 * L, ahead ? 9 : 10);
        const k = ahead ? int(r, 2, 3) : 1;
        return ahead ? [set, L, ...u, n, k, ...rollPick(r)] : [set, L, ...u, n, ...rollPick(r)];
      }
    },
    (_k, params) => {
      const [set, L] = params;
      const u = params.slice(2, 6);
      const n = params[6];
      const k = ahead ? params[7] : 1;
      const slot = params[size - 2];
      const salt = params[size - 1];
      if (!goodUnit(set, L, u) || !goodRun(L, n, ahead ? 9 : 10) || !isInt(k, ahead ? 2 : 1, ahead ? 3 : 1) || !goodPick(slot, salt)) return null;
      const unit = unitOf(set, L, u);
      const shown = run(unit, n);
      const at = (i: number) => unit[((i % L) + L) % L];
      const right = at(n - 1 + k);
      const tokens = SETS[set];
      const named: Record<string, string> = {
        'repeated the last one': shown[n - 1],
        [k === 1 ? 'skipped one' : 'counted one too far']: at(n + k),
        [k === 1 ? 'went back one' : 'counted one too short']: at(n - 2 + k),
        'started the pattern again': unit[0],
      };
      tokens.filter((t) => !unit.includes(t)).forEach((t, i) => (named[`used one not in the pattern${i ? ' (2)' : ''}`] = t));
      const skipBoxes = Array.from({ length: k - 1 }, () => '□');
      const prompt = k === 1 ? 'What comes next?' : `Keep going. What is the ${k === 2 ? '2nd' : '3rd'} one after the end?`;
      return tap(
        pick(
          {
            parts: [...shown, ...skipBoxes, '?'],
            spoken: `${shown.map(sp).join(', ')}. ${k === 1 ? 'What comes next?' : `Keep going. What is the ${k === 2 ? 'second' : 'third'} one after the end?`}`,
            fact: `${right} comes ${k === 1 ? 'next' : `${k === 2 ? '2nd' : '3rd'} after the end`}`,
          },
          right,
          named,
          { slot, salt },
        ),
        prompt,
      );
    },
  );
}

const repUnit = oneKey(
  'rep2:unit',
  'Which part repeats (▲ ● ● ▲ ● ● ▲ ● ●: ▲ ● ●)',
  REP_TAGS,
  9,
  (_k, r) => {
    for (;;) {
      const [set, L, ...u] = rollUnit(r);
      const reps = int(r, 2, 3);
      if (reps * L <= 11) return [set, L, ...u, reps, ...rollPick(r)];
    }
  },
  (_k, params) => {
    const [set, L] = params;
    const u = params.slice(2, 6);
    const reps = params[6];
    const [slot, salt] = params.slice(7);
    if (!goodUnit(set, L, u) || !isInt(reps, 2, 3) || reps * L > 11 || !goodPick(slot, salt)) return null;
    const unit = unitOf(set, L, u);
    const shown = run(unit, reps * L);
    const tokens = SETS[set];
    const label = (xs: string[]) => xs.join(' ');
    const rotations = new Set(unit.map((_, i) => label([...unit.slice(i), ...unit.slice(0, i)])));
    const swapLast = [...unit.slice(0, L - 1), tokens[(tokens.indexOf(unit[L - 1]) + 1) % 4]];
    const swapFirst = [tokens[(tokens.indexOf(unit[0]) + 1) % 4], ...unit.slice(1)];
    const candidates: Record<string, string[]> = {
      'stopped too soon': unit.slice(0, L - 1),
      'went on too long': shown.slice(0, L + 1),
      'changed the last one': swapLast,
      'changed the first one': swapFirst,
    };
    const named: Record<string, string> = {};
    for (const [name, c] of Object.entries(candidates)) {
      const l = label(c);
      const isPeriod = c.length > 0 && shown.every((t, i) => t === c[i % c.length]);
      if (isPeriod || rotations.has(l)) continue;
      named[name] = l;
    }
    return tap(
      pick(
        { parts: [...shown, '?'], spoken: `${shown.map(sp).join(', ')}. Which part repeats?`, fact: `${label(unit)} repeats` },
        label(unit),
        named,
        { slot, salt },
      ),
      'Which part repeats?',
    );
  },
);

const repFamilies = [nextFamily('rep2:next', false), nextFamily('rep2:ahead', true), repUnit];

// ---------------------------------------------------------------- the lot

export const Y2_NUMBER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...add3Families, ...tensFamilies, ...n120Families, ...cmpFamilies, ...sayFamilies, ...oddFamilies, ...missFamilies, ...storyFamilies, ...repFamilies].map((f) => [f.keys[0], f]),
);

export const Y2_NUMBER_SKILL_KEYS: Record<string, readonly string[]> = {
  'add-three': ['add32:pair10', 'add32:small'],
  'add-tens-ones': ['tens2:add-tens', 'tens2:sub-tens', 'tens2:ones'],
  'numbers-120': ['num2:hundred-plus', 'num2:parts', 'num2:next'],
  'compare-120': ['cmp2:biggest', 'cmp2:smallest', 'cmp2:truefalse'],
  'say-numbers': ['say2:tap', 'say2:hundred'],
  'odd-even-120': ['odd2:which', 'odd2:tap-even'],
  'missing-20': ['miss2:add', 'miss2:sub', 'miss2:div'],
  'story-20': ['story2:one-step', 'story2:two-step'],
  'repeat-pattern': ['rep2:next', 'rep2:ahead', 'rep2:unit'],
};

/** The two-step story gets 12 seconds. */
export const Y2_NUMBER_SLOW_KEYS: string[] = ['story2:two-step'];

export const Y2_NUMBER_LADDER: Y6Row[] = [
  { id: 'add-three', label: 'Adding three small numbers', tiny: 'Add three numbers', stage: 'place-value', after: 'dbl-half-20', tags: ADD3_TAGS, year: 2 },
  { id: 'add-tens-ones', label: 'Adding and taking away tens or ones, to 100', tiny: 'Add tens or ones', stage: 'place-value', after: 'count-on', tags: TENS_TAGS, year: 2 },
  { id: 'numbers-120', label: 'Numbers past 100', tiny: 'Numbers past 100', stage: 'place-value', after: 'add-tens-ones', tags: N120_TAGS, year: 2 },
  { id: 'compare-120', label: 'Bigger, smaller, true or false to 120', tiny: 'Bigger or smaller', stage: 'place-value', after: 'numbers-120', tags: CMP_TAGS, year: 2 },
  { id: 'say-numbers', label: 'Numbers that sound alike', tiny: 'Sound-alike numbers', stage: 'place-value', after: 'compare-120', tags: SAY_TAGS, year: 2 },
  { id: 'odd-even-120', label: 'Odd and even to 120', tiny: 'Odd and even', stage: 'place-value', after: 'say-numbers', tags: ODD_TAGS, year: 2 },
  { id: 'missing-20', label: 'Missing numbers to 20', tiny: 'Missing numbers', stage: 'algebra', after: 'odd-even-120', tags: MISS_TAGS, year: 2 },
  { id: 'story-20', label: 'Short story sums', tiny: 'Story sums', stage: 'algebra', after: 'missing-20', tags: STORY_TAGS, year: 2 },
  { id: 'repeat-pattern', label: 'Repeating patterns', tiny: 'Repeating patterns', stage: 'algebra', after: 'story-20', tags: REP_TAGS, year: 2 },
];
