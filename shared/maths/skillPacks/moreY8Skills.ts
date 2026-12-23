/**
 * More Year 8 skills (docs/plans/ladder-taught/PLAN.md, James's picks 24 Dec 2026). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 *
 * Types (slow = 12 s to count as quick):
 *   expand-y8        exp8:out  exp8:factor
 *   area-shapes-y8   area8:para  area8:trap (slow)
 *   prism-volume     prism8:end  prism8:tri (slow)
 *   decimal-times    dect8:tenths  dect8:over
 *   fdp-y8           fdp8:dec  fdp8:pct  fdp8:third          (James: "Yes but multichoice")
 *   rates-y8         rate8:speed  rate8:price  rate8:scale (slow)  (James: "Yes but tidy easy numbers")
 *   crossing-angles  cross8:opposite  cross8:next
 *   four-quadrants   quad8:which  quad8:read
 *   mean-back        mean8:total  mean8:missing (slow)
 *   two-events       two8:count  two8:chance
 */
import { int, isInt, show, type Family } from '../banded';
import { oneKey, say, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';

const from = <T>(r: () => number, list: readonly T[]): T => list[int(r, 0, list.length - 1)];
const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));
const sayInt = (n: number) => (n < 0 ? `negative ${-n}` : String(n));

// ---------------------------------------------------------------- expand-y8

const EXPAND = ['MS.Y8.ALG.ER.P5'];
const FACTOR = ['MS.Y8.ALG.ER.P6'];
const LETTERS = ['x', 'n', 'y'];
const OPS = ['+', '−'];
const opWord = (o: number) => (o ? 'minus' : 'plus');
const goodBracket = (k: number, c: number, o: number, v: number) => isInt(k, 2, 9) && isInt(c, 2, 9) && isInt(o, 0, 1) && isInt(v, 0, LETTERS.length - 1);
const rollBracket = (r: () => number) => [int(r, 2, 9), int(r, 2, 9), int(r, 0, 1), int(r, 0, LETTERS.length - 1)];

const expand = oneKey('exp8:out', 'Taking the brackets away (3(x + 4) = 3x + ?)', EXPAND, 4, (_k, r) => rollBracket(r), (_k, [k, c, o, v]) => {
  if (!goodBracket(k, c, o, v)) return null;
  const x = LETTERS[v];
  return withMistakes(
    { parts: [`${k}(${x} ${OPS[o]} ${c})`, '=', `${k}${x}`, OPS[o], '?'], prompt: 'Times everything in the brackets.', spoken: `${k} lots of, ${x} ${opWord(o)} ${c}, is the same as ${k} ${x} ${opWord(o)} what?`, answer: k * c },
    { 'only timed the letter': c, 'added instead of timesing': k + c, 'one lot too many': (k + 1) * c, 'one lot too few': (k - 1) * c, 'gave the number outside': k },
  );
});

const factorise = oneKey('exp8:factor', 'Putting the brackets back (5x − 35 = 5(x − ?))', FACTOR, 4, (_k, r) => rollBracket(r), (_k, [k, c, o, v]) => {
  if (!goodBracket(k, c, o, v)) return null;
  const x = LETTERS[v];
  return withMistakes(
    { parts: [`${k}${x} ${OPS[o]} ${k * c}`, '=', `${k}(${x} ${OPS[o]}`, '?', ')'], prompt: 'What goes in the brackets?', spoken: `${k} ${x} ${opWord(o)} ${k * c} is the same as ${k} lots of, ${x} ${opWord(o)} what?`, answer: c },
    { 'did not share the number': k * c, 'took away instead of sharing': k * c - k, 'one too many': c + 1, 'one too few': c - 1, 'gave the number outside': k },
  );
});

// ---------------------------------------------------------------- area-shapes-y8

const AREA = ['MS.Y8.MEA.ME.P4'];

