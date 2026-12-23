/**
 * Year 3 ladder skills: Number (docs/plans/ladder-y3/PLAN.md, James's picks 4 Dec 2026). Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says. James: easy, tidy, small numbers; no carrying or borrowing anywhere.
 *
 * Types:
 *   place-1000      pv3:worth  pv3:make  pv3:split
 *   compare-1000    cmp3:biggest  cmp3:smallest  cmp3:true
 *   count-10-100    cnt3:more  cnt3:less  cnt3:next
 *   odd-even-1000   oe3:even  oe3:odd  oe3:next
 *   facts-hundreds  fh3:add  fh3:take  fh3:missing  fh3:cross
 *   add-sub-1000    as3:ones  as3:tens  as3:hundreds  as3:two
 *   missing-y3      miss3:add  miss3:take  miss3:times  miss3:true
 *   count-back-y3   back3:twos  back3:threes
 *   pattern-y3      pat3:up  pat3:down  pat3:gap
 *   estimate-y3     est3:add  est3:take
 */
import { int, isInt, type Family } from '../banded';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const plain = (n: number) => String(n);
const dig = (n: number, unit: number) => Math.floor(n / unit) % 10;
const digitsOf = (n: number) => String(n).split('').map(Number);
const pickFrom = <T>(r: () => number, list: readonly T[]): T => list[int(r, 0, list.length - 1)];
const seqParts = (shown: number[]) => [...shown.map((n) => `${n},`), '?'];
const seqSpoken = (shown: number[]) => `${shown.join(', ')}, what comes next?`;

// ---------------------------------------------------------------- place-1000: hundreds, tens and ones

const PV_TAGS = ['MS.Y3.NUM.NS.P1', 'MS.Y3.NUM.NS.P3'];

/** A 3-digit number and the hundreds (0) or tens (1) digit, which is not 0 and is the only one of its kind. */
const goodWorth = (n: number, pos: number) => {
  if (!isInt(n, 100, 999) || !isInt(pos, 0, 1)) return false;
  const ds = digitsOf(n);
  return ds[pos] >= 1 && ds.filter((d) => d === ds[pos]).length === 1;
};
const noZero = (n: number) => isInt(n, 111, 999) && !digitsOf(n).includes(0);
/** 608, 450, 720: one of the tens or ones is 0 and the other isn't. */
const twoParts = (n: number) => isInt(n, 100, 999) && (dig(n, 10) === 0) !== (dig(n, 1) === 0);

const pvFamilies = [
  oneKey(
    'pv3:worth',
    'What a digit is worth (in 472, the 7 is worth ?)',
    PV_TAGS,
    2,
    (_k, r) => [int(r, 100, 999), int(r, 0, 1)],
    (_k, [n, pos]) => {
      if (!goodWorth(n, pos)) return null;
      const d = digitsOf(n)[pos];
      const answer = d * 10 ** (2 - pos);
      return withMistakes(
        { parts: ['In', `${n},`, 'the', String(d), 'is worth', '?'], spoken: `In ${n}, the ${d} is worth what?`, answer, fact: `In ${n}, the ${d} is worth ${answer}` },
        { 'gave the digit': d, 'one place too small': answer / 10, 'one place too big': answer * 10, 'counted the places from the wrong end': d * 10 ** pos, 'gave the whole number': n },
      );
    },
  ),
  oneKey('pv3:make', 'Putting a number together (300 + 40 + 6 = ?)', PV_TAGS, 1, (_k, r) => [int(r, 111, 999)], (_k, [n]) => {
    if (!noZero(n)) return null;
    const [h, t, o] = digitsOf(n);
    return withMistakes(
      { parts: [plain(h * 100), '+', plain(t * 10), '+', plain(o), '=', '?'], spoken: `${h * 100} plus ${t * 10} plus ${o} equals what?`, answer: n, fact: `${h * 100} + ${t * 10} + ${o} = ${n}` },
      { 'added the digits': h + t + o, 'swapped the tens and ones': h * 100 + o * 10 + t, 'read it backwards': o * 100 + t * 10 + h, 'left out the ones': h * 100 + t * 10 },
    );
  }),
  oneKey('pv3:split', 'Splitting a number (608 = 600 + ?)', PV_TAGS, 1, (_k, r) => [int(r, 100, 999)], (_k, [n]) => {
    if (!twoParts(n)) return null;
    const h = Math.floor(n / 100) * 100;
    const answer = n - h;
    const d = Number(String(answer)[0]);
    return withMistakes(
      { parts: [plain(n), '=', plain(h), '+', '?'], spoken: `${n} equals ${h} plus what?`, answer, fact: `${n} = ${h} + ${answer}` },
      { 'gave the digit only': d, 'one place too small': answer / 10, 'one place too big': answer * 10, 'gave the whole number': n, 'added instead': n + h },
    );
  }),
];

// ---------------------------------------------------------------- compare-1000: biggest, smallest, and < > true

