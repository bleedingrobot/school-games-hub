/**
 * Help me for the Year 2 Number card (docs/plans/ladder-y2/PLAN.md). Each helper matches only the exact shape its question
 * has on screen, so it never catches an older question. Steps use the question's own numbers and never give the answer.
 */
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
const whole = (t: string | undefined): number | null => (t !== undefined && /^\d+$/.test(t) ? Number(t) : null);
const tensOnes = (n: number) => `${n} is ${Math.floor(n / 10)} ${Math.floor(n / 10) === 1 ? 'ten' : 'tens'} and ${n % 10} ${n % 10 === 1 ? 'one' : 'ones'}.`;
const tensWord = (n: number) => `${n} ${n === 1 ? 'ten' : 'tens'}`;
const onesWord = (n: number) => `${n} ${n === 1 ? 'one' : 'ones'}`;

// ---------------------------------------------------------------- add-three

/** 7 + 3 + 6 = ?  (three one-digit numbers) */
const addThree: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 7 || p[1] !== '+' || p[3] !== '+' || p[5] !== '=' || p[6] !== '?') return null;
  const ns = [p[0], p[2], p[4]].map(whole);
  if (ns.some((n) => n === null || n < 1 || n > 9)) return null;
  const [a, b, c] = ns as number[];
  if (a + b + c > 20) return null;
  const pairs: [number, number, number][] = [[a, b, c], [b, c, a], [a, c, b]];
  const bond = pairs.find(([x, y]) => x + y === 10);
  if (bond) {
    const [x, y, z] = bond;
    return card('add-three', 'Find two that make 10 first', 'Look for two numbers that make 10.', `${x} + ${y} = 10. Do that pair first.`, `Now add the one left over: 10 + ${z} = ?`);
  }
  if (a + b + c <= 9) return card('add-three', 'Add two, then the next', `Start with the first two: ${a} + ${b}.`, `Keep that number in your head, then add ${c} more.`, `What is ${a} + ${b}, and then ${c} more? ?`);
  return null;
};

// ---------------------------------------------------------------- add-tens-ones

/** 32 + 20 = ?, 74 − 30 = ?, 45 + 3 = ?, 68 − 5 = ? (a 2-digit number, then only tens or only ones, never crossing a ten). */
const tensOnesSum: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || (p[1] !== '+' && p[1] !== '−') || p[3] !== '=' || p[4] !== '?') return null;
  const n = whole(p[0]);
  const k = whole(p[2]);
  if (n === null || k === null || (n < 20 && k < 10) || n < 11 || n > 99 || n % 10 === 0 || k < 1 || k > 50) return null;
  const add = p[1] === '+';
  const t = Math.floor(n / 10);
  const o = n % 10;
  if (k % 10 === 0) {
    const j = k / 10;
    if (add ? t + j > 9 : j > t - 1) return null;
    return add
      ? card('tens-ones', 'Add the tens, the ones stay', tensOnes(n), `Adding ${k} adds ${tensWord(j)}. The ones stay the same.`, `${tensWord(t)} + ${tensWord(j)} = ? tens, and ${onesWord(o)} stay. What number is that? ?`)
      : card('tens-ones', 'Take away tens, the ones stay', tensOnes(n), `Taking away ${k} takes away ${tensWord(j)}. The ones stay the same.`, `${tensWord(t)} − ${tensWord(j)} = ? tens, and ${onesWord(o)} stay. What number is that? ?`);
  }
  if (k > 9 || (add ? o + k > 9 : k > o - 1)) return null;
  return add
    ? card('tens-ones', 'Add the ones, the tens stay', tensOnes(n), `Adding ${k} only changes the ones. The ${tensWord(t)} stay the same.`, `${onesWord(o)} + ${onesWord(k)} = ? ones, with ${tensWord(t)}. What number is that? ?`)
    : card('tens-ones', 'Take away ones, the tens stay', tensOnes(n), `Taking away ${k} only changes the ones. The ${tensWord(t)} stay the same.`, `${onesWord(o)} − ${onesWord(k)} = ? ones, with ${tensWord(t)}. What number is that? ?`);
};

// ---------------------------------------------------------------- numbers-120

const hundredPlus: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '+' || p[3] !== '=' || p[4] !== '?') return null;
  const [a, b] = [whole(p[0]), whole(p[2])];
  if (a === null || b === null) return null;
  const o = a === 100 ? b : b === 100 ? a : null;
  if (o === null || o < 1 || o > 9) return null;
  return card('past-100', 'Hundreds, tens and ones', '100 is 1 hundred, 0 tens and 0 ones.', `Adding ${o} puts ${onesWord(o)} in the ones place.`, 'Which digits go in the hundreds, tens and ones places? ?');
};

