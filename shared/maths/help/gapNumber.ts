/**
 * Help me for the Year 6 number gap skills (skillPacks/gapNumber.ts). Tried before most helpers, so each one matches only
 * its own question: the exact words and numbers of its own size.
 */
import { num, show } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, steps: string[], show: string[]): HelpCard => ({ kind, title, steps, show });

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
const labelsOf = (q: HelpQuestion) => q.choiceLabels ?? [];
const nums = (q: HelpQuestion) => labelsOf(q).map((l) => num(l) ?? NaN);
const is = (q: HelpQuestion, ...want: (string | null)[]) => q.parts.length === want.length && want.every((w, i) => w === null || q.parts[i] === w);
const big = (v: number | null): v is number => v !== null && Number.isInteger(v) && v >= 1000000;

// ---------------------------------------------------------------- place value

const worth: Helper = (q) => {
  if (!is(q, 'In', null, 'the', null, 'is worth', '?') || labelsOf(q).length !== 4) return null;
  const n = num(q.parts[1]);
  const d = q.parts[3];
  if (!big(n)) return null;
  const text = String(n);
  const place = text.length - 1 - text.indexOf(d);
  const value = Number(d) * 10 ** place;
  const right = labelsOf(q).find((l) => num(l) === value);
  if (!right) return null;
  return card('place-value', 'Find the place of the digit', [
    'Count the places from the right: ones, tens, hundreds, thousands …',
    `The ${d} is in the ${PLACES[place]} place.`,
    `What is ${d} ${PLACES[place]} as a number? ?`,
  ], [`${d} ${PLACES[place]} is ${show(value)}.`, answerLine(right)]);
};

const build: Helper = (q) => {
  if (q.prompt !== 'Which number is this?' || !is(q, null, '+', null, '+', null, '=', '?') || labelsOf(q).length !== 4) return null;
  const [a, b, c] = [num(q.parts[0]), num(q.parts[2]), num(q.parts[4])];
  if (!big(a) || b === null || c === null) return null;
  const right = labelsOf(q).find((l) => num(l) === a + b + c);
  if (!right) return null;
  const place = (v: number) => `${String(v)[0]} goes in the ${PLACES[String(v).length - 1]}`;
  return card('place-value', 'Put each digit in its place', [
    `The number has ${String(a).length} digits, because ${show(a)} is the biggest part.`,
    `${place(a)}, ${place(b)} and ${place(c)}.`,
    'Every other place gets a 0. Which number is that? ?',
  ], [`${show(a)} + ${show(b)} + ${show(c)} = ${show(a + b + c)}.`, answerLine(right)]);
};

// ---------------------------------------------------------------- comparing

/** "4 580 200 has 5": narrows the numbers place by place from the left until one is left. */
function narrow(labels: string[], biggest: boolean): string[] {
  const out: string[] = [];
  const length = Math.max(...labels.map((l) => String(num(l)).length));
  let left = labels.filter((l) => String(num(l)).length === length);
  if (left.length < labels.length) out.push(`Count the digits: ${labels.filter((l) => !left.includes(l)).join(', ')} has fewer digits, so it is smaller.`);
  for (let i = 0; i < length && left.length > 1; i++) {
    const at = left.map((l) => Number(String(num(l))[i]));
    if (at.every((d) => d === at[0])) continue;
    const best = biggest ? Math.max(...at) : Math.min(...at);
    out.push(`Look at the ${PLACES[length - 1 - i]}: ${left.map((l, j) => `${l} has ${at[j]}`).join(', ')}.`);
    left = left.filter((_, j) => at[j] === best);
  }
  return out;
}