const CMP_TAGS = ['MS.Y3.NUM.NS.P2', 'MS.Y3.ALG.ER.P1'];

/** Three different digits, none 0: the biggest number they make, or the smallest. */
const goodBig = (biggest: boolean, R: number) => {
  if (!noZero(R)) return false;
  const ds = digitsOf(R);
  if (new Set(ds).size !== 3) return false;
  const sorted = [...ds].sort((a, b) => (biggest ? b - a : a - b)).join('');
  return String(R) === sorted;
};

function bigSlips(R: number): Record<string, string> {
  const [a, b, c] = digitsOf(R);
  const out: Record<string, string> = {
    'swapped the first two digits': `${b}${a}${c}`,
    'swapped the last two digits': `${a}${c}${b}`,
    'read the digits backwards': `${c}${b}${a}`,
    'went by the last digit': `${b}${c}${a}`,
    'went by the middle digit': `${c}${a}${b}`,
  };
  return out;
}

function bigFamily(key: string, biggest: boolean): Family {
  const word = biggest ? 'biggest' : 'smallest';
  return oneKey(
    key,
    `The ${word} of four numbers (403, 430, 340, 304)`,
    CMP_TAGS,
    3,
    (_k, r) => {
      const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const ds = Array.from({ length: 3 }, () => pool.splice(int(r, 0, pool.length - 1), 1)[0]).sort((a, b) => (biggest ? b - a : a - b));
      return [Number(ds.join('')), ...rollPick(r)];
    },
    (_k, [R, slot, salt]) => {
      if (!goodBig(biggest, R) || !goodPick(slot, salt)) return null;
      const made = pick({ parts: [biggest ? 'Biggest' : 'Smallest', '=', '?'], spoken: `Which of these numbers is the ${word}?`, fact: `${R} is the ${word}` }, String(R), bigSlips(R), { slot, salt });
      return made ? { ...made, prompt: `Which is ${word}?` } : null;
    },
  );
}

/** Two 3-digit numbers with the same hundreds, a below b: 313 and 330. */
const goodPair = (a: number, b: number) => isInt(a, 100, 999) && isInt(b, 100, 999) && a < b && Math.floor(a / 100) === Math.floor(b / 100);

const cmpFamilies = [
  bigFamily('cmp3:biggest', true),
  bigFamily('cmp3:smallest', false),
  oneKey(
    'cmp3:true',
    'Which one is true? (313 < 330, 313 > 330 ...)',
    CMP_TAGS,
    4,
    (_k, r) => {
      for (;;) {
        const h = int(r, 1, 9) * 100;
        const a = h + int(r, 0, 99);
        const b = h + int(r, 0, 99);
        if (goodPair(Math.min(a, b), Math.max(a, b))) return [Math.min(a, b), Math.max(a, b), ...rollPick(r)];
      }
    },
    (_k, [a, b, slot, salt]) => {
      if (!goodPair(a, b) || !goodPick(slot, salt)) return null;
      // Which way round the right one is written comes from the salt, so both < and > come up.
      const right = salt % 2 ? `${b} > ${a}` : `${a} < ${b}`;
      const named: Record<string, string> = salt % 2
        ? { 'the sign the wrong way': `${b} < ${a}`, 'thought they were equal': `${b} = ${a}`, 'the numbers swapped': `${a} > ${b}`, 'read the sign backwards': `${a} = ${b}` }
        : { 'the sign the wrong way': `${a} > ${b}`, 'thought they were equal': `${a} = ${b}`, 'the numbers swapped': `${b} < ${a}`, 'read the sign backwards': `${b} = ${a}` };
      const made = pick({ parts: ['Which', 'is', 'true?'], spoken: 'Which one is true?', fact: `${right} is true` }, right, named, { slot, salt });
      return made ? { ...made, prompt: 'Which one is true?' } : null;
    },
  ),
];

// ---------------------------------------------------------------- count-10-100: 10s and 100s from any number, no crossing

const CNT_TAGS = ['MS.Y3.NUM.NS.P8'];
/** Only one digit changes: going up it is never a 9, going down never a 0. */
const stepOk = (n: number, step: number, up: boolean) => (step === 10 || step === 100) && isInt(n, 100, 999) && (up ? dig(n, step) <= 8 : dig(n, step) >= (step === 100 ? 2 : 1));
const stepNames = (n: number, step: number, up: boolean): Named => {
  const sign = up ? 1 : -1;
  return { 'went the wrong way': n - sign * step, 'changed the wrong place': n + sign * (step === 10 ? 100 : 10), 'changed the ones': n + sign, 'left the number as it was': n, 'jumped twice': n + sign * 2 * step };
};
const rollStep = (_k: string, r: () => number) => [int(r, 100, 999), pickFrom(r, [10, 100])];
/** a, a ± step, a ± 2 step, a ± 3 step: the changing digit stays 0 to 9 (and the hundreds stays at least 1). */
const seqOk = (a: number, step: number, up: boolean) => {
  if ((step !== 10 && step !== 100) || !isInt(a, 100, 999)) return false;
  const d = dig(a, step);
  return up ? d + 3 <= 9 : d - 3 >= (step === 100 ? 1 : 0);
};

