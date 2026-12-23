/**
 * Help me for the ten Year 8 skills of 24 Dec 2026 (skillPacks/moreY8Skills.ts). Each helper matches only its own words and does the
 * hard step with the question's own numbers; "Show me" finishes the working.
 */
import { show } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, steps: string[], work: string[], answer: number | string): HelpCard => ({ kind, title, steps, show: [...work, answerLine(answer)] });
const say = (q: HelpQuestion) => q.prompt ?? '';
const near = (n: number) => Math.round(n * 1e6) / 1e6;

const brackets: Helper = (q) => {
  const p = q.parts;
  const out = p.length === 5 && p[4] === '?' ? /^(\d)\(([a-z]) ([+−]) (\d)\)$/.exec(p[0]) : null;
  if (out) {
    const [k, c] = [Number(out[1]), Number(out[4])];
    return card('brackets', 'Times both things in the brackets', [
      `${p[0]} means ${k} lots of everything inside.`,
      `${k} lots of ${out[2]} is ${k}${out[2]}. That part is done.`,
      `Now ${k} lots of ${c}: ${k} × ${c} = ?`,
    ], [`${k} × ${c} = ${k * c}.`], k * c);
  }
  const back = p.length === 5 && p[3] === '?' && p[4] === ')' ? /^(\d)([a-z]) ([+−]) (\d+)$/.exec(p[0]) : null;
  if (!back) return null;
  const [k, total] = [Number(back[1]), Number(back[4])];
  return card('brackets', `Share both parts by ${k}`, [
    `The ${k} in front of the brackets times everything inside.`,
    `${k} × ${back[2]} makes ${k}${back[2]}. That part is done.`,
    `What times ${k} makes ${total}? ${total} ÷ ${k} = ?`,
  ], [`${k} × ${total / k} = ${total}.`], total / k);
};

const area: Helper = (q) => {
  const para = /^A parallelogram: base (\d+) cm, height (\d+) cm\.$/.exec(say(q));
  if (para) {
    const [b, h] = [Number(para[1]), Number(para[2])];
    return card('area', 'Slide it into a rectangle', [
      'Cut the slanted end off and slide it to the other side. It makes a rectangle.',
      `The rectangle is ${b} cm long and ${h} cm high.`,
      `Base times height: ${b} × ${h} = ?`,
    ], [`${b} × ${h} = ${b * h}.`], b * h);
  }
  const trap = /^A trapezium: parallel sides (\d+) cm and (\d+) cm, height (\d+) cm\.$/.exec(say(q));
  if (!trap) return null;
  const [a, b, h] = trap.slice(1).map(Number);
  const mid = (a + b) / 2;
  return card('area', 'Use the width halfway up', [
    `Add the two parallel sides: ${a} + ${b} = ${a + b}.`,
    `Halve it to get the width halfway up: ${a + b} ÷ 2 = ${mid}.`,
    `Times the height: ${mid} × ${h} = ?`,
  ], [`${mid} × ${h} = ${mid * h}.`], mid * h);
};

const prism: Helper = (q) => {
  const end = /^A prism\. Its end has an area of (\d+) cm²\. It is (\d+) cm long\.$/.exec(say(q));
  if (end) {
    const [e, l] = [Number(end[1]), Number(end[2])];
    return card('volume', 'Think of slices', [
      'Cut the prism into slices 1 cm thick, like bread.',
      `Each slice has ${e} little cubes, and there are ${l} slices.`,
      `${e} × ${l} = ?`,
    ], [`${e} × ${l} = ${e * l}.`], e * l);
  }
  const tri = /^A prism with a triangle end: base (\d+) cm, height (\d+) cm\. It is (\d+) cm long\.$/.exec(say(q));
  if (!tri) return null;
  const [b, h, l] = tri.slice(1).map(Number);
  const e = (b * h) / 2;
  return card('volume', 'Find the end first', [
    `The end is a triangle, half of a ${b} by ${h} rectangle.`,
    `${b} × ${h} = ${b * h}, and half of that is ${e}.`,
    `Times the length: ${e} × ${l} = ?`,
  ], [`${e} × ${l} = ${e * l}.`], e * l);
};

