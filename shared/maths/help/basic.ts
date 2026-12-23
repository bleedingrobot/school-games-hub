/**
 * Help for the early facts (to 20, doubles and halves, ten and a number), counting patterns, and the times tables with
 * division (docs/plans/help-me/PLAN.md H3). Tricks: count on from the bigger number, make a ten, near doubles, pairs to
 * 10; ×2 double, ×5 half of ×10, ×9 ten lots take one, a fact you already know and one more lot.
 */
import { num, show, solve, sum, type Sum } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpContext, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });

/** A card with its "Show me": the working finished, then the answer line (a number, as typed). */
const shown = (c: HelpCard, answer: number | string, ...lines: string[]): HelpCard => ({ ...c, show: [...lines, answerLine(answer)] });

/** Whole numbers from `from` to `to` as "6, 7, 8", for counting on or back. */
const run = (from: number, to: number): string => {
  const out: number[] = [];
  if (from <= to) for (let v = from; v <= to; v++) out.push(v);
  else for (let v = from; v >= to; v--) out.push(v);
  return out.join(', ');
};

// ---------------------------------------------------------------- adding and taking away to 20

function addTo20(s: Sum): HelpCard | null {
  if (s.op !== '+' && s.op !== '−') return null;
  const nums = [s.a, s.b, s.c].filter((n): n is number => n !== null);
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 20)) return null;
  const { a, b, c } = s;
  const ans = solve(s);
  if (s.op === '+' && c === null) {
    const big = Math.max(a!, b!), small = Math.min(a!, b!);
    if (small === 0) return shown(card('facts', 'Adding 0', `Adding 0 changes nothing.`, `${a} + ${b} = ?`), ans, `${a} + ${b} = ${ans}.`);
    if (a === b && a !== 0) {
      const d = doubleSteps(a!);
      return shown(card('doubles', d.title ?? 'A double', `${a} + ${a} is double ${a}.`, ...d.steps), ans, ...d.work);
    }
    if (big === 10) return shown(card('ten-and', 'Ten and some ones', `10 + ${small} is 1 ten and ${small} ones.`, `Say it as a teen number: 1 ten and ${small} ones is ?`), ans, `1 ten and ${small} ones is ${ans}.`);
    if (small === 1 && big >= 3) return shown(card('one-more', 'One more', `1 more than ${big} is the next number you say when you count.`, `What comes after ${big}? ?`), ans, `1 more than ${big} is ${ans}.`);
    if (big - small === 1) return shown(card('near-doubles', 'Near double', `${small} + ${small} = ${small * 2}.`, `${big} is one more than ${small}, so add one more.`, `${small * 2} + 1 = ?`), ans, `${small} + ${small} = ${small * 2}, and one more is ${ans}.`);
    if (big + small <= 10) return shown(card('count-on', 'Count on from the bigger number', `Put ${big} in your head.`, `Count on ${small}: ${countOn(big, small)}`), ans, `Start at ${big}. Count on ${small}: ${run(big + 1, ans)}.`);
    if (big < 10) {
      const fill = 10 - big;
      return shown(card('make-ten', 'Make a ten', `${big} + ${fill} = 10.`, `Split ${small} into ${fill} and ${small - fill}.`, `10 + ${small - fill} = ?`), ans, `${big} + ${fill} = 10, and 10 + ${small - fill} = ${ans}.`);
    }
    return shown(card('facts', 'Add the ones', `${big} is 1 ten and ${big - 10} ones.`, `Add the ones: ${big - 10} + ${small} = ${big - 10 + small}.`, `1 ten and ${big - 10 + small} ones is ?`), ans, `1 ten and ${big - 10 + small} ones is 10 + ${big - 10 + small} = ${ans}.`);
  }
  if (s.op === '−' && c === null) {
    if (b === 0) return shown(card('facts', 'Taking away 0', 'Taking away 0 takes nothing away.', `So ${a} − 0 = ?`), ans, `${a} − 0 = ${ans}.`);
    if (b === 10 && a! >= 10) {
      // Never print the ones or "10 ones": that is the answer.
      if (a === 10) return shown(card('ten-and', 'Take the ten away', '10 is 1 ten.', 'Take that 1 ten away.', 'How many are left? ?'), ans, '10 − 10 = 0, so none are left.');
      if (a! % 10 === 0) return shown(card('ten-and', 'Take the ten away', `${a} is ${a! / 10} tens.`, 'Take 1 ten away.', 'How many tens are left? Say it as a number: ?'), ans, `${a! / 10} tens take away 1 ten is ${a! / 10 - 1} tens, which is ${ans}.`);
      return shown(card('ten-and', 'Take the ten away', `${a} is 1 ten and some ones.`, 'Take the 1 ten away.', 'How many are left? ?'), ans, `${a} − 10 = ${ans}. The ones stay the same.`);
    }
    if (a === 10) return shown(card('pairs-10', 'Pairs that make 10', `${b} and what make 10?`, fingers(b!), `${b} + ? = 10`), ans, `${b} + ${ans} = 10, so 10 − ${b} = ${ans}.`);
    if (b === 1) return shown(card('one-less', 'One less', `1 less than ${a} is the number you say just before ${a} when you count.`, `What comes just before ${a}? ?`), ans, `1 less than ${a} is ${ans}.`);
    if (a === 20 && a - b! > 3) return shown(card('pairs-20', 'Count up to 20', `Count up from ${b} to 20.`, b! < 10 ? `From ${b} to 10 is ${10 - b!}, then 10 more to 20.` : `From ${b} to 20: how many jumps?`, `${b} + ? = 20`), ans, `${b} + ${ans} = 20, so 20 − ${b} = ${ans}.`);
    if (a! === b! * 2) return shown(card('doubles', 'Use a double', `Double ${b} is ${a}.`, `So ${a} − ${b} = ?`), ans, `Double ${b} is ${a}, so ${a} − ${b} = ${ans}.`);
    if (a! > 10 && b! < 10 && a! - b! < 10) {
      const toTen = a! - 10;
      return shown(card('make-ten', 'Take away to 10 first', `${a} − ${toTen} = 10.`, `${b} is ${toTen} and ${b! - toTen}. Take ${b! - toTen} more.`, `10 − ${b! - toTen} = ?`), ans, `${a} − ${toTen} = 10, and 10 − ${b! - toTen} = ${ans}.`);
    }
    if (a === b) return shown(card('take-away', 'Take them all away', `You take away all ${a}.`, 'How many are left? ?'), ans, `${a} − ${b} = 0.`);
    if (a! - b! <= 3) return shown(card('count-up', 'Count up', `${a} and ${b} are close together.`, `Count up from ${b} to ${a}: ${countOn(b!, a! - b!)}`, `How many did you count? ?`), ans, `Count up from ${b} to ${a}: ${run(b! + 1, a!)}. That is ${ans} ${ans === 1 ? 'count' : 'counts'}.`);
    if (a! > 10 && b! < 10) return shown(card('facts', 'Take from the ones', `${a} is 1 ten and ${a! - 10} ones.`, `${a! - 10} − ${b} = ${a! - 10 - b!}. The ten stays.`, `1 ten and ${a! - 10 - b!} ones is ?`), ans, `1 ten and ${a! - 10 - b!} ones is 10 + ${a! - 10 - b!} = ${ans}.`);
    return shown(card('count-back', 'Count back', `Start at ${a}.`, `Count back ${b}: ${countBack(a!, b!)}`), ans, `Start at ${a}. Count back ${b}: ${run(a! - 1, a! - b!)}.`);
  }
  // A missing number: think of it as adding on.
  if (s.op === '+') {
    const known = a ?? b!;
    if (known === 0) {
      const [x, y] = [7, 3, 5, 9].filter((n) => n !== c);
      return shown(card('pairs-10', 'Adding zero', `Adding 0 never changes a number: 0 + ${x} = ${x}, 0 + ${y} = ${y}.`, `So in ${a === null ? `? + 0 = ${c}` : `0 + ? = ${c}`}, what must ? be? ?`), ans, `0 + ${c} = ${c}, so the missing number is ${ans}.`);
    }
    if (c === 10 && known === 10) return shown(card('pairs-10', 'Already ten', 'You already have 10.', 'How many more do you need to make 10? ?'), ans, '10 + 0 = 10, so you need 0 more.');
    if (c === 10) return shown(card('pairs-10', 'Pairs that make 10', `${known} and what make 10?`, fingers(known), `${known} + ? = 10`), ans, `${known} + ${ans} = 10.`);
    // Make a ten first, then the rest: 4 + ? = 11 is 4 + ? = 10, then 1 more.
    // The frames card already fills the ten, so this one takes away instead: 4 + ? = 11 is 11 − 4.
    if (known < 10 && c! > 10) {
      const toTen = c! - 10, rest = known - toTen;
      const same = `${a === null ? `? + ${known}` : `${known} + ?`} = ${c} is the same as ${c} − ${known}.`;
      const fin = `${c} − ${known} = ${ans}, so ${known} + ${ans} = ${c}.`;
      if (known === 1) return shown(card('take-away', 'Take it away', same, `What is 1 less than ${c}? ?`), ans, fin);
      if (rest <= 0) return shown(card('take-away', 'Take it away', same, `${c} − ${known} = ?`), ans, fin);
      return shown(card('take-away', 'Take it away', same, `Take ${known} away from ${c}: ${c} − ${toTen} = 10, then 10 − ${rest} = ?`), ans, `${c} − ${toTen} = 10, then 10 − ${rest} = ${ans}.`, `So ${known} + ${ans} = ${c}.`);
    }
    return shown(card('count-up', 'Count up to the total', `Start at ${known}.`, `Count up to ${c}. ${known < 10 && c! > 10 ? `From ${known} to 10 is ${10 - known}, then on to ${c}.` : ''}`.trim(), `How many did you count on? ?`), ans, ans === 0 ? `${known} + 0 = ${c}.` : `Count up from ${known} to ${c}: ${run(known + 1, c!)}. That is ${ans} ${ans === 1 ? 'count' : 'counts'}.`);
  }
  if (a === null) return shown(card('count-up', 'Add it back on', `Something take away ${b} leaves ${c}.`, `So it was ${c} + ${b} = ?`), ans, `${c} + ${b} = ${ans}.`);
  return shown(card('count-up', 'How far apart?', `From ${c} up to ${a}.`, `${a} − ${c} = ?`), ans, `${a} − ${c} = ${ans}.`);
}