const parallelogram = oneKey('area8:para', 'Area of a parallelogram (base 9 cm, height 4 cm)', AREA, 2, (_k, r) => [int(r, 4, 12), int(r, 2, 9)], (_k, [b, h]) => {
  if (!isInt(b, 4, 12) || !isInt(h, 2, 9) || b === h) return null;
  return withMistakes(
    {
      parts: ['Area', '=', '?', 'cm²'], prompt: `A parallelogram: base ${b} cm, height ${h} cm.`,
      spoken: `A parallelogram has a base of ${b} centimetres and a height of ${h} centimetres. What is its area in square centimetres?`,
      figure: { kind: 'parallelogram', base: `${b} cm`, height: `${h} cm`, inside: '?' }, answer: b * h,
    },
    { 'halved it like a triangle': (b * h) / 2, 'added the two lengths': b + h, 'went round the edge': 2 * (b + h), 'one row too many': b * (h + 1), 'one row too few': b * (h - 1) },
  );
});

const goodTrap = (a: number, b: number, h: number) => isInt(a, 2, 10) && isInt(b, a + 2, 14) && (a + b) % 2 === 0 && isInt(h, 2, 10) && ((a + b) / 2) * h <= 100;

const trapezium = oneKey('area8:trap', 'Area of a trapezium (sides 4 cm and 6 cm, height 3 cm)', AREA, 3, (_k, r) => {
  for (;;) {
    const p = [int(r, 2, 10), int(r, 4, 14), int(r, 2, 10)];
    if (goodTrap(p[0], p[1], p[2])) return p;
  }
}, (_k, [a, b, h]) => {
  if (!goodTrap(a, b, h)) return null;
  const answer = ((a + b) / 2) * h;
  return withMistakes(
    {
      parts: ['Area', '=', '?', 'cm²'], prompt: `A trapezium: parallel sides ${a} cm and ${b} cm, height ${h} cm.`,
      spoken: `A trapezium has parallel sides of ${a} centimetres and ${b} centimetres, and a height of ${h} centimetres. What is its area in square centimetres?`,
      figure: { kind: 'trapezium', top: `${a} cm`, bottom: `${b} cm`, height: `${h} cm`, inside: '?' }, answer,
    },
    { 'forgot to halve': (a + b) * h, 'used only the long side': b * h, 'used only the short side': a * h, 'added the three lengths': a + b + h, 'stopped at the halfway width': (a + b) / 2 },
  );
});

// ---------------------------------------------------------------- prism-volume

const PRISM = ['MS.Y8.MEA.ME.P7'];
const LENGTHS = [2, 3, 4, 5, 10];
const ENDS = [6, 8, 9, 10, 12, 15, 20];

const prismEnd = oneKey('prism8:end', 'Volume of a prism from its end (end 12 cm², 5 cm long)', PRISM, 2, (_k, r) => [from(r, ENDS), from(r, LENGTHS)], (_k, [e, l]) => {
  if (!ENDS.includes(e) || !LENGTHS.includes(l)) return null;
  return withMistakes(
    {
      parts: ['Volume', '=', '?', 'cm³'], prompt: `A prism. Its end has an area of ${e} cm². It is ${l} cm long.`,
      spoken: `The end of a prism has an area of ${e} square centimetres. The prism is ${l} centimetres long. What is its volume in cubic centimetres?`,
      figure: { kind: 'prism', base: '', height: '', length: `${l} cm`, end: `${e} cm²` }, answer: e * l,
    },
    { 'added instead': e + l, 'halved it again': (e * l) / 2, 'one layer too many': e * (l + 1), 'one layer too few': e * (l - 1), 'counted both ends': 2 * e * l },
  );
});

const goodTri = (b: number, h: number, l: number) => isInt(b, 2, 10) && b % 2 === 0 && isInt(h, 2, 6) && [2, 5, 10].includes(l) && b !== h;

const prismTri = oneKey('prism8:tri', 'Volume of a triangular prism (base 4 cm, height 3 cm, length 10 cm)', PRISM, 3, (_k, r) => {
  for (;;) {
    const p = [2 * int(r, 1, 5), int(r, 2, 6), from(r, [2, 5, 10])];
    if (goodTri(p[0], p[1], p[2])) return p;
  }
}, (_k, [b, h, l]) => {
  if (!goodTri(b, h, l)) return null;
  const end = (b * h) / 2;
  return withMistakes(
    {
      parts: ['Volume', '=', '?', 'cm³'], prompt: `A prism with a triangle end: base ${b} cm, height ${h} cm. It is ${l} cm long.`,
      spoken: `The end of a prism is a triangle with a base of ${b} centimetres and a height of ${h} centimetres. The prism is ${l} centimetres long. What is its volume in cubic centimetres?`,
      figure: { kind: 'prism', base: `${b} cm`, height: `${h} cm`, length: `${l} cm` }, answer: end * l,
    },
    { 'forgot to halve the triangle': b * h * l, 'found only the end': end, 'added the lengths': b + h + l, 'added the length on': end + l, 'one layer too few': end * (l - 1) },
  );
});

