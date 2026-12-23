/**
 * Year 6 gap skills: Number (docs/plans/ladder-gaps/PLAN.md, James: "Build all 31"). Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says: one typed number or one tap of four, friendly numbers.
 *
 * Types:
 *   place-any      pvany:worth  pvany:build
 *   compare-any    cmpany:biggest  cmpany:smallest  cmpany:true
 *   ten-times-any  tenany:bigger  tenany:smaller  tenany:howmany
 *   round-any      rndany:small  rndany:big
 *   mental-any     mentany:add  mentany:take
 *   make-million   million:add  million:take
 *   estimate-any   estany:add  estany:take
 *   column-step    colstep:ones  colstep:swap  colstep:which
 *   times-2digit   tim2d:tens  tim2d:next (slow)
 */
import { int, isInt, show, type Family } from '../banded';
import { oneKey, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const digitsOf = (n: number) => String(n).split('').map(Number);
const MILLION = 1000000;

// ---------------------------------------------------------------- place-any: 7 and 8 digit numbers

const PV_TAGS = ['MS.Y6.NUM.NS.P1'];

/** A 7 or 8 digit number and the place of a digit (not the last two) that appears only once. */
const goodWorth = (n: number, pos: number) => {
  if (!isInt(n, MILLION, 99999999)) return false;
  const ds = digitsOf(n);
  return isInt(pos, 0, ds.length - 3) && ds[pos] >= 1 && ds.filter((d) => d === ds[pos]).length === 1;
};

const worth = oneKey(
  'pvany:worth',
  'What a digit is worth in millions (in 34 582 617, the 4 is worth ?)',
  PV_TAGS,
  4,
  (_k, r) => {
    for (;;) {
      const len = int(r, 7, 8);
      const n = int(r, 10 ** (len - 1), 10 ** len - 1);
      const pos = int(r, 0, len - 3);
      if (goodWorth(n, pos)) return [n, pos, ...rollPick(r)];
    }
  },
  (_k, [n, pos, slot, salt]) => {
    if (!goodWorth(n, pos) || !goodPick(slot, salt)) return null;
    const ds = digitsOf(n);
    const d = ds[pos];
    const answer = d * 10 ** (ds.length - 1 - pos);
    return pick(
      { parts: ['In', `${show(n)},`, 'the', String(d), 'is worth', '?'], spoken: `In ${n}, the ${d} is worth what?`, fact: `In ${show(n)}, the ${d} is worth ${show(answer)}` },
      show(answer),
      { 'one place too small': show(answer / 10), 'one place too big': show(answer * 10), 'gave the digit': String(d) },
      { slot, salt },
    );
  },
);

/** Three parts (6 000 000 + 40 000 + 3) of a 7 or 8 digit number, biggest first. */
const partsOf = (n: number): number[] | null => {
  if (!isInt(n, MILLION, 99999999)) return null;
  const ds = digitsOf(n);
  const out = ds.map((d, i) => d * 10 ** (ds.length - 1 - i)).filter((v) => v > 0);
  return out.length === 3 ? out : null;
};

const build = oneKey(
  'pvany:build',
  'Putting a number in millions together (6 000 000 + 40 000 + 3)',
  PV_TAGS,
  3,
  (_k, r) => {
    for (;;) {
      const len = int(r, 7, 8);
      const mid = int(r, 1, len - 2);
      const low = int(r, 0, mid - 1);
      const n = int(r, 1, 9) * 10 ** (len - 1) + int(r, 1, 9) * 10 ** mid + int(r, 1, 9) * 10 ** low;
      if (partsOf(n)) return [n, ...rollPick(r)];
    }
  },
  (_k, [n, slot, salt]) => {
    const comps = partsOf(n);
    if (!comps || !goodPick(slot, salt)) return null;
    const [a, b, c] = comps;
    const named: Record<string, string> = { 'middle part one place too small': show(a + b / 10 + c), 'one zero too few': String(n).includes('0') ? show(Number(String(n).replace('0', ''))) : show(n) };
    if (b * 10 < a) named['middle part one place too big'] = show(a + b * 10 + c);
    if (c * 10 < b) named['last part one place too big'] = show(a + b + c * 10);
    if (c >= 10) named['last part one place too small'] = show(a + b + c / 10);
    const parts = [show(a), '+', show(b), '+', show(c), '=', '?'];
    const made = pick(
      { parts, spoken: `${a} plus ${b} plus ${c} makes which number?`, fact: `${show(a)} + ${show(b)} + ${show(c)} = ${show(n)}` },
      show(n),
      named,
      { slot, salt },
    );
    return made && { ...made, prompt: 'Which number is this?' };
  },
);

// ---------------------------------------------------------------- compare-any: numbers made from the same digits

/** A 7 digit number as compare-any makes them: a millions digit, a 0 and two others in some order, then one digit and 00. */
const shape = (n: number) => {
  if (!isInt(n, MILLION, 9999999) || n % 100 !== 0) return null;
  const ds = digitsOf(n);
  const mid = ds.slice(1, 4);
  const others = mid.filter((d) => d > 0);
  if (others.length !== 2 || others[0] === others[1] || ds[4] < 1) return null;
  return `${ds[0]}${[...others].sort().join('')}${ds[4]}`;
};

/** The same with the 0 left out (485 200 from 4 085 200 or 4 850 200). */
const shortShape = (n: number) => {
  if (!isInt(n, 100000, 999999) || n % 100 !== 0) return null;
  const ds = digitsOf(n);
  if (ds[1] < 1 || ds[2] < 1 || ds[1] === ds[2] || ds[3] < 1) return null;
  return `${ds[0]}${[ds[1], ds[2]].sort().join('')}${ds[3]}`;
};

/** The six orders of 0, p and q in the middle. */
const orders = (d0: number, p: number, q: number, end: number) =>
  [[0, p, q], [0, q, p], [p, 0, q], [p, q, 0], [q, 0, p], [q, p, 0]].map((m) => Number(`${d0}${m.join('')}${end}00`));

const shuffled = <T>(list: T[], r: () => number) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const rollFamily = (r: () => number) => {
  const p = int(r, 1, 9);
  let q = int(r, 1, 8);
  if (q >= p) q++;
  return orders(int(r, 1, 9), p, q, int(r, 1, 9));
};

/** "4 085 200" with its 0 taken out: 485 200. */
const short = (n: number) => Number(String(n).replace(/^(\d\d{0,2}?)0/, '$1'));

/** Biggest: three 7 digit numbers and one 6 digit, the answer first. Smallest: four 7 digit numbers. */
function goodFour(biggest: boolean, ns: number[]): boolean {
  if (ns.length !== 4 || new Set(ns).size !== 4) return false;
  const long = biggest ? ns.slice(0, 3) : ns;
  const made = shape(long[0]);
  if (!made || !long.every((n) => shape(n) === made)) return false;
  if (biggest && (shortShape(ns[3]) !== made || String(ns[3])[0] !== String(ns[0])[0])) return false;
  return ns[0] === (biggest ? Math.max(...ns) : Math.min(...ns));
}

function sizeFamily(key: string, biggest: boolean): Family {
  const word = biggest ? 'biggest' : 'smallest';
  return oneKey(
    key,
    `The ${word} of four numbers in millions (4 085 200, 4 580 200 ...)`,
    PV_TAGS,
    6,
    (_k, r) => {
      for (;;) {
        const all = shuffled(rollFamily(r), r);
        const long = all.slice(0, biggest ? 3 : 4).sort((a, b) => (biggest ? b - a : a - b));
        const ns = biggest ? [...long, short(all[int(r, 0, 5)])] : long;
        if (goodFour(biggest, ns)) return [...ns, ...rollPick(r)];
      }
    },
    (_k, [a, b, c, d, slot, salt]) => {
      if (!goodFour(biggest, [a, b, c, d]) || !goodPick(slot, salt)) return null;
      const made = pick(
        { parts: [`The ${word} number is`, '?'], spoken: `Which of these numbers is the ${word}?`, fact: `${show(a)} is the ${word}` },
        show(a),
        { 'mixed up the places': show(b), 'looked at the wrong digit': show(c), 'did not count the digits': show(d) },
        { slot, salt },
      );
      return made && { ...made, prompt: `Which number is the ${word}?` };
    },
  );
}

/** Four pairs; the first is written the true way, the other three with the sign the wrong way round. */
function goodPairs(ns: number[]): boolean {
  if (ns.length !== 8) return false;
  const made = shape(ns[0]);
  if (!made) return false;
  const seen = new Set<string>();
  for (let i = 0; i < 8; i += 2) {
    const [x, y] = [ns[i], ns[i + 1]];
    if (shape(x) !== made || x === y || !(shape(y) === made || (shortShape(y) === made && String(y)[0] === String(x)[0]))) return false;
    seen.add([x, y].sort().join());
  }
  return seen.size === 4;
}

const trueOne = oneKey(
  'cmpany:true',
  'Which sentence with < or > is true, in millions',
  PV_TAGS,
  10,
  (_k, r) => {
    for (;;) {
      const all = rollFamily(r);
      const ns = [0, 1, 2, 3].flatMap(() => [all[int(r, 0, 5)], int(r, 0, 3) === 0 ? short(all[int(r, 0, 5)]) : all[int(r, 0, 5)]]);
      if (goodPairs(ns)) return [...ns, ...rollPick(r)];
    }
  },
  (_k, params) => {
    const ns = params.slice(0, 8);
    const [slot, salt] = params.slice(8);
    if (!goodPairs(ns) || !goodPick(slot, salt)) return null;
    const line = (i: number, right: boolean) => {
      const [x, y] = [ns[i], ns[i + 1]];
      return `${show(x)} ${x > y === right ? '>' : '<'} ${show(y)}`;
    };
    const right = line(0, true);
    const made = pick(
      { parts: ['The true one is', '?'], spoken: 'Which one of these is true?', fact: `${right} is true` },
      right,
      { 'sign the wrong way round': line(2, false), 'compared the wrong digit': line(4, false), 'mixed up the signs': line(6, false) },
      { slot, salt },
    );
    return made && { ...made, prompt: 'Which one is true?' };
  },
);

// ---------------------------------------------------------------- ten-times-any

const TEN_TAGS = ['MS.Y6.NUM.NS.P1', 'MS.Y6.NUM.RN.P5'];

/** m × 10ᵏ with m from 2 to 99, at least 1000 and under ten million. */
const goodTen = (m: number, k: number) => isInt(m, 2, 99) && m % 10 !== 0 && isInt(k, 2, 5) && m * 10 ** k >= 1000 && m * 10 ** k < 10 * MILLION;
const rollTen = (_k: string, r: () => number) => {
  for (;;) {
    const m = int(r, 2, 99);
    const k = int(r, 2, 5);
    if (goodTen(m, k)) return [m, k];
  }
};

function tenFamily(key: string, bigger: boolean): Family {
  const word = bigger ? 'bigger' : 'smaller';
  return oneKey(key, `10 times ${word} (10 times ${word} than ${bigger ? '45 000' : '3 200 000'})`, TEN_TAGS, 2, rollTen, (_k, [m, k]) => {
    if (!goodTen(m, k)) return null;
    const n = m * 10 ** k;
    const answer = bigger ? n * 10 : n / 10;
    const other = bigger ? n / 10 : n * 10;
    return withMistakes(
      { parts: [`10 times ${word} than ${show(n)} is`, '?'], spoken: `What is 10 times ${word} than ${n}?`, answer, fact: `10 times ${word} than ${show(n)} is ${show(answer)}` },
      { 'went the wrong way': other, 'moved two places': bigger ? n * 100 : n / 100, [bigger ? 'added 10' : 'took away 10']: bigger ? n + 10 : n - 10, 'left the number as it was': n },
    );
  });
}

const UNITS: readonly [number, string][] = [[1000, 'thousands'], [10000, 'ten thousands'], [100000, 'hundred thousands']];

const howMany = oneKey(
  'tenany:howmany',
  'How many thousands make a million',
  TEN_TAGS,
  2,
  (_k, r) => [int(r, 0, 2), int(r, 1, 5)],
  (_k, [u, m]) => {
    if (!isInt(u, 0, 2) || !isInt(m, 1, 5)) return null;
    const [size, word] = UNITS[u];
    const answer = (m * MILLION) / size;
    const made = withMistakes(
      { parts: ['?', `${word} make ${m} million`], spoken: `How many ${word} make ${m} million?`, answer, fact: `${show(answer)} ${word} make ${m} million` },
      { 'one zero too many': answer * 10, 'one zero too few': answer / 10, 'two zeros too many': answer * 100, 'gave the number of millions': m },
    );
    return made && { ...made, prompt: `How many ${word} make ${m} million?` };
  },
);

// ---------------------------------------------------------------- round-any

const ROUND_TAGS = ['MS.Y6.NUM.NS.P3'];

function roundFamily(key: string, label: string, units: number[], lo: number, hi: number): Family {
  const ok = (n: number, u: number) => isInt(u, 0, units.length - 1) && isInt(n, lo, hi) && n % units[u] !== 0 && n % units[u] !== units[u] / 2;
  return oneKey(
    key,
    label,
    ROUND_TAGS,
    2,
    (_k, r) => {
      for (;;) {
        const u = int(r, 0, units.length - 1);
        const n = int(r, lo, hi);
        if (ok(n, u)) return [n, u];
      }
    },
    (_k, [n, u]) => {
      if (!ok(n, u)) return null;
      const unit = units[u];
      const to = (size: number) => Math.round(n / size) * size;
      const answer = to(unit);
      const down = n - (n % unit);
      const name = unit === MILLION ? 'million' : show(unit);
      const made = withMistakes(
        { parts: [`${show(n)} to the nearest ${name} is`, '?'], spoken: `Round ${n} to the nearest ${unit === MILLION ? 'million' : unit}. What is it?`, answer, fact: `${show(n)} to the nearest ${name} is ${show(answer)}` },
        { 'rounded the wrong way': answer === down ? down + unit : down, 'rounded to a smaller place': to(unit / 10), 'rounded to a bigger place': to(unit * 10), 'kept the number': n },
      );
      return made && { ...made, prompt: 'Round this number.' };
    },
  );
}

// ---------------------------------------------------------------- mental-any

const OP_TAGS = ['MS.Y6.NUM.OP.P2'];
const SIZES = [10000, 100000];

/** A × unit and B × unit: A has two digits, B one, so at most one place is crossed. */
const goodMental = (u: number, a: number, b: number) => isInt(u, 0, 1) && isInt(a, 11, 89) && a % 10 !== 0 && isInt(b, 1, 9);
const rollMental = (_k: string, r: () => number) => {
  for (;;) {
    const p = [int(r, 0, 1), int(r, 11, 89), int(r, 1, 9)];
    if (goodMental(p[0], p[1], p[2])) return p;
  }
};

function mentalFamily(key: string, add: boolean): Family {
  return oneKey(key, add ? 'Adding millions in your head (2 400 000 + 300 000)' : 'Taking away in your head (850 000 − 50 000)', OP_TAGS, 3, rollMental, (_k, [u, a, b]) => {
    if (!goodMental(u, a, b)) return null;
    const unit = SIZES[u];
    const [x, y] = [a * unit, b * unit];
    const answer = add ? x + y : x - y;
    const sign = add ? '+' : '−';
    const made = withMistakes(
      { parts: [show(x), sign, show(y), '=', '?'], spoken: `${x} ${add ? 'plus' : 'take away'} ${y} equals what?`, answer, fact: `${show(x)} ${sign} ${show(y)} = ${show(answer)}` },
      {
        'did the other sum': add ? x - y : x + y,
        'lined up the wrong places': add ? x + y * 10 : x - y / 10,
        'one place out in the answer': answer / 10,
        'one too many': answer + unit,
        'one too few': answer - unit,
      },
    );
    return made && { ...made, prompt: 'Work it out in your head.' };
  });
}

// ---------------------------------------------------------------- make-million: multiples of 50 000

const goodPart = (k: number) => isInt(k, 1, 19);

function millionFamily(key: string, add: boolean): Family {
  return oneKey(key, add ? 'Making a million (750 000 + ? = 1 000 000)' : 'Taking from a million (1 000 000 − ? = 600 000)', OP_TAGS, 1, (_k, r) => [int(r, 1, 19)], (_k, [k]) => {
    if (!goodPart(k)) return null;
    const given = k * 50000;
    const answer = MILLION - given;
    const parts = add ? [show(given), '+', '?', '=', show(MILLION)] : [show(MILLION), '−', '?', '=', show(given)];
    const made = withMistakes(
      {
        parts,
        spoken: add ? `${given} plus what equals 1 million?` : `1 million take away what equals ${given}?`,
        answer,
        fact: add ? `${show(given)} + ${show(answer)} = ${show(MILLION)}` : `${show(MILLION)} − ${show(answer)} = ${show(given)}`,
      },
      { '100 000 too many': answer + 100000, '100 000 too few': answer - 100000, 'gave the number in the question': given, 'one zero too few': answer / 10, 'added the two numbers': MILLION + given },
    );
    return made && { ...made, prompt: 'Think about 1 million.' };
  });
}

// ---------------------------------------------------------------- estimate-any: round to the nearest thousand

const EST_TAGS = ['MS.Y6.NUM.NS.P3', 'MS.Y6.NUM.OP.P2'];
/** Within 20 of a thousand, but not on it. */
const near = (n: number) => isInt(n, 980, 9020) && n % 1000 !== 0 && (n % 1000 <= 20 || n % 1000 >= 980);

function estimateFamily(key: string, add: boolean): Family {
  const ok = (a: number, b: number) => near(a) && near(b) && (add || Math.round(a / 1000) > Math.round(b / 1000));
  return oneKey(
    key,
    add ? 'About how much? Adding (4 986 + 3 012)' : 'About how much? Taking away (7 008 − 2 991)',
    EST_TAGS,
    2,
    (_k, r) => {
      const one = () => int(r, 1, 9) * 1000 + int(r, 1, 20) * (int(r, 0, 1) ? 1 : -1);
      for (;;) {
        const p = [one(), one()];
        if (ok(p[0], p[1])) return p;
      }
    },
    (_k, [a, b]) => {
      if (!ok(a, b)) return null;
      const [x, y] = [Math.round(a / 1000) * 1000, Math.round(b / 1000) * 1000];
      const answer = add ? x + y : x - y;
      const sign = add ? '+' : '−';
      const made = withMistakes(
        {
          parts: [show(a), sign, show(b), 'is about', '?'],
          spoken: `${a} ${add ? 'plus' : 'take away'} ${b} is about what? Round each number to the nearest thousand first.`,
          answer,
          fact: `${show(a)} ${sign} ${show(b)} is about ${show(answer)}`,
        },
        { 'did not round': add ? a + b : a - b, 'did the other sum': add ? Math.abs(x - y) : x + y, 'one thousand too many': answer + 1000, 'one thousand too few': answer - 1000 },
      );
      return made && { ...made, prompt: 'Round each number to the nearest thousand first.' };
    },
  );
}

// ---------------------------------------------------------------- column-step

/** Two 3 digit numbers whose ones make 10 or more. */
const goodOnes = (a: number, b: number) => isInt(a, 101, 699) && isInt(b, 101, 299) && (a % 10) + (b % 10) >= 10;

const ones = oneKey(
  'colstep:ones',
  'The ones digit when the ones make ten or more (458 + 267)',
  OP_TAGS,
  2,
  (_k, r) => {
    for (;;) {
      const p = [int(r, 101, 699), int(r, 101, 299)];
      if (goodOnes(p[0], p[1])) return p;
    }
  },
  (_k, [a, b]) => {
    if (!goodOnes(a, b)) return null;
    const sum = (a % 10) + (b % 10);
    const answer = sum - 10;
    const made = withMistakes(
      { parts: ['The digit in the ones place is', '?'], spoken: `In ${a} plus ${b}, the ones make ${sum}. Which digit goes in the ones place?`, answer, fact: `${sum} is 1 ten and ${answer}, so the ones digit is ${answer}` },
      { 'wrote the ten': 1, 'wrote both digits': sum, 'one too many': answer + 1, 'one too few': answer - 1 },
    );
    return made && { ...made, prompt: `In ${a} + ${b}, the ones make ${sum}.` };
  },
);

/** A 2 digit take away that needs a swap: fewer ones on top. */
const goodSwap = (a: number, b: number) => isInt(a, 20, 98) && isInt(b, 11, 89) && a % 10 < b % 10 && Math.floor(a / 10) > Math.floor(b / 10);

const rollSwap = (r: () => number) => {
  for (;;) {
    const p = [int(r, 20, 98), int(r, 11, 89)];
    if (goodSwap(p[0], p[1])) return p;
  }
};

const swap = oneKey('colstep:swap', 'How many ones after swapping a ten (42 − 17)', OP_TAGS, 2, (_k, r) => rollSwap(r), (_k, [a, b]) => {
  if (!goodSwap(a, b)) return null;
  const top = a % 10;
  const answer = top + 10;
  const made = withMistakes(
    { parts: ['Now the number of ones is', '?'], spoken: `In ${a} take away ${b}, you swap one ten for 10 ones. How many ones do you have now?`, answer, fact: `${top} ones and 10 more is ${answer}` },
    { 'did not swap': top, 'forgot the ones you had': 10, 'added one, not ten': top + 1, 'gave the bottom ones': b % 10, 'gave the whole number': a },
  );
  return made && { ...made, prompt: `In ${a} − ${b}, you swap a ten for 10 ones.` };
});

/** A take away that needs no swap: at least as many ones on top. */
const goodNoSwap = (a: number, b: number) => isInt(a, 20, 98) && isInt(b, 11, 89) && a % 10 >= b % 10 && Math.floor(a / 10) > Math.floor(b / 10);

const which = oneKey(
  'colstep:which',
  'Which take away needs a swap',
  OP_TAGS,
  10,
  (_k, r) => {
    const noSwap = () => {
      for (;;) {
        const p = [int(r, 20, 98), int(r, 11, 89)];
        if (goodNoSwap(p[0], p[1])) return p;
      }
    };
    return [...rollSwap(r), ...noSwap(), ...noSwap(), ...noSwap(), ...rollPick(r)];
  },
  (_k, [a, b, c, d, e, f, g, h, slot, salt]) => {
    if (!goodSwap(a, b) || !goodNoSwap(c, d) || !goodNoSwap(e, f) || !goodNoSwap(g, h) || !goodPick(slot, salt)) return null;
    const right = `${a} − ${b}`;
    const made = pick(
      { parts: ['The one that needs a swap is', '?'], spoken: 'Which take away needs a swap?', fact: `${right} needs a swap: ${a % 10} ones is less than ${b % 10}` },
      right,
      { 'looked at the tens': `${c} − ${d}`, 'picked the bigger digits': `${e} − ${f}`, 'mixed up top and bottom': `${g} − ${h}` },
      { slot, salt },
    );
    return made && { ...made, prompt: 'Which one needs a swap?' };
  },
);

// ---------------------------------------------------------------- times-2digit

const TIMES_TAGS = ['MS.Y6.NUM.OP.P3'];
const TWOS = [11, 12, 13, 14, 15, 16, 21, 22, 23, 25, 31, 32];

const tens = oneKey(
  'tim2d:tens',
  'Times by a tens number (12 × 30)',
  TIMES_TAGS,
  2,
  (_k, r) => [TWOS[int(r, 0, TWOS.length - 1)], 10 * int(r, 2, 5)],
  (_k, [a, b]) => {
    if (!TWOS.includes(a) || !isInt(b, 20, 50) || b % 10 !== 0) return null;
    const answer = a * b;
    const made = withMistakes(
      { parts: [String(a), '×', String(b), '=', '?'], spoken: `${a} times ${b} equals what?`, answer, fact: `${a} × ${b} = ${show(answer)}` },
      { 'forgot the zero': answer / 10, 'one zero too many': answer * 10, 'added them': a + b, 'one lot too many': answer + b, 'only used the tens': (a - (a % 10)) * b },
    );
    return made && { ...made, prompt: 'Times by a 2-digit number.' };
  },
);

const goodNext = (t: number, m: number, up: number) => isInt(t, 20, 50) && t % 10 === 0 && isInt(m, 11, 16) && isInt(up, 0, 1);

const next = oneKey(
  'tim2d:next',
  'One more lot or one less (20 × 14 = 280, so 21 × 14)',
  TIMES_TAGS,
  3,
  (_k, r) => [10 * int(r, 2, 5), int(r, 11, 16), int(r, 0, 1)],
  (_k, [t, m, up]) => {
    if (!goodNext(t, m, up)) return null;
    const other = up ? t + 1 : t - 1;
    const base = t * m;
    const answer = other * m;
    const made = withMistakes(
      {
        parts: [`So ${other} × ${m} is`, '?'],
        spoken: `${t} times ${m} equals ${base}. So what is ${other} times ${m}?`,
        answer,
        fact: `${other} × ${m} = ${show(answer)}`,
      },
      { 'went the wrong way': up ? base - m : base + m, [up ? 'added 1' : 'took away 1']: up ? base + 1 : base - 1, [up ? 'added the wrong number' : 'took away the wrong number']: up ? base + t : base - t, 'did not change it': base },
    );
    return made && { ...made, prompt: `${t} × ${m} = ${show(base)}.` };
  },
);

// ---------------------------------------------------------------- the lot

export const GAP_NUMBER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [
    worth,
    build,
    sizeFamily('cmpany:biggest', true),
    sizeFamily('cmpany:smallest', false),
    trueOne,
    tenFamily('tenany:bigger', true),
    tenFamily('tenany:smaller', false),
    howMany,
    roundFamily('rndany:small', 'Rounding a 5 digit number to the nearest 10, 100 or 1000', [10, 100, 1000], 10001, 99999),
    roundFamily('rndany:big', 'Rounding a 7 digit number to the nearest 100 000 or million', [100000, MILLION], 1000001, 9499999),
    mentalFamily('mentany:add', true),
    mentalFamily('mentany:take', false),
    millionFamily('million:add', true),
    millionFamily('million:take', false),
    estimateFamily('estany:add', true),
    estimateFamily('estany:take', false),
    ones,
    swap,
    which,
    tens,
    next,
  ].map((f) => [f.keys[0], f]),
);