const fingers = (n: number) => `Hold up ${n} ${n === 1 ? 'finger' : 'fingers'}. How many more fingers make 10?`;

function countOn(from: number, n: number): string {
  const said = Array.from({ length: Math.min(n, 4) }, (_, i) => from + 1 + i);
  return n <= 3 ? `${said.slice(0, -1).concat([]).join(', ')}${n > 1 ? ', ' : ''}?` : `${said.slice(0, 2).join(', ')}, … ?`;
}
function countBack(from: number, n: number): string {
  const said = Array.from({ length: Math.min(n, 3) }, (_, i) => from - 1 - i);
  return n <= 3 ? `${said.slice(0, -1).join(', ')}${n > 1 ? ', ' : ''}?` : `${said.slice(0, 2).join(', ')}, … ?`;
}

/** Doubling `n`: the steps for the pupil, and the working finished for "Show me" (the answer line is added by the card). */
function doubleSteps(n: number): { steps: string[]; work: string[]; title?: string } {
  if (n <= 5) return { steps: [`Show ${n} ${n === 1 ? 'finger' : 'fingers'} on each hand.`, 'Count them all: ?'], work: [`${n} + ${n} = ${2 * n}.`] };
  if (n === 10) return { steps: ['10 is 1 ten.', 'Double 1 ten is how many tens? ?'], work: ['Double 1 ten is 2 tens, which is 20.'] };
  // From 10 + 10, so it is a different route from the fives split on the dots card.
  if (n === 6 || n === 7) return {
    title: 'Start from double 5',
    steps: ['You know double 5 = 10.', `${n} is ${n - 5} more than 5, so each side has ${n - 5} extra. Double ${n - 5} = ${2 * (n - 5)}.`, `10 + ${2 * (n - 5)} = ?`],
    work: [`10 + ${2 * (n - 5)} = ${2 * n}.`],
  };
  if (n <= 10) return {
    title: 'Start from double 10',
    steps: ['10 + 10 = 20.', `${n} is ${10 - n === 1 ? 'one' : 10 - n} less than 10, so take ${10 - n === 1 ? 'one' : 10 - n} off each 10.`, `20 − ${(10 - n) * 2} = ?`],
    work: [`20 − ${(10 - n) * 2} = ${2 * n}.`],
  };
  const tens = Math.floor(n / 10) * 10, ones = n - tens;
  // A whole number of tens: double the tens like ones, so no step says the answer.
  if (ones === 0) {
    const t = tens / 10;
    if (t <= 10) return { steps: [`${n} is ${t} tens.`, `Double ${t} tens is how many tens? ?`], work: [`Double ${t} tens is ${2 * t} tens, which is ${2 * n}.`] };
    // 15 tens: split the 15 into 10 and 5, double each, put them back together.
    const bigT = Math.floor(t / 10) * 10, oneT = t - bigT;
    if (oneT === 0) return { steps: [`${n} is ${t} tens.`, `Double ${t} is ${2 * t}, so double ${t} tens is ${2 * t} tens.`, `${2 * t} tens is ?`], work: [`${2 * t} tens is ${2 * n}.`] };
    return {
      steps: [`${n} is ${t} tens.`, `${t} = ${bigT} + ${oneT}. Double ${bigT} = ${2 * bigT}, double ${oneT} = ${2 * oneT}, so double ${t} = ${2 * t}.`, `${2 * t} tens is ?`],
      work: [`${2 * t} tens is ${2 * n}.`],
    };
  }
  return { steps: [`Double ${tens} is ${tens * 2}. Double ${ones} is ${ones * 2}.`, `${tens * 2} + ${ones * 2} = ?`], work: [`${tens * 2} + ${ones * 2} = ${2 * n}.`] };
}