const hundredParts: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 7 || p[1] !== '+' || p[3] !== '+' || p[5] !== '=' || p[6] !== '?') return null;
  const ns = [p[0], p[2], p[4]].map(whole);
  if (ns.some((n) => n === null) || !(ns as number[]).includes(100) || !(ns as number[]).includes(10)) return null;
  const o = (ns as number[]).find((n) => n !== 100 && n !== 10);
  if (o === undefined || o < 1 || o > 9) return null;
  return card('past-100', 'Hundreds, tens and ones', `100 is 1 hundred. 10 is 1 ten. ${o} is ${onesWord(o)}.`, 'Put them together: hundreds first, then tens, then ones.', 'Which digits go in the hundreds, tens and ones places? ?');
};

const afterBefore: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || (p[0] !== 'After' && p[0] !== 'Before') || p[2] !== 'comes' || p[3] !== '?') return null;
  const n = whole(p[1]);
  if (n === null || n < 99 || n > 120) return null;
  const after = p[0] === 'After';
  const run = after ? [n - 2, n - 1, n] : [n + 2, n + 1, n];
  const turn = after ? n % 10 === 9 : n % 10 === 0;
  return card(
    'past-100',
    after ? 'Count on one' : 'Count back one',
    `Say the numbers ${after ? 'in order' : 'backwards'}: ${run.join(', ')}, ...`,
    turn ? (after ? 'After a 9 in the ones place, the ones start again at 0 and the tens go up one.' : 'Before a 0 in the ones place, the ones go to 9 and the tens go down one.') : `The ones digit changes by one and the rest stays the same.`,
    `${after ? 'What comes after' : 'What comes before'} ${n}? ?`,
  );
};

// ---------------------------------------------------------------- compare-120

const biggestSmallest: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || (p[0] !== 'Biggest' && p[0] !== 'Smallest') || p[1] !== '=' || p[2] !== '?') return null;
  if (q.prompt !== `Which is the ${p[0].toLowerCase()}?`) return null;
  const big = p[0] === 'Biggest';
  const labels = q.choiceLabels ?? [];
  const list = labels.length ? ` Look at: ${labels.join(', ')}.` : '';
  return card(
    'compare-120',
    big ? 'Count the digits first' : 'Fewer digits is smaller',
    `Count the digits in each number.${list}`,
    big ? 'A number with 3 digits is bigger than one with 2 digits. If the digits are the same count, look at the tens.' : 'A number with 2 digits is smaller than one with 3 digits. If the digits are the same count, look at the tens.',
    `Which number is the ${p[0].toLowerCase()}? ?`,
  );
};

const whichTrue: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[0] !== 'True' || p[1] !== '=' || p[2] !== '?' || q.prompt !== 'Which one is true?') return null;
  return card(
    'compare-120',
    'Read each one in words',
    'Read each choice in words: the sign opens its mouth to the bigger number.',
    'Count the digits first. A number with 3 digits is bigger than one with 2.',
    'Which one says the right thing? ?',
  );
};

// ---------------------------------------------------------------- say-numbers

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEEN_FRONT: Record<string, string> = { thirteen: 'three', fourteen: 'four', fifteen: 'five', sixteen: 'six', seventeen: 'seven', eighteen: 'eight', nineteen: 'nine' };
const TY_FRONT: Record<string, string> = { thirty: 'three', forty: 'four', fifty: 'five', sixty: 'six', seventy: 'seven', eighty: 'eight', ninety: 'nine' };

const sayNumber: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== '=' || p[2] !== '?' || q.prompt !== 'Tap the number') return null;
  const word = p[0];
  if (word in TEEN_FRONT) {
    return card('say-numbers', 'Listen for "teen"', `"${word}" ends in "teen". That means 1 ten and some ones.`, `The first part, "${TEEN_FRONT[word]}", is how many ones.`, `Which number has 1 ten and ${TEEN_FRONT[word]} ones? ?`);
  }
  if (word in TY_FRONT) {
    return card('say-numbers', 'Listen for "ty"', `"${word}" ends in "ty". That means some tens and no ones.`, `The first part says how many tens.`, `Which number has ${TY_FRONT[word]} tens and 0 ones? ?`);
  }
  const m = /^one hundred and (\w+)$/.exec(word);
  if (!m) return null;
  const rest = m[1];
  if (ONES.indexOf(rest) > 0) return card('say-numbers', 'Hundreds first', 'Start with "one hundred": that is 1 hundred.', `Then "${rest}" is ${onesWord(ONES.indexOf(rest))} on their own, with no tens.`, 'Which number has 1 hundred, then the tens, then the ones? ?');
  if (rest in TEEN_FRONT) return card('say-numbers', 'Hundreds first', 'Start with "one hundred": that is 1 hundred.', `Then "${rest}" is 1 ten and ${TEEN_FRONT[rest]} ones.`, 'Which number has 1 hundred, then those tens and ones? ?');
  return null;
};

