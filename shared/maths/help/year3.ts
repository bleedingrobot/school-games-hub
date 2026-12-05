/**
 * Help me for the Year 3 ladder skills (docs/plans/ladder-y3/PLAN.md). These run after every other helper, so they only
 * answer questions nothing else has a card for, and each reads only the Year 3 question shape it is for.
 * Every card ends in "?" so the pupil does the last bit.
 */
import { num, show as showNumber, solve, sum } from './read';
import { answerLine } from './showMe';
import { wholeWall } from '../pictures/rules';
import type { HelpCard, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
/** The card with its "Show me": the working finished, ending on the answer line. */
const withShow = (c: HelpCard, ...lines: string[]): HelpCard => ({ ...c, show: lines });
/** The choice that is the number `value` (as the question writes it), else the number written the usual way. */
const labelFor = (q: { choiceLabels?: readonly string[] }, value: number) => (q.choiceLabels ?? []).find((l) => num(l) === value) ?? showNumber(value);
/** Counting up in lots: 8, 16, 24 (the middle left out when it is long). */
const countUp = (step: number, times: number) => {
  const all = Array.from({ length: times }, (_, i) => step * (i + 1));
  return (all.length > 6 ? [...all.slice(0, 3), '...', all[all.length - 1]] : all).map((n) => (typeof n === 'number' ? showNumber(n) : n)).join(', ');
};
/** The one true sentence of "256 > 215" style choices, or null. */
const trueSentence = (labels: readonly string[]) => {
  const ok = labels.filter((l) => {
    const m = /^(\d+) ([<>=]) (\d+)$/.exec(l);
    if (!m) return false;
    const [a, b] = [Number(m[1]), Number(m[3])];
    return m[2] === '<' ? a < b : m[2] === '>' ? a > b : a === b;
  });
  return ok.length === 1 ? ok[0] : null;
};
const PLACE = ['ones', 'tens', 'hundreds'];
/** 700 → {digit: 7, place: 2}; 40 → {digit: 4, place: 1}; anything else → null. */
function round(n: number | null): { digit: number; place: number } | null {
  if (n === null || !Number.isInteger(n) || n <= 0) return null;
  const m = /^([1-9])(0*)$/.exec(String(n));
  return m ? { digit: Number(m[1]), place: m[2].length } : null;
}
const lots = (d: number, place: number) => `${d} ${place === 2 ? (d === 1 ? 'hundred' : 'hundreds') : d === 1 ? 'ten' : 'tens'}`;
const digitAt = (n: number, place: number) => Math.floor(n / 10 ** place) % 10;

/** 700 + 200, 90 − 40, 500 + ? = 800, 60 + 70: count in tens or hundreds like ones. */
const tensHundreds: Helper = (q) => {
  const s = sum(q);
  if (!s || (s.op !== '+' && s.op !== '−')) return null;
  const known = [s.a, s.b, s.c].filter((v) => v !== null) as number[];
  const shapes = known.map((v) => round(v));
  if (shapes.some((x) => x === null)) return null;
  const place = shapes[0]!.place;
  if (!shapes.every((x) => x!.place === place) || (place !== 1 && place !== 2)) return null;
  const unit = place === 2 ? 'hundreds' : 'tens';
  const [a, b, c] = [s.a, s.b, s.c].map((v) => (v === null ? '?' : String(v / 10 ** place)));
  const said = [s.a, s.b, s.c].filter((v) => v !== null).map((v) => `${v} is ${lots(v! / 10 ** place, place)}`).join(', ');
  const missing = solve(s);
  const inUnits = missing / 10 ** place;
  const [sa, sb, sc] = [s.a, s.b, s.c].map((v) => showNumber(v === null ? inUnits : v / 10 ** place));
  if (s.c === null && s.op === '+' && place === 1 && (s.a! + s.b!) / 10 > 9) {
    return withShow(card('tens-hundreds', 'Count the tens', `${said}.`, `${a} + ${b} = ? tens`, 'Ten tens make 100. Write that many tens as a number: ?'), `${a} + ${b} = ${inUnits} tens.`, `${inUnits} tens is ${missing}.`, answerLine(missing));
  }
  return withShow(card('tens-hundreds', `Think in ${unit}`, `${said}.`, `Do the small sum: ${a} ${s.op} ${b} = ${c}`, `Write that many ${unit} as a number: ?`), `${sa} ${s.op} ${sb} = ${sc}.`, `${inUnits} ${unit} is ${missing}.`, answerLine(missing));
};

/** 732 + 6, 658 − 20, 275 + 500: only one place changes. */
const onePlace: Helper = (q) => {
  const s = sum(q);
  if (!s || s.c !== null || s.a === null || s.b === null || (s.op !== '+' && s.op !== '−')) return null;
  const { a, b } = s;
  if (a < 100 || a > 999) return null;
  const r = b < 10 ? { digit: b, place: 0 } : round(b);
  if (!r || r.place > 2) return null;
  const have = digitAt(a, r.place);
  const where = PLACE[r.place];
  const one = (d: number, w: string) => `${d} ${d === 1 ? w.replace(/s$/, '') : w}`;
  const ans = s.op === '+' ? a + b : a - b;
  const nd = s.op === '+' ? have + r.digit : have - r.digit;
  return withShow(card('one-place', `Only the ${where} change`, `${b} is ${one(r.digit, where)}, so only the ${where} digit of ${a} changes.`, `${a} has ${one(have, where)}. ${have} ${s.op} ${r.digit} = ? ${where}`, `Keep the other digits the same. Write the new number: ?`), `${have} ${s.op} ${r.digit} = ${nd}${nd >= 0 && nd <= 9 ? `, so the ${where} digit is ${nd}` : ''}.`, `The other digits stay the same: ${a} ${s.op} ${b} = ${ans}.`, answerLine(ans));
};

/** 481 + 15: add the tens, then the ones. */
const tensThenOnes: Helper = (q) => {
  const s = sum(q);
  if (!s || s.op !== '+' || s.c !== null || s.a === null || s.b === null) return null;
  const { a, b } = s;
  if (a < 100 || a > 999 || b < 11 || b > 99 || b % 10 === 0) return null;
  const t = b - (b % 10);
  return withShow(card('tens-then-ones', 'Tens first, then ones', `Split ${b} into ${t} and ${b % 10}.`, `Add the tens: ${a} + ${t} = ${a + t}`, `Now add the ${b % 10} ones: ${a + t} + ${b % 10} = ?`), `${a} + ${t} = ${a + t}.`, `${a + t} + ${b % 10} = ${a + b}.`, answerLine(a + b));
};

/** 608 = 600 + ?: cover the hundreds and read what's left. */
const splitHundreds: Helper = (q) => {
  const s = sum(q);
  if (!s || s.op !== '+' || s.c === null || s.a === null || s.b !== null) return null;
  if (s.c < 100 || s.c > 999 || s.a % 100 !== 0 || s.a > s.c || q.parts[1] !== '=') return null;
  return withShow(card('place-value', 'Cover the hundreds', `${s.c} has hundreds, tens and ones.`, `${s.a} is the hundreds part. Cover it with your finger.`, 'What is left in the tens and ones? ?'), `Cover the ${s.a} in ${s.c}.`, `${s.c} − ${s.a} = ${s.c - s.a}.`, answerLine(s.c - s.a));
};

/** "Which is true?" with four comparisons like 313 < 330. */
const compareSigns: Helper = (q) => {
  const labels = q.choiceLabels;
  if (!labels || labels.length !== 4 || !labels.every((l) => /^\d+ [<>=] \d+$/.test(l))) return null;
  const [a, b] = labels[0].split(/ [<>=] /).map(Number);
  const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  const look = Math.floor(lo / 100) === Math.floor(hi / 100) ? 'They have the same hundreds, so look at the tens (then the ones).' : 'Look at the hundreds first.';
  const made = card('signs', 'The mouth eats the bigger number', '< means "is less than" and > means "is greater than". The open side faces the bigger number.', `Which is bigger, ${lo} or ${hi}? ${look}`, 'Which sentence has the open side facing the bigger number? ?');
  const right = trueSentence(labels);
  return right ? withShow(made, `${hi} is bigger than ${lo}.`, `The open side faces ${hi}: ${right}.`, answerLine(right)) : made;
};

/** Which number is even (odd)? Look only at the last digit. */
const oddEven: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || (p[0] !== 'Even' && p[0] !== 'Odd') || !q.choiceLabels) return null;
  const even = p[0] === 'Even';
  const made = card('odd-even', 'Look at the last digit', 'Only the ones digit tells you if a number is odd or even.', 'Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.', `Which number ends in ${even ? 'an even' : 'an odd'} digit? ?`);
  const fits = q.choiceLabels.filter((l) => /^\d+$/.test(l) && Number(l.slice(-1)) % 2 === (even ? 0 : 1));
  if (fits.length !== 1) return made;
  const d = fits[0].slice(-1);
  return withShow(made, `${fits[0]} ends in ${d}.`, `${d} is ${even ? 'even' : 'odd'}, so ${fits[0]} is ${even ? 'even' : 'odd'}.`, answerLine(fits[0]));
};