/** Halving the even number `n`: its steps, and the working finished for "Show me". */
function halfSteps(n: number): { steps: string[]; work: string[] } {
  if (n <= 10) return { steps: [`Share ${n} into two equal groups.`, `What doubles to make ${n}? ?`], work: [`${n / 2} + ${n / 2} = ${n}, so half of ${n} is ${n / 2}.`] };
  const tens = n >= 20 && n % 20 !== 10 ? Math.floor(n / 20) * 20 : 10;
  const rest = n - tens;
  if (rest === 0 || n % 20 === 0) {
    const t = n / 10;
    if (t <= 10) return { steps: [`${n} is ${t} tens.`, `Half of ${t} tens is how many tens? ?`], work: [`Half of ${t} tens is ${t / 2} tens, which is ${n / 2}.`] };
    // 12 tens: split the 12 into 10 and 2, halve each, put them back together.
    const bigT = Math.floor(t / 10) * 10, oneT = t - bigT;
    if (oneT === 0) return { steps: [`${n} is ${t} tens.`, `Half of ${t} is ${t / 2}, so half of ${t} tens is ${t / 2} tens.`, `${t / 2} tens is ?`], work: [`${t / 2} tens is ${n / 2}.`] };
    return {
      steps: [`${n} is ${t} tens.`, `${t} = ${bigT} + ${oneT}. Half of ${bigT} = ${bigT / 2}, half of ${oneT} = ${oneT / 2}, so half of ${t} = ${t / 2}.`, `${t / 2} tens is ?`],
      work: [`${t / 2} tens is ${n / 2}.`],
    };
  }
  return { steps: [`Half of ${tens} is ${tens / 2}. Half of ${rest} is ${rest / 2}.`, `${tens / 2} + ${rest / 2} = ?`], work: [`${tens / 2} + ${rest / 2} = ${n / 2}.`] };
}