// ---------------------------------------------------------------- decimal-times

const DECIMAL = ['MS.Y8.NUM.NSO.P20'];
const tidy = (n: number) => Math.round(n * 1000) / 1000;

function decimalTimes(key: string, label: string, firsts: readonly number[], seconds: readonly number[]): Family {
  return oneKey(key, label, DECIMAL, 2, (_k, r) => [from(r, firsts), from(r, seconds)], (_k, [a, b]) => {
    if (!firsts.includes(a) || !seconds.includes(b)) return null;
    const answer = tidy((a * b) / 100);
    const parts = [show(a / 10), '×', show(b / 10), '=', '?'];
    return withMistakes(
      { parts, spoken: `${say(a / 10)} times ${say(b / 10)} equals what?`, answer, input: 'decimal' },
      { 'one decimal place too few': tidy(answer * 10), 'forgot the decimal points': a * b, 'added instead': tidy((a + b) / 10), 'one decimal place too many': tidy(answer / 10) },
    );
  });
}
const tenths = decimalTimes('dect8:tenths', 'Tenths times tenths (0.3 × 0.4)', [2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9]);
const over = decimalTimes('dect8:over', 'A decimal over 1 times tenths (1.2 × 0.3)', [11, 12, 15, 21, 25], [2, 3, 4]);

// ---------------------------------------------------------------- fdp-y8

const FDP = ['MS.Y8.NUM.NSO.P16'];
const EIGHTHS = [1, 3, 5, 7];
/** The slip of writing the digits (5/8 as 0.58 or 58%), but not for 3/8: 0.38 and 38% are 3/8 rounded, so it gets a quarter. */
const digitSlip = (n: number, percent: boolean): Record<string, string> =>
  n === 3 ? { 'one eighth too few': percent ? '25%' : '0.25' } : { 'wrote the digits': percent ? `${n}8%` : `0.${n}8` };

const eighthDecimal = oneKey('fdp8:dec', 'Eighths as decimals (3/8 = 0.375)', FDP, 3, (_k, r) => [from(r, EIGHTHS), ...rollPick(r)], (_k, [n, slot, salt]) => {
  if (!EIGHTHS.includes(n) || !goodPick(slot, salt)) return null;
  const right = show(n / 8);
  const near = (m: number) => show(m / 8);
  return pick(
    { parts: [`${n}/8`, '=', '?'], spoken: `Which decimal is the same as ${n} eighths?`, fact: `${n}/8 is ${right}` }, right,
    { ...digitSlip(n, false), 'one eighth too many': n < 7 ? near(n + 1) : near(n - 1), 'put the top number in tenths': `0.${n}`, 'two eighths out': n < 6 ? near(n + 2) : near(n - 2) },
    { slot, salt },
  );
});

const eighthPercent = oneKey('fdp8:pct', 'Eighths as percentages (1/8 = 12.5%)', FDP, 3, (_k, r) => [from(r, EIGHTHS), ...rollPick(r)], (_k, [n, slot, salt]) => {
  if (!EIGHTHS.includes(n) || !goodPick(slot, salt)) return null;
  const right = `${show((n * 100) / 8)}%`;
  const near = (m: number) => `${show((m * 100) / 8)}%`;
  return pick(
    { parts: [`${n}/8`, '=', '?'], spoken: `Which percentage is the same as ${n} eighths?`, fact: `${n}/8 is ${right}` }, right,
    { ...digitSlip(n, true), 'one eighth too many': n < 7 ? near(n + 1) : near(n - 1), 'thought an eighth is 10%': `${n * 10}%`, 'two eighths out': n < 6 ? near(n + 2) : near(n - 2) },
    { slot, salt },
  );
});