export const GAP_NUMBER_SKILL_KEYS: Record<string, readonly string[]> = {
  'place-any': ['pvany:worth', 'pvany:build'],
  'compare-any': ['cmpany:biggest', 'cmpany:smallest', 'cmpany:true'],
  'ten-times-any': ['tenany:bigger', 'tenany:smaller', 'tenany:howmany'],
  'round-any': ['rndany:small', 'rndany:big'],
  'mental-any': ['mentany:add', 'mentany:take'],
  'make-million': ['million:add', 'million:take'],
  'estimate-any': ['estany:add', 'estany:take'],
  'column-step': ['colstep:ones', 'colstep:swap', 'colstep:which'],
  'times-2digit': ['tim2d:tens', 'tim2d:next'],
};

export const GAP_NUMBER_SLOW_KEYS: readonly string[] = ['tim2d:next', 'tenany:bigger'];

export const GAP_NUMBER_LADDER: readonly Y6Row[] = [
  { id: 'place-any', label: 'Place value of any number', tiny: 'Place value, any', stage: 'place-value', after: 'count-zero', tags: ['MS.Y6.NUM.NS.P1'] },
  { id: 'compare-any', label: 'Comparing millions', tiny: 'Comparing millions', stage: 'place-value', after: 'place-any', tags: ['MS.Y6.NUM.NS.P1'] },
  { id: 'ten-times-any', label: '10 times bigger and smaller', tiny: '10 times bigger', stage: 'place-value', after: 'compare-any', tags: ['MS.Y6.NUM.NS.P1', 'MS.Y6.NUM.RN.P5'] },
  { id: 'round-any', label: 'Rounding any number', tiny: 'Rounding any', stage: 'rounding', after: 'ten-times-any', tags: ['MS.Y6.NUM.NS.P3'] },
  { id: 'mental-any', label: 'Adding and taking away millions in your head', tiny: 'Millions in head', stage: 'place-value', after: 'elapsed', tags: ['MS.Y6.NUM.OP.P2'] },
  { id: 'make-million', label: 'Making a million', tiny: 'Making a million', stage: 'place-value', after: 'mental-any', tags: ['MS.Y6.NUM.OP.P2'] },
  { id: 'estimate-any', label: 'About how much?', tiny: 'About how much?', stage: 'rounding', after: 'make-million', tags: ['MS.Y6.NUM.NS.P3', 'MS.Y6.NUM.OP.P2'] },
  { id: 'column-step', label: 'One step of a column sum', tiny: 'Column sum step', stage: 'place-value', after: 'estimate-any', tags: ['MS.Y6.NUM.OP.P2'] },
  { id: 'times-2digit', label: 'Times by a 2-digit number', tiny: 'Times 2-digit', stage: 'place-value', after: 'column-step', tags: ['MS.Y6.NUM.OP.P3'] },
];
