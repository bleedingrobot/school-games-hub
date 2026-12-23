/** Help me for the PAT gap skills in skillPacks/patNumber.ts (docs/plans/ladder-pat/PLAN.md). Tried before every other helper. */
import { num, show as showNumber } from './read';
import { answerLine } from './showMe';
import type { HelpCard, Helper } from './types';
import { betweenLine, shareScene, tidyJumps } from '../pictures/rules';
import { knownFactSteps, knownFactWork } from './basic';

const card = (kind: string, title: string, steps: string[], show: string[]): HelpCard => ({ kind, title, steps, show });
const nums = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
const ordinal = (n: number) => {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10 < 4 ? n % 10 : 0]}`;
};
const readSum = (q: { parts: readonly string[] }, op: string) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== op || p[3] !== '=' || p[4] !== '?') return null;
  const a = num(p[0]), b = num(p[2]);
  return a === null || b === null ? null : { a, b };
};

/** Which list goes smallest to largest? */
const orderList: Helper = (q) => {
  if (q.parts[0] !== 'Smallest to largest' || !q.choiceLabels?.length) return null;
  const list = q.choiceLabels[0].split(', ').map(Number);
  const sorted = [...list].sort((a, b) => a - b);
  const right = sorted.join(', ');
  return card(
    'order-list',
    'Smallest first',
    [`The numbers are ${sorted.slice().reverse().join(', ')} (in any order).`, 'More digits means a bigger number. With the same digits, compare the tens (then the ones).', 'Which list starts with the smallest and gets bigger each time? ?'],
    [`Smallest to largest: ${right}.`, answerLine(right)],
  );
};

const between: Helper = (q) => {
  if (q.parts[0] !== 'In between' || !q.choiceLabels || !q.prompt) return null;
  const [lo, hi] = nums(q.prompt);
  const right = q.choiceLabels.find((l) => Number(l) > lo && Number(l) < hi);
  if (right === undefined) return null;
  // The choices on the number line, under it, with the two numbers marked above (James, 5 Dec 2026: "a number line in the help").
  const picks = q.choiceLabels.map(Number).filter((v) => Number.isFinite(v));
  // Gaps are even since 14 Dec 2026, so the middle is whole; an odd gap (old saved question) rounds down.
  const mid = lo + Math.floor((hi - lo) / 2);
  return {
    ...card(
      'between',
      'Find them on the number line',
      [`${lo} and ${hi} are marked on the line. The numbers between them are in the gap.`, `Think where each choice would sit on the line. Is it in the gap, past ${lo} and before ${hi}?`, 'Which choice is in the gap? ?'],
      [`${right} is more than ${lo} and less than ${hi}.`, answerLine(right)],
    ),
    material: { kind: 'picture', picture: betweenLine(lo, hi, picks) },
    // James, 5 Dec 2026: "finding the difference, halving it then adding that to the smallest number".
    also: card(
      'between-middle',
      'Find the middle',
      [`Find the difference: ${hi} − ${lo} = ${hi - lo}.`, `Halve it: half of ${hi - lo} is ${mid - lo}.`, `Add that to the smaller number: ${lo} + ${mid - lo} = ${mid}, right in the middle. Which choice is near ${mid}, and still between ${lo} and ${hi}? ?`],
      [`The middle is ${mid}. ${right} is between ${lo} and ${hi}.`, answerLine(right)],
    ),
  };
};

/**
 * Another way (James, 5 Dec 2026: "This help should also suggest / 10"): how many tens is dividing by 10, and dividing by
 * 10 moves every digit one place to the right. The ones that can't make a ten drop off.
 */
export function divideByCard(n: number, size: 10 | 100, things: string): HelpCard {
  const answer = Math.floor(n / size);
  const left = n % size;
  const places = size === 10 ? 'one place' : 'two places';
  return {
    kind: 'divide-10',
    title: `Divide by ${size}`,
    steps: [
      `Finding how many ${things} make ${things.startsWith('$') ? '$' : ''}${showNumber(n)} is the same as working out ${showNumber(n)} ÷ ${size}.`,
      ...(left
        ? [
            `The ${left} left over at the end of ${showNumber(n)} cannot make another ${size === 10 ? 'ten' : 'hundred'}, so leave ${left === 1 ? 'it' : 'them'} off.`,
            `How many whole ${size === 10 ? 'tens' : 'hundreds'} are in ${showNumber(n)}? ?`,
          ]
        : [`Dividing by ${size} moves every digit ${places} to the right: the zero${size === 100 ? 's drop' : ' drops'} off.`, `${showNumber(n)} ÷ ${size} = ?`]),
    ],
    show: [`${showNumber(n)} ÷ ${size} = ${answer}${left ? ` with ${left} left over` : ''}.`, answerLine(answer)],
  };
}

/** How many tens, $10 notes or boxes of 100. */
const tensIn: Helper = (q) => {
  const p = q.prompt ?? '';
  if (/^How many tens are in|^How many packs of 10|^How many \$10 notes/.test(p)) {
    const n = nums(p.replace(/(\d) (\d)/g, '$1$2')).pop()!;
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10;
    const answer = Math.floor(n / 10);
    const unit = /notes/.test(p) ? 'note' : /packs/.test(p) ? 'pack' : 'ten';
    const hs = `${h} ${h === 1 ? 'hundred' : 'hundreds'}`;
    return {
      ...card(
        'tens-in',
        'A hundred is 10 tens',
        [`${n} is ${hs}${t ? ` and ${t} ${t === 1 ? 'ten' : 'tens'}` : ''}${n % 10 ? ` and ${n % 10} ${n % 10 === 1 ? 'one' : 'ones'}` : ''}.`, `${h === 1 ? '1 hundred is 10 tens.' : `1 hundred is 10 tens, so ${hs} is ${h * 10} tens.`}${n % 10 ? ' The ones are left over: they cannot make another ten.' : ''}`, `Now add the ${t} ${t === 1 ? 'ten' : 'tens'}: ${h * 10} + ${t} = ?`],
        [`${h * 10} + ${t} = ${answer} ${unit === 'ten' ? 'tens' : `${unit}s`}.`, answerLine(answer)],
      ),
      ...(n < 1000 ? { material: { kind: 'blocks' as const, set: { h, t, o: n % 10 } } } : {}),
      also: divideByCard(n, 10, unit === 'ten' ? 'tens' : unit === 'note' ? '$10 notes' : 'packs of 10'),
    };
  }
  if (/^How many boxes of 100/.test(p)) {
    const n = nums(p.replace(/(\d) (\d)/g, '$1$2')).pop()!;
    const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10;
    const answer = n / 100;
    return {
      ...card(
      'hundreds-in',
      'A thousand is 10 hundreds',
      [`${showNumber(n)} is ${th} thousands and ${h} hundreds.`, `1 thousand is 10 hundreds, so ${th} thousands is ${th * 10} hundreds.`, `Now add the ${h} hundreds: ${th * 10} + ${h} = ?`],
      [`${th * 10} + ${h} = ${answer} hundreds.`, answerLine(answer)],
      ),
      also: divideByCard(n, 100, 'boxes of 100'),
    };
  }
  return null;
};


/** After 39th comes ? and Mia is 6 places behind. */
const ordinals: Helper = (q) => {
  const p = q.parts;
  if (!q.choiceLabels) return null;
  if (p.length === 4 && p[0] === 'After' && p[2] === 'comes') {
    const n = num(p[1].replace(/\D+$/, ''));
    if (n === null || n <= 10) return null;
    const next = ordinal(n + 1);
    return card(
      'ordinals-big',
      'One more place',
      [`${p[1]} means place number ${n}.`, `The next place is 1 more: ${n} + 1 = ?`, 'Write that number with its ending: 1st, 2nd, 3rd, or th (11th, 12th and 13th end in th). Which choice is it? ?'],
      [`${n} + 1 = ${n + 1}.`, `${n + 1} ends in ${next.replace(/\d+/, '')}: ${next}.`, answerLine(next)],
    );
  }
  if (p.length === 2 && p[1] === '?' && q.prompt && /places (behind|in front)\.$/.test(q.prompt)) {
    const [n, k] = nums(q.prompt.replace(/(\d+)(st|nd|rd|th)/, '$1 '));
    const behind = q.prompt.endsWith('behind.');
    const r = behind ? n + k : n - k;
    const right = ordinal(r);
    return card(
      'ordinals-big',
      behind ? 'Behind means a bigger place' : 'In front means a smaller place',
      [`${/^(\w+) is \d+(?:st|nd|rd|th) in the line/.exec(q.prompt)?.[1] ?? 'The first person'} is in place ${n}.`, behind ? `Behind means further back, so the place number goes up: ${n} + ${k} = ?` : `In front means nearer the start, so the place number goes down: ${n} − ${k} = ?`, 'Write that number with its ending (1st, 2nd, 3rd, or th). Which choice is it? ?'],
      [`${n} ${behind ? '+' : '−'} ${k} = ${r}.`, answerLine(right)],
    );
  }
  return null;
};

/** 18 + 79, 56 − 19: the second number is 1 or 2 short of a ten, so use the ten and put the difference back. */
const nearbyTen = (a: number, b: number, op: '+' | '−'): HelpCard | null => {
  const o = b % 10;
  if (o !== 8 && o !== 9) return null;
  const up = b + 10 - o;
  const d = up - b;
  const answer = op === '+' ? a + b : a - b;
  const via = op === '+' ? a + up : a - up;
  return card(
    'nearby-ten',
    'Use a nearby ten',
    [`${b} is ${d} less than ${up}.`, `${op === '+' ? 'Add' : 'Take away'} ${up} instead: ${a} ${op} ${up} = ?`, `${op === '+' ? `That adds ${d} too many, so take ${d} away` : `That takes ${d} too many, so add ${d} back`}. What number do you get?`],
    [`${a} ${op} ${up} = ${via}.`, `${via} ${op === '+' ? '−' : '+'} ${d} = ${answer}.`, answerLine(answer)],
  );
};

/** 38 + 24 (a ten is carried), 72 − 37 (rename a ten), 43 − 8. */
const twoDigit: Helper = (q) => {
  const add = readSum(q, '+');
  if (add && add.a >= 13 && add.a <= 89 && add.b >= 13 && add.b <= 89 && (add.a % 10) + (add.b % 10) >= 10 && add.a + add.b <= 99) {
    const { a, b } = add;
    const t = b - (b % 10), o = b % 10;
    const mid = a + t;
    const toTen = 10 - (mid % 10);
    const tensThenOnes = card(
      'add-2digit',
      'Tens first, then ones',
      [`Split ${b} into ${t} and ${o}.`, `Add the tens first: ${a} + ${t} = ${mid}`, `Now add ${o}. Can you make ${mid + toTen} first? ${mid} + ${o} = ?`],
      [`${a} + ${t} = ${mid}.`, o === toTen ? `${mid} + ${o} = ${a + b}.` : `${mid} + ${toTen} = ${mid + toTen}, ${mid + toTen} + ${o - toTen} = ${a + b}.`, answerLine(a + b)],
    );
    const material = { kind: 'blocks' as const, set: { t: Math.floor(a / 10), o: a % 10 }, add: { t: Math.floor(b / 10), o } };
    const near = nearbyTen(a, b, '+');
    return near ? { ...tensThenOnes, material, also: near } : { ...tensThenOnes, material };
  }
  const sub = readSum(q, '−');
  if (sub && sub.a >= 21 && sub.a <= 99 && sub.b >= 4 && sub.b <= 89 && sub.a % 10 < sub.b % 10 && sub.a > sub.b) {
    const { a, b } = sub;
    if (b < 10) {
      const o = a % 10;
      return card(
        'take-1digit',
        'Go back to the ten first',
        [`${a} has only ${o} ones, not enough to take ${b}.`, `Take away the ${o} ones first to land on ${a - o}: ${a} − ${o} = ${a - o}`, `You still have ${b - o} to take away: ${a - o} − ${b - o} = ?`],
        [`${a} − ${o} = ${a - o}.`, `${a - o} − ${b - o} = ${a - b}.`, answerLine(a - b)],
      );
    }
    const t = b - (b % 10), o = b % 10;
    const mid = a - t;
    const tensThenOnes = card(
      'take-2digit',
      'Take the tens, then the ones',
      [`Split ${b} into ${t} and ${o}.`, `Take away the tens first: ${a} − ${t} = ${mid}`, `Now take away ${o}. Can you go down to ${mid - (mid % 10)} first? ${mid} − ${o} = ?`],
      [`${a} − ${t} = ${mid}.`, `${mid} − ${mid % 10} = ${mid - (mid % 10)}, ${mid - (mid % 10)} − ${o - (mid % 10)} = ${a - b}.`, answerLine(a - b)],
    );
    const near = nearbyTen(a, b, '−');
    return near ? { ...near, also: tensThenOnes } : tensThenOnes;
  }
  return null;
};

/** Short story sums: add, take away, three amounts, equal groups, sharing. */
const stories: Helper = (q) => {
  const prompt = q.prompt ?? '';
  const p = q.parts;
  if (!prompt || p.length < 3 || p[p.length - 1] !== '?' || p[p.length - 2] !== '=') return null;
  const n = nums(prompt);
  const equal = /\bequal/i.test(prompt);
  const each = /\beach\b/i.test(prompt);
  const left = /^(People now|(Fish|Stickers|Eggs|Cards) left)$/.test(p[0]);
  if (p.length === 3 && equal && n.length === 2 && /^(In each (row|box|pot)|Each (friend|player) gets)$/.test(p[0])) {
    const [total, groups] = n;
    const answer = total / groups;
    const scene = shareScene(prompt);
    const shared = card(
      'story-share',
      'Sharing is dividing',
      [`${total} shared into ${groups} equal groups is ${total} ÷ ${groups}.`, `Think of the ${groups} times table: ${groups} × ? = ${total}`, `Which number goes in the box: ${groups} × ? = ${total}? ?`].map((s) => s.replace('? ?', '?')),
      [`${groups} × ${answer} = ${total}.`, answerLine(answer)],
    );
    // The share drawn out, as in the question (James, 5 Dec 2026: "Question and help need pictures").
    return scene ? { ...shared, material: { kind: 'picture', picture: scene } } : shared;
  }
  if (p.length === 4 && p[1] === 'altogether' && each && n.length === 2) {
    const [g, e] = n;
    const jumps = Array.from({ length: g }, (_, i) => e * (i + 1));
    // The groups as an array, one ringed row per group (James, 5 Dec 2026: "Array for this question type please").
    const material = { kind: 'picture' as const, picture: { kind: 'array' as const, rows: g, cols: e, groups: true } };
    const groupsCard: HelpCard = {
      ...card(
        'story-times',
        'Equal groups are times',
        [`${g} groups with ${e} in each is ${g} × ${e}: ${g} rows of ${e} in the array.`, `Count in ${e}s, one row at a time: ${g} jumps.`, `${g} × ${e} = ?`],
        [`Count in ${e}s: ${jumps.join(', ')}.`, `${g} × ${e} = ${g * e}.`, answerLine(g * e)],
      ),
      material,
    };
    // A fact you know first (James, 5 Dec 2026: "Add known facts to help me as well as first bit of help"): 7 lots of 8 from
    // 5 lots and 2 lots. Either way round, as the array can be read in rows or in columns.
    const [lots, size] = knownFactSteps(g, e) ? [g, e] : [e, g];
    const fact = knownFactSteps(lots, size);
    if (!fact) return groupsCard;
    // The array is drawn once, on the first card (three copies filled a phone screen). The groups card matches that
    // picture, so it comes first; the fact you know is the second way in.
    return {
      ...groupsCard,
      also: card('known-fact', 'Use a fact you know', [`${g} groups of ${e} is ${g} × ${e}${lots === g ? '' : `, the same as ${lots} × ${size}`}.`, ...fact], [knownFactWork(lots, size)!, answerLine(g * e)]),
    };
  }
  if (p.length === 4 && p[1] === 'altogether' && n.length === 3) {
    const [a, b, c] = n;
    const inOrder = card(
      'story-three',
      'Add two, then add the last',
      [`All three amounts join together: ${a} + ${b} + ${c}.`, `Add the first two: ${a} + ${b} = ${a + b}`, `Now add the last one: ${a + b} + ${c} = ?`],
      [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`, answerLine(a + b + c)],
    );
    // Two of the three make a ten or a twenty (6 + 9 + 14: 6 + 14 = 20): add that pair first.
    const pairs: [number, number, number][] = [[a, b, c], [a, c, b], [b, c, a]];
    const pair = pairs.find(([x, y]) => (x + y) % 10 === 0);
    if (!pair) return inOrder;
    const [x, y, rest] = pair;
    return {
      ...card(
        'story-pair',
        'Look for a pair that makes a ten',
        [`All three amounts join together: ${a} + ${b} + ${c}.`, `Look for two numbers that add to a tens number (10, 20, 30 …). ${x} and ${y} do: ${x} + ${y} = ?`, `Now add the other number: that answer + ${rest} = ?`],
        [`${x} + ${y} = ${x + y}.`, `${x + y} + ${rest} = ${a + b + c}.`, answerLine(a + b + c)],
      ),
      also: inOrder,
    };
  }
  if (p.length === 4 && p[1] === 'altogether' && n.length === 2) {
    const [a, b] = n;
    const t = b - (b % 10), o = b % 10;
    return card(
      'story-add',
      'Joining means adding',
      [`The two amounts join, so add: ${a} + ${b}.`, `Add the tens first: ${a} + ${t} = ${a + t}`, `Then add the ${o} ones: ${a + t} + ${o} = ?`],
      [`${a} + ${t} = ${a + t}.`, `${a + t} + ${o} = ${a + b}.`, answerLine(a + b)],
    );
  }
  if (p.length === 3 && left && n.length === 2) {
    const [a, b] = n;
    const t = b - (b % 10), o = b % 10;
    return card(
      'story-take',
      'Going away means taking away',
      o === 0
        ? [`Some go away, so take away: ${a} − ${b}.`, `${b} is ${t / 10} ${t === 10 ? 'ten' : 'tens'}. Take the tens away: ${a} − ${b} = ?`]
        : [`Some go away, so take away: ${a} − ${b}.`, `Take away the tens first: ${a} − ${t} = ${a - t}`, `Then take away the ${o} ${o === 1 ? 'one' : 'ones'}: ${a - t} − ${o} = ?`],
      o === 0 ? [`${a} − ${b} = ${a - b}.`, answerLine(a - b)] : [`${a} − ${t} = ${a - t}.`, `${a - t} − ${o} = ${a - b}.`, answerLine(a - b)],
    );
  }
  return null;
};