/** Thirds, to the nearest hundredth or whole percent. Never 66% or 0.66: too close to call. */
const thirds = oneKey('fdp8:third', 'Thirds as decimals and percentages (2/3 is about 67%)', FDP, 4, (_k, r) => [int(r, 1, 2), int(r, 0, 1), ...rollPick(r)], (_k, [n, asPercent, slot, salt]) => {
  if (!isInt(n, 1, 2) || !isInt(asPercent, 0, 1) || !goodPick(slot, salt)) return null;
  const label = (pct: number) => (asPercent ? `${pct}%` : show(pct / 100));
  const right = label(n === 1 ? 33 : 67);
  const named: Record<string, string> = n === 1
    ? { 'wrote the bottom number as tenths': label(30), 'wrote the digits': label(13), 'mixed it up with a quarter': label(25), 'gave two thirds': label(67) }
    : { 'doubled 30': label(60), 'wrote the digits': label(23), 'mixed it up with three quarters': label(75), 'gave one third': label(33) };
  return pick({ parts: [`${n}/3`, 'is about', '?'], spoken: `Which ${asPercent ? 'percentage' : 'decimal'} is closest to ${n === 1 ? 'one third' : 'two thirds'}?`, fact: `${n}/3 is about ${right}` }, right, named, { slot, salt });
});

// ---------------------------------------------------------------- rates-y8

const RATE = ['MS.Y8.NUM.NSO.P13'];
const MOVERS: { who: string; speeds: readonly number[] }[] = [
  { who: 'A car', speeds: [50, 60, 80, 100] },
  { who: 'A train', speeds: [60, 80, 90, 100] },
  { who: 'A bike', speeds: [10, 15, 20] },
];

const speed = oneKey('rate8:speed', 'Speed: how far each hour (180 km in 3 hours)', RATE, 3, (_k, r) => {
  const m = int(r, 0, MOVERS.length - 1);
  return [m, from(r, MOVERS[m].speeds), int(r, 2, 5)];
}, (_k, [m, s, h]) => {
  if (!isInt(m, 0, MOVERS.length - 1) || !MOVERS[m].speeds.includes(s) || !isInt(h, 2, 5)) return null;
  const km = s * h;
  return withMistakes(
    { parts: ['It goes', '?', 'km each hour'], prompt: `${MOVERS[m].who} goes ${km} km in ${h} hours.`, spoken: `${MOVERS[m].who} goes ${km} kilometres in ${h} hours. How many kilometres does it go each hour?`, answer: s, fact: `${s} km each hour` },
    { 'gave the whole trip': km, 'timesed instead of sharing': km * h, 'took the hours away': km - h, 'halved the trip': km / 2, '10 too many': s + 10, '10 too few': s - 10 },
  );
});

const GOODS: readonly [string, string][] = [['kg', 'apples'], ['kg', 'rice'], ['L', 'juice'], ['m', 'rope']];
const UNIT_SAY: Record<string, string> = { kg: 'kilograms', L: 'litres', m: 'metres' };

const price = oneKey('rate8:price', 'The price for one (4 kg costs $12)', RATE, 3, (_k, r) => [int(r, 0, GOODS.length - 1), int(r, 2, 10), int(r, 2, 10)], (_k, [g, n, each]) => {
  if (!isInt(g, 0, GOODS.length - 1) || !isInt(n, 2, 10) || !isInt(each, 2, 10)) return null;
  const [unit, what] = GOODS[g];
  const total = n * each;
  return withMistakes(
    { parts: [`1 ${unit} costs`, '$', '?'], prompt: `${n} ${unit} of ${what} costs $${total}.`, spoken: `${n} ${UNIT_SAY[unit]} of ${what} costs ${total} dollars. How much does 1 ${UNIT_SAY[unit].replace(/s$/, '')} cost?`, answer: each, fact: `1 ${unit} costs $${each}` },
    { 'gave the whole price': total, 'took away instead': total - n, 'gave how many': n, 'one dollar too many': each + 1, 'one dollar too few': each - 1 },
  );
});

