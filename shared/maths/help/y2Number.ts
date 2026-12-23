/**
 * Help me for the Year 2 Number card (docs/plans/ladder-y2/PLAN.md). Each helper matches only the exact shape its question
 * has on screen, so it never catches an older question. Steps use the question's own numbers and never give the answer.
 */
import { num, show as showNumber } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
/** The card with its "Show me" (the working finished, ending on the answer line). */
const withShow = (c: HelpCard, ...lines: string[]): HelpCard => ({ ...c, show: lines });
/** "a", "a and b", "a, b and c". */
const listOf = (items: readonly (string | number)[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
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
    return withShow(card('add-three', 'Find two that make 10 first', 'Look for two numbers that make 10.', `${x} + ${y} = 10. Do that pair first.`, `Now add the one left over: 10 + ${z} = ?`), `${x} + ${y} = 10.`, `10 + ${z} = ${10 + z}.`, answerLine(a + b + c));
  }
  if (a + b + c <= 9) return withShow(card('add-three', 'Add two, then the next', `Start with the first two: ${a} + ${b}.`, `Keep that number in your head, then add ${c} more.`, `What is ${a} + ${b}, and then ${c} more? ?`), `${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`, answerLine(a + b + c));
  return null;
};

// ---------------------------------------------------------------- add-tens-ones

/** 32 + 20 = ?, 74 − 30 = ?, 45 + 3 = ?, 68 − 5 = ? (a 2-digit number, then only tens or only ones, never crossing a ten). */
const tensOnesSum: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || (p[1] !== '+' && p[1] !== '−') || p[3] !== '=' || p[4] !== '?') return null;
  // 10 + 16 is 16 + 10: the ten is the one that is added.
  const swap = p[1] === '+' && whole(p[0]) === 10 && (whole(p[2]) ?? 0) > 10 && (whole(p[2]) ?? 0) < 20;
  const n = swap ? whole(p[2]) : whole(p[0]);
  const k = swap ? 10 : whole(p[2]);
  if (n === null || k === null || (n < 20 && k < 10) || n < 11 || n > 99 || n % 10 === 0 || k < 1 || k > 50) return null;
  const add = p[1] === '+';
  const t = Math.floor(n / 10);
  const o = n % 10;
  const ans = add ? n + k : n - k;
  if (k % 10 === 0) {
    const j = k / 10;
    if (add ? t + j > 9 : j > t - 1) return null;
    const rest = add ? t + j : t - j;
    const tensShow = [`${tensWord(t)} ${p[1]} ${tensWord(j)} = ${tensWord(rest)}.`, `${tensWord(rest)} and ${onesWord(o)} is ${ans}.`, answerLine(ans)];
    return withShow(add
      ? card('tens-ones', 'Add the tens, the ones stay', tensOnes(n), `Adding ${k} adds ${tensWord(j)}. The ones stay the same.`, `${tensWord(t)} + ${tensWord(j)} = ? tens, and ${onesWord(o)} stay. What number is that? ?`)
      : card('tens-ones', 'Take away tens, the ones stay', tensOnes(n), `Taking away ${k} takes away ${tensWord(j)}. The ones stay the same.`, `${tensWord(t)} − ${tensWord(j)} = ? tens, and ${onesWord(o)} stay. What number is that? ?`), ...tensShow);
  }
  if (k > 9 || (add ? o + k > 9 : k > o - 1)) return null;
  const restO = add ? o + k : o - k;
  return withShow(add
    ? card('tens-ones', 'Add the ones, the tens stay', tensOnes(n), `Adding ${k} only changes the ones. The ${tensWord(t)} stay the same.`, `${onesWord(o)} + ${onesWord(k)} = ? ones, with ${tensWord(t)}. What number is that? ?`)
    : card('tens-ones', 'Take away ones, the tens stay', tensOnes(n), `Taking away ${k} only changes the ones. The ${tensWord(t)} stay the same.`, `${onesWord(o)} − ${onesWord(k)} = ? ones, with ${tensWord(t)}. What number is that? ?`), `${onesWord(o)} ${p[1]} ${onesWord(k)} = ${onesWord(restO)}.`, `${tensWord(t)} and ${onesWord(restO)} is ${ans}.`, answerLine(ans));
};