/** The tidy card with the jumps drawn on an open number line (the question shows the same line). */
const withLine = (c: HelpCard, a: number, op: '+' | '−', b: number): HelpCard => {
  const line = tidyJumps(a, op, b);
  return line && line.kind === 'jumps' ? { ...c, material: { kind: 'jumps', points: line.points, jumps: line.jumps } } : c;
};

/** 123 − 99, 256 + 98, and which way works for 65 − 38. */
const tidy: Helper = (q) => {
  const minus = readSum(q, '−');
  if (minus && minus.b === 99 && minus.a >= 110) {
    const { a } = minus;
    return withLine(card(
      'tidy',
      'Take 100, then give 1 back',
      ['99 is just 1 less than 100, so it is easy to take away 100.', `First take away 100: ${a} − 100 = ${a - 100}`, `You took away 1 too many, so give 1 back: ${a - 100} + 1 = ?`],
      [`${a} − 100 = ${a - 100}.`, `${a - 100} + 1 = ${a - 99}.`, answerLine(a - 99)],
    ), a, '−', 99);
  }
  const plus = readSum(q, '+');
  if (plus && (plus.b === 98 || plus.b === 99) && plus.a >= 110) {
    const { a, b } = plus;
    const d = 100 - b;
    return withLine(card(
      'tidy',
      'Add 100, then take back',
      [`${b} is just ${d} less than 100, so it is easy to add 100.`, `First add 100: ${a} + 100 = ${a + 100}`, `You added ${d} too many, so take ${d} back: ${a + 100} − ${d} = ?`],
      [`${a} + 100 = ${a + 100}.`, `${a + 100} − ${d} = ${a + b}.`, answerLine(a + b)],
    ), a, '+', b);
  }
  const m = /^Which way works for (\d+) ([+−]) (\d+)\?$/.exec(q.prompt ?? '');
  if (m && q.choiceLabels) {
    const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
    const round = Math.ceil(b / 10) * 10, k = round - b;
    const other = op === '+' ? '−' : '+';
    const right = `${a} ${op} ${round} ${other} ${k}`;
    if (!q.choiceLabels.includes(right) || k <= 0) return null;
    const word = op === '+' ? 'add' : 'take away';
    return card(
      'tidy',
      `Use ${round}, then fix up`,
      [`${b} is just ${k} less than ${round}, so use ${round}.`, `First ${word} ${round}. That goes ${k} too far.`, `${op === '+' ? `You added ${k} too many, so take ${k} off again.` : `You took ${k} too many, so add ${k} back.`} Which choice does that? ?`],
      [`${a} ${op} ${round} goes ${k} too far.`, `Fix up with ${other} ${k}: ${right}.`, answerLine(right)],
    );
  }
  return null;
};

export const PAT_NUMBER_HELPERS: Helper[] = [orderList, between, tensIn, ordinals, twoDigit, stories, tidy];