const size: Helper = (q) => {
  const m = /^Which number is the (biggest|smallest)\?$/.exec(q.prompt ?? '');
  if (!m || !is(q, `The ${m[1]} number is`, '?') || labelsOf(q).length !== 4 || !nums(q).every((v) => v >= 100000)) return null;
  const biggest = m[1] === 'biggest';
  const best = (biggest ? Math.max : Math.min)(...nums(q));
  const right = labelsOf(q)[nums(q).indexOf(best)];
  return card('compare', 'Compare from the left', [
    ...narrow([...labelsOf(q)], biggest).slice(0, 3),
    `Which number is the ${m[1]}? ?`,
  ], [`${right} is the ${m[1]}.`, answerLine(right)]);
};

const truth: Helper = (q) => {
  if (q.prompt !== 'Which one is true?' || !is(q, 'The true one is', '?') || labelsOf(q).length !== 4) return null;
  const read = labelsOf(q).map((l) => /^([\d\s]+?) ([<>]) ([\d\s]+)$/.exec(l));
  if (!read.every(Boolean)) return null;
  const at = read.findIndex((m) => (m![2] === '>') === num(m![1])! > num(m![3])!);
  if (at < 0) return null;
  const [, x, sign, y] = read[at]!;
  const right = labelsOf(q)[at];
  return card('compare', 'Check each sign', [
    '> means "is bigger than". < means "is smaller than".',
    'For each one, find the bigger number: count the digits, then compare from the left.',
    'The wide end of the sign must face the bigger number. Which one does that? ?',
  ], [`${x} is ${sign === '>' ? 'bigger' : 'smaller'} than ${y}.`, answerLine(right)]);
};

// ---------------------------------------------------------------- 10 times

const tenTimes: Helper = (q) => {
  const m = /^10 times (bigger|smaller) than ([\d\s]+) is$/.exec(q.parts[0] ?? '');
  if (!m || !is(q, null, '?')) return null;
  const n = num(m[2]);
  if (n === null) return null;
  const up = m[1] === 'bigger';
  const answer = up ? n * 10 : n / 10;
  return card('times-ten', up ? '10 times bigger: one place left' : '10 times smaller: one place right', [
    `Every digit of ${show(n)} moves one place to the ${up ? 'left' : 'right'}.`,
    up ? `So ${show(n)} gets one more 0 on the end.` : `So ${show(n)} loses one 0 from the end.`,
    'What number is that? ?',
  ], [`${show(n)} ${up ? '×' : '÷'} 10 = ${show(answer)}.`, answerLine(answer)]);
};

const UNIT: Record<string, number> = { thousands: 1000, 'ten thousands': 10000, 'hundred thousands': 100000 };

const howMany: Helper = (q) => {
  const m = /^(thousands|ten thousands|hundred thousands) make (\d) million$/.exec(q.parts[1] ?? '');
  if (!m || !is(q, '?', null)) return null;
  const unit = UNIT[m[1]];
  const millions = Number(m[2]);
  const each = 1000000 / unit;
  const answer = millions * each;
  return card('times-ten', 'Start with 1 million', [
    `1 million is 1\u00A0000\u00A0000. 1 ${m[1].slice(0, -1)} is ${show(unit)}.`,
    `${show(each)} lots of ${show(unit)} make 1 million.`,
    millions === 1 ? `So how many ${m[1]} make 1 million? ?` : `You need ${millions} million, so take ${millions} lots of ${show(each)}: ?`,
  ], [millions === 1 ? `${show(each)} × ${show(unit)} = 1\u00A0000\u00A0000.` : `${millions} × ${show(each)} = ${show(answer)}.`, answerLine(answer)]);
};

// ---------------------------------------------------------------- rounding

const rounding: Helper = (q) => {
  const m = /^([\d\s]+) to the nearest (10|100|1000|100\s000|million) is$/.exec(q.parts[0] ?? '');
  if (q.prompt !== 'Round this number.' || !m || !is(q, null, '?')) return null;
  const n = num(m[1]);
  const unit = m[2] === 'million' ? 1000000 : num(m[2]);
  if (n === null || unit === null) return null;
  const low = Math.floor(n / unit) * unit;
  const half = low + unit / 2;
  const up = n > half;
  const answer = up ? low + unit : low;
  return card('rounding', 'Which one is it closer to?', [
    `${show(n)} is between ${show(low)} and ${show(low + unit)}.`,
    `Half way between them is ${show(half)}.`,
    `Is ${show(n)} below or above half way? So what does it round to? ?`,
  ], [`${show(n)} is ${up ? 'above' : 'below'} ${show(half)}, so round ${up ? 'up' : 'down'}.`, answerLine(answer)]);
};

