/**
 * Year 4 ladder skills: Number (docs/plans/ladder-y4/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 * James: fluency and instant recall only, and every one EASY with tidy numbers: no carrying or borrowing, nothing to stop and work out.
 *
 * Types:
 *   times-0-1         zero4:zero  zero4:one  zero4:divone
 *   count-25-50       skip4:up  skip4:down  skip4:gap
 *   double-half-big   dh4:double  dh4:half
 *   place-10000       pv4:worth  pv4:make  pv4:split
 *   compare-10000     big4:biggest  big4:smallest
 *   count-4digit      cnt4:more  cnt4:less  cnt4:next
 *   open-sentences    open4:add  open4:sub  open4:true
 *   pattern-times     pat4:double  pat4:triple  pat4:down
 */
import { int, isInt, show, type Family } from '../banded';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const plain = (n: number) => String(n);
const dig = (n: number, unit: number) => Math.floor(n / unit) % 10;
const digitsOf = (n: number) => String(n).split('').map(Number);
const pickFrom = <T>(r: () => number, list: readonly T[]): T => list[int(r, 0, list.length - 1)];

// ---------------------------------------------------------------- times-0-1: times and divide by 0 and 1

const ZERO_TAGS = ['MS.Y4.NUM.OP.P3'];
const goodZero = (n: number, flip: number) => isInt(n, 2, 100) && isInt(flip, 0, 1);
const rollZero = (_k: string, r: () => number) => [int(r, 2, 100), int(r, 0, 1)];

const zeroFamilies = [
  oneKey('zero4:zero', 'Times 0 (7 × 0, 0 × 54)', ZERO_TAGS, 2, rollZero, (_k, [n, flip]) => {
    if (!goodZero(n, flip)) return null;
    const parts = flip ? ['0', '×', plain(n), '=', '?'] : [plain(n), '×', '0', '=', '?'];
    return withMistakes(
      { parts, spoken: `${flip ? '0' : n} times ${flip ? n : '0'} equals what?`, answer: 0, fact: `${parts[0]} × ${parts[2]} = 0` },
      { 'gave the other number': n, 'thought times 0 is 1': 1, 'put a zero on the end': n * 10, 'one more than the number': n + 1 },
    );
  }),
  oneKey('zero4:one', 'Times 1 (1 × 9, 36 × 1)', ZERO_TAGS, 2, rollZero, (_k, [n, flip]) => {
    if (!goodZero(n, flip)) return null;
    const parts = flip ? ['1', '×', plain(n), '=', '?'] : [plain(n), '×', '1', '=', '?'];
    return withMistakes(
      { parts, spoken: `${flip ? '1' : n} times ${flip ? n : '1'} equals what?`, answer: n, fact: `${parts[0]} × ${parts[2]} = ${n}` },
      { 'thought times 1 is 0': 0, 'gave the 1': 1, 'added instead': n + 1, 'one less than the number': n - 1, 'put a zero on the end': n * 10 },
    );
  }),
  oneKey('zero4:divone', 'Divide by 1 (8 ÷ 1, 45 ÷ 1)', ZERO_TAGS, 1, (_k, r) => [int(r, 2, 100)], (_k, [n]) => {
    if (!isInt(n, 2, 100)) return null;
    return withMistakes(
      { parts: [plain(n), '÷', '1', '=', '?'], spoken: `${n} divided by 1 equals what?`, answer: n, fact: `${n} ÷ 1 = ${n}` },
      { 'thought dividing by 1 is 1': 1, 'thought dividing by 1 is 0': 0, 'one less than the number': n - 1, 'one more than the number': n + 1 },
    );
  }),
];

// ---------------------------------------------------------------- count-25-50: counting in 25s and 50s

const SKIP_TAGS = ['MS.Y4.NUM.NS.P4'];
/** The step is 25 or 50; every number is a multiple of 25 from 0 to 1000. */
const goodStep = (step: number) => step === 25 || step === 50;
const otherStep = (step: number) => (step === 25 ? 50 : 25);
/** Four numbers a, a + step, a + 2 step, a + 3 step. Going up they start at 25 or more; going down they never pass 0. */
const upSeq = (a: number, step: number) => goodStep(step) && a % step === 0 && isInt(a, step, 1000 - 3 * step);
const downSeq = (a: number, step: number) => goodStep(step) && a % 25 === 0 && a % step === 0 && isInt(a, 3 * step, 1000);