/** The next even (odd) number after 586: even and odd numbers go up in 2s. */
const nextOddEven: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 8 || p[0] !== 'The' || p[1] !== 'next' || (p[2] !== 'even' && p[2] !== 'odd')) return null;
  const n = num(p[5]);
  if (n === null) return null;
  return withShow(card('odd-even', `${p[2] === 'even' ? 'Even' : 'Odd'} numbers go up in 2s`, `${p[2] === 'even' ? 'Even numbers: 2, 4, 6, 8, 10 …' : 'Odd numbers: 1, 3, 5, 7, 9 …'} Each one is 2 more.`, `${n} is ${p[2]}. The number straight after it is ${n + 1}, which is ${p[2] === 'even' ? 'odd' : 'even'}.`, `So go one more: ${n} + 2 = ?`), `${n} + 2 = ${n + 2}.`, answerLine(n + 2));
};

/** 198 + 403 is about ?: round each number first. */
const estimateHelp: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[3] !== 'is about' || (p[1] !== '+' && p[1] !== '−')) return null;
  const a = num(p[0]), b = num(p[2]);
  if (a === null || b === null) return null;
  const unit = /100/.test(q.prompt ?? '') ? 100 : 10;
  const r = (n: number) => Math.round(n / unit) * unit;
  const est = p[1] === '+' ? r(a) + r(b) : r(a) - r(b);
  return withShow(card('estimate', 'Round each number first', `${a} is close to ${r(a)}. ${b} is close to ${r(b)}.`, `Now do the easy sum: ${r(a)} ${p[1]} ${r(b)} = ?`), `${a} is close to ${r(a)}. ${b} is close to ${r(b)}.`, `${r(a)} ${p[1]} ${r(b)} = ${showNumber(est)}.`, answerLine(labelFor(q, est)));
};