// ---------------------------------------------------------------- numbers-120

const hundredPlus: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '+' || p[3] !== '=' || p[4] !== '?') return null;
  const [a, b] = [whole(p[0]), whole(p[2])];
  if (a === null || b === null) return null;
  const o = a === 100 ? b : b === 100 ? a : null;
  if (o === null || o < 1 || o > 9) return null;
  return withShow(card('past-100', 'Hundreds, tens and ones', '100 is 1 hundred, 0 tens and 0 ones.', `Adding ${o} puts ${onesWord(o)} in the ones place.`, 'Which digits go in the hundreds, tens and ones places? ?'), `1 hundred, 0 tens and ${onesWord(o)}.`, `100 + ${o} = ${100 + o}.`, answerLine(100 + o));
};

const hundredParts: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 7 || p[1] !== '+' || p[3] !== '+' || p[5] !== '=' || p[6] !== '?') return null;
  const ns = [p[0], p[2], p[4]].map(whole);
  if (ns.some((n) => n === null) || !(ns as number[]).includes(100) || !(ns as number[]).includes(10)) return null;
  const o = (ns as number[]).find((n) => n !== 100 && n !== 10);
  if (o === undefined || o < 1 || o > 9) return null;
  return withShow(card('past-100', 'Hundreds, tens and ones', `100 is 1 hundred. 10 is 1 ten. ${o} is ${onesWord(o)}.`, 'Put them together: hundreds first, then tens, then ones.', 'Which digits go in the hundreds, tens and ones places? ?'), `1 hundred, 1 ten and ${onesWord(o)}.`, `100 + 10 + ${o} = ${110 + o}.`, answerLine(110 + o));
};

const afterBefore: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || (p[0] !== 'After' && p[0] !== 'Before') || p[2] !== 'comes' || p[3] !== '?') return null;
  const n = whole(p[1]);
  if (n === null || n < 99 || n > 120) return null;
  const after = p[0] === 'After';
  const run = after ? [n - 2, n - 1, n] : [n + 2, n + 1, n];
  const turn = after ? n % 10 === 9 : n % 10 === 0;
  const next = after ? n + 1 : n - 1;
  return withShow(card(
    'past-100',
    after ? 'Count on one' : 'Count back one',
    `Say the numbers ${after ? 'in order' : 'backwards'}: ${run.join(', ')}, ...`,
    turn ? (after ? 'After a 9 in the ones place, the ones start again at 0 and the tens go up one.' : 'Before a 0 in the ones place, the ones go to 9 and the tens go down one.') : `The ones digit changes by one and the rest stays the same.`,
    `${after ? 'What comes after' : 'What comes before'} ${n}? ?`,
  ), `${after ? 'After' : 'Before'} ${n} comes ${next}.`, answerLine(next));
};

// ---------------------------------------------------------------- compare-120

/** The labels of a "Biggest / Smallest = ?" question: [biggest?, labels], or null for any other question. */
function biggestSmallestOf(q: HelpQuestion): { big: boolean; labels: string[] } | null {
  const p = q.parts;
  if (p.length !== 3 || (p[0] !== 'Biggest' && p[0] !== 'Smallest') || p[1] !== '=' || p[2] !== '?') return null;
  if (q.prompt !== `Which is the ${p[0].toLowerCase()}?`) return null;
  return { big: p[0] === 'Biggest', labels: [...(q.choiceLabels ?? [])] };
}
const tidyLabel = (l: string) => l.replace(/\s/g, '');
const hasPointOrMinus = (l: string) => /[.−-]/.test(l);

/**
 * Decimals (0.8, 0.08, 0.808, 0.88) and numbers below zero (−5, −5.5, −5.1): the whole-number rule "more digits is
 * bigger" is wrong for both, so they get their own card. Decimals: same number of places, then compare like whole numbers.
 * Below zero: the number line (further left is smaller; the bigger the number after the minus, the further left).
 */