const rollUp = (_k: string, r: () => number) => {
  for (;;) {
    const step = pickFrom(r, [25, 50]);
    const a = step * int(r, 1, Math.floor(1000 / step));
    if (upSeq(a, step)) return [a, step];
  }
};

const skipFamilies = [
  oneKey('skip4:up', 'Counting on in 25s or 50s (25, 50, 75, ?)', SKIP_TAGS, 2, rollUp, (_k, [a, step]) => {
    if (!upSeq(a, step)) return null;
    const seq = [0, 1, 2, 3].map((i) => a + i * step);
    const last = seq[2];
    return withMistakes(
      { parts: [...seq.slice(0, 3).map((n) => `${n},`), '?'], prompt: 'What comes next?', spoken: `${seq.slice(0, 3).join(', ')}, what comes next?`, answer: seq[3], fact: seq.join(', ') },
      {
        'repeated the last number': last,
        'counted in the wrong size': last + otherStep(step),
        'went back a step': last - step,
        'jumped twice': last + 2 * step,
        'added 10': last + 10,
      },
    );
  }),
  oneKey(
    'skip4:down',
    'Counting back in 25s or 50s (350, 300, 250, ?)',
    SKIP_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const step = pickFrom(r, [25, 50]);
        const a = step * int(r, 3, Math.floor(1000 / step));
        if (downSeq(a, step)) return [a, step];
      }
    },
    (_k, [a, step]) => {
      if (!downSeq(a, step)) return null;
      const seq = [0, 1, 2, 3].map((i) => a - i * step);
      const last = seq[2];
      return withMistakes(
        { parts: [...seq.slice(0, 3).map((n) => `${n},`), '?'], prompt: 'What comes next?', spoken: `${seq.slice(0, 3).join(', ')}, what comes next?`, answer: seq[3], fact: seq.join(', ') },
        {
          'repeated the last number': last,
          'counted up instead': last + step,
          'counted in the wrong size': last - otherStep(step),
          'jumped twice': last - 2 * step,
          'took away 10': last - 10,
        },
      );
    },
  ),
  oneKey(
    'skip4:gap',
    'The missing number when counting in 25s or 50s (125, 150, ?, 200)',
    SKIP_TAGS,
    3,
    (_k, r) => {
      for (;;) {
        const [a, step] = rollUp('', r);
        return [a, step, int(r, 1, 2)];
      }
    },
    (_k, [a, step, gap]) => {
      if (!upSeq(a, step) || !isInt(gap, 1, 2)) return null;
      const seq = [0, 1, 2, 3].map((i) => a + i * step);
      const parts = seq.map((n, i) => (i === gap ? '?,' : i === 3 ? String(n) : `${n},`));
      return withMistakes(
        {
          parts,
          prompt: 'What number is missing?',
          spoken: `${seq.map((n, i) => (i === gap ? 'what' : String(n))).join(', ')}. What number is missing?`,
          answer: seq[gap],
          fact: seq.join(', '),
        },
        {
          'repeated the number before': seq[gap - 1],
          'gave the number after': seq[gap + 1],
          'counted in the wrong size': seq[gap - 1] + otherStep(step),
          'gave the step': step,
          'added 10': seq[gap - 1] + 10,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- double-half-big: doubling and halving tidy numbers

const DH_TAGS = ['MS.Y4.NUM.OP.P3', 'MS.Y4.NUM.RN.P11'];

/** Doubles: multiples of 5 to 50, tens to 100, fifties to 250, and 2-digit numbers with both digits 1 to 4 (23 → 46, no carrying). */
const DOUBLE_LIST: number[] = [];
for (let n = 5; n <= 50; n += 5) DOUBLE_LIST.push(n);
for (let n = 60; n <= 100; n += 10) DOUBLE_LIST.push(n);
for (const n of [150, 200, 250]) DOUBLE_LIST.push(n);
for (let t = 1; t <= 4; t++) for (let o = 1; o <= 4; o++) DOUBLE_LIST.push(t * 10 + o);

/** Halves: even tens to 200, even hundreds to 800, and 2-digit numbers with both digits even (68 → 34). */
const HALF_LIST: number[] = [];
for (let n = 20; n <= 200; n += 20) HALF_LIST.push(n);
for (const n of [400, 600, 800]) HALF_LIST.push(n);
for (const t of [2, 4, 6, 8]) for (const o of [2, 4, 6, 8]) HALF_LIST.push(t * 10 + o);

const dhFamilies = [
  oneKey('dh4:double', 'Doubling tidy numbers (double 35, double 250)', DH_TAGS, 1, (_k, r) => [pickFrom(r, DOUBLE_LIST)], (_k, [n]) => {
    if (!DOUBLE_LIST.includes(n)) return null;
    const answer = n * 2;
    const named: Named = {
      'gave the number': n,
      'halved instead': n / 2,
      'one ten too many': answer + 10,
      'one ten too few': answer - 10,
      'one zero too many': answer * 10,
      'one zero too few': answer / 10,
    };
    if (n < 100 && n % 10 !== 0) {
      named['doubled the tens only'] = Math.floor(n / 10) * 20 + (n % 10);
      named['doubled the ones only'] = Math.floor(n / 10) * 10 + (n % 10) * 2;
    }
    return withMistakes({ parts: ['Double', plain(n), '=', '?'], spoken: `Double ${n} equals what?`, answer, fact: `Double ${n} = ${answer}` }, named);
  }),
  oneKey('dh4:half', 'Halving tidy numbers (half of 140, half of 68)', DH_TAGS, 1, (_k, r) => [pickFrom(r, HALF_LIST)], (_k, [n]) => {
    if (!HALF_LIST.includes(n)) return null;
    const answer = n / 2;
    const named: Named = {
      'gave the number': n,
      'doubled instead': n * 2,
      'one zero too many': answer * 10,
      'one zero too few': answer / 10,
      'one ten too many': answer + 10,
      'one ten too few': answer - 10,
    };
    if (n < 100 && n % 10 !== 0) {
      named['halved the tens only'] = (Math.floor(n / 10) / 2) * 10 + (n % 10);
      named['halved the ones only'] = Math.floor(n / 10) * 10 + (n % 10) / 2;
    }
    return withMistakes({ parts: ['Half', 'of', plain(n), '=', '?'], spoken: `Half of ${n} equals what?`, answer, fact: `Half of ${n} = ${answer}` }, named);
  }),
];

// ---------------------------------------------------------------- place-10000: place value with 4-digit numbers

const PV_TAGS = ['MS.Y4.NUM.NS.P1'];

const goodWorth = (n: number, pos: number) => {
  if (!isInt(n, 1000, 9999) || !isInt(pos, 0, 2)) return false;
  const ds = digitsOf(n);
  return ds[pos] >= 1 && ds.filter((d) => d === ds[pos]).length === 1;
};
const nonZero = (n: number) => digitsOf(n).filter((d) => d > 0).length;

const pvFamilies = [
  oneKey(
    'pv4:worth',
    'What a digit is worth (in 4 382, the 3 is worth ?)',
    PV_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const n = int(r, 1000, 9999);
        const pos = int(r, 0, 2);
        if (goodWorth(n, pos)) return [n, pos];
      }
    },
    (_k, [n, pos]) => {
      if (!goodWorth(n, pos)) return null;
      const d = digitsOf(n)[pos];
      const answer = d * 10 ** (3 - pos);
      return withMistakes(
        { parts: ['In', `${show(n)},`, 'the', String(d), 'is worth', '?'], spoken: `In ${n}, the ${d} is worth what?`, answer, fact: `In ${show(n)}, the ${d} is worth ${show(answer)}` },
        { 'gave the digit': d, 'one place too small': answer / 10, 'one place too big': answer * 10, 'counted the places from the wrong end': d * 10 ** pos, 'two places too small': answer / 100 },
      );
    },
  ),
  oneKey(
    'pv4:make',
    'Putting a number together (6000 + 400 + 5 = ?)',
    PV_TAGS,
    1,
    (_k, r) => {
      for (;;) {
        const n = int(r, 1000, 9999);
        if (nonZero(n) === 3) return [n];
      }
    },
    (_k, [n]) => {
      if (!isInt(n, 1000, 9999) || nonZero(n) !== 3) return null;
      const ds = digitsOf(n);
      const comps = ds.map((d, i) => d * 10 ** (3 - i)).filter((v) => v > 0);
      const zeroAt = ds.indexOf(0);
      const move = (to: number) => {
        const rest = ds.filter((d) => d !== 0);
        rest.splice(to, 0, 0);
        return Number(rest.join(''));
      };
      const named: Named = { 'left out the zero': Number(ds.filter((d) => d !== 0).join('')) };
      let k = 0;
      for (const to of [1, 2, 3]) if (to !== zeroAt) named[`put the zero in the wrong place${k++ ? ' (2)' : ''}`] = move(to);
      named['added the digits'] = ds.reduce((a, b) => a + b, 0);
      return withMistakes(
        { parts: [...comps.flatMap((c, i) => (i ? ['+', plain(c)] : [plain(c)])), '=', '?'], spoken: `${comps.join(' plus ')} equals what?`, answer: n, fact: `${comps.join(' + ')} = ${show(n)}` },
        named,
      );
    },
  ),
  oneKey(
    'pv4:split',
    'Splitting a number (7050 = 7000 + ?)',
    PV_TAGS,
    1,
    (_k, r) => {
      for (;;) {
        const n = int(r, 1000, 9999);
        if (nonZero(n) === 2) return [n];
      }
    },
    (_k, [n]) => {
      if (!isInt(n, 1000, 9999) || nonZero(n) !== 2) return null;
      const comps = digitsOf(n).map((d, i) => d * 10 ** (3 - i)).filter((v) => v > 0);
      const [a, b] = comps;
      return withMistakes(
        { parts: [show(n), '=', plain(a), '+', '?'], spoken: `${n} equals ${a} plus what?`, answer: b, fact: `${show(n)} = ${a} + ${b}` },
        { 'gave the digit only': Number(String(b)[0]), 'one place too small': b / 10, 'one place too big': b * 10, 'two places too big': b * 100, 'gave the whole number': n },
      );
    },
  ),
];

// ---------------------------------------------------------------- compare-10000: biggest and smallest of four

const BIG_TAGS = ['MS.Y4.NUM.NS.P1'];

/** Four different digits, the biggest number they make (5430) or the smallest (3045: the zero can't lead). */
const bigOf = (ds: number[]) => Number([...ds].sort((a, b) => b - a).join(''));
const smallOf = (ds: number[]) => {
  const s = [...ds].sort((a, b) => a - b);
  if (s[0] === 0) [s[0], s[1]] = [s[1], s[0]];
  return Number(s.join(''));
};
const fromDigits = (ds: number[]) => (ds[0] === 0 ? null : Number(ds.join('')));

function goodBig(biggest: boolean, R: number): boolean {
  if (!isInt(R, 1000, 9999)) return false;
  const ds = digitsOf(R);
  return new Set(ds).size === 4 && R === (biggest ? bigOf(ds) : smallOf(ds));
}

/** The slips: two neighbouring digits swapped, the digits read backwards, the digits in the opposite order. */
function bigSlips(biggest: boolean, R: number): Record<string, string> {
  const ds = digitsOf(R);
  const out: Record<string, string> = {};
  const swapped = (i: number) => {
    const c = [...ds];
    [c[i], c[i + 1]] = [c[i + 1], c[i]];
    return fromDigits(c);
  };
  const add = (name: string, v: number | null) => {
    if (v !== null && v !== R) out[name] = show(v);
  };
  add('swapped the middle two digits', swapped(1));
  add('swapped the last two digits', swapped(2));
  add('swapped the first two digits', swapped(0));
  add('read the digits backwards', fromDigits([...ds].reverse()));
  add(biggest ? 'put the digits in the smallest order' : 'put the digits in the biggest order', biggest ? smallOf(ds) : bigOf(ds));
  return out;
}

function bigFamily(key: string, biggest: boolean): Family {
  const word = biggest ? 'biggest' : 'smallest';
  return oneKey(
    key,
    `The ${word} of four numbers (3405, 3540, 4035, 3054)`,
    BIG_TAGS,
    3,
    (_k, r) => {
      for (;;) {
        const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        const ds = Array.from({ length: 4 }, () => pool.splice(int(r, 0, pool.length - 1), 1)[0]);
        const R = biggest ? bigOf(ds) : smallOf(ds);
        if (goodBig(biggest, R)) return [R, ...rollPick(r)];
      }
    },
    (_k, [R, slot, salt]) => {
      if (!goodBig(biggest, R) || !goodPick(slot, salt)) return null;
      const made = pick(
        { parts: [biggest ? 'Biggest' : 'Smallest', '=', '?'], spoken: `Which of these numbers is the ${word}?`, fact: `${show(R)} is the ${word}` },
        show(R),
        bigSlips(biggest, R),
        { slot, salt },
      );
      return made ? { ...made, prompt: `Which is ${word}?` } : null;
    },
  );
}

const bigFamilies = [bigFamily('big4:biggest', true), bigFamily('big4:smallest', false)];

// ---------------------------------------------------------------- count-4digit: 10s, 100s and 1000s, no carrying

const CNT_TAGS = ['MS.Y4.NUM.NS.P5'];
const STEPS = [10, 100, 1000];

/** Only one digit changes: going up it is never a 9, going down never a 0 (3456 + 100, 7205 − 1000). */
const stepOk = (n: number, step: number, up: boolean) => STEPS.includes(step) && isInt(n, 1000, 9999) && (up ? dig(n, step) <= 8 : dig(n, step) >= 1);

const rollStep = (up: boolean) => (_k: string, r: () => number) => {
  for (;;) {
    const n = int(r, 1000, 9999);
    const step = pickFrom(r, STEPS);
    if (stepOk(n, step, up)) return [n, step];
  }
};

const stepNames = (n: number, step: number, up: boolean): Named => {
  const sign = up ? 1 : -1;
  return {
    'went the wrong way': n - sign * step,
    'changed the next place along': n + sign * step * 10,
    'changed the place below': n + sign * (step / 10),
    'counted in the wrong size': n + sign * (step === 100 ? 10 : 100),
    'left the number as it was': n,
  };
};

/** Four numbers a, a ± step, ...: the changing digit stays in 0 to 9, so no count crosses a hundred or a thousand. */
const seqOk = (a: number, step: number, up: boolean) => {
  if (!STEPS.includes(step) || !isInt(a, 1000, 9999) || a % 10 !== 0) return false;
  const d = dig(a, step);
  return up ? d + 3 <= 9 : d - 3 >= (step === 1000 ? 1 : 0);
};

const cntFamilies = [
  oneKey('cnt4:more', 'Adding 10, 100 or 1000 (3456 + 100)', CNT_TAGS, 2, rollStep(true), (_k, [n, step]) => {
    if (!stepOk(n, step, true)) return null;
    const answer = n + step;
    return withMistakes(
      { parts: [show(n), '+', plain(step), '=', '?'], spoken: `${n} plus ${step} equals what?`, answer, fact: `${show(n)} + ${step} = ${show(answer)}` },
      stepNames(n, step, true),
    );
  }),
  oneKey('cnt4:less', 'Taking away 10, 100 or 1000 (1000 less than 7205)', CNT_TAGS, 2, rollStep(false), (_k, [n, step]) => {
    if (!stepOk(n, step, false)) return null;
    const answer = n - step;
    return withMistakes(
      { parts: [plain(step), 'less than', show(n), '=', '?'], spoken: `${step} less than ${n} equals what?`, answer, fact: `${step} less than ${show(n)} is ${show(answer)}` },
      stepNames(n, step, false),
    );
  }),
  oneKey(
    'cnt4:next',
    'Counting on or back in 10s, 100s or 1000s (4320, 4330, 4340, ?)',
    CNT_TAGS,
    3,
    (_k, r) => {
      for (;;) {
        const a = 10 * int(r, 100, 999);
        const step = pickFrom(r, STEPS);
        const dir = int(r, 0, 1);
        if (seqOk(a, step, dir === 0)) return [a, step, dir];
      }
    },
    (_k, [a, step, dir]) => {
      if (!isInt(dir, 0, 1) || !seqOk(a, step, dir === 0)) return null;
      const sign = dir === 0 ? 1 : -1;
      const seq = [0, 1, 2, 3].map((i) => a + sign * step * i);
      const last = seq[2];
      return withMistakes(
        { parts: [...seq.slice(0, 3).map((n) => `${show(n)},`), '?'], prompt: 'What comes next?', spoken: `${seq.slice(0, 3).join(', ')}, what comes next?`, answer: seq[3], fact: seq.map(show).join(', ') },
        {
          'repeated the last number': last,
          'went backwards': last - sign * step,
          'changed the next place along': last + sign * step * 10,
          'changed the place below': last + sign * (step / 10),
          'skipped one': last + sign * 2 * step,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- open-sentences: missing numbers, true or false

const OPEN_TAGS = ['MS.Y4.ALG.ER.P1'];

/** A bond to 100 (tens) or to 1000 (hundreds): known is 1 to 9 tens or hundreds. */
const goodBond = (total: number, k: number, flip: number) => (total === 100 || total === 1000) && isInt(k, 1, 9) && isInt(flip, 0, 1);

/** Take away one round amount: n is a whole 10, 100 or 1000 and the digit being taken from is at least k (no borrowing). */
const goodTake = (n: number, step: number, k: number) => STEPS.includes(step) && isInt(n, 1000, 9990) && n % step === 0 && isInt(k, 1, 5) && dig(n, step) >= k && n - k * step >= 1000;


/** kind 0 is a × b (3 to 9, different), kind 1 is a + b (3 to 9, different), kind 2 is a + b in tens (total 100 or less). */
function truthOk(kind: number, a: number, b: number) {
  if (!isInt(kind, 0, 2) || a === b) return false;
  if (kind < 2) return isInt(a, 3, 9) && isInt(b, 3, 9);
  return a % 10 === 0 && b % 10 === 0 && isInt(a, 20, 80) && isInt(b, 20, 80) && a + b <= 100;
}

const openFamilies = [
  oneKey(
    'open4:add',
    'Missing number to make 100 or 1000 (? + 30 = 100, 400 + ? = 1000)',
    OPEN_TAGS,
    3,
    (_k, r) => [pickFrom(r, [100, 1000]), int(r, 1, 9), int(r, 0, 1)],
    (_k, [total, k, flip]) => {
      if (!goodBond(total, k, flip)) return null;
      const known = (k * total) / 10;
      const answer = total - known;
      const parts = flip ? [plain(known), '+', '?', '=', plain(total)] : ['?', '+', plain(known), '=', plain(total)];
      return withMistakes(
        { parts, spoken: flip ? `${known} plus what equals ${total}?` : `What plus ${known} equals ${total}?`, answer, fact: `${answer} + ${known} = ${total}` },
        {
          'gave the total': total,
          'added the two numbers': total + known,
          'gave the number in the sum': known,
          'one place too small': answer / 10,
          'one place too big': answer * 10,
          'one step too many': answer + total / 10,
          'one step too few': answer - total / 10,
        },
      );
    },
  ),
  oneKey(
    'open4:sub',
    'Missing number taken away (4200 − ? = 4100)',
    OPEN_TAGS,
    3,
    (_k, r) => {
      for (;;) {
        const step = pickFrom(r, STEPS);
        const n = step * int(r, Math.ceil(1000 / step), Math.floor(9990 / step));
        const k = int(r, 1, 5);
        if (goodTake(n, step, k)) return [n, step, k];
      }
    },
    (_k, [n, step, k]) => {
      if (!goodTake(n, step, k)) return null;
      const answer = k * step;
      const b = n - answer;
      return withMistakes(
        { parts: [show(n), '−', '?', '=', show(b)], spoken: `${n} take away what equals ${b}?`, answer, fact: `${show(n)} − ${answer} = ${show(b)}` },
        {
          'gave the number it makes': b,
          'added the two numbers': n + b,
          'gave the digit only': k,
          'one place too small': answer / 10,
          'one place too big': answer * 10,
          'one step too many': answer + step,
          'one step too few': answer - step,
        },
      );
    },
  ),
  oneKey(
    'open4:true',
    'Which fact is true? (? = 42: 6 × 7, 6 × 8, 7 × 7 ...)',
    OPEN_TAGS,
    5,
    (_k, r) => {
      for (;;) {
        const kind = int(r, 0, 2);
        const a = kind < 2 ? int(r, 3, 9) : int(r, 2, 8) * 10;
        const b = kind < 2 ? int(r, 3, 9) : int(r, 2, 8) * 10;
        if (truthOk(kind, a, b)) return [kind, a, b, ...rollPick(r)];
      }
    },
    (_k, [kind, a, b, slot, salt]) => {
      if (!truthOk(kind, a, b) || !goodPick(slot, salt)) return null;
      const one = kind === 2 ? 10 : 1;
      const op = kind === 0 ? '×' : '+';
      const text = (x: number, y: number) => `${x} ${op} ${y}`;
      const total = kind === 0 ? a * b : a + b;
      const named: Record<string, string> = {
        [kind === 0 ? 'one lot of the second number too many' : 'one too many on the first number']: text(a + one, b),
        [kind === 0 ? 'one lot of the second number too few' : 'one too few on the first number']: text(a - one, b),
        [kind === 0 ? 'one lot of the first number too many' : 'one too many on the second number']: text(a, b + one),
        [kind === 0 ? 'one lot of the first number too few' : 'one too few on the second number']: text(a, b - one),
      };
      const made = pick(
        { parts: ['?', '=', plain(total)], spoken: `Which one equals ${total}?`, fact: `${text(a, b)} = ${total}` },
        text(a, b),
        named,
        { slot, salt },
      );
      return made ? { ...made, prompt: `Which one makes ${total}?` } : null;
    },
  ),
];

// ---------------------------------------------------------------- pattern-times: doubling, tripling and counting down

const PAT_TAGS = ['MS.Y4.ALG.ER.P3'];
const seqSpoken = (shown: number[]) => `${shown.join(', ')}, what comes next?`;
const seqParts = (shown: number[]) => [...shown.map((n) => `${n},`), '?'];

const patFamilies = [
  oneKey('pat4:double', 'A pattern that doubles (3, 6, 12, 24, ?)', PAT_TAGS, 1, (_k, r) => [int(r, 1, 5)], (_k, [s]) => {
    if (!isInt(s, 1, 5)) return null;
    const shown = [1, 2, 4, 8].map((m) => s * m);
    const last = shown[3];
    return withMistakes(
      { parts: seqParts(shown), prompt: 'What comes next?', spoken: seqSpoken(shown), answer: last * 2, fact: `${shown.join(', ')}, ${last * 2}` },
      {
        'added the same each time': last + (last - shown[2]),
        'added the start number': last + s,
        'repeated the last number': last,
        'doubled twice': last * 4,
        'added 10': last + 10,
        'added the last two numbers': last + shown[2],
      },
    );
  }),
  oneKey(
    'pat4:triple',
    'A pattern that triples (1, 3, 9, ?)',
    PAT_TAGS,
    2,
    // Only 1, 3, 9, ? (27): every longer or bigger tripling pattern needs 18 × 3 or 27 × 3, not instant recall (James: "keep them easy").
    (_k, r) => pickFrom(r, [[1, 3]]),
    (_k, [s, count]) => {
      const ok = s === 1 && count === 3;
      if (!ok) return null;
      const shown = Array.from({ length: count }, (_, i) => s * 3 ** i);
      const last = shown[count - 1];
      return withMistakes(
        { parts: seqParts(shown), prompt: 'What comes next?', spoken: seqSpoken(shown), answer: last * 3, fact: `${shown.join(', ')}, ${last * 3}` },
        {
          'added the same each time': last + (last - shown[count - 2]),
          'doubled instead': last * 2,
          'repeated the last number': last,
          'added 3': last + 3,
          'added the last two numbers': last + shown[count - 2],
          'tripled twice': last * 9,
        },
      );
    },
  ),
  oneKey(
    'pat4:down',
    'A pattern that goes down (50, 45, 40, ?)',
    PAT_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const step = pickFrom(r, [2, 5, 10]);
        const start = step * int(r, 3, Math.floor(100 / step));
        if (isInt(start, 3 * step, 100)) return [start, step];
      }
    },
    (_k, [start, step]) => {
      if (![2, 5, 10].includes(step) || start % step !== 0 || !isInt(start, 3 * step, 100)) return null;
      const shown = [0, 1, 2].map((i) => start - i * step);
      const last = shown[2];
      return withMistakes(
        { parts: seqParts(shown), prompt: 'What comes next?', spoken: seqSpoken(shown), answer: last - step, fact: `${shown.join(', ')}, ${last - step}` },
        {
          'repeated the last number': last,
          'counted up instead': last + step,
          'jumped twice': last - 2 * step,
          'took away 1': last - 1,
          'took away 10': last - 10,
          'took away 5': last - 5,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- the lot

export const Y4_NUMBER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...zeroFamilies, ...skipFamilies, ...dhFamilies, ...pvFamilies, ...bigFamilies, ...cntFamilies, ...openFamilies, ...patFamilies].map((f) => [f.keys[0], f]),
);

export const Y4_NUMBER_SKILL_KEYS: Record<string, readonly string[]> = {
  'times-0-1': ['zero4:zero', 'zero4:one', 'zero4:divone'],
  'count-25-50': ['skip4:up', 'skip4:down', 'skip4:gap'],
  'double-half-big': ['dh4:double', 'dh4:half'],
  'place-10000': ['pv4:worth', 'pv4:make', 'pv4:split'],
  'compare-10000': ['big4:biggest', 'big4:smallest'],
  'count-4digit': ['cnt4:more', 'cnt4:less', 'cnt4:next'],
  'open-sentences': ['open4:add', 'open4:sub', 'open4:true'],
  'pattern-times': ['pat4:double', 'pat4:triple', 'pat4:down'],
};

export const Y4_NUMBER_SLOW_KEYS: string[] = [];

export const Y4_NUMBER_LADDER: Y6Row[] = [
  { id: 'times-0-1', label: 'Times and divide by 0 and 1', tiny: '×0, ×1, ÷1', stage: 'place-value', after: 'tables-10', tags: ZERO_TAGS, year: 4 },
  { id: 'count-25-50', label: 'Counting in 25s and 50s', tiny: 'Count in 25s, 50s', stage: 'place-value', after: 'bonds-100', tags: SKIP_TAGS, year: 4 },
  { id: 'double-half-big', label: 'Doubling and halving bigger numbers', tiny: 'Double and half', stage: 'place-value', after: 'count-25-50', tags: DH_TAGS, year: 4 },
  { id: 'place-10000', label: 'Place value to 10 000', tiny: 'Place value to 10K', stage: 'place-value', after: 'bonds-1000', tags: PV_TAGS, year: 4 },
  { id: 'compare-10000', label: 'Biggest and smallest to 10 000', tiny: 'Biggest to 10K', stage: 'place-value', after: 'place-10000', tags: BIG_TAGS, year: 4 },
  { id: 'count-4digit', label: 'Counting in 10s, 100s and 1000s', tiny: 'Count in 10s, 100s', stage: 'place-value', after: 'compare-10000', tags: CNT_TAGS, year: 4 },
  { id: 'open-sentences', label: 'Missing numbers and true or false', tiny: 'Missing, true/false', stage: 'algebra', after: 'count-4digit', tags: OPEN_TAGS, year: 4 },
  { id: 'pattern-times', label: 'Patterns that double, triple or go down', tiny: 'Number patterns', stage: 'algebra', after: 'tables-4', tags: PAT_TAGS, year: 4 },
];