/** In 472, the 7 is worth ?: a 3-digit number only (bigger numbers have their own card). */
const worth3: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 6 || p[0] !== 'In' || p[4] !== 'is worth' || p[5] !== '?') return null;
  const digits = p[1].replace(/[^\d]/g, '');
  if (digits.length !== 3) return null;
  const at = digits.indexOf(p[3]);
  if (at < 0) return null;
  const worth = Number(p[3]) * 10 ** (2 - at);
  return withShow(card('place-value', 'Hundreds, tens, ones', `Write ${digits} in three boxes: hundreds | tens | ones.`, `The ${p[3]} is in the ${PLACE[2 - at]} box.`, `What is ${p[3] === '8' ? 'an' : 'a'} ${p[3]} in the ${PLACE[2 - at]} box worth? ?`), `The ${p[3]} is in the ${PLACE[2 - at]} box.`, `${p[3]} ${PLACE[2 - at]} is ${worth}.`, answerLine(worth));
};

/** 300 + 40 + 6 = ?: each part goes in its own place. */
const make3: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 7 || p[1] !== '+' || p[3] !== '+' || p[5] !== '=' || p[6] !== '?') return null;
  const [h, t, o] = [num(p[0]), num(p[2]), num(p[4])];
  if (h === null || t === null || o === null || h % 100 || h < 100 || h > 900 || t % 10 || t < 10 || t > 90 || o < 1 || o > 9) return null;
  return withShow(card('place-value', 'Each part has its own place', `${h} gives the hundreds digit: ${h / 100}.`, `${t} gives the tens digit: ${t / 10}. ${o} is the ones digit.`, 'Write the three digits side by side: ?'), `The digits are ${h / 100}, ${t / 10} and ${o}.`, `${h} + ${t} + ${o} = ${h + t + o}.`, answerLine(h + t + o));
};