const decimalOrder: Helper = (q) => {
  const b = biggestSmallestOf(q);
  if (!b || b.labels.length < 2 || !b.labels.some(hasPointOrMinus)) return null;
  const values = b.labels.map((l) => num(l));
  if (values.some((v) => v === null)) return null;
  const vals = values as number[];
  const { big, labels } = b;
  const word = big ? 'biggest' : 'smallest';
  const best = vals.indexOf(big ? Math.max(...vals) : Math.min(...vals));
  const answer = labels[best];
  const places = Math.max(...labels.map((l) => (tidyLabel(l).split('.')[1] ?? '').length));
  // Every number with the same number of places: the digits after the minus sign and the point.
  const padded = labels.map((l) => {
    const t = tidyLabel(l).replace('-', '−');
    const [w, d = ''] = t.split('.');
    return places ? `${w}.${d.padEnd(places, '0')}` : w;
  });
  if (!vals.some((v) => v < 0)) {
    const wholes = padded.map((t) => showNumber(Number(t.replace('.', ''))));
    return withShow(
      card('compare-decimals', 'Same places, then compare', `Give them all the same number of places with zeros on the end: ${padded.join(', ')}.`, `Now compare them like whole numbers: ${wholes.join(', ')}.`, `Which is the ${word}? ?`),
      `${wholes[best]} is the ${word} of ${wholes.join(', ')}.`,
      `So ${padded[best]} is the ${word}.`,
      answerLine(answer),
    );
  }
  const anyPositive = vals.some((v) => v > 0);
  const line = `Picture a number line with 0 in the middle. ${big ? 'Further right is bigger.' : 'Further left is smaller.'}`;
  const below = anyPositive
    ? 'Any number below 0 is smaller than any number above 0. Below 0, the bigger the number after the minus, the further left it is.'
    : 'Below 0, the bigger the number after the minus, the further left it is.';
  const steps = places ? [`Give them all the same number of places with zeros on the end: ${padded.join(', ')}.`, line, below] : [line, below];
  const reason = big ? (anyPositive ? `${answer} is above 0.` : `${answer} is the closest to 0.`) : `${answer} is the furthest below 0.`;
  return withShow(card('compare-negatives', 'Use the number line', ...steps, `Which one is furthest ${big ? 'right' : 'left'}? ?`), reason, answerLine(answer));
};