const decimals: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '×' || p[3] !== '=' || p[4] !== '?' || !/^\d\.\d$/.test(p[0]) || !/^0\.\d$/.test(p[2])) return null;
  const a = Math.round(Number(p[0]) * 10);
  const b = Math.round(Number(p[2]) * 10);
  const answer = near((a * b) / 100);
  return card('decimals', 'Times without the points, then put them back', [
    `Leave the points out: ${a} × ${b} = ${a * b}.`,
    `${p[0]} is ${a} tenths and ${p[2]} is ${b} tenths. Tenths times tenths makes hundredths.`,
    `So it is ${a * b} hundredths. How do you write that? ?`,
  ], [`${a * b} hundredths is ${show(answer)}.`], answer);
};

const eighths: Helper = (q) => {
  const p = q.parts;
  const labels = q.choiceLabels ?? [];
  const eighth = p.length === 3 && p[1] === '=' && p[2] === '?' ? /^([1357])\/8$/.exec(p[0]) : null;
  if (eighth && labels.length === 4) {
    const n = Number(eighth[1]);
    const percent = labels[0].endsWith('%');
    const one = percent ? 12.5 : 0.125;
    const quarter = percent ? '25%' : '0.25';
    const tail = percent ? '%' : '';
    const right = `${show(near(n * one))}${tail}`;
    const quarters = (n - 1) / 2;
    if (n === 1) return card('eighths', 'Half of a quarter', [`A quarter is ${quarter}.`, 'An eighth is half of a quarter.', `Half of ${quarter} is ?`], [`Half of ${quarter} is ${right}.`], right);
    const base = `${show(near(quarters * one * 2))}${tail}`;
    return card('eighths', 'Quarters and one more eighth', [
      `A quarter is ${quarter}, so one eighth is half of that: ${show(one)}${tail}.`,
      `${n}/8 is ${n - 1}/8 and one more eighth. ${n - 1}/8 is ${quarters}/4, which is ${base}.`,
      `${base} + ${show(one)}${tail} = ?`,
    ], [`${base} + ${show(one)}${tail} = ${right}.`], right);
  }
  const third = p.length === 3 && p[1] === 'is about' && p[2] === '?' ? /^([12])\/3$/.exec(p[0]) : null;
  if (!third || labels.length !== 4) return null;
  const percent = labels[0].endsWith('%');
  const right = percent ? (third[1] === '1' ? '33%' : '67%') : third[1] === '1' ? '0.33' : '0.67';
  return third[1] === '1'
    ? card('thirds', 'Share 100 between 3', ['The whole is 100 hundredths.', '3 × 33 = 99, so each third is a little more than 33 hundredths.', `Which choice is 33 hundredths? ?`], [`33 hundredths is ${right}.`], right)
    : card('thirds', 'Take one third away from 100', ['The whole is 100 hundredths. One third is about 33 hundredths.', 'Two thirds is what is left: 100 − 33 = 67.', 'Which choice is 67 hundredths? ?'], [`67 hundredths is ${right}.`], right);
};