// ---------------------------------------------------------------- batch 2: fractions, time facts, units, area

const FRACTION_WORD: Record<string, number> = { halves: 2, thirds: 3, quarters: 4, fifths: 5, sixths: 6, eighths: 8, tenths: 10, twelfths: 12 };

/** "6 equal parts, 1 shaded. What fraction is shaded?" */
const nameShaded: Helper = (q) => {
  const m = /^(\d+) equal parts, (\d+) shaded\. What fraction is (not shaded|shaded)\?$/.exec(q.prompt ?? '');
  if (!m) return null;
  const not = m[3] === 'not shaded';
  const top = not ? Number(m[1]) - Number(m[2]) : Number(m[2]);
  return withShow(card('fraction-name', 'Bottom: all the parts. Top: the ones you count', `The bottom number is how many equal parts there are altogether: ${m[1]}.`, not ? `The top number is how many parts are NOT shaded. ${m[2]} of the ${m[1]} are shaded, so count the rest.` : `The top number is how many parts are shaded. Count them.`, 'Which fraction has those numbers? ?'), `${top} of the ${m[1]} parts ${not ? 'are not shaded' : 'are shaded'}.`, `So the top is ${top} and the bottom is ${m[1]}.`, answerLine(`${top}/${m[1]}`));
};

/** How many sixths make a whole? */
const partsInWhole: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || p[0] !== 'How many' || p[2] !== 'make a whole?' || !(p[1] in FRACTION_WORD)) return null;
  const one = p[1].replace(/ves$/, 'f').replace(/s$/, '');
  // The fraction wall from the question (James, 5 Dec 2026: "Needs pictures").
  return { ...withShow(card('fraction-name', 'Count the parts', `Look at the bar cut into ${p[1]}. Each part is one ${one}.`, 'All the parts together are as long as 1 whole. How many parts? ?'), `A whole cut into ${p[1]} has ${FRACTION_WORD[p[1]]} parts.`, answerLine(FRACTION_WORD[p[1]])), material: { kind: 'picture', picture: wholeWall(FRACTION_WORD[p[1]]) } };
};

/** 2/5, 3/5, 4/5, ?: the bottom stays, the top counts. */
const countFractions: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || p[3] !== '?' || !p.slice(0, 3).every((t) => /^\d+\/\d+,$/.test(t))) return null;
  const [a, b] = p.slice(0, 2).map((t) => Number(t.split('/')[0]));
  const d = p[0].replace(/,$/, '').split('/')[1];
  const last = p[2].replace(/,$/, '');
  const c = Number(last.split('/')[0]);
  const nextTop = b > a ? c + 1 : c - 1;
  return withShow(card('count-fractions', 'The bottom stays the same', `The bottom number stays ${d}: every part is the same size.`, `The top number goes ${b > a ? 'up' : 'down'} by 1 each time.`, `What comes ${b > a ? 'after' : 'before'} ${last}? ?`), `The top goes ${b > a ? 'up' : 'down'} by 1: ${c}, then ${nextTop}.`, `The bottom stays ${d}.`, answerLine(`${nextTop}/${d}`));
};

/** ½ = ?: the top is half of the bottom. */
const sameAsHalf: Helper = (q) => {
  if (q.parts.length !== 3 || q.parts[0] !== '½' || !q.choiceLabels) return null;
  const made = card('half', 'The top is half the bottom', 'In a half, the top number is exactly half of the bottom number (two tops make the bottom).', 'Check each choice: double the top. Does it make the bottom? ?');
  const fits = q.choiceLabels.filter((l) => {
    const m = /^(\d+)\/(\d+)$/.exec(l);
    return !!m && Number(m[1]) * 2 === Number(m[2]);
  });
  if (fits.length !== 1) return made;
  const [t, bt] = fits[0].split('/');
  return withShow(made, `Double ${t} is ${bt}.`, `So ${fits[0]} is the same as a half.`, answerLine(fits[0]));
};