const FLOWS: readonly { who: string; does: string; unit: string; say: string }[] = [
  { who: 'A tap', does: 'fills', unit: 'L', say: 'litres' },
  { who: 'A printer', does: 'prints', unit: 'pages', say: 'pages' },
  { who: 'A machine', does: 'makes', unit: 'toys', say: 'toys' },
];

const scale = oneKey('rate8:scale', 'The same rate for longer (5 L in 2 minutes, so 15 L in 6 minutes)', RATE, 4, (_k, r) => [int(r, 0, FLOWS.length - 1), from(r, [3, 4, 5, 10, 20]), from(r, [2, 3, 5]), from(r, [2, 3, 4])], (_k, [f, amount, mins, times]) => {
  if (!isInt(f, 0, FLOWS.length - 1) || ![3, 4, 5, 10, 20].includes(amount) || ![2, 3, 5].includes(mins) || ![2, 3, 4].includes(times)) return null;
  const { who, does, unit, say: words } = FLOWS[f];
  const long = mins * times;
  return withMistakes(
    { parts: [`In ${long} minutes it ${does}`, '?', unit], prompt: `${who} ${does} ${amount} ${unit} in ${mins} minutes.`, spoken: `${who} ${does} ${amount} ${words} in ${mins} minutes. How many ${words} in ${long} minutes?`, answer: amount * times, fact: `${amount * times} ${unit} in ${long} minutes` },
    { 'added the extra minutes': amount + long - mins, 'timesed by all the minutes': amount * long, 'gave the first amount': amount, 'one lot too many': amount * (times + 1), 'one lot too few': amount * (times - 1) },
  );
});

// ---------------------------------------------------------------- crossing-angles

const CROSS = ['MS.Y8.GEO.SR.P3'];
/** Fives from 25 to 155, never 90 (Year 6 asks these with tens). */
const goodAngle = (a: number) => isInt(a, 25, 155) && a % 5 === 0 && a !== 90;
const rollAngle = (r: () => number) => {
  for (;;) {
    const a = 5 * int(r, 5, 31);
    if (goodAngle(a)) return [a];
  }
};

const crossOpposite = oneKey('cross8:opposite', 'The opposite angle where two lines cross (70°)', CROSS, 1, (_k, r) => rollAngle(r), (_k, [a]) => {
  if (!goodAngle(a)) return null;
  return withMistakes(
    { parts: ['Opposite angle', '=', '?°'], prompt: `Two straight lines cross. One angle is ${a}°.`, spoken: `Two straight lines cross. One angle is ${a} degrees. What is the angle opposite it?`, figure: { kind: 'crossing', angles: [`${a}°`, '?'] }, answer: a },
    { 'gave the angle next to it': 180 - a, 'took it from 360': 360 - a, 'took it from 90': 90 - a, 'doubled it': 2 * a, 'ten too many': a + 10 },
  );
});

const crossNext = oneKey('cross8:next', 'The next angle where two lines cross (70°, so 110°)', CROSS, 1, (_k, r) => rollAngle(r), (_k, [a]) => {
  if (!goodAngle(a)) return null;
  return withMistakes(
    { parts: ['Next angle', '=', '?°'], prompt: `Two straight lines cross. One angle is ${a}°.`, spoken: `Two straight lines cross. One angle is ${a} degrees. What is the angle next to it on the same line?`, figure: { kind: 'crossing', angles: [`${a}°`, '?'], next: true }, answer: 180 - a },
    { 'gave the opposite angle': a, 'took it from 360': 360 - a, 'took it from 90': 90 - a, 'ten too many': 190 - a, 'ten too few': 170 - a },
  );
});

// ---------------------------------------------------------------- four-quadrants

const QUADS = ['MS.Y8.ALG.ER.P7'];
/** Across and up from −5 to 5: never on an axis, never the same size both ways, at least one below zero. */
const goodPoint = (x: number, y: number) => [x, y].every((n) => isInt(n, -5, 5) && n !== 0) && Math.abs(x) !== Math.abs(y) && (x < 0 || y < 0);
const rollPoint = (r: () => number) => {
  for (;;) {
    const p = [int(r, -5, 5), int(r, -5, 5)];
    if (goodPoint(p[0], p[1])) return p;
  }
};
const NAMES = ['A', 'B', 'C', 'D'];

