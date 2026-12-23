/**
 * Help me for the measure card of the gap skills (skillPacks/gapMeasure.ts). Each matches only its own question (the exact
 * prompt and answer line) and works from the numbers shown.
 */
import { ABOUT, TRI_CLUES, TRI_COUNTS, TRI_NAMES, UNIT_THINGS, type Measure } from '../skillPacks/gapMeasure';
import { num, show as n } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, steps: string[], show: string[]): HelpCard => ({ kind, title, steps, show });
const round = (v: number) => Math.round(v * 1000) / 1000;
const line = (q: HelpQuestion) => q.parts.join(' | ');

// ---------------------------------------------------------------- thousandths

const thousandths: Helper = (q) => {
  const [x, op, y, eq, blank] = q.parts;
  if (q.parts.length !== 5 || eq !== '=' || blank !== '?' || q.prompt || q.choiceLabels || (op !== '+' && op !== '−')) return null;
  // Its own sums only: a number with 3 decimal places, or 1 take some thousandths.
  if (!(/^0\.\d{3}$/.test(x) || (x === '1' && /^0\.00\d$/.test(y))) || !/^0\.\d{1,3}$/.test(y)) return null;
  const a = Math.round(Number(x) * 1000);
  const b = Math.round(Number(y) * 1000);
  const r = op === '+' ? a + b : a - b;
  return card('thousandths', 'Count in thousandths', [
    `${x} is ${a} thousandths and ${y} is ${b} thousandths.`,
    `${op === '+' ? 'Add' : 'Take away'} the thousandths: ${a} ${op} ${b}.`,
    'Write that many thousandths as a decimal. What do you get? ?',
  ], [`${a} ${op} ${b} = ${r} thousandths.`, answerLine(round(r / 1000))]);
};

// ---------------------------------------------------------------- stories

const tenthsOf = (text: string) => Math.round(Number(text) * 10);

const story: Helper = (q) => {
  const p = q.prompt ?? '';
  const [, blank, after] = q.parts;
  if (q.parts.length !== 3 || blank !== '?' || q.choiceLabels) return null;
  const unit = /^(m|L|kg|km)\b/.exec(after)?.[1];
  if (!unit) return null;
  const times = /\b(\d) (?:bottles|bags of apples|laps|pieces of string)\b.*?\b[Ee]ach\b.*?(\d+(?:\.\d+)?) (?:m|L|kg|km)\b/.exec(p);
  if (times) {
    const [count, v] = [Number(times[1]), tenthsOf(times[2])];
    return card('decimal-story', 'Count in tenths', [
      `Each one is ${times[2]} ${unit}, which is ${v} tenths.`,
      `There are ${count} of them: ${count} × ${v} = ${count * v} tenths.`,
      `10 tenths make 1 ${unit}. So how many ${unit} is that? ?`,
    ], [`${count} × ${v} = ${count * v} tenths.`, answerLine(round((count * v) / 10))]);
  }
  const m = /(\d+(?:\.\d+)?) (?:m|L|kg|km)\b.*?(\d+(?:\.\d+)?) (?:m|L|kg|km)\b/.exec(p);
  const take = /cuts off|pours out|uses/.test(p);
  if (!m || !(take || /together|How far does Tui|joins|^Mix /.test(p))) return null;
  const [a, b] = [tenthsOf(m[1]), tenthsOf(m[2])];
  const sign = take ? '−' : '+';
  const r = take ? a - b : a + b;
  return card('decimal-story', take ? 'Take away the tenths' : 'Add the tenths', [
    take ? 'Some is used up or cut off, so take away.' : 'The two amounts go together, so add.',
    `${m[1]} is ${a} tenths and ${m[2]} is ${b} tenths.`,
    `${a} ${sign} ${b} tenths. How many ${unit} is that? ?`,
  ], [`${a} ${sign} ${b} = ${r} tenths.`, answerLine(round(r / 10))]);
};

// ---------------------------------------------------------------- money