const cntFamilies = [
  oneKey('cnt3:more', 'Adding 10 or 100 (347 + 10)', CNT_TAGS, 2, rollStep, (_k, [n, step]) => {
    if (!stepOk(n, step, true)) return null;
    return withMistakes({ parts: [plain(n), '+', plain(step), '=', '?'], spoken: `${n} plus ${step} equals what?`, answer: n + step, fact: `${n} + ${step} = ${n + step}` }, stepNames(n, step, true));
  }),
  oneKey('cnt3:less', 'Taking away 10 or 100 (100 less than 562)', CNT_TAGS, 2, rollStep, (_k, [n, step]) => {
    if (!stepOk(n, step, false)) return null;
    return withMistakes({ parts: [plain(step), 'less than', plain(n), '=', '?'], spoken: `What is ${step} less than ${n}?`, answer: n - step, fact: `${step} less than ${n} is ${n - step}` }, stepNames(n, step, false));
  }),
  oneKey(
    'cnt3:next',
    'Counting on or back in 10s or 100s (235, 245, 255, ?)',
    CNT_TAGS,
    3,
    (_k, r) => [int(r, 100, 999), pickFrom(r, [10, 100]), int(r, 0, 1)],
    (_k, [a, step, dir]) => {
      if (!isInt(dir, 0, 1) || !seqOk(a, step, dir === 0)) return null;
      const sign = dir === 0 ? 1 : -1;
      const seq = [0, 1, 2, 3].map((i) => a + sign * step * i);
      const last = seq[2];
      return withMistakes(
        { parts: seqParts(seq.slice(0, 3)), prompt: 'What comes next?', spoken: seqSpoken(seq.slice(0, 3)), answer: seq[3], fact: seq.join(', ') },
        { 'repeated the last number': last, 'went backwards': last - sign * step, 'changed the wrong place': last + sign * (step === 10 ? 100 : 10), 'changed the ones': last + sign, 'skipped one': last + sign * 2 * step },
      );
    },
  ),
];

// ---------------------------------------------------------------- odd-even-1000: look at the last digit

const OE_TAGS = ['MS.Y3.NUM.NS.K9'];
const isEven = (n: number) => n % 2 === 0;

/** Which of four numbers is even (or odd)? The other three end in digits of the other kind. Numbers 100 to 999. */
function oddEvenFamily(key: string, even: boolean): Family {
  const word = even ? 'even' : 'odd';
  return oneKey(
    key,
    `Which number is ${word}? (135, 278, 403, 999)`,
    OE_TAGS,
    5,
    (_k, r) => {
      for (;;) {
        const R = int(r, 100, 999);
        const w1 = int(r, 100, 999);
        const w2 = int(r, 100, 999);
        if (isEven(R) === even && isEven(w1) !== even && isEven(w2) !== even && new Set([R, w1, w2]).size === 3) return [R, w1, w2, ...rollPick(r)];
      }
    },
    (_k, [R, w1, w2, slot, salt]) => {
      const ok = [R, w1, w2].every((n) => isInt(n, 100, 999)) && isEven(R) === even && isEven(w1) !== even && isEven(w2) !== even && new Set([R, w1, w2]).size === 3;
      if (!ok || !goodPick(slot, salt)) return null;
      const [x, y, z] = digitsOf(R);
      const named: Record<string, string> = { 'a number of the wrong kind': String(w1), 'another number of the wrong kind': String(w2), 'one next to the answer': String(R + 1 <= 999 ? R + 1 : R - 1) };
      // Looked at the first digit, not the last: the right number with its first and last digits swapped.
      if (z > 0 && isEven(x) !== even) named['looked at the first digit'] = `${z}${y}${x}`;
      const made = pick({ parts: [even ? 'Even' : 'Odd', '=', '?'], spoken: `Which number is ${word}?`, fact: `${R} is ${word}` }, String(R), named, { slot, salt });
      return made ? { ...made, prompt: `Which number is ${word}?` } : null;
    },
  );
}

const oeFamilies = [
  oddEvenFamily('oe3:even', true),
  oddEvenFamily('oe3:odd', false),
  oneKey('oe3:next', 'The next even or odd number (the next even number after 586)', OE_TAGS, 2, (_k, r) => [int(r, 100, 996), int(r, 0, 1)], (_k, [n, even]) => {
    if (!isInt(n, 100, 996) || !isInt(even, 0, 1)) return null;
    // The next even number after an even one (586 → 588), or the next odd after an odd one: two on, not one.
    if (isEven(n) !== (even === 1)) return null;
    const word = even ? 'even' : 'odd';
    const answer = n + 2;
    return withMistakes(
      { parts: ['The', 'next', word, 'number', 'after', plain(n), 'is', '?'], spoken: `What is the next ${word} number after ${n}?`, answer, fact: `The next ${word} number after ${n} is ${answer}` },
      { 'gave the next number': n + 1, 'gave the number': n, 'went back': n - 2, 'jumped too far': n + 4, 'added 10': n + 10 },
    );
  }),
];