/** Whole numbers only: digits first, then the tens. Anything with a decimal point or a minus sign has its own card (decimalOrder). */
const biggestSmallest: Helper = (q) => {
  const b = biggestSmallestOf(q);
  if (!b || b.labels.some(hasPointOrMinus)) return null;
  const { big, labels } = b;
  const word = big ? 'biggest' : 'smallest';
  const title = big ? 'Count the digits first' : 'Fewer digits is smaller';
  const last = `Which number is the ${word}? ?`;
  const nums = labels.map((l) => num(l));
  if (labels.length < 2 || nums.some((n) => n === null)) {
    return card(
      'compare-120',
      title,
      `Count the digits in each number.${labels.length ? ` Look at: ${labels.join(', ')}.` : ''}`,
      big ? 'A number with 3 digits is bigger than one with 2 digits. If the digits are the same count, look at the tens.' : 'A number with 2 digits is smaller than one with 3 digits. If the digits are the same count, look at the tens.',
      last,
    );
  }
  const lens = [...new Set(labels.map((l) => tidyLabel(l).length))].sort((x, y) => y - x);
  const byLen = lens.map((n) => ({ n, items: labels.filter((l) => tidyLabel(l).length === n) }));
  const digits = (n: number) => `${n} digit${n === 1 ? '' : 's'}`;
  const counts = byLen.length === 1
    ? `${listOf(labels)} all have ${digits(lens[0])}.`
    : `${byLen.map(({ n, items }) => `${listOf(items)} ${items.length === 1 ? 'has' : 'have'} ${digits(n)}`).join('; ')}.`;
  // The digit counts give away which number wins, so the card asks and Show me says.
  const first = byLen.length === 1 ? counts : 'Count the digits in each number.';
  const edge = big ? byLen[0] : byLen[byLen.length - 1];
  const second =
    byLen.length === 1
      ? 'They all have the same number of digits, so compare them digit by digit from the left.'
      : edge.items.length === 1
        ? `Which one has the ${big ? 'most' : 'fewest'} digits?`
        : `Which numbers have the ${big ? 'most' : 'fewest'} digits? Only those could be the ${word}. Compare them digit by digit from the left.`;
  const answerNum = big ? Math.max(...(nums as number[])) : Math.min(...(nums as number[]));
  const answer = labels[(nums as number[]).indexOf(answerNum)];
  const showLines: string[] = byLen.length > 1 ? [counts] : [];
  if (byLen.length > 1 && edge.items.length === 1) showLines.push(`${answer} has the ${big ? 'most' : 'fewest'} digits.`);
  else {
    const names = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
    let left = edge.items.map((l) => ({ l, s: tidyLabel(l) }));
    let from = 0;
    while (left.length > 1) {
      const at = [...left[0].s].findIndex((_, i) => i >= from && left.some((x) => x.s[i] !== left[0].s[i]));
      if (at < 0) break;
      const place = names[left[0].s.length - 1 - at] ?? 'digits';
      const bestDigit = (big ? Math.max : Math.min)(...left.map((x) => Number(x.s[at])));
      const keep = left.filter((x) => Number(x.s[at]) === bestDigit);
      showLines.push(
        from === 0 && at === 0
          ? `${listOf(left.map((x) => x.l))} all have ${left[0].s.length} digits, so look at the ${place} first.`
          : `${listOf(left.map((x) => x.l))} have the same digits before the ${place}, so look at the ${place}.`,
      );
      showLines.push(keep.length === 1 ? `${keep[0].l} has the ${big ? 'most' : 'fewest'} ${place}.` : `${listOf(keep.map((x) => x.l))} tie for the ${big ? 'most' : 'fewest'} ${place}, so look at the next place.`);
      left = keep;
      from = at + 1;
    }
  }
  return withShow(card('compare-120', title, first, second, last), ...showLines, answerLine(answer));
};