// ---------------------------------------------------------------- odd-even-120

const oddEven: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || (p[0] !== 'Odd' && p[0] !== 'Even') || p[1] !== '=' || p[2] !== '?') return null;
  if (q.prompt !== `Tap the ${p[0].toLowerCase()} one`) return null;
  const odd = p[0] === 'Odd';
  return card(
    'odd-even',
    'Only the last digit counts',
    'Look at the last digit of each number. Ignore the others.',
    odd ? 'Odd numbers end in 1, 3, 5, 7 or 9.' : 'Even numbers end in 0, 2, 4, 6 or 8.',
    `Which number ends in ${odd ? 'one of those odd digits' : 'one of those even digits'}? ?`,
  );
};

// ---------------------------------------------------------------- missing-20

const missing: Helper = (q) => {
  const p = q.parts;
  // groups: 2 + 2 + 2 = ? × 2
  if (p.length >= 7 && p[p.length - 2] === '×' && p[p.length - 3] === '?' && p[p.length - 4] === '=') {
    const d = whole(p[p.length - 1]);
    const added = p.slice(0, p.length - 4).filter((_, i) => i % 2 === 0).map(whole);
    if (d === null || ![2, 5, 10].includes(d) || added.length < 2 || added.some((n) => n !== d) || p.slice(0, p.length - 4).some((t, i) => i % 2 === 1 && t !== '+')) return null;
    return card('missing-20', `Count the ${d}s`, `Each number being added is ${d}.`, `${d} + ${d} + ... is the same as some lots of ${d}.`, `How many ${d}s are being added? ?`);
  }
  if (p.length !== 5 || p[3] !== '=') return null;
  const [x, op, y, , z] = p;
  if (op === '+' && ((x === '?') !== (y === '?'))) {
    const a = whole(x === '?' ? y : x);
    const t = whole(z);
    if (a === null || t === null || t < 6 || t > 20 || a < 2) return null;
    const bridge = a < 10 && t > 10;
    return card(
      'missing-20',
      'Count on to the total',
      `${x === '?' ? `? + ${a}` : `${a} + ?`} = ${t}: how far is it from ${a} to ${t}?`,
      bridge ? `Go to 10 first: ${a} + ${10 - a} = 10. Then count on from 10 to ${t}.` : `Count on from ${a} until you reach ${t}.`,
      `How many did you count on altogether? ?`,
    );
  }
  if (op === '−' && x === '?' && y !== '?') {
    const a = whole(y);
    const b = whole(z);
    if (a === null || b === null) return null;
    return card('missing-20', 'Work backwards with adding', `? − ${a} = ${b}: you start with a number, take away ${a}, and have ${b} left.`, `So the start is ${b} with the ${a} put back.`, `${b} + ${a} = ? ?`);
  }
  if (op === '−' && y === '?' && x !== '?') {
    const t = whole(x);
    const b = whole(z);
    if (t === null || b === null) return null;
    return card('missing-20', 'Turn it into an adding sum', `${t} − ? = ${b}: how much was taken away to leave ${b}?`, `Count up from ${b} to ${t}.`, `${b} + ? = ${t}. What goes in the box? ?`);
  }
  if (op === '÷' && y === '?' && x !== '?') {
    const n = whole(x);
    const q2 = whole(z);
    if (n === null || q2 === null) return null;
    return card('missing-20', 'Turn it into a times fact', `${n} ÷ ? = ${q2} means ${n} split into groups, ${q2} in each.`, `Use times: ? × ${q2} = ${n}.`, `Which number times ${q2} makes ${n}? ?`);
  }
  if (op === '÷' && x === '?' && y !== '?') {
    const d = whole(y);
    const q2 = whole(z);
    if (d === null || q2 === null || ![2, 5, 10].includes(d)) return null;
    return card('missing-20', 'Turn it into a times fact', `? ÷ ${d} = ${q2} means some number split into groups of ${d}, and there are ${q2} groups.`, `So ${q2} lots of ${d} make the number.`, `${q2} × ${d} = ? ?`);
  }
  return null;
};

// ---------------------------------------------------------------- story-20