const doublesWords: Helper = (q) => {
  // "Half of 12 = ?" may come as ['Half', 'of', '12', '=', '?'].
  const p = q.parts.length === 5 && /^half$/i.test(q.parts[0]) && q.parts[1] === 'of' ? ['Half of', ...q.parts.slice(2)] : q.parts;
  if (p.length === 4 && /^double$/i.test(p[0]) && p[2] === '=' && p[3] === '?') {
    const n = num(p[1]);
    if (n !== null && Number.isInteger(n)) {
      const d = doubleSteps(n);
      return shown(card('doubles', d.title ?? 'Doubling', ...d.steps), 2 * n, ...d.work);
    }
  }
  // "Half of ? is 6": the number is two of the half.
  if (p.length === 4 && p[0] === 'Half of' && p[1] === '?' && p[2] === 'is') {
    const h = num(p[3]);
    if (h !== null && Number.isInteger(h)) return shown(card('doubles', 'Go backwards: double it', `Each half is ${h}.`, 'Two halves make the whole number.', `${h} + ${h} = ?`), 2 * h, `${h} + ${h} = ${2 * h}.`);
  }
  if (p.length === 4 && /^half of$/i.test(p[0]) && p[2] === '=' && p[3] === '?') {
    const n = num(p[1]);
    if (n !== null && Number.isInteger(n) && n % 2 === 0) {
      const h = halfSteps(n);
      return shown(card('halves', 'Halving', ...h.steps), n / 2, ...h.work);
    }
  }
  return null;
};

// ---------------------------------------------------------------- times tables and division

/** The easiest factor to use a trick on first. */
const EASY = [0, 1, 10, 2, 5, 11, 9, 4, 3, 8, 6, 7, 12];

/** Times `n` by the table `t`, as the trick for that table (`work` is the same trick finished, for "Show me"). */
function trick(n: number, t: number): { title: string; steps: string[]; work: string[] } {
  const p = n * t;
  switch (t) {
    case 0: return { title: 'Times 0', steps: [`${n} lots of nothing is nothing.`, `${n} × 0 = ?`], work: [`${n} × 0 = 0.`] };
    case 1: return { title: 'Times 1', steps: ['Times 1 means just one lot.', `How many is 1 lot of ${n}? ?`], work: [`1 lot of ${n} is ${n}.`] };
    case 2: return { title: 'Times 2 is a double', steps: [`2 × ${n} is double ${n}: ${n} + ${n}.`, `${n} + ${n} = ?`], work: [`${n} + ${n} = ${p}.`] };
    case 10: return n < 10
      ? { title: 'Times 10', steps: [`${n} × 10 is ${n} tens.`, `Put the ${n} in the tens place. What goes in the ones place?`, 'Read the number: ?'], work: [`${n} in the tens place and 0 in the ones place is ${p}.`] }
      : n === 10
        ? { title: 'Times 10', steps: ['10 × 10 is 10 tens.', '10 tens make 1 hundred.', 'Write 1 hundred as a number: ?'], work: ['10 tens make 1 hundred, which is 100.'] }
        : { title: 'Times 10', steps: [`${n} × 10 is ${n} tens.`, '10 tens make 1 hundred. How many tens are left over?', 'Write the hundreds and tens as a number: ?'], work: [`${n} tens is 1 hundred and ${n - 10} ${n - 10 === 1 ? 'ten' : 'tens'}, so ${n} × 10 = ${p}.`] };
    case 5: return { title: 'Half of times 10', steps: [`10 × ${n} = ${10 * n}.`, `5 is half of 10, so take half of ${10 * n}.`, `Half of ${10 * n} = ?`], work: [`Half of ${10 * n} is ${p}.`] };
    case 9: return { title: 'Times 10, take away one lot', steps: [`10 × ${n} = ${10 * n}.`, `9 lots is one lot less than 10 lots.`, `${10 * n} − ${n} = ?`], work: [`${10 * n} − ${n} = ${p}.`] };
    case 11: return n <= 9
      ? { title: 'Say the digit twice', steps: [`Write the ${n} twice: ${n} and ${n} side by side.`, `What number is that? ?`], work: [`${n} and ${n} side by side is ${p}.`] }
      : { title: 'Times 10 and one more lot', steps: [`10 × ${n} = ${10 * n}.`, `One more lot of ${n}.`, `${10 * n} + ${n} = ?`], work: [`${10 * n} + ${n} = ${p}.`] };
    case 4: return { title: 'Double, then double again', steps: [`Double ${n} = ${2 * n}.`, `Double ${2 * n} = ?`], work: [`Double ${2 * n} = ${p}.`] };
    case 8: return { title: 'Double three times', steps: [`Double ${n} = ${2 * n}.`, `Double ${2 * n} = ${4 * n}.`, `Double ${4 * n} = ?`], work: [`Double ${4 * n} = ${p}.`] };
    case 3: return { title: 'Double, then one more lot', steps: [`Double ${n} = ${2 * n}.`, `One more ${n}.`, `${2 * n} + ${n} = ?`], work: [`${2 * n} + ${n} = ${p}.`] };
    case 6: return { title: 'Times 5 and one more lot', steps: [`5 × ${n} = ${5 * n} (half of ${10 * n}).`, `One more ${n}.`, `${5 * n} + ${n} = ?`], work: [`${5 * n} + ${n} = ${p}.`] };
    case 12: return { title: 'Times 10 and times 2', steps: [`10 × ${n} = ${10 * n}.`, `2 × ${n} = ${2 * n}.`, `${10 * n} + ${2 * n} = ?`], work: [`${10 * n} + ${2 * n} = ${p}.`] };
    case 7: return { title: 'Times 5 and times 2', steps: [`5 × ${n} = ${5 * n}.`, `2 × ${n} = ${2 * n}.`, `${5 * n} + ${2 * n} = ?`], work: [`${5 * n} + ${2 * n} = ${p}.`] };
    default: return { title: 'Count in lots', steps: [`Count in ${t}s, ${n} times.`, `${n} × ${t} = ?`], work: [`${n} × ${t} = ${p}.`] };
  }
}