// ---------------------------------------------------------------- facts-hundreds: 7 + 2 = 9, so 700 + 200 = 900

const FH_TAGS = ['MS.Y3.NUM.OP.K1'];
const unitOk = (u: number) => u === 10 || u === 100;

const fhFamilies = [
  oneKey('fh3:add', 'Adding tens or hundreds (700 + 200, 30 + 50)', FH_TAGS, 3, (_k, r) => [pickFrom(r, [10, 100]), int(r, 1, 8), int(r, 1, 8)], (_k, [u, a, b]) => {
    if (!unitOk(u) || !isInt(a, 1, 8) || !isInt(b, 1, 8) || a + b > 9) return null;
    const answer = (a + b) * u;
    return withMistakes(
      { parts: [plain(a * u), '+', plain(b * u), '=', '?'], spoken: `${a * u} plus ${b * u} equals what?`, answer, fact: `${a * u} + ${b * u} = ${answer}` },
      { 'added the digits only': a + b, 'one zero too many': answer * 10, 'one zero too few': answer / 10, 'one lot too many': answer + u, 'one lot too few': answer - u },
    );
  }),
  oneKey('fh3:take', 'Taking away tens or hundreds (900 − 300, 90 − 40)', FH_TAGS, 3, (_k, r) => [pickFrom(r, [10, 100]), int(r, 2, 9), int(r, 1, 8)], (_k, [u, a, b]) => {
    if (!unitOk(u) || !isInt(a, 2, 9) || !isInt(b, 1, 8) || b >= a) return null;
    const answer = (a - b) * u;
    return withMistakes(
      { parts: [plain(a * u), '−', plain(b * u), '=', '?'], spoken: `${a * u} take away ${b * u} equals what?`, answer, fact: `${a * u} − ${b * u} = ${answer}` },
      { 'took away the digits only': a - b, 'added instead': (a + b) * u, 'one zero too many': answer * 10, 'one zero too few': answer / 10, 'one lot too many': answer + u, 'one lot too few': answer - u },
    );
  }),
  oneKey('fh3:missing', 'A missing ten or hundred (500 + ? = 800)', FH_TAGS, 3, (_k, r) => [pickFrom(r, [10, 100]), int(r, 1, 8), int(r, 2, 9)], (_k, [u, a, c]) => {
    if (!unitOk(u) || !isInt(a, 1, 8) || !isInt(c, 2, 9) || a >= c) return null;
    const answer = (c - a) * u;
    return withMistakes(
      { parts: [plain(a * u), '+', '?', '=', plain(c * u)], spoken: `${a * u} plus what equals ${c * u}?`, answer, fact: `${a * u} + ${answer} = ${c * u}` },
      { 'gave the total': c * u, 'added the two numbers': (a + c) * u, 'gave the digit only': c - a, 'one zero too many': answer * 10, 'one lot too many': answer + u, 'one lot too few': answer - u },
    );
  }),
  oneKey('fh3:cross', 'Tens past 100 (60 + 70 = 130)', FH_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, b]) => {
    if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || a + b <= 10) return null;
    const answer = (a + b) * 10;
    return withMistakes(
      { parts: [plain(a * 10), '+', plain(b * 10), '=', '?'], spoken: `${a * 10} plus ${b * 10} equals what?`, answer, fact: `${a * 10} + ${b * 10} = ${answer}` },
      { 'added the digits only': a + b, 'forgot the hundred': answer - 100, 'wrote the ones as hundreds': (a + b) * 100, 'one ten too many': answer + 10, 'one ten too few': answer - 10 },
    );
  }),
];

// ---------------------------------------------------------------- add-sub-1000: one place at a time, no carrying

const AS_TAGS = ['MS.Y3.NUM.OP.P2'];