const NAME_START = /^[A-Z][a-z]+ has (\d+) [a-z]+\. (?:She|He) (gets|finds|gives away|loses) (\d+)(?: more)?\.$/;
const storyOne: Helper = (q) => {
  const m = NAME_START.exec(q.prompt ?? '');
  if (!m || q.parts.length !== 5 || q.parts[2] !== '?' || q.parts[1] !== 'has') return null;
  const s = Number(m[1]);
  const c = Number(m[3]);
  const add = m[2] === 'gets' || m[2] === 'finds';
  const sign = add ? '+' : '−';
  const tidyTens = s % 10 === 0 && c % 10 === 0;
  return card(
    'story',
    add ? 'More means add' : 'Away means take away',
    `Start with ${s}. Then ${add ? `${c} more` : `${c} go away`}.`,
    add ? 'Getting more means adding.' : 'Giving away or losing means taking away.',
    tidyTens ? `Use tens: ${tensWord(s / 10)} ${sign} ${tensWord(c / 10)} = ? tens. What number is that? ?` : `${s} ${sign} ${c} = ?`,
  );
};

const storyTwo: Helper = (q) => {
  const prompt = q.prompt ?? '';
  const m = /^(\d+) [a-z]+ are [a-z ]+\. ((?:\d+ more [a-z ]+)|(?:\d+ [a-z ]+))\. Then ((?:\d+ more [a-z ]+)|(?:\d+ [a-z ]+))\.$/.exec(prompt);
  if (!m || q.parts.length !== 4 || q.parts[1] !== 'now' || q.parts[2] !== '=' || q.parts[3] !== '?') return null;
  const s = Number(m[1]);
  const steps = [m[2], m[3]].map((t) => ({ n: Number(/^\d+/.exec(t)![0]), add: /\bmore\b/.test(t) }));
  const [one, two] = steps;
  return card(
    'story',
    'One step at a time',
    'Do the story in two steps.',
    `Step 1: ${s} ${one.add ? '+' : '−'} ${one.n}. Keep the answer in your head.`,
    `Step 2: ${two.add ? `add ${two.n} to` : `take away ${two.n} from`} that number. How many are there now? ?`,
  );
};

// ---------------------------------------------------------------- repeat-pattern



/** The pattern on screen: the items, any skipped boxes, and the shortest part that repeats (null if it does not repeat twice). */
function pattern(q: HelpQuestion) {
  const p = q.parts;
  if (p.length < 5 || p[p.length - 1] !== '?') return null;
  const body = p.slice(0, -1);
  const boxes = body.filter((t) => t === '□').length;
  const shown = body.slice(0, body.length - boxes);
  if (body.slice(shown.length).some((t) => t !== '□') || shown.length < 4 || shown.some((t) => t === '□' || t === '?')) return null;
  let m = 1;
  while (!shown.every((t, i) => t === shown[i % m])) m++;
  if (m < 2 || m > 4 || shown.length < 2 * m) return null;
  return { shown, unit: shown.slice(0, m), boxes };
}

const repeatNext: Helper = (q) => {
  const pt = pattern(q);
  if (!pt || (q.prompt !== 'What comes next?' && !/^Keep going\. What is the (2nd|3rd) one after the end\?$/.test(q.prompt ?? ''))) return null;
  const { shown, unit, boxes } = pt;
  const tail = shown.slice(-Math.min(unit.length, 2)).join(' ');
  const steps = [
    `Find the part that repeats. Here ${unit.join(' ')} comes again and again.`,
    `The pattern ends with ${tail}. Where is that in the part ${unit.join(' ')}?`,
  ];
  steps.push(boxes === 0 ? 'Which one comes after that? ?' : `Keep counting on ${boxes + 1} along the part. Which one do you land on? ?`);
  return card('pattern', 'Find the part that repeats', ...steps);
};

const repeatWhich: Helper = (q) => {
  const pt = pattern(q);
  if (!pt || q.prompt !== 'Which part repeats?') return null;
  return card('pattern', 'Look for where it starts again', `Look at the first item: ${pt.shown[0]}. Where does ${pt.shown[0]} come up again?`, 'The part that repeats is everything before that.', 'Which choice is the part that repeats? ?');
};

export const Y2_NUMBER_HELPERS: Helper[] = [
  addThree, tensOnesSum, hundredPlus, hundredParts, afterBefore, biggestSmallest, whichTrue, sayNumber, oddEven, storyOne, storyTwo, repeatNext, repeatWhich,
];

/** Missing numbers to 20 read like older missing-number sums, so this card comes after every older helper: it only answers what none of them does. */
export const Y2_NUMBER_LATE_HELPERS: Helper[] = [missing];