// ---------------------------------------------------------------- in your head, and making a million

const mental: Helper = (q) => {
  if (q.prompt !== 'Work it out in your head.' || q.parts.length !== 5 || q.parts[3] !== '=' || q.parts[4] !== '?') return null;
  const [a, b] = [num(q.parts[0]), num(q.parts[2])];
  const add = q.parts[1] === '+';
  if (a === null || b === null || (!add && q.parts[1] !== '−')) return null;
  const unit = a % 100000 === 0 && b % 100000 === 0 ? 100000 : 10000;
  const word = unit === 100000 ? 'hundred thousands' : 'ten thousands';
  const [x, y] = [a / unit, b / unit];
  const z = add ? x + y : x - y;
  const sign = add ? '+' : '−';
  return card('place-units', `Think in ${word}`, [
    `${show(a)} is ${x} ${word}. ${show(b)} is ${y} ${word}.`,
    `${x} ${sign} ${y} = ${z}, so there are ${z} ${word}.`,
    `How do you write ${z} ${word} as a number? ?`,
  ], [`${z} ${word} is ${show(z * unit)}.`, answerLine(z * unit)]);
};

const million: Helper = (q) => {
  if (q.prompt !== 'Think about 1 million.' || q.parts.length !== 5 || q.parts[2] !== '?') return null;
  const add = q.parts[1] === '+';
  const given = num(q.parts[add ? 0 : 4]);
  const total = num(q.parts[add ? 4 : 0]);
  if (given === null || total !== 1000000) return null;
  const k = given / 1000;
  const answer = total - given;
  const next = Math.ceil(k / 100) * 100;
  const steps = next > k && next < 1000 ? `Count up: ${k} to ${next} is ${next - k}, then ${next} to 1000 is ${1000 - next}.` : `Count up from ${k} to 1000.`;
  return card('make-million', 'Think in thousands', [
    `1 million is 1000 thousand. ${show(given)} is ${k} thousand.`,
    steps,
    'How many thousands is that altogether? Write it as a number: ?',
  ], [`${k} + ${1000 - k} = 1000, so it is ${1000 - k} thousand.`, answerLine(answer)]);
};

// ---------------------------------------------------------------- about how much

const estimate: Helper = (q) => {
  if (q.prompt !== 'Round each number to the nearest thousand first.' || q.parts.length !== 5 || q.parts[3] !== 'is about') return null;
  const [a, b] = [num(q.parts[0]), num(q.parts[2])];
  if (a === null || b === null) return null;
  const add = q.parts[1] === '+';
  const [x, y] = [Math.round(a / 1000) * 1000, Math.round(b / 1000) * 1000];
  const answer = add ? x + y : x - y;
  const sign = add ? '+' : '−';
  return card('estimate', 'Round first, then work it out', [
    `${show(a)} is very close to ${show(x)}.`,
    `${show(b)} is very close to ${show(y)}.`,
    `Now do the easy one: ${show(x)} ${sign} ${show(y)} = ?`,
  ], [`${show(x)} ${sign} ${show(y)} = ${show(answer)}.`, answerLine(answer)]);
};

// ---------------------------------------------------------------- one step of a column sum

const onesDigit: Helper = (q) => {
  const m = /^In (\d+) \+ (\d+), the ones make (1\d)\.$/.exec(q.prompt ?? '');
  if (!m || !is(q, 'The digit in the ones place is', '?')) return null;
  const sum = Number(m[3]);
  return card('column', 'Split it into tens and ones', [
    `${sum} is 1 ten and some ones.`,
    'The 1 ten moves over to the tens column. Only the ones stay.',
    `Take 10 from ${sum}. What is left? ?`,
  ], [`${sum} − 10 = ${sum - 10}.`, answerLine(sum - 10)]);
};