const rates: Helper = (q) => {
  const speed = /^A (?:car|train|bike) goes (\d+) km in (\d+) hours\.$/.exec(say(q));
  if (speed) {
    const [km, h] = [Number(speed[1]), Number(speed[2])];
    return card('rates', 'Share the trip between the hours', [`${km} km is for all ${h} hours.`, `Each hour gets the same, so share ${km} between ${h}.`, `${km} ÷ ${h} = ?`], [`${h} × ${km / h} = ${km}, so ${km} ÷ ${h} = ${km / h}.`], km / h);
  }
  const price = /^(\d+) (kg|L|m) of [a-z]+ costs \$(\d+)\.$/.exec(say(q));
  if (price) {
    const [n, total] = [Number(price[1]), Number(price[3])];
    return card('rates', 'Share the price', [`$${total} pays for ${n} ${{ kg: 'kilograms', L: 'litres', m: 'metres' }[price[2]] ?? ''}.`, `Share the $${total} into ${n} equal parts, one for each ${{ kg: 'kilogram', L: 'litre', m: 'metre' }[price[2]] ?? ''}.`, `${total} ÷ ${n} = ?`], [`${n} × ${total / n} = ${total}, so ${total} ÷ ${n} = ${total / n}.`], total / n);
  }
  const flow = /^A (?:tap|printer|machine) [a-z]+ (\d+) [A-Za-z]+ in (\d+) minutes\.$/.exec(say(q));
  const long = /^In (\d+) minutes it /.exec(q.parts[0] ?? '');
  if (!flow || !long) return null;
  const [amount, mins, all] = [Number(flow[1]), Number(flow[2]), Number(long[1])];
  const times = all / mins;
  return card('rates', 'How many times longer?', [`${all} minutes is ${times} lots of ${mins} minutes.`, `So it does ${times} lots of ${amount}.`, `${times} × ${amount} = ?`], [`${times} × ${amount} = ${times * amount}.`], times * amount);
};

const crossing: Helper = (q) => {
  const m = /^Two straight lines cross\. One angle is (\d+)°\.$/.exec(say(q));
  if (!m) return null;
  const a = Number(m[1]);
  if (q.parts[0] === 'Opposite angle') return card('angles', 'Opposite angles match', ['Two crossing lines make an X.', 'The angles across from each other in the X are the same size.', `So the angle across from ${a}° is ?`], [`Across from ${a}° is ${a}° too.`], a);
  if (q.parts[0] !== 'Next angle') return null;
  return card('angles', 'Two angles make a straight line', ['The two angles sit side by side on one straight line.', 'Angles on a straight line add up to 180°.', `180 − ${a} = ?`], [`180 − ${a} = ${180 - a}.`], 180 - a);
};

const quarters: Helper = (q) => {
  const f = q.figure as { kind?: string; four?: boolean; points?: { x: number; y: number; label?: string }[] } | undefined;
  if (f?.kind !== 'grid' || !f.four || !f.points?.length) return null;
  const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));
  const across = (n: number) => `${Math.abs(n)} to the ${n < 0 ? 'left' : 'right'}`;
  const updown = (n: number) => `${Math.abs(n)} ${n < 0 ? 'down' : 'up'}`;
  const which = /^\((−?\d), (−?\d)\)$/.exec(q.parts[0] ?? '');
  if (which) {
    const [x, y] = [which[1], which[2]].map((t) => Number(t.replace('−', '-')));
    const hit = f.points.find((p) => p.x === x && p.y === y)?.label;
    if (!hit) return null;
    return card('coord', 'Across first, then up or down', ['Start in the middle, at 0.', `The first number is ${minus(x)}: go ${across(x)}.`, `The second number is ${minus(y)}: go ${updown(y)}. Which point is there? ?`], [`${across(x)}, then ${updown(y)}, lands on ${hit}.`], hit);
  }
  const p = f.points[0];
  const letter = q.parts[0];
  if (letter !== 'x' && letter !== 'y') return null;
  return letter === 'x'
    ? card('coord', 'x is how far across', ['Put your finger on point A.', 'Go straight up or down to the line that goes across.', 'Read the number there. Left of 0 is below zero. x = ?'], [`Point A is ${across(p.x)} of 0.`], minus(p.x))
    : card('coord', 'y is how far up or down', ['Put your finger on point A.', 'Go straight across to the line that goes up and down.', 'Read the number there. Under 0 is below zero. y = ?'], [`Point A is ${updown(p.y)} from 0.`], minus(p.y));
};