const whichTrue: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[0] !== 'True' || p[1] !== '=' || p[2] !== '?' || q.prompt !== 'Which one is true?') return null;
  const made = card(
    'compare-120',
    'Read each one in words',
    'Read each choice in words: the sign opens its mouth to the bigger number.',
    'Count the digits first. A number with 3 digits is bigger than one with 2.',
    'Which one says the right thing? ?',
  );
  const trues = (q.choiceLabels ?? []).filter((l) => {
    const m = /^(\d+) ([<>=]) (\d+)$/.exec(l);
    if (!m) return false;
    const [a, b] = [Number(m[1]), Number(m[3])];
    return m[2] === '<' ? a < b : m[2] === '>' ? a > b : a === b;
  });
  if (trues.length !== 1) return made;
  const [a, op, b] = trues[0].split(' ');
  const [hi, lo] = Number(a) >= Number(b) ? [a, b] : [b, a];
  return withShow(made, op === '=' ? `${a} and ${b} are the same.` : `${hi} is bigger than ${lo}.`, `So ${trues[0]} is true.`, answerLine(trues[0]));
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
    const o = ONES.indexOf(TEEN_FRONT[word]);
    return withShow(card('say-numbers', 'Listen for "teen"', `"${word}" ends in "teen". That means 1 ten and some ones.`, `The first part, "${TEEN_FRONT[word]}", is how many ones.`, `Which number has 1 ten and ${TEEN_FRONT[word]} ones? ?`), `"${word}" is 1 ten and ${onesWord(o)}.`, `1 ten and ${onesWord(o)} is ${10 + o}.`, answerLine(String(10 + o)));
  }
  if (word in TY_FRONT) {
    const t = ONES.indexOf(TY_FRONT[word]);
    return withShow(card('say-numbers', 'Listen for "ty"', `"${word}" ends in "ty". That means some tens and no ones.`, `The first part says how many tens.`, `Which number has ${TY_FRONT[word]} tens and 0 ones? ?`), `"${word}" is ${tensWord(t)} and 0 ones.`, `${tensWord(t)} is ${t * 10}.`, answerLine(String(t * 10)));
  }
  const m = /^one hundred and (\w+)$/.exec(word);
  if (!m) return null;
  const rest = m[1];
  if (ONES.indexOf(rest) > 0) {
    const o = ONES.indexOf(rest);
    return withShow(card('say-numbers', 'Hundreds first', 'Start with "one hundred": that is 1 hundred.', `Then "${rest}" is ${onesWord(o)} on their own, with no tens.`, 'Which number has 1 hundred, then the tens, then the ones? ?'), `"One hundred" is 100. "${rest}" is ${o}.`, `100 + ${o} = ${100 + o}.`, answerLine(String(100 + o)));
  }
  if (rest in TEEN_FRONT) {
    const o = ONES.indexOf(TEEN_FRONT[rest]);
    return withShow(card('say-numbers', 'Hundreds first', 'Start with "one hundred": that is 1 hundred.', `Then "${rest}" is 1 ten and ${TEEN_FRONT[rest]} ones.`, 'Which number has 1 hundred, then those tens and ones? ?'), `"One hundred" is 100. "${rest}" is ${10 + o}.`, `100 + ${10 + o} = ${110 + o}.`, answerLine(String(110 + o)));
  }
  return null;
};

// ---------------------------------------------------------------- odd-even-120

const oddEven: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || (p[0] !== 'Odd' && p[0] !== 'Even') || p[1] !== '=' || p[2] !== '?') return null;
  if (q.prompt !== `Tap the ${p[0].toLowerCase()} one`) return null;
  const odd = p[0] === 'Odd';
  const made = card(
    'odd-even',
    'Only the last digit counts',
    'Look at the last digit of each number. Ignore the others.',
    odd ? 'Odd numbers end in 1, 3, 5, 7 or 9.' : 'Even numbers end in 0, 2, 4, 6 or 8.',
    `Which number ends in ${odd ? 'one of those odd digits' : 'one of those even digits'}? ?`,
  );
  const fits = (q.choiceLabels ?? []).filter((l) => /^\d+$/.test(l) && Number(l.slice(-1)) % 2 === (odd ? 1 : 0));
  if (fits.length !== 1) return made;
  const d = fits[0].slice(-1);
  return withShow(made, `${fits[0]} ends in ${d}.`, `${d} is ${odd ? 'odd' : 'even'}, so ${fits[0]} is ${odd ? 'odd' : 'even'}.`, answerLine(fits[0]));
};

// ---------------------------------------------------------------- missing-20