const asFamilies = [
  oneKey('as3:ones', 'Adding ones (329 + 3)', AS_TAGS, 2, (_k, r) => [int(r, 101, 998), int(r, 1, 8)], (_k, [n, k]) => {
    if (!isInt(n, 101, 998) || !isInt(k, 1, 8) || dig(n, 1) + k > 9) return null;
    const answer = n + k;
    return withMistakes(
      { parts: [plain(n), '+', plain(k), '=', '?'], spoken: `${n} plus ${k} equals what?`, answer, fact: `${n} + ${k} = ${answer}` },
      { 'added to the tens': n + 10 * k, 'added to the hundreds': n + 100 * k, 'one too many': answer + 1, 'one too few': answer - 1, 'took away instead': n - k },
    );
  }),
  oneKey('as3:tens', 'Adding or taking away tens (329 + 60, 548 − 20)', AS_TAGS, 3, (_k, r) => [int(r, 100, 999), int(r, 1, 8), int(r, 0, 1)], (_k, [n, k, take]) => {
    if (!isInt(n, 100, 999) || !isInt(k, 1, 8) || !isInt(take, 0, 1)) return null;
    const t = dig(n, 10);
    if (take ? t < k : t + k > 9) return null;
    const sign = take ? -1 : 1;
    const answer = n + sign * 10 * k;
    return withMistakes(
      { parts: [plain(n), take ? '−' : '+', plain(10 * k), '=', '?'], spoken: `${n} ${take ? 'take away' : 'plus'} ${10 * k} equals what?`, answer, fact: `${n} ${take ? '−' : '+'} ${10 * k} = ${answer}` },
      { 'changed the ones': n + sign * k, 'changed the hundreds': n + sign * 100 * k, 'went the wrong way': n - sign * 10 * k, 'one ten too many': answer + sign * 10, 'one ten too few': answer - sign * 10 },
    );
  }),
  oneKey('as3:hundreds', 'Adding or taking away hundreds (548 − 200, 329 + 300)', AS_TAGS, 3, (_k, r) => [int(r, 100, 999), int(r, 1, 8), int(r, 0, 1)], (_k, [n, k, take]) => {
    if (!isInt(n, 100, 999) || !isInt(k, 1, 8) || !isInt(take, 0, 1)) return null;
    const h = dig(n, 100);
    if (take ? h <= k : h + k > 9) return null;
    const sign = take ? -1 : 1;
    const answer = n + sign * 100 * k;
    return withMistakes(
      { parts: [plain(n), take ? '−' : '+', plain(100 * k), '=', '?'], spoken: `${n} ${take ? 'take away' : 'plus'} ${100 * k} equals what?`, answer, fact: `${n} ${take ? '−' : '+'} ${100 * k} = ${answer}` },
      { 'changed the tens': n + sign * 10 * k, 'changed the ones': n + sign * k, 'went the wrong way': n - sign * 100 * k, 'one hundred too many': answer + sign * 100, 'one hundred too few': answer - sign * 100 },
    );
  }),
  oneKey('as3:two', 'Adding a 2-digit number, no carrying (132 + 45)', AS_TAGS, 2, (_k, r) => [int(r, 101, 988), int(r, 11, 88)], (_k, [n, m]) => {
    if (!isInt(n, 101, 988) || !isInt(m, 11, 88) || m % 10 === 0 || dig(n, 1) + dig(m, 1) > 9 || dig(n, 10) + dig(m, 10) > 9) return null;
    const answer = n + m;
    const t = Math.floor(m / 10), o = m % 10;
    return withMistakes(
      { parts: [plain(n), '+', plain(m), '=', '?'], spoken: `${n} plus ${m} equals what?`, answer, fact: `${n} + ${m} = ${answer}` },
      { 'added the tens only': n + 10 * t, 'added the ones only': n + o, 'added the tens to the hundreds': n + 100 * t + o, 'one ten too many': answer + 10, 'one too many': answer + 1 },
    );
  }),
];

// ---------------------------------------------------------------- missing-y3: missing numbers and true or false, small numbers

const MISS_TAGS = ['MS.Y3.ALG.ER.P2'];
const TABLES = [2, 3, 4, 5, 10];