const swapOnes: Helper = (q) => {
  const m = /^In (\d+) − (\d+), you swap a ten for 10 ones\.$/.exec(q.prompt ?? '');
  if (!m || !is(q, 'Now the number of ones is', '?')) return null;
  const top = Number(m[1]) % 10;
  return card('column', 'Add the 10 new ones', [
    `${m[1]} has ${top} ones to start with.`,
    'Swapping one ten gives you 10 more ones.',
    `10 + ${top} = ?`,
  ], [`10 + ${top} = ${top + 10}.`, answerLine(top + 10)]);
};

const whichSwap: Helper = (q) => {
  if (q.prompt !== 'Which one needs a swap?' || !is(q, 'The one that needs a swap is', '?') || labelsOf(q).length !== 4) return null;
  const sums = labelsOf(q).map((l) => /^(\d\d) − (\d\d)$/.exec(l));
  if (!sums.every(Boolean)) return null;
  const at = sums.findIndex((m) => Number(m![1]) % 10 < Number(m![2]) % 10);
  if (at < 0) return null;
  const right = labelsOf(q)[at];
  const [, a, b] = sums[at]!;
  return card('column', 'Look at the ones', [
    'You need a swap when the top number has fewer ones than the bottom one.',
    `Ones, top and bottom: ${sums.map((m) => `${m![0]} has ${m![1][1]} and ${m![2][1]}`).join(', ')}.`,
    'Which one has the smaller digit on top? ?',
  ], [`In ${a} − ${b}, ${a[1]} ones is less than ${b[1]} ones.`, answerLine(right)]);
};

// ---------------------------------------------------------------- times by a 2-digit number

const timesTens: Helper = (q) => {
  if (q.prompt !== 'Times by a 2-digit number.' || q.parts.length !== 5 || q.parts[1] !== '×' || q.parts[4] !== '?') return null;
  const [a, b] = [num(q.parts[0]), num(q.parts[2])];
  if (a === null || b === null || b % 10 !== 0) return null;
  const t = b / 10;
  return card('times', `Times ${t}, then times 10`, [
    `${b} is ${t} × 10.`,
    `${a} × ${t} = ${a * t}.`,
    `${a * t} × 10 = ?`,
  ], [`${a * t} × 10 = ${show(a * b)}.`, answerLine(a * b)]);
};

const oneLot: Helper = (q) => {
  const p = /^(\d0) × (\d\d) = ([\d\s]+)\.$/.exec(q.prompt ?? '');
  const m = /^So (\d\d) × (\d\d) is$/.exec(q.parts[0] ?? '');
  if (!p || !m || !is(q, null, '?') || p[2] !== m[2]) return null;
  const [t, other, x] = [Number(p[1]), Number(m[1]), Number(m[2])];
  if (Math.abs(other - t) !== 1) return null;
  const up = other > t;
  const base = t * x;
  const answer = other * x;
  return card('times', up ? 'One more lot' : 'One lot less', [
    `${other} × ${x} is ${up ? 'one more' : 'one less'} lot of ${x} than ${t} × ${x}.`,
    `So ${up ? 'add' : 'take away'} ${x} ${up ? 'to' : 'from'} ${show(base)}.`,
    `${show(base)} ${up ? '+' : '−'} ${x} = ?`,
  ], [`${show(base)} ${up ? '+' : '−'} ${x} = ${show(answer)}.`, answerLine(answer)]);
};

export const GAP_NUMBER_HELPERS: Helper[] = [worth, build, size, truth, tenTimes, howMany, rounding, mental, million, estimate, onesDigit, swapOnes, whichSwap, timesTens, oneLot];