const missing: Helper = (q) => {
  const p = q.parts;
  // groups: 2 + 2 + 2 = ? × 2
  if (p.length >= 7 && p[p.length - 2] === '×' && p[p.length - 3] === '?' && p[p.length - 4] === '=') {
    const d = whole(p[p.length - 1]);
    const added = p.slice(0, p.length - 4).filter((_, i) => i % 2 === 0).map(whole);
    if (d === null || ![2, 5, 10].includes(d) || added.length < 2 || added.some((n) => n !== d) || p.slice(0, p.length - 4).some((t, i) => i % 2 === 1 && t !== '+')) return null;
    return withShow(card('missing-20', `Count the ${d}s`, `Each number being added is ${d}.`, `${d} + ${d} + ... is the same as some lots of ${d}.`, `How many ${d}s are being added? ?`), `${added.length} lots of ${d} are added.`, answerLine(added.length));
  }
  if (p.length !== 5 || p[3] !== '=') return null;
  const [x, op, y, , z] = p;
  if (op === '+' && ((x === '?') !== (y === '?'))) {
    const a = whole(x === '?' ? y : x);
    const t = whole(z);
    if (a === null || t === null || t < 6 || t > 20 || a < 2) return null;
    const bridge = a < 10 && t > 10;
    return withShow(card(
      'missing-20',
      'Count on to the total',
      `${x === '?' ? `? + ${a}` : `${a} + ?`} = ${t}: how far is it from ${a} to ${t}?`,
      bridge ? `Go to 10 first: ${a} + ${10 - a} = 10. Then count on from 10 to ${t}.` : `Count on from ${a} until you reach ${t}.`,
      `How many did you count on altogether? ?`,
    ), bridge ? `${a} to 10 is ${10 - a}. 10 to ${t} is ${t - 10}.` : `${a} + ${t - a} = ${t}.`, ...(bridge ? [`${10 - a} + ${t - 10} = ${t - a}.`] : []), answerLine(t - a));
  }
  if (op === '−' && x === '?' && y !== '?') {
    const a = whole(y);
    const b = whole(z);
    if (a === null || b === null) return null;
    return withShow(card('missing-20', 'Work backwards with adding', `? − ${a} = ${b}: you start with a number, take away ${a}, and have ${b} left.`, `So the start is ${b} with the ${a} put back.`, `${b} + ${a} = ? ?`), `${b} + ${a} = ${a + b}.`, `Check: ${a + b} − ${a} = ${b}.`, answerLine(a + b));
  }
  if (op === '−' && y === '?' && x !== '?') {
    const t = whole(x);
    const b = whole(z);
    if (t === null || b === null) return null;
    return withShow(card('missing-20', 'Turn it into an adding sum', `${t} − ? = ${b}: how much was taken away to leave ${b}?`, `Count up from ${b} to ${t}.`, `${b} + ? = ${t}. What goes in the box? ?`), `${b} + ${t - b} = ${t}.`, `Check: ${t} − ${t - b} = ${b}.`, answerLine(t - b));
  }
  if (op === '÷' && y === '?' && x !== '?') {
    const n = whole(x);
    const q2 = whole(z);
    if (n === null || q2 === null) return null;
    const made = card('missing-20', 'Turn it into a times fact', `${n} ÷ ? = ${q2} means ${n} split into groups, ${q2} in each.`, `Use times: ? × ${q2} = ${n}.`, `Which number times ${q2} makes ${n}? ?`);
    return q2 > 0 && n % q2 === 0 ? withShow(made, `${n / q2} × ${q2} = ${n}.`, `So ${n} ÷ ${n / q2} = ${q2}.`, answerLine(n / q2)) : made;
  }
  if (op === '÷' && x === '?' && y !== '?') {
    const d = whole(y);
    const q2 = whole(z);
    if (d === null || q2 === null || ![2, 5, 10].includes(d)) return null;
    return withShow(card('missing-20', 'Turn it into a times fact', `? ÷ ${d} = ${q2} means some number split into groups of ${d}, and there are ${q2} groups.`, `So ${q2} lots of ${d} make the number.`, `${q2} × ${d} = ? ?`), `${q2} × ${d} = ${q2 * d}.`, `Check: ${q2 * d} ÷ ${d} = ${q2}.`, answerLine(q2 * d));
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
  const ans = add ? s + c : s - c;
  return withShow(card(
    'story',
    add ? 'More means add' : 'Away means take away',
    `Start with ${s}. Then ${add ? `${c} more` : `${c} go away`}.`,
    add ? 'Getting more means adding.' : 'Giving away or losing means taking away.',
    tidyTens ? `Use tens: ${tensWord(s / 10)} ${sign} ${tensWord(c / 10)} = ? tens. What number is that? ?` : `${s} ${sign} ${c} = ?`,
  ), ...(tidyTens ? [`${tensWord(s / 10)} ${sign} ${tensWord(c / 10)} = ${tensWord(ans / 10)}.`, `${tensWord(ans / 10)} is ${ans}.`] : [`${s} ${sign} ${c} = ${ans}.`]), answerLine(ans));
};

const storyTwo: Helper = (q) => {
  const prompt = q.prompt ?? '';
  const m = /^(\d+) [a-z]+ are [a-z ]+\. ((?:\d+ more [a-z ]+)|(?:\d+ [a-z ]+))\. Then ((?:\d+ more [a-z ]+)|(?:\d+ [a-z ]+))\.$/.exec(prompt);
  if (!m || q.parts.length !== 4 || q.parts[1] !== 'now' || q.parts[2] !== '=' || q.parts[3] !== '?') return null;
  const s = Number(m[1]);
  const steps = [m[2], m[3]].map((t) => ({ n: Number(/^\d+/.exec(t)![0]), add: /\bmore\b/.test(t) }));
  const [one, two] = steps;
  const mid = one.add ? s + one.n : s - one.n;
  const end = two.add ? mid + two.n : mid - two.n;
  return withShow(card(
    'story',
    'One step at a time',
    'Do the story in two steps.',
    `Step 1: ${s} ${one.add ? '+' : '−'} ${one.n}. Keep the answer in your head.`,
    `Step 2: ${two.add ? `add ${two.n} to` : `take away ${two.n} from`} that number. How many are there now? ?`,
  ), `${s} ${one.add ? '+' : '−'} ${one.n} = ${mid}.`, `${mid} ${two.add ? '+' : '−'} ${two.n} = ${end}.`, answerLine(end));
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
  const steps = [
    `Find the part that repeats. Here ${unit.join(' ')} comes again and again.${boxes === 1 ? ' The box □ is the 1st one after the end. What is the 2nd?' : boxes === 2 ? ' The boxes □ □ are the 1st and 2nd ones after the end. What is the 3rd?' : ''}`,
    `Say the part over and over along the pattern: ${unit.join(' ')}, ${unit.join(' ')} ... Where in the part does the pattern stop?`,
  ];
  steps.push(boxes === 0 ? 'Which one comes after that? ?' : `Keep counting on ${boxes + 1} along the part. Which one do you land on? ?`);
  const bare = (t: string) => t.replace(/,$/, '');
  const landed = bare(unit[(shown.length + boxes) % unit.length]);
  return withShow(card('pattern', 'Find the part that repeats', ...steps), `The part that repeats is ${unit.map(bare).join(' ')}.`, boxes === 0 ? `After ${bare(shown[shown.length - 1])} comes ${landed}.` : `After ${bare(shown[shown.length - 1])} come ${Array.from({ length: boxes + 1 }, (_, i) => bare(unit[(shown.length + i) % unit.length])).join(', ')}. The ${boxes === 1 ? '2nd' : '3rd'} is ${landed}.`, answerLine(landed));
};

const repeatWhich: Helper = (q) => {
  const pt = pattern(q);
  if (!pt || q.prompt !== 'Which part repeats?') return null;
  const bare = (t: string) => t.replace(/,$/, '');
  const unit = pt.unit.map(bare).join(' ');
  // Not "where does the first item come up again": in 🐟 🐟 🐱 it comes up straight away (Years 1-3 review, 4 Dec 2026).
  return withShow(card('pattern', 'Try each choice over and over', 'Say a choice again and again: once, then again, then again.', 'Does that make the whole pattern, all the way to the end?', 'Which choice is the part that repeats? ?'), `${unit}, then ${unit} again, makes the whole pattern.`, `The part that repeats is ${unit}.`, answerLine(unit));
};

export const Y2_NUMBER_HELPERS: Helper[] = [
  addThree, tensOnesSum, hundredPlus, hundredParts, afterBefore, decimalOrder, biggestSmallest, whichTrue, sayNumber, oddEven, storyOne, storyTwo, repeatNext, repeatWhich,
];

/** Missing numbers to 20 read like older missing-number sums, so this card comes after every older helper: it only answers what none of them does. */
export const Y2_NUMBER_LATE_HELPERS: Helper[] = [missing];