const whichPoint = oneKey('quad8:which', 'Which point is at (−3, 2)?', QUADS, 3, (_k, r) => [...rollPoint(r), int(r, 0, 3)], (_k, [x, y, slot]) => {
  if (!goodPoint(x, y) || !isInt(slot, 0, 3)) return null;
  const wrong: [string, number, number][] = [['swapped across and up', y, x], ['went the wrong way across', -x, y], ['went the wrong way up', x, -y]];
  const spots = wrong.map(([why, px, py]) => ({ why, x: px, y: py }));
  spots.splice(slot, 0, { why: '', x, y });
  const named = Object.fromEntries(spots.flatMap((s, i) => (i === slot ? [] : [[s.why, NAMES[i]]])));
  const right = NAMES[slot];
  const made = pick({ parts: [`(${minus(x)}, ${minus(y)})`, 'is point', '?'], spoken: `Which point is at ${sayInt(x)} across, ${sayInt(y)} up?`, fact: `point ${right} is at (${minus(x)}, ${minus(y)})` }, right, named, { slot, salt: 0 });
  return made && { ...made, prompt: `Which point is at (${minus(x)}, ${minus(y)})?`, figure: { kind: 'grid', size: 5, four: true, points: spots.map((s, i) => ({ x: s.x, y: s.y, label: NAMES[i] })) } };
});

const readPoint = oneKey('quad8:read', 'The x or y number of a point below zero', QUADS, 5, (_k, r) => [...rollPoint(r), int(r, 0, 1), ...rollPick(r)], (_k, [x, y, up, slot, salt]) => {
  if (!goodPoint(x, y) || !isInt(up, 0, 1) || !goodPick(slot, salt)) return null;
  const [right, other] = up ? [y, x] : [x, y];
  const letter = up ? 'y' : 'x';
  const made = pick(
    { parts: [letter, '=', '?'], spoken: `Look at point A. What is its ${letter} number, how far ${up ? 'up or down' : 'across'}?`, fact: `${letter} is ${minus(right)}` }, minus(right),
    { 'went the wrong way from zero': minus(-right), 'gave the other number': minus(other), 'gave the other number, the wrong way': minus(-other) },
    { slot, salt },
  );
  return made && { ...made, prompt: `What is the ${letter} number of point A?`, figure: { kind: 'grid', size: 5, four: true, points: [{ x, y, label: 'A' }] } };
});

// ---------------------------------------------------------------- mean-back

const MEAN = ['MS.Y8.STA.DK.P2'];

const meanTotal = oneKey('mean8:total', 'The total from the mean (4 numbers with a mean of 6)', MEAN, 2, (_k, r) => [int(r, 3, 6), int(r, 3, 12)], (_k, [n, m]) => {
  if (!isInt(n, 3, 6) || !isInt(m, 3, 12) || n === m) return null;
  return withMistakes(
    { parts: ['They add up to', '?'], prompt: `${n} numbers have a mean of ${m}.`, spoken: `${n} numbers have a mean of ${m}. What do the ${n} numbers add up to?`, answer: n * m, fact: `they add up to ${n * m}` },
    { 'added instead': n + m, 'gave the mean': m, 'one number too many': (n + 1) * m, 'one number too few': (n - 1) * m, 'doubled the mean': 2 * m },
  );
});

const goodThree = (m: number, a: number, b: number) => isInt(m, 3, 10) && isInt(a, 1, 15) && isInt(b, 1, 15) && a !== b && isInt(3 * m - a - b, 1, 15) && 3 * m - a - b !== m;

const meanMissing = oneKey('mean8:missing', 'The missing number from the mean (3, 5 and ? have a mean of 5)', MEAN, 3, (_k, r) => {
  for (;;) {
    const p = [int(r, 3, 10), int(r, 1, 15), int(r, 1, 15)];
    if (goodThree(p[0], p[1], p[2])) return p;
  }
}, (_k, [m, a, b]) => {
  if (!goodThree(m, a, b)) return null;
  const answer = 3 * m - a - b;
  return withMistakes(
    { parts: ['The other number is', '?'], prompt: `Three numbers have a mean of ${m}. Two of them are ${a} and ${b}.`, spoken: `Three numbers have a mean of ${m}. Two of them are ${a} and ${b}. What is the other number?`, answer, fact: `the other number is ${answer}` },
    { 'gave the mean': m, 'gave the total': 3 * m, 'took away only one number': 3 * m - a, 'added the two numbers': a + b, 'one too many': answer + 1, 'one too few': answer - 1 },
  );
});