/** 6/6 = ?: all the parts is one whole. */
const allParts: Helper = (q) => {
  const p = q.parts;
  const m = /^(\d+)\/(\d+)$/.exec(p[0] ?? '');
  if (p.length !== 3 || !m || m[1] !== m[2] || p[1] !== '=' || p[2] !== '?') return null;
  return withShow(card('whole', 'All the parts', `${p[0]} means ${m[1]} parts out of ${m[2]}: every part is there.`, 'When you have every part, how many wholes is that? ?'), `${p[0]} means every part is there.`, 'All the parts make 1 whole.', answerLine(1));
};

/** 4/8 = 1/?: how many of the top make the bottom? */
const halfBottom: Helper = (q) => {
  const p = q.parts;
  const m = /^(\d+)\/(\d+)$/.exec(p[0] ?? '');
  if (p.length !== 3 || !m || p[1] !== '=' || p[2] !== '1/?') return null;
  const made = card('half', 'How many tops make the bottom?', `${p[0]}: ${m[1]} parts out of ${m[2]}.`, `How many lots of ${m[1]} make ${m[2]}? That is the bottom number when the top is 1: ?`);
  const k = Number(m[2]) / Number(m[1]);
  return Number.isInteger(k) && k > 0 ? withShow(made, `${k} lots of ${m[1]} make ${m[2]}.`, `So ${p[0]} is the same as 1/${k}.`, answerLine(k)) : made;
};

const TIME_HINTS: Record<string, string[]> = {
  'Seconds a minute': ['The second hand goes all the way round a clock in one minute.', 'It passes every little mark on the clock face. How many little marks are there? ?'],
  'Minutes an hour': ['The minute hand goes all the way round a clock in one hour.', 'It passes every little mark on the clock face. How many little marks are there? ?'],
  'Hours a day': ['The hour hand goes round the clock twice in a day: once for a.m. and once for p.m.', 'The clock face has 12 hours. 12 + 12 = ?'],
  'Days a week': ['Say the days: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.', 'Count them: ?'],
  'Minutes half an hour': ['An hour is 60 minutes.', 'Half an hour is half of 60: ?'],
  'Minutes a quarter of an hour': ['An hour is 60 minutes. A quarter is half of a half.', 'Half of 60 is 30. Half of 30 is ?'],
  'Months a year': ['Say the months: January, February, March … all the way to December.', 'Count them: ?'],
  'Weeks a year': ['A year is 365 days and a week is 7 days.', '50 weeks is 350 days. 2 more weeks makes 364 days, nearly the whole year.', 'So how many weeks is that? 50 + 2 = ?'],
  'Days a year': ['A year is 52 weeks and 1 more day.', '52 weeks is 52 × 7 = 364 days. Add the 1 more day: ?'],
  'Days a leap year': ['A leap year comes every 4 years. It has one extra day, 29 February.', 'A normal year has 365 days. 365 + 1 = ?'],
  'Years a decade': ['"Dec" means ten, like a decagon has ten sides.', 'How many years are in a decade? ?'],
  'Years a century': ['"Cent" means a hundred, like 100 cents make a dollar.', 'How many years are in a century? ?'],
  'Years a millennium': ['"Mille" means a thousand, like a millimetre is a thousandth of a metre.', 'How many years are in a millennium? ?'],
};

/** The fact itself, for "Show me": [how many, a short line]. */
const TIME_ANSWERS: Record<string, [number, string]> = {
  'Seconds a minute': [60, 'The second hand passes 60 marks in 1 minute.'],
  'Minutes an hour': [60, 'The minute hand passes 60 marks in 1 hour.'],
  'Hours a day': [24, '12 hours for a.m. and 12 hours for p.m.: 12 + 12 = 24.'],
  'Days a week': [7, 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.'],
  'Minutes half an hour': [30, 'An hour is 60 minutes. Half of 60 is 30.'],
  'Minutes a quarter of an hour': [15, 'An hour is 60 minutes. Half of 60 is 30. Half of 30 is 15.'],
  'Months a year': [12, 'January to December is 12 months.'],
  'Weeks a year': [52, '52 weeks is 364 days, which is nearly a whole year.'],
  'Days a year': [365, '52 weeks is 364 days. Add 1 more day: 365.'],
  'Days a leap year': [366, 'A normal year is 365 days. Add 1 more day: 366.'],
  'Years a decade': [10, '"Dec" means ten.'],
  'Years a century': [100, '"Cent" means a hundred.'],
  'Years a millennium': [1000, '"Mille" means a thousand.'],
};

/** Seconds in a minute = ? */
const timeFact: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== 'in' || p[3] !== '=' || p[4] !== '?') return null;
  const hint = TIME_HINTS[`${p[0]} ${p[2]}`];
  if (!hint) return null;
  const made = card('time-facts', `${p[0]} in ${p[2]}`, ...hint);
  const fact = TIME_ANSWERS[`${p[0]} ${p[2]}`];
  return fact ? withShow(made, fact[1], answerLine(fact[0])) : made;
};