/**
 * "Use a fact you know" for `lots` lots of `n`, built from the facts every pupil has (2, 5 and 10 lots), never naming the
 * answer (James, 27 Nov 2026: "Help should also offer known fact help"). Null for 0, 1, 2 and 10 lots: those are the facts.
 */
export function knownFactSteps(lots: number, n: number, unit = ''): string[] | null {
  const u = (v: number) => `${show(v)}${unit}`;
  const t2 = 2 * n, t5 = 5 * n, t10 = 10 * n;
  switch (lots) {
    case 3: return [`You know 2 × ${u(n)} = ${u(t2)}.`, `3 lots is one more ${u(n)}.`, `${u(t2)} + ${u(n)} = ?`];
    case 4: return [`You know 5 × ${u(n)} = ${u(t5)}.`, `4 lots is one ${u(n)} less.`, `${u(t5)} − ${u(n)} = ?`];
    case 5: return [`You know 10 × ${u(n)} = ${u(t10)}.`, '5 lots is half of 10 lots.', `Half of ${u(t10)} = ?`];
    case 6: return [`You know 5 × ${u(n)} = ${u(t5)}.`, `6 lots is one more ${u(n)}.`, `${u(t5)} + ${u(n)} = ?`];
    case 7: return [`You know 5 × ${u(n)} = ${u(t5)} and 2 × ${u(n)} = ${u(t2)}.`, '5 lots and 2 lots make 7 lots.', `${u(t5)} + ${u(t2)} = ?`];
    case 8: return [`You know 10 × ${u(n)} = ${u(t10)} and 2 × ${u(n)} = ${u(t2)}.`, '8 lots is 2 lots less than 10 lots.', `${u(t10)} − ${u(t2)} = ?`];
    case 9: return [`You know 10 × ${u(n)} = ${u(t10)}.`, `9 lots is one ${u(n)} less.`, `${u(t10)} − ${u(n)} = ?`];
    case 11: return [`You know 10 × ${u(n)} = ${u(t10)}.`, `11 lots is one more ${u(n)}.`, `${u(t10)} + ${u(n)} = ?`];
    case 12: return [`You know 10 × ${u(n)} = ${u(t10)} and 2 × ${u(n)} = ${u(t2)}.`, '10 lots and 2 lots make 12 lots.', `${u(t10)} + ${u(t2)} = ?`];
    default: return null;
  }
}

/** The same facts finished (for "Show me"): 8 lots of n from 10 lots and 2 lots. Null where knownFactSteps is. */
export function knownFactWork(lots: number, n: number, unit = ''): string | null {
  const u = (v: number) => `${show(v)}${unit}`;
  const t2 = 2 * n, t5 = 5 * n, t10 = 10 * n, p = lots * n;
  switch (lots) {
    case 3: return `${u(t2)} + ${u(n)} = ${u(p)}.`;
    case 4: return `${u(t5)} − ${u(n)} = ${u(p)}.`;
    case 5: return `Half of ${u(t10)} = ${u(p)}.`;
    case 6: return `${u(t5)} + ${u(n)} = ${u(p)}.`;
    case 7: return `${u(t5)} + ${u(t2)} = ${u(p)}.`;
    case 8: return `${u(t10)} − ${u(t2)} = ${u(p)}.`;
    case 9: return `${u(t10)} − ${u(n)} = ${u(p)}.`;
    case 11: return `${u(t10)} + ${u(n)} = ${u(p)}.`;
    case 12: return `${u(t10)} + ${u(t2)} = ${u(p)}.`;
    default: return null;
  }
}

const isKnown = (ctx: HelpContext, x: number, y: number) =>
  !!ctx.known && (ctx.known(`mul:${x}x${y}`) || ctx.known(`mul:${y}x${x}`));