const missFamilies = [
  oneKey('miss3:add', 'Missing number in an adding fact (8 + ? = 15)', MISS_TAGS, 3, (_k, r) => [int(r, 2, 9), int(r, 2, 9), int(r, 0, 1)], (_k, [a, b, flip]) => {
    if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || !isInt(flip, 0, 1)) return null;
    const c = a + b;
    const parts = flip ? ['?', '+', plain(a), '=', plain(c)] : [plain(a), '+', '?', '=', plain(c)];
    return withMistakes(
      { parts, spoken: flip ? `What plus ${a} equals ${c}?` : `${a} plus what equals ${c}?`, answer: b, fact: `${a} + ${b} = ${c}` },
      { 'gave the total': c, 'added the two numbers': a + c, 'gave the number in the sum': a === b ? a + 2 : a, 'one too many': b + 1, 'one too few': b - 1 },
    );
  }),
  oneKey('miss3:take', 'Missing number in a take-away fact (? − 4 = 9, 15 − ? = 8)', MISS_TAGS, 3, (_k, r) => [int(r, 2, 9), int(r, 2, 9), int(r, 0, 1)], (_k, [a, b, front]) => {
    if (!isInt(a, 2, 9) || !isInt(b, 2, 9) || !isInt(front, 0, 1)) return null;
    // a + b = c: "? − a = b" (answer c) or "c − ? = b" (answer a).
    const c = a + b;
    const answer = front ? c : a;
    const parts = front ? ['?', '−', plain(a), '=', plain(b)] : [plain(c), '−', '?', '=', plain(b)];
    return withMistakes(
      { parts, spoken: front ? `What take away ${a} equals ${b}?` : `${c} take away what equals ${b}?`, answer, fact: `${c} − ${a} = ${b}` },
      front
        ? { 'took away instead': Math.abs(b - a), 'gave a number in the sum': b, 'one too many': c + 1, 'one too few': c - 1, 'gave the other number': a }
        : { 'gave the answer of the sum': b, 'added the two numbers': c + b, 'one too many': a + 1, 'one too few': a - 1, 'gave the start number': c },
    );
  }),
  oneKey('miss3:times', 'Missing number in a times fact (? × 5 = 20)', MISS_TAGS, 3, (_k, r) => [pickFrom(r, [2, 5, 10]), int(r, 2, 10), int(r, 0, 1)], (_k, [t, n, flip]) => {
    if (!TABLES.includes(t) || !isInt(n, 2, 10) || !isInt(flip, 0, 1) || n === t) return null;
    const c = t * n;
    const parts = flip ? [plain(t), '×', '?', '=', plain(c)] : ['?', '×', plain(t), '=', plain(c)];
    return withMistakes(
      { parts, spoken: flip ? `${t} times what equals ${c}?` : `What times ${t} equals ${c}?`, answer: n, fact: `${n} × ${t} = ${c}` },
      { 'gave the total': c, 'took away instead': c - t, 'gave the table': t, 'one too many': n + 1, 'one too few': n - 1 },
    );
  }),
  oneKey(
    'miss3:true',
    'Which fact is true? (? = 12: 7 + 5, 7 + 6, 8 + 5 ...)',
    MISS_TAGS,
    5,
    (_k, r) => {
      // Times facts are asked from the 5 times table only (3s and 4s are taught later). Older ones still rebuild.
      const other = pickFrom(r, [3, 4, 6, 7, 8, 9]);
      if (int(r, 0, 1) === 0) return [0, ...(int(r, 0, 1) ? [5, other] : [other, 5]), ...rollPick(r)];
      return [1, int(r, 3, 9), int(r, 3, 9), ...rollPick(r)];
    },
    (_k, [kind, a, b, slot, salt]) => {
      if (!isInt(kind, 0, 1) || !isInt(a, 3, 9) || !isInt(b, 3, 9) || a === b || !goodPick(slot, salt)) return null;
      if (kind === 0 && a * b > 50) return null; // times facts from the tables pupils have by now (2s to 5s and 10s)
      if (kind === 0 && ![a, b].some((x) => [3, 4, 5].includes(x))) return null;
      const op = kind === 0 ? '×' : '+';
      const text = (x: number, y: number) => `${x} ${op} ${y}`;
      const total = kind === 0 ? a * b : a + b;
      const named: Record<string, string> = {
        [kind === 0 ? 'one lot of the second number too many' : 'one too many on the first number']: text(a + 1, b),
        [kind === 0 ? 'one lot of the second number too few' : 'one too few on the first number']: text(a - 1, b),
        [kind === 0 ? 'one lot of the first number too many' : 'one too many on the second number']: text(a, b + 1),
        [kind === 0 ? 'one lot of the first number too few' : 'one too few on the second number']: text(a, b - 1),
      };
      const made = pick({ parts: ['?', '=', plain(total)], spoken: `Which one equals ${total}?`, fact: `${text(a, b)} = ${total}` }, text(a, b), named, { slot, salt });
      return made ? { ...made, prompt: `Which one makes ${total}?` } : null;
    },
  ),
];

// ---------------------------------------------------------------- count-back-y3: back in 2s and 3s (James: "just 2s and threes")

const BACK_TAGS = ['MS.Y3.NUM.NS.P7'];
/** From a multiple of the step, three numbers going down; the next one is 0 or more. */
const backOk = (step: number, a: number) => (step === 2 || step === 3) && a % step === 0 && isInt(a, 3 * step, step === 2 ? 40 : 36);

function backFamily(key: string, step: number): Family {
  const word = step === 2 ? 'twos' : 'threes';
  return oneKey(key, `Counting back in ${word} (${step === 2 ? '20, 18, 16, ?' : '27, 24, 21, ?'})`, BACK_TAGS, 1, (_k, r) => [step * int(r, 3, step === 2 ? 20 : 12)], (_k, [a]) => {
    if (!backOk(step, a)) return null;
    const shown = [a, a - step, a - 2 * step];
    const last = shown[2];
    return withMistakes(
      { parts: seqParts(shown), prompt: 'What comes next?', spoken: seqSpoken(shown), answer: last - step, fact: `${shown.join(', ')}, ${last - step}` },
      { 'repeated the last number': last, 'counted up instead': last + step, 'took away 1': last - 1, 'jumped twice': last - 2 * step, 'counted in the wrong size': last - (step === 2 ? 3 : 2) },
    );
  });
}

const backFamilies = [backFamily('back3:twos', 2), backFamily('back3:threes', 3)];

// ---------------------------------------------------------------- pattern-y3: number patterns that go up and down in 2s, 3s, 5s or 10s (James, 23 Dec 2026: 2s or more; 1s are Year 1 work)