const UNIT_HELP: Record<string, string[]> = {
  length: ['cm is short: about as wide as your finger. A ruler is 30 cm.', 'm is long: about one big step. A door is about 2 m tall.', 'Is it shorter than a ruler (cm) or as long as big steps (m)? Which unit fits? ?'],
  mass: ['g is very light: a paper clip weighs about 1 g.', 'kg is heavy: a big 1 L bottle of water weighs about 1 kg.', 'Could you lift it with one finger (g), or does it feel heavy like the bottle (kg)? Which unit fits? ?'],
  capacity: ['mL is tiny: about 20 drops of water make 1 mL.', 'L is big: a big bottle of milk holds 1 L.', 'Does it hold a little (mL) or lots like the milk bottle (L)? Which unit fits? ?'],
};

/** What each thing is measured in, for "Show me". */
const UNIT_OF: Record<string, string> = {
  'A pencil is about': 'cm', 'A door is about': 'm', 'A book is about': 'cm', 'A bus is about': 'm', 'A rubber is about': 'cm', 'A classroom is about': 'm', 'A fork is about': 'cm', 'A swimming pool is about': 'm',
  'An apple weighs about': 'g', 'A bag of flour weighs about': 'kg', 'A dog weighs about': 'kg', 'A pencil weighs about': 'g', 'A watermelon weighs about': 'kg', 'A slice of bread weighs about': 'g', 'A bike weighs about': 'kg', 'A biscuit weighs about': 'g',
  'A bath holds about': 'L', 'A teaspoon holds about': 'mL', 'A bucket holds about': 'L', 'A cup holds about': 'mL', 'A drink can holds about': 'mL', 'A watering can holds about': 'L', 'A glass holds about': 'mL', 'A paddling pool holds about': 'L',
};

/** "A pencil is about 15 ?" with units to tap. */
const whichUnit: Helper = (q) => {
  const p = q.parts;
  const labels = q.choiceLabels;
  if (p.length !== 3 || p[2] !== '?' || !/^(A|An) .* about$/.test(p[0]) || !labels) return null;
  const kind = labels.some((l) => l === 'cm' || l === 'm') && /is about$/.test(p[0]) ? 'length' : /weighs/.test(p[0]) ? 'mass' : /holds/.test(p[0]) ? 'capacity' : null;
  if (!kind) return null;
  const made = card('units', 'Think of something you know', ...UNIT_HELP[kind]);
  const unit = UNIT_OF[p[0]];
  return unit && labels.includes(unit) ? withShow(made, `${p[0]} ${p[1]} ${unit}.`, `That is the unit that fits.`, answerLine(unit)) : made;
};

/** Area = ? squares: rows of squares. */
const areaSquares: Helper = (q) => {
  const m = /^A rectangle of squares: (\d+) rows of (\d+)\.$/.exec(q.prompt ?? '');
  if (!m || q.parts[0] !== 'Area') return null;
  const [rows, per] = [Number(m[1]), Number(m[2])];
  return withShow(card('area', 'Count a row, then the rows', `Each row has ${m[2]} squares.`, `There are ${m[1]} rows. Count in ${m[2]}s, once for each row: ?`), `Count in ${per}s, ${rows} times: ${countUp(per, rows)}.`, answerLine(rows * per));
};

/** Year 3 cards that must come before the general ones (which would give these questions a harder card). */
export const YEAR3_FIRST_HELPERS: Helper[] = [worth3, make3, areaSquares];

export const YEAR3_HELPERS: Helper[] = [nameShaded, partsInWhole, countFractions, sameAsHalf, allParts, halfBottom, timeFact, whichUnit, splitHundreds, tensHundreds, onePlace, tensThenOnes, compareSigns, oddEven, nextOddEven, estimateHelp];