// ---------------------------------------------------------------- two-events

const TWO = ['MS.Y8.PRO.TP.P1', 'MS.Y8.PRO.TP.K1'];
/** What happens, then how many ways each thing can land. */
const PAIRS: readonly { do: string; a: number; b: number }[] = [
  { do: 'Flip a coin and roll a dice.', a: 2, b: 6 },
  { do: 'Flip a gold coin and a silver coin.', a: 2, b: 2 },
  { do: 'Roll a red dice and a blue dice.', a: 6, b: 6 },
  { do: 'Flip a coin and spin a spinner with 4 colours.', a: 2, b: 4 },
  { do: 'Roll a dice and spin a spinner with 3 colours.', a: 6, b: 3 },
  { do: 'Flip a coin and spin a spinner with 5 colours.', a: 2, b: 5 },
  { do: 'Pick 1 of 3 shirts and 1 of 4 hats.', a: 3, b: 4 },
  { do: 'Pick 1 of 5 drinks and 1 of 3 snacks.', a: 5, b: 3 },
];

const countTwo = oneKey('two8:count', 'How many results two things can have (a coin and a dice: 12)', TWO, 1, (_k, r) => [int(r, 0, PAIRS.length - 1)], (_k, [i]) => {
  if (!isInt(i, 0, PAIRS.length - 1)) return null;
  const { do: what, a, b } = PAIRS[i];
  return withMistakes(
    { parts: ['You could get', '?', 'different results'], prompt: what, spoken: `${what} How many different results could you get?`, answer: a * b, fact: `${a * b} different results` },
    { 'added instead': a + b, 'counted only one of them': Math.max(a, b), 'one row too many': (a + 1) * b, 'one row too few': (a - 1) * b, 'one too few': a * b - 1, 'doubled it': 2 * a * b },
  );
});

/** Two things at once: the chance as [top, bottom], and slips that a pupil makes. */
const CHANCES: readonly { do: string; want: string; right: [number, number]; slips: Record<string, [number, number]> }[] = [
  { do: 'Flip two coins.', want: 'two heads', right: [1, 4], slips: { 'thought of one coin': [1, 2], 'counted 3 results': [1, 3], 'gave the chance it does not happen': [3, 4], 'halved once too many': [1, 8] } },
  { do: 'Flip two coins.', want: 'two tails', right: [1, 4], slips: { 'thought of one coin': [1, 2], 'counted 3 results': [1, 3], 'gave the chance it does not happen': [3, 4], 'halved once too many': [1, 8] } },
  { do: 'Flip two coins.', want: 'one head and one tail', right: [1, 2], slips: { 'counted only one order': [1, 4], 'counted 3 results': [1, 3], 'one result too many': [3, 4], 'two out of three': [2, 3] } },
  { do: 'Flip two coins.', want: 'at least one head', right: [3, 4], slips: { 'thought of one coin': [1, 2], 'gave the chance of no heads': [1, 4], 'counted 3 results': [2, 3], 'only two heads out of three': [1, 3] } },
  { do: 'Flip a coin and roll a dice.', want: 'a head and a 6', right: [1, 12], slips: { 'thought only of the dice': [1, 6], 'added the results': [1, 8], 'thought only of the coin': [1, 2], 'two results out of 12': [1, 3] } },
  { do: 'Flip a coin and roll a dice.', want: 'a tail and an even number', right: [1, 4], slips: { 'thought of only one of them': [1, 2], 'counted one number': [1, 12], 'thought only of the dice': [1, 6], 'gave the chance it does not happen': [3, 4] } },
  { do: 'Roll two dice.', want: 'two sixes', right: [1, 36], slips: { 'thought of one dice': [1, 6], 'added the results': [1, 12], 'two out of six': [1, 3], 'halved the one-dice chance': [1, 18] } },
];