const PAT_TAGS = ['MS.Y3.ALG.ER.P3'];
/** The sizes asked now. A question in 1s from before the change is still marked. */
const PAT_STEPS = [2, 3, 5, 10];
/** Where a pattern can start going up, so its fourth number is 100 or less. */
const patUp = (r: () => number) => { const step = PAT_STEPS[int(r, 0, PAT_STEPS.length - 1)]; return [int(r, 1, 100 - 4 * step), step]; };
const patOk = (start: number, step: number, up: boolean) => (step === 1 || PAT_STEPS.includes(step)) && (up ? isInt(start, 1, 100 - 4 * step) : isInt(start, 4 * step + 1, 100));

const patFamilies = [
  oneKey('pat3:up', 'A pattern that goes up in 2s, 3s, 5s or 10s (37, 39, 41, ?)', PAT_TAGS, 2, (_k, r) => patUp(r), (_k, [s, step]) => {
    if (!patOk(s, step, true)) return null;
    const shown = [s, s + step, s + 2 * step];
    const last = shown[2];
    return withMistakes(
      { parts: seqParts(shown), prompt: 'What comes next?', spoken: seqSpoken(shown), answer: last + step, fact: `${shown.join(', ')}, ${last + step}` },
      { 'repeated the last number': last, 'went back': last - step, 'jumped twice': last + 2 * step, 'added 10': last + 10, 'counted in the wrong size': last + (step <= 2 ? 3 - step : step - 1) },
    );
  }),
  oneKey('pat3:down', 'A pattern that goes down in 2s, 3s, 5s or 10s (50, 48, 46, ?)', PAT_TAGS, 2, (_k, r) => { const [s, step] = patUp(r); return [s + 4 * step, step]; }, (_k, [s, step]) => {
    if (!patOk(s, step, false)) return null;
    const shown = [s, s - step, s - 2 * step];
    const last = shown[2];
    return withMistakes(
      { parts: seqParts(shown), prompt: 'What comes next?', spoken: seqSpoken(shown), answer: last - step, fact: `${shown.join(', ')}, ${last - step}` },
      { 'repeated the last number': last, 'counted up instead': last + step, 'jumped twice': last - 2 * step, 'took away 10': last - 10, 'counted in the wrong size': last - (step <= 2 ? 3 - step : step - 1) },
    );
  }),
  oneKey('pat3:gap', 'The missing number in a pattern (22, 24, ?, 28)', PAT_TAGS, 3, (_k, r) => [...patUp(r), int(r, 1, 2)], (_k, [s, step, gap]) => {
    if (!patOk(s, step, true) || !isInt(gap, 1, 2)) return null;
    const seq = [0, 1, 2, 3].map((i) => s + i * step);
    const parts = seq.map((n, i) => (i === gap ? '?,' : i === 3 ? String(n) : `${n},`));
    return withMistakes(
      { parts, prompt: 'What number is missing?', spoken: `${seq.map((n, i) => (i === gap ? 'blank' : String(n))).join(', ')}. What number is missing?`, answer: seq[gap], fact: seq.join(', ') },
      { 'repeated the number before': seq[gap - 1], 'gave the number after': seq[gap + 1], 'gave the step': step, 'added 10': seq[gap - 1] + 10, 'jumped twice': seq[gap - 1] + 2 * step + (step === 1 ? 1 : 0) },
    );
  }),
];

// ---------------------------------------------------------------- estimate-y3: round each number first (untimed)

const EST_TAGS = ['MS.Y3.NUM.NS.P6'];
/** A number close to a round one: within 2 of a ten (2-digit) or within 10 of a hundred (3-digit), and not round itself. */
const nearRound = (n: number, unit: number) => {
  const r = Math.round(n / unit) * unit;
  return n !== r && Math.abs(n - r) <= (unit === 10 ? 2 : 10) && r > 0;
};
const estOk = (unit: number, a: number, b: number, take: boolean) => {
  if (unit === 10 ? !(isInt(a, 11, 98) && isInt(b, 11, 98)) : !(isInt(a, 101, 989) && isInt(b, 101, 989))) return false;
  if (unit !== 10 && unit !== 100) return false;
  if (!nearRound(a, unit) || !nearRound(b, unit)) return false;
  const ra = Math.round(a / unit) * unit, rb = Math.round(b / unit) * unit;
  return take ? ra > rb : ra + rb <= 10 * unit;
};