/** A fact next door that the pupil already has secure: 6 × 7 for 6 × 8. */
function nearFact(a: number, b: number, ctx: HelpContext): HelpCard | null {
  if (!ctx.known) return null;
  for (const [n, t] of [[a, b], [b, a]] as const) {
    if (t - 1 >= 2 && isKnown(ctx, n, t - 1)) {
      const x = n * (t - 1);
      return shown(card('known-fact', 'Use a fact you know', `You know ${n} × ${t - 1} = ${x}.`, `${n} × ${t} is one more ${n}.`, `${x} + ${n} = ?`), a * b, `${x} + ${n} = ${x + n}.`);
    }
    if (t + 1 <= 12 && isKnown(ctx, n, t + 1)) {
      const x = n * (t + 1);
      return shown(card('known-fact', 'Use a fact you know', `You know ${n} × ${t + 1} = ${x}.`, `${n} × ${t} is one ${n} less.`, `${x} − ${n} = ?`), a * b, `${x} − ${n} = ${x - n}.`);
    }
  }
  return null;
}

function times(a: number, b: number, ctx: HelpContext): HelpCard {
  const near = Math.min(a, b) > 2 && Math.max(a, b) !== 10 ? nearFact(a, b, ctx) : null;
  if (near) return near;
  const t = EASY.find((x) => x === a || x === b)!;
  const n = t === a ? b : a;
  const { title, steps, work } = trick(n, t);
  const turned = ((t === a && a !== b && t > 1) || (t === 2 && a !== 2 && a !== b)) && !(t === 11 && n > 9) ? [`Turn it round: ${a} × ${b} is the same as ${b} × ${a}.`] : [];
  const made = shown(card('tables', title, ...(turned.length + steps.length <= 4 ? turned : []), ...steps), a * b, ...work);
  // Doubling tricks (4 and 8 lots) also get a fact they know: 8 × 7 from 10 × 7 and 2 × 7.
  const fact = [4, 8].includes(t) && n > 2 && n !== 5 && n !== 10 ? knownFactSteps(t, n) : null;
  return fact ? { ...made, also: shown(card('known-fact', 'Use a fact you know', ...fact), a * b, knownFactWork(t, n)!) } : made;
}

/**
 * Which number times `t` makes `c`: a fact they know or halving first (James, 26 Nov 2026: "start with a known fact or
 * doubling or halving first"); counting in `t`s is its own card, shown last (countingCard).
 */
function missingFactor(t: number, c: number, ctx: HelpContext = {}): HelpCard {
  const n = c / t;
  // n things in groups of n (or n × ? = n): the answer is 1, so no route from another fact makes sense.
  if (c === t) return shown(card('tables', 'One group', `${c} things are put into groups of ${c}.`, 'How many groups can you make? ?'), n, `${c} things in groups of ${c} make 1 group.`);
  if (t === 2) {
    const h = halfSteps(c);
    return shown(card('tables', 'Halve it', ...h.steps), n, ...h.work);
  }
  // The answer is 2 (14 ÷ ? = 7): the number is double.
  if (n === 2 && t > 2 && t !== 10) return shown(card('tables', 'Use a double', `Think of the times fact: ${t} × ? = ${c}.`, `Double ${t} is ${c}.`, `So how many lots of ${t} make ${c}? ?`), n, `Double ${t} is ${c}, so ${t} × 2 = ${c}.`, `So ${c} ÷ ${t} = ${n}.`);
  // The answer is 10 (80 ÷ ? = 8): the times fact with 10 lots, not halving.
  if (n === 10 && t !== 10) return shown(card('tables', 'Use a times fact', `Think of the times fact: ${t} × ? = ${c}.`, `Try 10 lots: ${t} × 10 is ${t} tens. Does that make ${c}?`, 'Write the missing number: ?'), n, `${t} × 10 is ${t} tens, which is ${c}.`, `So ${c} ÷ ${t} = ${n}.`);
  if (t === 10) return shown(card('tables', 'Take off the zero', `${c} ÷ 10 asks: how many tens are in ${c}?`, `Cover the last 0 of ${c}.`, 'What number is left? ?'), n, `Cover the last 0 of ${c} and ${n} is left.`);
  if (t === 5) {
    // The 5 times table is known: one lot less than the answer.
    const k = c / 5 - 1;
    return shown(card('tables', 'Use a fact you know', `You know 5 × ${k} = ${5 * k}.`, `${c} is one more 5.`, `${k} + 1 = ?`), n, `${k} + 1 = ${n}, so 5 × ${n} = ${c}.`);
  }
  if (t === 1) return shown(card('tables', 'Lots of 1', 'One lot of anything is itself.', `How many lots of 1 make ${c}? ?`), n, `${c} lots of 1 make ${c}.`);
  if (t === 4 && c % 2 === 0 && n !== c / 2) return { ...shown(card('halves', 'Halve, then halve again', `Sharing by 4 is halving twice.`, `Half of ${c} = ${c / 2}.`, `Half of ${c / 2} = ?`), n, `Half of ${c / 2} = ${n}.`), ...(n > 2 ? { also: fromFact(t, c, ctx) } : {}) };
  if (t === 8 && c % 4 === 0 && n !== c / 4) {
    return { ...shown(card('halves', 'Halve three times', `Sharing by 8 is halving three times.`, `Half of ${c} = ${c / 2}. Half of ${c / 2} = ${c / 4}.`, `Half of ${c / 4} = ?`), n, `Half of ${c / 4} = ${n}.`), ...(n > 2 ? { also: fromFact(t, c, ctx) } : {}) };
  }
  return fromFact(t, c, ctx);
}