const meanBack: Helper = (q) => {
  const total = /^(\d) numbers have a mean of (\d+)\.$/.exec(say(q));
  if (total) {
    const [n, m] = [Number(total[1]), Number(total[2])];
    return card('mean', 'Make them all the same', [`The mean is the fair share. Pretend all ${n} numbers are ${m}.`, `That is ${n} lots of ${m}.`, `${n} × ${m} = ?`], [`${n} × ${m} = ${n * m}.`], n * m);
  }
  const missing = /^Three numbers have a mean of (\d+)\. Two of them are (\d+) and (\d+)\.$/.exec(say(q));
  if (!missing) return null;
  const [m, a, b] = missing.slice(1).map(Number);
  return card('mean', 'Find the total first', [`3 numbers with a mean of ${m} add up to 3 × ${m} = ${3 * m}.`, `The two you know add up to ${a} + ${b} = ${a + b}.`, `${3 * m} − ${a + b} = ?`], [`${3 * m} − ${a + b} = ${3 * m - a - b}.`], 3 * m - a - b);
};

/** How many ways each thing in a sentence can land: "Flip a coin", "Roll a red dice", "spinner with 4 colours", "1 of 3 shirts". */
function ways(what: string): [number, number] | null {
  const found = [...what.matchAll(/coin|dice|(\d) colours|1 of (\d)/g)].map((m) => (m[0] === 'coin' ? 2 : m[0] === 'dice' ? 6 : Number(m[1] ?? m[2])));
  return found.length === 2 ? [found[0], found[1]] : null;
}

const CHANCE_WORK: Record<string, { each: string; line: string; right: string }> = {
  'two heads': { each: 'The 4 results are: head head, head tail, tail head, tail tail.', line: 'Only head head fits: 1 out of 4.', right: '1/4' },
  'two tails': { each: 'The 4 results are: head head, head tail, tail head, tail tail.', line: 'Only tail tail fits: 1 out of 4.', right: '1/4' },
  'one head and one tail': { each: 'The 4 results are: head head, head tail, tail head, tail tail.', line: 'Head tail and tail head both fit: 2 out of 4, the same as 1/2.', right: '1/2' },
  'at least one head': { each: 'The 4 results are: head head, head tail, tail head, tail tail.', line: 'All but tail tail fit: 3 out of 4.', right: '3/4' },
  'a head and a 6': { each: 'The coin has 2 results and the dice has 6, so there are 2 × 6 = 12 together.', line: 'Only a head with a 6 fits: 1 out of 12.', right: '1/12' },
  'a tail and an even number': { each: 'The coin has 2 results and the dice has 6, so there are 2 × 6 = 12 together.', line: 'A tail with 2, 4 or 6 fits: 3 out of 12, the same as 1/4.', right: '1/4' },
  'two sixes': { each: 'Each dice has 6 results, so there are 6 × 6 = 36 together.', line: 'Only 6 and 6 fits: 1 out of 36.', right: '1/36' },
};

const twoThings: Helper = (q) => {
  if (q.parts[0] === 'You could get' && q.parts[2] === 'different results') {
    const w = ways(say(q));
    if (!w) return null;
    const [a, b] = w;
    return card('chance', 'Rows and columns', [`The first thing can go ${a} ways. The second can go ${b} ways.`, `Each of the ${a} goes with all ${b}.`, `${a} × ${b} = ?`], [`${a} × ${b} = ${a * b}.`], a * b);
  }
  const want = /^Chance of (.+)$/.exec(q.parts[0] ?? '')?.[1];
  const known = want ? CHANCE_WORK[want] : undefined;
  if (!known || !/^(Flip|Roll) /.test(say(q))) return null;
  return card('chance', 'List every result', [known.each, `How many of them are ${want}?`, 'Put that number over how many results there are: ?'], [known.line], known.right);
};

export const MORE_Y8_HELPERS: Helper[] = [brackets, area, prism, decimals, eighths, rates, crossing, quarters, meanBack, twoThings];