function estFamily(key: string, take: boolean): Family {
  return oneKey(
    key,
    take ? 'Estimating a take-away (702 − 298 is about ?)' : 'Estimating a sum (198 + 403 is about ?)',
    EST_TAGS,
    5,
    (_k, r) => {
      const unit = pickFrom(r, [10, 100]);
      const near = (lo: number, hi: number) => int(r, lo, hi) * unit + (int(r, 0, 1) ? 1 : -1) * int(r, 1, unit === 10 ? 2 : 10);
      return [unit, near(1, 9), near(1, 9), ...rollPick(r)];
    },
    (_k, [unit, a, b, slot, salt]) => {
      if (!estOk(unit, a, b, take) || !goodPick(slot, salt)) return null;
      const ra = Math.round(a / unit) * unit, rb = Math.round(b / unit) * unit;
      const right = take ? ra - rb : ra + rb;
      const named: Record<string, string> = {
        'rounded one number the wrong way': String(right + unit),
        'rounded the other number the wrong way': String(right - unit),
        [take ? 'added instead' : 'took away instead']: String(take ? ra + rb : Math.abs(ra - rb)),
        'rounded both the wrong way': String(right + 2 * unit),
      };
      for (const [k, v] of Object.entries(named)) if (Number(v) <= 0) delete named[k];
      const op = take ? '−' : '+';
      const made = pick(
        { parts: [plain(a), op, plain(b), 'is about', '?'], spoken: `Round each number to the nearest ${unit}. ${a} ${take ? 'take away' : 'plus'} ${b} is about what?`, fact: `${a} ${op} ${b} is about ${ra} ${op} ${rb} = ${right}` },
        String(right),
        named,
        { slot, salt },
      );
      return made ? { ...made, prompt: `Round each number to the nearest ${unit}.` } : null;
    },
  );
}

const estFamilies = [estFamily('est3:add', false), estFamily('est3:take', true)];

// ---------------------------------------------------------------- the lot

export const Y3_NUMBER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...pvFamilies, ...cmpFamilies, ...cntFamilies, ...oeFamilies, ...fhFamilies, ...asFamilies, ...missFamilies, ...backFamilies, ...patFamilies, ...estFamilies].map((f) => [f.keys[0], f]),
);

export const Y3_NUMBER_SKILL_KEYS: Record<string, readonly string[]> = {
  'place-1000': ['pv3:worth', 'pv3:make', 'pv3:split'],
  'compare-1000': ['cmp3:biggest', 'cmp3:smallest', 'cmp3:true'],
  'count-10-100': ['cnt3:more', 'cnt3:less', 'cnt3:next'],
  'odd-even-1000': ['oe3:even', 'oe3:odd', 'oe3:next'],
  'facts-hundreds': ['fh3:add', 'fh3:take', 'fh3:missing', 'fh3:cross'],
  'add-sub-1000': ['as3:ones', 'as3:tens', 'as3:hundreds', 'as3:two'],
  'missing-y3': ['miss3:add', 'miss3:take', 'miss3:times', 'miss3:true'],
  'count-back-y3': ['back3:twos', 'back3:threes'],
  'pattern-y3': ['pat3:up', 'pat3:down', 'pat3:gap'],
  'estimate-y3': ['est3:add', 'est3:take'],
};

/** 132 + 45: two places to add. */
export const Y3_NUMBER_SLOW_KEYS: string[] = ['as3:two'];

export const Y3_NUMBER_LADDER: Y6Row[] = [
  { id: 'place-1000', label: 'Place value to 1000', tiny: 'Place value to 1000', stage: 'place-value', after: 'times-0-1', tags: PV_TAGS, year: 3 },
  { id: 'compare-1000', label: 'Comparing numbers to 1000', tiny: 'Compare to 1000', stage: 'place-value', after: 'place-1000', tags: CMP_TAGS, year: 3 },
  { id: 'count-10-100', label: 'Counting in 10s and 100s from any number', tiny: 'Count in 10s, 100s', stage: 'place-value', after: 'compare-1000', tags: CNT_TAGS, year: 3 },
  { id: 'odd-even-1000', label: 'Odd and even numbers to 1000', tiny: 'Odd and even', stage: 'place-value', after: 'count-10-100', tags: OE_TAGS, year: 3 },
  { id: 'facts-hundreds', label: 'Facts with tens and hundreds (700 + 200)', tiny: 'Tens and hundreds', stage: 'place-value', after: 'double-half-big', tags: FH_TAGS, year: 3 },
  { id: 'add-sub-1000', label: 'Adding and taking away to 1000 in your head', tiny: '+ and − to 1000', stage: 'place-value', after: 'facts-hundreds', tags: AS_TAGS, year: 3 },
  { id: 'missing-y3', label: 'Missing numbers and true or false (8 + ? = 15)', tiny: 'Missing numbers', stage: 'algebra', after: 'add-sub-1000', tags: MISS_TAGS, year: 3 },
  { id: 'count-back-y3', label: 'Counting back in 2s and 3s', tiny: 'Count back 2s, 3s', stage: 'place-value', after: 'tables-3', tags: BACK_TAGS, year: 3 },
  { id: 'pattern-y3', label: 'Number patterns that go up and down', tiny: 'Patterns up, down', stage: 'algebra', after: 'count-back-y3', tags: PAT_TAGS, year: 3 },
  { id: 'estimate-y3', label: 'Estimating by rounding to 10 or 100', tiny: 'Estimating', stage: 'rounding', after: 'money-y4', tags: EST_TAGS, year: 3 },
];