/** Which number times `t` makes `c`, from a fact they know (or 1, 2, 5 or 10 lots) and the lots between. */
function fromFact(t: number, c: number, ctx: HelpContext): HelpCard {
  const n = c / t;
  // Start from a fact they know (or an easy one: 2, 5 or 10 lots) that isn't the answer, and count the lots between.
  const anchors = [1, 2, 5, 10, ...(ctx.known ? Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => isKnown(ctx, k, t)) : [])]
    .filter((k) => k !== n && k <= 12);
  const k = anchors.reduce((best, x) => (Math.abs(c - x * t) < Math.abs(c - best * t) ? x : best), anchors[0]);
  const from = k * t;
  const lots = Math.abs(c - from) / t;
  const known = ctx.known && isKnown(ctx, k, t) && ![1, 2, 5, 10].includes(k);
  return shown(card('tables', known ? 'Use a fact you know' : 'Start from a fact you know',
    `You know ${k} × ${t} = ${from}.`,
    `${c} is ${Math.abs(c - from)} ${c > from ? 'more' : 'less'}: that is ${lots} ${c > from ? 'more' : 'fewer'} ${t}${lots === 1 ? '' : 's'}.`,
    `${k} ${c > from ? '+' : '−'} ${lots} = ?`), n, `${k} ${c > from ? '+' : '−'} ${lots} = ${n}, so ${n} × ${t} = ${c}.`);
}

/**
 * Counting in lots, the last kind of help on a times or sharing question (James, 26 Nov 2026: "skip counting should be the
 * last type of help"). Null when the question isn't one, or the counting would be too long to be any help.
 */
export function countingCard(q: HelpQuestion): HelpCard | null {
  const s = sum(q);
  if (!s || (s.op !== '×' && s.op !== '÷')) return null;
  const nums = [s.a, s.b, s.c].filter((n): n is number => n !== null);
  if (nums.some((n) => !Number.isInteger(n) || n < 1)) return null;
  let t: number;
  let c: number;
  if (s.op === '×') {
    if (s.c === null) {
      const big = Math.max(s.a!, s.b!);
      const small = Math.min(s.a!, s.b!);
      if (small < 2 || small > 12 || big > 12) return null;
      // Count in the table they know (2, 5 or 10) when there is one; two lots is just a double, no count needed.
      const easy = [10, 5, 2].filter((x) => x === s.a || x === s.b);
      const step = easy.length ? easy[0] : big;
      const lots = s.a === step ? s.b! : s.a!;
      if (lots < 3) return null;
      return shown(card('skip-count', `Count in ${step}s`, `Count in ${step}s, ${lots} times.`, `${countBy(0, step, step * Math.min(lots - 1, 3))}, …`, `Keep going: ${lots} lots of ${step} is ?`),
        step * lots, `${countLots(1, lots, step)}.`);
    }
    t = s.a ?? s.b!;
    c = s.c;
  } else {
    if (s.a === null) return null;
    t = s.b ?? s.c!;
    c = s.a;
  }
  if (t < 2 || t > 12 || c % t !== 0 || c / t > 12 || c / t < 2) return null;
  // Counting starts at 0: a "5 × t" start is already on the fact card, so this card is the plain count.
  // Show the start only, never the whole list or the lot that lands on the answer.
  const lots = c / t;
  return shown(card('skip-count', `Count in ${t}s`,
    `Count in ${t}s: ${countBy(0, t, t * Math.min(lots - 1, 3))}, ... Keep going until you land on ${c}.`,
    `How many ${t}s did you say? ?`),
    lots, `${countLots(1, lots, t)}.`);
}

/** "8 (1), 16 (2), 24 (3)": counting in `step`s from lot `from` to lot `to`, each said with its lot number. */
function countLots(from: number, to: number, step: number): string {
  const out: string[] = [];
  for (let k = from; k <= to; k++) out.push(`${show(k * step)} (${k})`);
  return out.join(', ');
}

function countBy(from: number, step: number, to: number): string {
  const out: number[] = [];
  for (let v = from + step; v <= to && out.length < 8; v += step) out.push(v);
  return out.join(', ');
}