const chanceTwo = oneKey('two8:chance', 'The chance of two things together (two heads: 1/4)', TWO, 3, (_k, r) => [int(r, 0, CHANCES.length - 1), ...rollPick(r)], (_k, [i, slot, salt]) => {
  if (!isInt(i, 0, CHANCES.length - 1) || !goodPick(slot, salt)) return null;
  const c = CHANCES[i];
  const label = ([n, d]: [number, number]) => `${n}/${d}`;
  const right = label(c.right);
  const made = pick({ parts: [`Chance of ${c.want}`, '=', '?'], spoken: `${c.do} What is the chance of ${c.want}?`, fact: `The chance of ${c.want} is ${right}` }, right, Object.fromEntries(Object.entries(c.slips).map(([why, f]) => [why, label(f)])), { slot, salt });
  return made && { ...made, prompt: c.do };
});

// ---------------------------------------------------------------- the lot

export const MORE8_FAMILIES: Record<string, Family> = Object.fromEntries(
  [expand, factorise, parallelogram, trapezium, prismEnd, prismTri, tenths, over, eighthDecimal, eighthPercent, thirds, speed, price, scale, crossOpposite, crossNext, whichPoint, readPoint, meanTotal, meanMissing, countTwo, chanceTwo].map((f) => [f.keys[0], f]),
);

export const MORE8_SKILL_KEYS = {
  'expand-y8': ['exp8:out', 'exp8:factor'],
  'decimal-times': ['dect8:tenths', 'dect8:over'],
  'fdp-y8': ['fdp8:dec', 'fdp8:pct', 'fdp8:third'],
  'rates-y8': ['rate8:speed', 'rate8:price', 'rate8:scale'],
  'crossing-angles': ['cross8:opposite', 'cross8:next'],
  'area-shapes-y8': ['area8:para', 'area8:trap'],
  'prism-volume': ['prism8:end', 'prism8:tri'],
  'four-quadrants': ['quad8:which', 'quad8:read'],
  'mean-back': ['mean8:total', 'mean8:missing'],
  'two-events': ['two8:count', 'two8:chance'],
};

export const MORE8_SLOW_KEYS: string[] = ['area8:trap', 'prism8:tri', 'rate8:scale', 'mean8:missing'];

export const MORE8_LADDER = [
  { id: 'expand-y8', label: 'Brackets in algebra (3(x + 4) = 3x + 12)', tiny: 'Brackets in algebra', stage: 'algebra', year: 8, tags: [...EXPAND, ...FACTOR] },
  { id: 'decimal-times', label: 'A decimal times a decimal (0.3 × 0.4)', tiny: 'Decimal × decimal', stage: 'fractions-decimals-percentages', year: 8, tags: DECIMAL },
  { id: 'fdp-y8', label: 'Eighths and thirds as decimals and percentages', tiny: 'Eighths and thirds', stage: 'fractions-decimals-percentages', year: 8, tags: FDP },
  { id: 'rates-y8', label: 'Rates: speed and the price for one', tiny: 'Speed and price', stage: 'fractions-decimals-percentages', year: 8, tags: RATE },
  { id: 'crossing-angles', label: 'Angles where two lines cross', tiny: 'Crossing lines', stage: 'measurement-geometry', year: 8, tags: CROSS },
  { id: 'area-shapes-y8', label: 'Area of parallelograms and trapeziums', tiny: 'Area of 4-sided', stage: 'measurement-geometry', year: 8, tags: AREA },
  { id: 'prism-volume', label: 'Volume of a prism', tiny: 'Volume of a prism', stage: 'measurement-geometry', year: 8, tags: PRISM },
  { id: 'four-quadrants', label: 'Points on a grid below zero', tiny: 'Points below zero', stage: 'algebra', year: 8, tags: QUADS },
  { id: 'mean-back', label: 'Working back from the mean', tiny: 'Back from the mean', stage: 'data-chance', year: 8, tags: MEAN },
  { id: 'two-events', label: 'The chance of two things together', tiny: 'Two chances', stage: 'data-chance', year: 8, tags: TWO },
] as const;