const cash = (cents: number) => (cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`);

/** "4 × $4.50" split into dollars and cents. */
function lots(count: number, cents: number) {
  const d = Math.floor(cents / 100);
  const c = cents % 100;
  return { d, c, dollarsPart: count * d * 100, centsPart: count * c };
}

const moneyTotal: Helper = (q) => {
  const m = /^Each [a-z ]+? costs (\$\d+\.\d\d)\. How much do (\d) [a-z ]+\?$/.exec(q.prompt ?? '');
  if (!m || q.parts.length !== 3 || q.parts[1] !== '$' || q.parts[2] !== '?') return null;
  const cents = Math.round(num(m[1])! * 100);
  const count = Number(m[2]);
  const { d, c, dollarsPart, centsPart } = lots(count, cents);
  return card('money-lots', 'Dollars first, then cents', [
    `Split ${m[1]} into $${d} and ${c}c.`,
    `${count} lots of $${d} is ${cash(dollarsPart)}, and ${count} lots of ${c}c is ${cash(centsPart)}.`,
    `${cash(dollarsPart)} + ${cash(centsPart)} = ?`,
  ], [`${cash(dollarsPart)} + ${cash(centsPart)} = ${cash(count * cents)}.`, answerLine(cents * count % 100 ? ((count * cents) / 100).toFixed(2) : (count * cents) / 100)]);
};

const moneyEnough: Helper = (q) => {
  const m = /^You have \$(\d+)\. Each [a-z ]+? costs (\$\d+\.\d\d)\. Can you buy (\d) ([a-z ]+)\?$/.exec(q.prompt ?? '');
  if (!m || line(q) !== 'The answer is | ?' || !q.choiceLabels) return null;
  const have = Number(m[1]) * 100;
  const cents = Math.round(num(m[2])! * 100);
  const count = Number(m[3]);
  const cost = count * cents;
  const left = have - cost;
  const right = left > 0 ? `Yes, ${cash(left)} left` : `No, ${cash(-left)} short`;
  return card('money-enough', 'Find the cost, then compare', [
    `First find what ${count} ${m[4]} cost: ${count} lots of ${m[2]}.`,
    `${count} × ${m[2]} = ${cash(cost)}.`,
    `You have $${m[1]}. Is ${cash(cost)} more or less than that, and by how much? ?`,
  ], [left > 0 ? `${cash(have)} − ${cash(cost)} = ${cash(left)} left over.` : `${cash(cost)} − ${cash(have)} = ${cash(-left)} more than you have.`, answerLine(right)]);
};

// ---------------------------------------------------------------- sensible measures

const ANCHORS: Record<Measure, string> = {
  heavy: 'A raisin weighs about 1 g. A litre of water weighs 1 kg, which is 1000 g.',
  long: '1 mm is a tiny dot, 1 cm is a finger width, 1 m is a big step, 1 km is a long walk.',
  holds: 'A few drops make 1 mL. A big milk bottle holds 2 L, which is 2000 mL.',
};

const aboutCard: Helper = (q) => {
  const a = ABOUT.find((x) => q.prompt === `About ${x.ask}?`);
  if (!a || !q.choiceLabels || q.parts[1] !== '?' || !/^It (is|holds) about$/.test(q.parts[0])) return null;
  return card('sensible-measure', 'Compare with something you know', [
    ANCHORS[a.kind],
    'Picture the real thing next to something you know.',
    'Test each choice. Which one makes sense? ?',
  ], [`The others are far too big or far too small.`, answerLine(a.right)]);
};

const unitCard: Helper = (q) => {
  const found = UNIT_THINGS.find(([thing]) => q.prompt === `Which unit is best for ${thing}?`);
  if (!found || !q.choiceLabels || line(q) !== 'The best unit is | ?') return null;
  const [thing, kind, right] = found;
  const first = {
    heavy: 'Weight is measured in grams (light things) or kilograms (heavy things).',
    long: ANCHORS.long,
    holds: 'How much liquid is measured in millilitres (small amounts) or litres (big amounts).',
  }[kind];
  return card('best-unit', 'Pick a unit that gives an easy number', [
    first,
    { heavy: 'Is this thing light or heavy?', long: 'Is it tiny, about a hand long, about a room long, or very far?', holds: 'Is this a little liquid or a lot?' }[kind],
    'Which unit gives a number that is not tiny and not huge? ?',
  ], [`We use ${right} for ${thing}.`, answerLine(right)]);
};

// ---------------------------------------------------------------- triangles

const triName: Helper = (q) => {
  if (line(q) !== 'The triangle is | ?' || !q.choiceLabels) return null;
  const t = TRI_CLUES.findIndex((clues) => clues.some(([clue]) => q.prompt === `${clue} Which kind of triangle is it?`));
  if (t < 0) return null;
  const clue = q.prompt!.replace(' Which kind of triangle is it?', '');
  return card('triangle-names', 'Match the clue to the name', [
    'Equilateral: all sides match. Isosceles: only two match. Scalene: none match.',
    'Right-angled: named for its square corner.',
    `Your clue: “${clue}” Which name fits it? ?`,
  ], [`That is what ${t === 2 || t === 3 ? 'a' : 'an'} ${TRI_NAMES[t]} triangle is like.`, answerLine(TRI_NAMES[t])]);
};

const triCount: Helper = (q) => {
  const found = TRI_COUNTS.find(([kind, what]) => q.prompt === `How many equal ${what} does ${kind} triangle have?`);
  if (!found || q.parts[1] !== '?' || q.parts[0] !== 'It has') return null;
  const [kind, what, count] = found;
  const picture = {
    'an isosceles': 'Picture a tent shape: two sides lean together, and the bottom is its own length.',
    'an equilateral': '“Equi” means equal. Picture a triangle that looks the same whichever side is down.',
    'a scalene': 'Picture a lopsided triangle: a short side, a middle side and a long side.',
  }[kind]!;
  return card('triangle-equal', 'Picture the triangle', [
    picture,
    what === 'sides' ? 'Count the sides that are the same length as another side. ?' : 'Matching sides make matching angles. How many angles match another angle? ?',
  ], [`${kind[0].toUpperCase()}${kind.slice(1)} triangle has ${count} equal ${what}.`, answerLine(count)]);
};

// ---------------------------------------------------------------- inside angles

const insideTri: Helper = (q) => {
  const m = /^A triangle has angles of (\d+)° and (\d+)°\. How big is the third angle\?$/.exec(q.prompt ?? '');
  if (!m || line(q) !== 'The third angle is | ?°') return null;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return card('triangle-sum', 'A triangle makes 180°', [
    'The 3 angles in a triangle add up to 180°.',
    `The two you know: ${a}° + ${b}° = ${a + b}°.`,
    `180 − ${a + b} = ?`,
  ], [`180° − ${a + b}° = ${n(180 - a - b)}°.`, answerLine(180 - a - b)]);
};

const insideQuad: Helper = (q) => {
  const m = /^Three angles of a 4-sided shape are (\d+)°, (\d+)° and (\d+)°\. How big is the last one\?$/.exec(q.prompt ?? '');
  if (!m || line(q) !== 'The last angle is | ?°') return null;
  const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const sum = a + b + c;
  return card('four-sides-sum', 'A 4-sided shape makes 360°', [
    'The 4 angles in a 4-sided shape add up to 360°.',
    `The three you know: ${a}° + ${b}° + ${c}° = ${sum}°.`,
    `360 − ${sum} = ?`,
  ], [`360° − ${sum}° = ${360 - sum}°.`, answerLine(360 - sum)]);
};

export const GAP_MEASURE_HELPERS: Helper[] = [thousandths, story, moneyTotal, moneyEnough, aboutCard, unitCard, triName, triCount, insideTri, insideQuad];