function tables(s: Sum, ctx: HelpContext): HelpCard | null {
  const nums = [s.a, s.b, s.c].filter((n): n is number => n !== null);
  if (nums.some((n) => !Number.isInteger(n) || n < 0)) return null;
  if (s.op === '×') {
    if (s.c === null) return s.a! <= 12 && s.b! <= 12 ? times(s.a!, s.b!, ctx) : null;
    const t = s.a ?? s.b!;
    return t <= 12 && s.c <= 144 ? missingFactor(t, s.c, ctx) : null;
  }
  if (s.op === '÷') {
    // a ÷ b = ?  (b × ? = a)   a ÷ ? = c  (c × ? = a)   ? ÷ b = c  (b × c = ?)
    if (s.a === null) {
      if (s.b! > 12 || s.c! > 12) return null;
      const back = times(s.c!, s.b!, ctx);
      return shown(card('tables', 'Times it back', `Something shared by ${s.b} gives ${s.c}.`, `So it is ${s.c} × ${s.b}.`, ...back.steps.slice(-1)), s.c! * s.b!,
        `Something shared by ${s.b} gives ${s.c}, so it was ${s.c} × ${s.b}.`, ...back.show!.slice(0, -1));
    }
    const by = s.b ?? s.c!;
    if (by === 0 || by > 12 || s.a > 144 || s.a % by !== 0) return null;
    // Edge cases first: nothing to share, n ÷ n, and n ÷ 1 (shared or grouped, not a route from a bigger fact).
    const ans = s.a / by;
    if (s.a === 0) return shown(card('tables', 'Nothing to share', '0 things shared into equal groups.', 'How many things does each group get? ?'), ans, '0 things shared out, so each group gets 0.');
    if (s.a === by && s.b !== null) return shown(card('tables', 'Share it out', `${s.a} things are shared into ${s.a} equal groups.`, 'Every group gets the same, and none are left over.', 'How many things are in each group? ?'), ans, `${s.a} things shared into ${s.a} groups: each group gets 1.`);
    if (s.a === by) return shown(card('tables', 'One group', `${s.a} things are shared into some equal groups.`, `Each group gets ${s.a}.`, 'How many groups are there? ?'), ans, `Each group gets ${s.a} and there are ${s.a} things, so there is 1 group.`);
    if (by === 1) return s.b !== null
      ? shown(card('tables', 'Share it out', `${s.a} things are shared into 1 group.`, 'How many things are in that group? ?'), ans, `1 group gets all ${s.a} things.`)
      : shown(card('tables', 'Share it out', `${s.a} things are shared out so every group gets 1.`, 'How many groups are there? ?'), ans, `Each group gets 1, so ${s.a} things make ${s.a} groups.`);
    if (by === 2 && s.c === null && s.a <= 40) {
      const h = halfSteps(s.a);
      return shown(card('halves', 'Dividing by 2 is halving', ...h.steps), ans, ...h.work);
    }
    const fact = missingFactor(by, s.a, ctx);
    if (by === 10) return fact;
    const made = { ...card('tables', fact.title, ...(fact.steps[0]?.startsWith('Think of the times fact') ? [] : [`Think of the times fact: ${by} × ? = ${s.a}.`]), ...fact.steps.filter((step) => !step.startsWith('Which number'))), show: fact.show };
    return fact.also ? { ...made, also: fact.also } : made;
  }
  return null;
}

// ---------------------------------------------------------------- counting patterns

/** "What is missing? 0, ?, 20, 30", "What comes next? 2, 6, 10, ?", "Count back. 5, 0, −5, ?". */
const pattern: Helper = (q) => {
  const items = q.parts.map((p) => p.replace(/,$/, '').trim()).filter((p) => p !== '');
  if (items.length < 3 || items.filter((p) => p === '?').length !== 1) return null;
  const vals = items.map((p) => (p === '?' ? null : num(p)));
  if (vals.some((v, i) => v === null && items[i] !== '?')) return null;
  const at = items.indexOf('?');
  const pairs: number[] = [];
  for (let i = 0; i + 1 < vals.length; i++) if (vals[i] !== null && vals[i + 1] !== null) pairs.push(vals[i + 1]! - vals[i]!);
  if (!pairs.length) return null;
  const step = Math.round(pairs[0] * 1e6) / 1e6;
  if (pairs.some((d) => Math.abs(d - step) > 1e-9) || step === 0) return null;
  const up = step > 0;
  const known = at > 0 ? vals[at - 1]! : vals[at + 1]!;
  const fromBefore = at > 0;
  const next: number[] = [];
  for (let i = 0; i + 1 < vals.length; i++) if (vals[i] !== null && vals[i + 1] !== null) next.push(i);
  const [i0, i1] = [next[0], next[0] + 1];
  const far = up ? 'up' : 'down';
  const jump = show(Math.abs(step));
  const sign = up ? '+' : '−';
  // The steps name the jump (James, 4 Dec 2026); the pupil does the last sum.
  const first = `${show(vals[i0]!)} to ${show(vals[i1]!)} goes ${far} ${jump}. The jump is ${sign}${jump}.`;
  const second = next.length > 1 ? `Check ${show(vals[next[1]]!)} to ${show(vals[next[1] + 1]!)}: it goes ${far} ${jump} too.` : null;
  // Work from the number just before the gap; a gap at the start works back from the first number.
  const answer = Math.round((fromBefore ? known + step : known - step) * 1e6) / 1e6;
  const last = fromBefore ? `${show(known)} ${sign} ${jump} = ?` : `Go back one place, so do the opposite: ${show(known)} ${up ? '−' : '+'} ${jump} = ?`;
  return shown(card('pattern', 'Find the jump', first, ...(second ? [second] : []), last), answer,
    `${show(known)} ${fromBefore ? sign : up ? '−' : '+'} ${jump} = ${show(answer)}.`);
};

// ---------------------------------------------------------------- the helpers in this file, in order

export const BASIC_HELPERS: Helper[] = [
  doublesWords,
  (q, ctx) => {
    const s = sum(q);
    if (!s) return null;
    // Doubles and halves written as sums: "6 + 6 = ?", "12 ÷ 2 = ?".
    return addTo20(s) ?? tables(s, ctx);
  },
  pattern,
];

/** For tests: the missing number of a sum on screen (never shown to a pupil). */
export const answerOf = (q: HelpQuestion) => {
  const s = sum(q);
  return s ? solve(s) : null;
};
