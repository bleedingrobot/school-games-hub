/**
 * Help me for number work (docs/plans/help-me/PLAN.md H4-H7): bonds to 100 and 1000, rounding, times and divide by tens,
 * big numbers (place value, comparing, counting, mental sums), factors and remainders, squares, cubes, primes, powers,
 * negative numbers, BEDMAS and signs. Each helper reads only what the pupil sees and returns null for other questions.
 * Every card ends with a step that finishes in "?" so the pupil does the last bit.
 */
import { num, show, solve, sum, words } from './read';
import { answerLine, evaluate } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';
import { divideByCard } from './patNumber';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
/** The card with its "Show me" lines: the working finished, then the answer (a number, or a choice's label exactly as shown). */
const withShow = (c: HelpCard, answer: string | number, ...lines: string[]): HelpCard => ({ ...c, show: [...lines, answerLine(answer)] });
const SUPDIG = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => [...String(n)].map((d) => SUPDIG[Number(d)]).join('');
const tn = (n: number) => `${n} ${n === 1 ? 'ten' : 'tens'}`;
const hn = (n: number) => `${n} ${n === 1 ? 'hundred' : 'hundreds'}`;

// ---------------------------------------------------------------- small readers

const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
/** "10⁴" → {base: 10, exp: 4}; "10⁻³" → exp −3; "3²" → exp 2. */
function power(t: string): { base: number; exp: number } | null {
  const m = /^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/.exec(t.trim());
  if (!m) return null;
  const exp = Number([...m[2]].map((c) => SUP[c]).join(''));
  return Number.isFinite(exp) ? { base: Number(m[1]), exp } : null;
}
const labelsOf = (q: HelpQuestion): string[] => (q.choiceLabels ? [...q.choiceLabels] : (q.choices ?? []).map((n) => show(n)));
const plain = (t: string) => t.replace(/[\s,]/g, '');
const zerosOf = (n: number) => { let z = 0; while (n > 0 && n % 10 === 0) { n /= 10; z++; } return z; };
const isPow10 = (n: number) => n >= 10 && /^10*$/.test(String(n));
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const PLACE: Record<number, string> = { [-3]: 'thousandths', [-4]: 'ten thousandths', [-5]: 'hundred thousandths', [-2]: 'hundredths', [-1]: 'tenths', 0: 'ones', 1: 'tens', 2: 'hundreds', 3: 'thousands', 4: 'ten thousands', 5: 'hundred thousands', 6: 'millions' };
const place = (e: number) => PLACE[e] ?? `10^${e}s`;

// ---------------------------------------------------------------- bonds to 100 and 1000

const bonds: Helper = (q) => {
  const s = sum(q);
  if (!s) return null;
  let total: number, known: number;
  if (s.op === '+' && s.c !== null && (s.a === null) !== (s.b === null) && (s.c === 100 || s.c === 1000)) { total = s.c; known = (s.a ?? s.b)!; }
  else if (s.op === '−' && s.a !== null && s.b !== null && s.c === null && (s.a === 100 || s.a === 1000)) { total = s.a; known = s.b; }
  else return null;
  if (!Number.isInteger(known) || known <= 0 || known >= total) return null;
  const take = s.op === '−';
  const ans = total - known;
  const head = take ? [`${total} − ${known} is the same as ${known} + ? = ${total}.`] : [];
  if (total === 100) {
    if (known % 10 === 0) {
      const t = known / 10;
      return withShow(card('bonds-100', 'Think in tens', ...head, `${known} is ${t} ${t === 1 ? 'ten' : 'tens'}, and 100 is 10 tens.`, `How many more tens make 10 tens? 10 − ${t} = ?`, 'Write that many tens as a number: ?'),
        ans, `10 − ${t} = ${10 - t}, so ${tn(10 - t)}.`, `${tn(10 - t)} is ${ans}.`);
    }
    const tens = Math.floor(known / 10), ones = known % 10;
    // 9 tens already make 9: nothing to add there, so count on instead.
    if (tens === 9) return withShow(card('bonds-100', 'Count up to 100', ...(take ? [head[0], `Count on from ${known} to 100: ?`] : [`${known} is only a little way below 100.`, `Count on from ${known} to 100.`, `${known} + ? = 100`])), ans, `${known} + ${ans} = 100.`);
    return withShow(card('bonds-100', 'Tens make 9, ones make 10', ...head,
      `Ones: ${ones} needs ${10 - ones} more to make 10: ${ones} + ${10 - ones} = 10.`,
      `Tens: ${tn(tens)} ${tens === 1 ? 'needs' : 'need'} ${9 - tens} more: ${tn(tens)} + ${tn(9 - tens)} = 9 tens (the 10th ten comes from the ones).`,
      `Put the ${tn(9 - tens)} and ${10 - ones} ${10 - ones === 1 ? 'one' : 'ones'} together: ?`),
    ans, `${tn(9 - tens)} and ${10 - ones} ${10 - ones === 1 ? 'one' : 'ones'} is ${ans}.`);
  }
  if (known % 100 === 0) {
    const h = known / 100;
    return withShow(card('bonds-1000', 'Think in hundreds', ...head, `${known} is ${h} ${h === 1 ? 'hundred' : 'hundreds'}, and 1000 is 10 hundreds.`, `10 − ${h} = ? hundreds`, 'Write that many hundreds as a number: ?'),
      ans, `10 − ${h} = ${10 - h}, so ${hn(10 - h)}.`, `${hn(10 - h)} is ${ans}.`);
  }
  const hundreds = Math.floor(known / 100), tens = Math.floor((known % 100) / 10), ones = known % 10;
  if (ones !== 0) return null;
  const h2 = 9 - hundreds, t2 = 10 - tens;
  return withShow(card('bonds-1000', 'Hundreds make 9, tens make 10', ...head,
    `Tens: ${tn(tens)} ${tens === 1 ? 'needs' : 'need'} ${t2} more to make 10 tens: ${tens} + ${t2} = 10.`,
    hundreds === 9 ? 'Hundreds: 9 hundreds is already 9 hundreds, so 0 more.' : `Hundreds: ${hn(hundreds)} ${hundreds === 1 ? 'needs' : 'need'} ${h2} more: ${hn(hundreds)} + ${hn(h2)} = 9 hundreds (the 10th hundred comes from the tens).`,
    hundreds === 9 ? 'Put the hundreds, tens and a 0 together. Leave off any 0 at the front: ?' : `Put the ${hn(h2)}, ${tn(t2)} and a 0 together: ?`),
  ans, `${hn(h2)} and ${tn(t2)} is ${ans}.`);
};

// ---------------------------------------------------------------- rounding

function roundCard(text: string, e: number): HelpCard | null {
  const s = plain(text);
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const [ip, dp = ''] = s.split('.');
  const digitAt = (k: number) => (k >= 0 ? (ip[ip.length - 1 - k] ?? '0') : (dp[-k - 1] ?? '0'));
  const d = digitAt(e), dn = digitAt(e - 1);
  const where = place(e), next = place(e - 1);
  // The pupil decides up or down; the card never says which. A 9 that goes up needs its carry explained.
  const first = e >= 0 && ip.length - 1 - e === 0;
  // Keep every digit in front of the rounding digit (569 to the nearest 10 keeps the 5).
  const front = e >= 1 ? ip.slice(0, Math.max(0, ip.length - 1 - e)) : '';
  const carry = d === '9' ? (first ? ' If a 9 goes up, 9 + 1 makes 10: put a 1 in front.' : ` If a 9 goes up, 9 + 1 makes 10: write 0 and add 1 to the digit in front.${front.endsWith('9') ? ' A 9 in front goes up the same way.' : ''}`) : '';
  const zeros = e >= 1 ? (e === 1 ? 'a 0' : '0'.repeat(e)) : '';
  const finish = e >= 1 ? (front && d === '9' && Number(dn) >= 5
    ? `If the ${where} digit stays, keep the ${front} in front. If it went up, the 9 ${where} make 10 ${where}: the ${front} in front gets 1 more and the ${where} digit is 0. Then write ${zeros}: ?`
    : front
    ? `Keep the ${front} in front. After it write the ${where} digit (1 more if you rounded up), then ${zeros}: ?`
    : `Write the ${where} digit (1 more if you rounded up), then ${zeros} after it: ?`)
    : e === 0 ? 'Write the whole number (1 more if you rounded up), without the decimal part: ?'
      : `Write the number up to the ${where} digit and nothing after it. If you rounded up, that digit is 1 more: ?`;
  // The number line: which two neighbours it sits between, and how far from each (worked in whole steps to dodge decimal fuzz).
  const dpp = dp.padEnd(Math.max(dp.length, -e), '0');
  const scale = 10 ** dpp.length, unit = 10 ** (dpp.length + e), I = Number(ip + dpp);
  const lowI = Math.floor(I / unit) * unit, past = I - lowI;
  const at = (n: number) => show(n / scale);
  const up = past * 2 >= unit;
  const line = past === 0 ? `${text} is right on ${at(lowI)}.`
    : `${text} is between ${at(lowI)} and ${at(lowI + unit)}.`;
  const rounded = (up ? lowI + unit : lowI) / scale;
  return withShow(card('rounding', 'Look at the digit next door', `${e === 0 && ip.length === 1 && dp === '' ? `Find the ${where} digit in ${text}.` : `Find the ${where} digit in ${text}: it is ${d}.`} The digit next door on the right (${next}) is ${dn}.`,
    `Look at the ${dn}. 5 or more: round up. 4 or less: the ${where} digit stays.${carry}`,
    line,
    finish), rounded,
  `The ${dn} next door is ${Number(dn) >= 5 ? '5 or more, so round up' : '4 or less, so the digit stays'}.`, `${text} rounded is ${show(rounded)}.`);
}

const rounding: Helper = (q) => {
  const p = q.parts;
  if (p.length === 3 && p[1] === '≈' && /decimal place/.test(q.prompt ?? '')) {
    const n = /(\d+) decimal place/.exec(q.prompt!);
    return n ? roundCard(p[0], -Number(n[1])) : null;
  }
  if (p.length !== 5 || p[0] !== 'Round' || p[3] !== '=' || p[4] !== '?') return null;
  const t = p[2].toLowerCase().replace(/^to the nearest\s*/, '').replace(/\s+/g, '');
  const table: Record<string, number> = { '10': 1, '100': 2, '1000': 3, '10000': 4, '100000': 5, wholenumber: 0, whole: 0, one: 0, ten: 1, hundred: 2, thousand: 3, tenthousand: 4, hundredthousand: 5, tenth: -1, hundredth: -2, thousandth: -3 };
  const e = table[t];
  return e === undefined ? null : roundCard(p[1], e);
};

// ---------------------------------------------------------------- times and divide by tens, ×2 digits

/** A times fact worked from facts the pupil knows (10s, 5s, doubles): "9 × 6: 10 × 6 = 60, take away one 6 = 54." */
function factRoute(a: number, b: number): string {
  const pref = [10, 9, 11, 5, 2, 4, 3, 1, 12, 6, 7, 8];
  const x = pref.find((k) => k === a || k === b) ?? a;
  const y = x === a ? b : a;
  const head = `${x} × ${y}: `;
  const k = x - 5;
  switch (x) {
    case 1: return `${head}1 × ${y} = ${y}.`;
    case 2: return `${head}double ${y} = ${2 * y}.`;
    case 3: return `${head}double ${y} = ${2 * y}, add one more ${y} = ${3 * y}.`;
    case 4: return `${head}double ${y} = ${2 * y}, double again = ${4 * y}.`;
    case 5: return `${head}10 × ${y} = ${10 * y}, half of that = ${5 * y}.`;
    case 9: return `${head}10 × ${y} = ${10 * y}, take away one ${y} = ${9 * y}.`;
    case 10: return `${head}10 × ${y} = ${10 * y}.`;
    case 11: return `${head}10 × ${y} = ${10 * y}, add one ${y} = ${11 * y}.`;
    case 12: return `${head}10 × ${y} = ${10 * y} and 2 × ${y} = ${2 * y}, so ${10 * y} + ${2 * y} = ${12 * y}.`;
    default: return `${head}5 × ${y} = ${5 * y} and ${k} × ${y} = ${k * y}, so ${5 * y} + ${k * y} = ${x * y}.`;
  }
}

/** The same route as factRoute, without its answer: the pupil finishes the small fact. */
function factHint(a: number, b: number): string {
  const pref = [10, 9, 11, 5, 2, 4, 3, 1, 12, 6, 7, 8];
  const x = pref.find((k) => k === a || k === b) ?? a;
  const y = x === a ? b : a;
  const k = x - 5;
  switch (x) {
    case 1: return `Hint: 1 lot of ${y}.`;
    case 2: return `Hint: double ${y}.`;
    case 3: return `Hint: double ${y} = ${2 * y}, then add one more ${y}.`;
    case 4: return `Hint: double ${y} = ${2 * y}, then double again.`;
    case 5: return `Hint: 10 × ${y} = ${10 * y}, then take half of that.`;
    case 9: return `Hint: 10 × ${y} = ${10 * y}, take away one ${y}.`;
    case 10: return `Hint: 10 lots of ${y} is ${y} tens.`;
    case 11: return `Hint: 10 × ${y} = ${10 * y}, add one ${y}.`;
    case 12: return `Hint: 10 × ${y} = ${10 * y} and 2 × ${y} = ${2 * y}, then add them.`;
    default: return `Hint: 5 × ${y} = ${5 * y} and ${k} × ${y} = ${k * y}, then add them.`;
  }
}

const timesTens: Helper = (q) => {
  const s = sum(q);
  if (!s || s.a === null || s.b === null || s.c !== null || !Number.isInteger(s.a) || !Number.isInteger(s.b) || s.a <= 0 || s.b <= 0) return null;
  const { a, b } = s;
  if (s.op === '×') {
    if (a <= 10 && b <= 10) return null;
    if (isPow10(a) && isPow10(b)) {
      const za = zerosOf(a), zb = zerosOf(b);
      return withShow(card('times-tens', 'Count the zeros', `${a} has ${za} ${za === 1 ? 'zero' : 'zeros'} and ${b} has ${zb} ${zb === 1 ? 'zero' : 'zeros'}.`, `Zeros altogether: ${za} + ${zb}.`, 'Write 1 and then that many zeros: ?'),
        a * b, `${za} + ${zb} = ${za + zb} zeros, so write 1 and ${za + zb} zeros.`);
    }
    const [p, other] = isPow10(a) ? [a, b] : isPow10(b) ? [b, a] : [0, 0];
    if (p && (p >= 100 || other >= 10)) {
      const z = zerosOf(p);
      const ds = String(other);
      if (ds.length > 3) return withShow(card('times-tens', `Times ${show(p)} slides the digits`, `Times ${show(p)}: every digit slides ${z} ${z === 1 ? 'place' : 'places'} to the left.`, `The ${z === 1 ? 'gap' : 'gaps'} on the right fill with 0.`, `${show(other)} × ${show(p)} = ?`),
        other * p, `${show(other)} × ${show(p)} = ${show(other * p)}.`);
      const where = [...ds].map((c, i) => `the ${c} is in the ${place(ds.length - 1 - i)}`);
      return withShow(card('times-tens', `Times ${show(p)} slides the digits`, `In ${show(other)}, ${where.length === 1 ? where[0] : `${where.slice(0, -1).join(', ')} and ${where[where.length - 1]}`}.`,
        `Times ${show(p)}: slide ${ds.length === 1 ? 'the digit' : 'each digit'} ${z} ${z === 1 ? 'place' : 'places'} to the left.`,
        `Put a 0 in ${z === 1 ? 'the empty ones place' : 'each empty place'}. Read the new number: ?`),
      other * p, `${show(other)} slides ${z} ${z === 1 ? 'place' : 'places'} left and ${z === 1 ? 'a 0 fills' : 'zeros fill'} the gap: ${show(other * p)}.`);
    }
    const za = zerosOf(a), zb = zerosOf(b), z = za + zb;
    if (z === 0) return null;
    const a0 = a / 10 ** za, b0 = b / 10 ** zb;
    if (a0 > 12 || b0 > 12) return null;
    return withShow(card('times-tens', 'Do the fact, then add the zeros', `Cover the zeros: ${a0} × ${b0} = ?`,
      `${factHint(a0, b0)} (${z === 1 ? 'There was 1 zero' : `There were ${z} zeros`} altogether.)`,
      `Put ${z === 1 ? 'the 1 zero' : `the ${z} zeros`} back on the end of your answer to ${a0} × ${b0}: ?`),
    a * b, factRoute(a0, b0), `Put ${z === 1 ? 'the 1 zero' : `the ${z} zeros`} back: ${show(a * b)}.`);
  }
  if (s.op === '÷' && a >= 20 && a % 10 === 0 && b >= 2 && b <= 12 && a % b === 0) {
    let z = 0;
    while (a % 10 ** (z + 1) === 0 && (a / 10 ** (z + 1)) % b === 0) z++;
    if (z === 0) return null;
    const a0 = a / 10 ** z;
    return withShow(card('divide-tens', 'Cover the zeros', `Cover ${z === 1 ? 'the 0' : `${z} zeros`} on ${show(a)}: it is ${a0} ÷ ${b}, a tables fact.`,
      `Work out ${a0} ÷ ${b}: think ${b} × ? = ${a0}.`, `Put ${z === 1 ? 'the 0' : `the ${z} zeros`} back on the end: ?`),
    a / b, `${a0} ÷ ${b} = ${a0 / b}.`, `Put ${z === 1 ? 'the 0' : `the ${z} zeros`} back: ${show(a / b)}.`);
  }
  return null;
};

/** 23 × 2, 2 × 15, 13 × 4 = 40 + ?: split the big number into tens and ones. */
const splitTimes: Helper = (q) => {
  const p = q.parts;
  let a: number | null, b: number | null, c: number | null = null;
  if (p.length === 7 && p[1] === '×' && p[3] === '=' && p[5] === '+' && p[6] === '?') { a = num(p[0]); b = num(p[2]); c = num(p[4]); }
  else {
    const s = sum(q);
    if (!s || s.op !== '×' || s.c !== null) return null;
    a = s.a; b = s.b;
  }
  if (a === null || b === null || !Number.isInteger(a) || !Number.isInteger(b)) return null;
  const big = Math.max(a, b), small = Math.min(a, b);
  if (small < 2 || small > 9 || big < (c !== null ? 11 : 13) || big > 999 || big % 10 === 0) return null;
  const tens = Math.floor(big / 10) * 10, ones = big % 10;
  if (c !== null) {
    if (tens * small !== c) return null;
    return withShow(card('times-split', 'Split the big number', `${big} is ${tens} + ${ones}.`, `${tens} × ${small} = ${c} is already done.`, `What is left is ${ones} × ${small} = ?`),
      ones * small, `${ones} × ${small} = ${ones * small}.`, `So ${a} × ${b} = ${c} + ${ones * small}.`);
  }
  const parts: number[] = [];
  const hundreds = Math.floor(big / 100) * 100, t = Math.floor((big % 100) / 10) * 10;
  if (hundreds) parts.push(hundreds);
  if (t) parts.push(t);
  if (ones) parts.push(ones);
  const prods = parts.map((x) => x * small);
  return withShow(card('times-split', 'Split the big number', `Split ${big} into ${parts.join(' + ')}.`,
    `${parts.map((x, i) => `${x} × ${small} = ${show(prods[i])}`).join(', ')}.`, `Add the parts: ${prods.map(show).join(' + ')} = ?`),
  big * small, `${prods.map(show).join(' + ')} = ${show(big * small)}.`);
};

// ---------------------------------------------------------------- big numbers (Year 5)

const placeValue: Helper = (q) => {
  const p = q.parts;
  if (p.length === 6 && p[0] === 'In' && p[2] === 'the' && p[4] === 'is worth' && p[5] === '?') {
    const n = plain(p[1]), d = p[3];
    const from = n.length - 1 - n.indexOf(d);
    if (!/^\d+$/.test(n) || n.indexOf(d) < 0) return null;
    const worth = Number(d) * 10 ** from;
    return withShow(card('place-value', 'Count the places from the right', `Find the ${d} in ${p[1].replace(/,$/, '')}.`,
      `Say the places from the right: ${['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'].slice(0, Math.max(n.length, 4)).join(', ')}.`,
      `The ${d} is the ${ordinal(from + 1)} digit from the right. What is ${d} worth in that place? ?`),
    worth, `The ${d} is in the ${place(from)} place.`, `${d} ${place(from)} is ${show(worth)}.`);
  }
  if (p.length === 7 && p[1] === '=' && p[3] === '+' && p[5] === '+') {
    const n = num(p[0]);
    const idx = [2, 4, 6].filter((i) => p[i] === '?');
    if (n === null || idx.length !== 1) return null;
    const knownParts = [2, 4, 6].filter((i) => i !== idx[0]).map((i) => num(p[i]));
    if (knownParts.some((x) => x === null)) return null;
    const left = n - knownParts.reduce<number>((t, x) => t + (x ?? 0), 0);
    if (left <= 0) return null;
    const used = [2, 4, 6].filter((i) => i !== idx[0]).map((i) => {
      const v = num(p[i])!, z = zerosOf(v), digit = String(v / 10 ** z);
      return digit.length === 1 ? `${p[i]} uses the ${digit} in the ${show(10 ** z)}s column` : null;
    });
    const gone = [2, 4, 6].filter((i) => i !== idx[0]).map((i) => p[i]);
    const shown = [`${gone.join(' + ')} is already used, so ${show(n)} − ${gone.join(' − ')} = ${show(left)}.`];
    if (used.some((u) => u === null)) return withShow(card('place-value', 'Which digit is left over?', `Read ${p[0]} one digit at a time, with its place.`, `${gone.join(' and ')} already use some of the digits.`, 'Which digit is left over? What is it worth in its place? ?'), left, ...shown);
    return withShow(card('place-value', 'Which digit is left over?', `Read ${p[0]} one digit at a time, with its place.`,
      `${used.join('. ')}.`, 'Which digit is left over? What is it worth in its place? ?'), left, ...shown);
  }
  return null;
};

const biggest: Helper = (q) => {
  const w = words(q);
  const big = /biggest|largest|greatest/i.test(w), small = /smallest|least/i.test(w);
  if (big === small || !q.parts.includes('?')) return null;
  const labs = labelsOf(q);
  const vals = labs.map((l) => (/^[−-]?\d[\d ]*$/.test(l) ? num(l) : null));
  if (labs.length < 2 || vals.some((v) => v === null || !Number.isInteger(v) || v < 0)) return null;
  const lens = labs.map((l) => plain(l).length);
  const word = big ? 'biggest' : 'smallest';
  const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const keepLen = big ? Math.max(...lens) : Math.min(...lens);
  const out = labs.filter((_, i) => lens[i] !== keepLen), kept = labs.filter((_, i) => lens[i] === keepLen);
  const pickIdx = vals.reduce<number>((best, v, i) => (best < 0 || (big ? v! > vals[best]! : v! < vals[best]!) ? i : best), -1);
  const winner = labs[pickIdx];
  const steps: string[] = [];
  // Rule on the real numbers: count the digits, cross out the wrong lengths, then compare from the left.
  if (!out.length) steps.push(`All the numbers have ${keepLen} digits.`);
  else steps.push(`Count the digits: ${labs.map((l, i) => `${l} has ${lens[i]}`).join(', ')}.`);
  if (out.length) steps.push(kept.length < 2 ? `${big ? 'More' : 'Fewer'} digits means ${big ? 'bigger' : 'smaller'}.` : `${list(out)} ${out.length === 1 ? 'has' : 'have'} ${big ? 'fewer' : 'more'} digits, so ${out.length === 1 ? 'cross it out' : 'cross them out'}.`);
  if (kept.length >= 2) {
    let rem = kept.map(plain);
    let remLabs = kept;
    for (let k = 0; k < keepLen && rem.length > 1; k++) {
      const nth = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][k] ?? ordinal(k + 1);
      const ds = rem.map((x) => x[k]);
      const bestD = big ? ds.reduce((a, b) => (b > a ? b : a)) : ds.reduce((a, b) => (b < a ? b : a));
      const n = ds.filter((d) => d === bestD).length;
      const head = k === 0 ? `Look at the first digit of each number.${n === 1 ? ` Which is the ${word}?` : ''}` : `Now the ${nth} digits of ${list(remLabs)} are ${list(ds)}.`;
      if (n === 1) { steps.push(head); break; }
      steps.push(`${head} The ${word} digit is ${bestD}, and ${n === 2 ? 'two numbers have' : `${n} numbers have`} it, so look at the next digit.`);
      remLabs = remLabs.filter((_, i) => ds[i] === bestD);
      rem = rem.filter((_, i) => ds[i] === bestD);
    }
  }
  steps.push(`Which number is the ${word}?`);
  return withShow(card('compare-big', 'Count digits, then compare from the left', ...steps), winner,
    kept.length < 2 ? `${winner} has the ${big ? 'most' : 'fewest'} digits.` : `The first digits are ${list(kept.map((l) => plain(l)[0]))}. Comparing from the left, ${winner} is the ${word}.`);
};

const countBig: Helper = (q) => {
  const p = q.parts;
  let n: number | null, by: number | null, add: boolean;
  if (p.length === 5 && p[1] === '+' && p[3] === '=') { n = num(p[0]); by = num(p[2]); add = true; }
  else if (p.length === 5 && p[1] === 'less than' && p[3] === '=') { by = num(p[0]); n = num(p[2]); add = false; }
  else return null;
  if (n === null || by === null || !isPow10(by) || n < 1000 || by > 100000) return null;
  const e = zerosOf(by);
  const s = String(n);
  const d = s[s.length - 1 - e] ?? '0';
  const shown = p[add ? 0 : 2];
  const edge = add && d === '9' ? ' (9 + 1 makes 10, so it carries into the next place)' : !add && d === '0' ? ' (0 can’t go down, so borrow 1 from the next place)' : '';
  const res = add ? n + by : n - by;
  return withShow(card('count-big', `Only the ${place(e)} digit changes`, `${show(by)} is 1 in the ${place(e)} place.`, `In ${shown} the ${place(e)} digit is ${d}.`,
    `${add ? 'Adding' : 'Taking away'} ${show(by)} makes that digit go ${add ? 'up' : 'down'} by 1${edge}.`,
    !add && d === '1' && s.length - 1 - e === 0 ? 'Write the number with that digit changed. Leave off a 0 at the front: ?' : 'Write the number with that digit changed: ?'),
  res, `${show(n)} ${add ? '+' : '−'} ${show(by)} = ${show(res)}.`);
};

const mentalBig: Helper = (q) => {
  const s = sum(q);
  if (!s || (s.op !== '+' && s.op !== '−') || s.c !== null || s.a === null || s.b === null) return null;
  const { a, b, op } = s;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a % 100 !== 0 || b % 100 !== 0 || (a < 1000 && b < 1000)) return null;
  const verb = op === '+' ? 'add' : 'take away';
  const lead = String(b)[0] + '0'.repeat(String(b).length - 1);
  const rest = b - Number(lead);
  if (rest === 0) {
    const k = zerosOf(b), unit = 10 ** k;
    const ak = Math.floor(a / unit), left = a % unit;
    const res = op === '+' ? a + b : a - b;
    return withShow(card('mental-big', `Work in ${place(k)}`, `${show(a)} is ${ak} ${place(k)}${left ? ` and ${left}` : ''}.`, `${ak} ${op} ${b / unit} = ? ${place(k)}.`,
      left ? `Put the ${left} back on the end: ?` : 'Write that many with the zeros back on: ?'),
    res, `${ak} ${op} ${b / unit} = ${Math.floor(res / unit)} ${place(k)}.`, `${show(a)} ${op} ${show(b)} = ${show(res)}.`);
  }
  const mid = op === '+' ? a + Number(lead) : a - Number(lead);
  const fin = op === '+' ? mid + rest : mid - rest;
  return withShow(card('mental-big', op === '+' ? 'Split the number you add' : 'Split the number you take away', `Split ${show(b)} into ${show(Number(lead))} and ${show(rest)}.`, `First ${verb} ${show(Number(lead))}: ${show(a)} ${op} ${show(Number(lead))} = ${show(mid)}.`,
    `Then ${verb} ${show(rest)}: ${show(mid)} ${op} ${show(rest)} = ?`),
  fin, `${show(mid)} ${op} ${show(rest)} = ${show(fin)}.`);
};

const missingBig: Helper = (q) => {
  const s = sum(q);
  if (!s || (s.op !== '+' && s.op !== '−')) return null;
  const known = [s.a, s.b, s.c].filter((n): n is number => n !== null);
  if (known.length !== 2 || known.some((n) => !Number.isInteger(n) || n < 10000)) return null;
  if (s.op === '−' && s.a !== null && s.c !== null && /^9+$/.test(String(s.a))) {
    const A = String(s.a), C = String(s.c).padStart(A.length, '0');
    const diff = [...A].map((ch, i) => (ch !== C[i] ? i : -1)).filter((i) => i >= 0);
    if (A.length === C.length && diff.length === 1) {
      const e = A.length - 1 - diff[0];
      const dd = Number(A[diff[0]]) - Number(C[diff[0]]);
      return withShow(card('missing-big', 'Spot the one digit that changed', `Line the numbers up: ${show(s.a)} and ${show(s.c)}.`, `Only the ${place(e)} digit is different: ${A[diff[0]]} and ${C[diff[0]]}.`,
        `${A[diff[0]]} − ${C[diff[0]]} = ? ${place(e)}. What number is that? ?`),
      solve(s), `${A[diff[0]]} − ${C[diff[0]]} = ${dd} ${place(e)}.`, `${dd} ${place(e)} is ${show(solve(s))}.`);
    }
  }
  let t = 1;
  while (known.every((n) => n % (t * 10) === 0)) t *= 10;
  if (t < 10 && !known.every((n) => n % 1000 === 0)) return null;
  const sc = (n: number | null) => (n === null ? '?' : show(n / t));
  const z = zerosOf(t);
  const small = s.c === null ? `What is ${sc(s.a)} ${s.op} ${sc(s.b)}?`
    : s.op === '+' ? `What do you add to ${sc(s.a === null ? s.b : s.a)} to make ${sc(s.c)}?`
      : s.b === null ? `What do you take away from ${sc(s.a)} to leave ${sc(s.c)}?`
        : `Which number has ${sc(s.b)} taken away to leave ${sc(s.c)}?`;
  const ans = solve(s);
  return withShow(card('missing-big', 'Cover the zeros', `Cover the ${z === 1 ? 'zero' : `${z} zeros`} on the end of each number: ${sc(s.a)} ${s.op} ${sc(s.b)} = ${sc(s.c)}.`,
    small, `Put the ${z === 1 ? 'zero' : `${z} zeros`} back on the end: ?`),
  ans, `With the zeros covered, the missing number is ${show(ans / t)}.`, `Put the ${z === 1 ? 'zero' : `${z} zeros`} back: ${show(ans)}.`);
};

// ---------------------------------------------------------------- factors, remainders, squares and cubes

const factors: Helper = (q) => {
  const p = q.parts;
  if (p.length === 5 && p[1] === 'and' && p[2] === '?' && /factor pair of/.test(p[3])) {
    const a = num(p[0]), n = num(p[4]);
    if (a === null || n === null) return null;
    const k = n / a;
    // Past the 12 times table there is no table to use backwards: double instead.
    if (a > 12 && Number.isInteger(k) && k >= 2) {
      const dbl = k === 2 ? `How many ${a}s make ${n}? Try ${a} + ${a} = ?`
        : [2, 4, 8].includes(k) ? `Double ${a} = ${2 * a}.${k >= 4 ? ` Double ${2 * a} = ${4 * a}.` : ''}${k >= 8 ? ` Double ${4 * a} = ${8 * a}.` : ''} How many ${a}s is that? ?`
          : `Try 2 × ${a} = ${2 * a}, then 3 × ${a} = ?, and on, until you reach ${n}.`;
      return withShow(card('factors', 'A factor pair multiplies', `A factor pair is two numbers that multiply to make ${n}.`, `${a} × ? = ${n}`, dbl), k, `${a} × ${k} = ${n}.`);
    }
    const base = card('factors', 'A factor pair multiplies', `A factor pair is two numbers that multiply to make ${n}.`, `${a} × ? = ${n}`, `Use the ${a} times table backwards: ${n} ÷ ${a} = ?`);
    return Number.isInteger(k) ? withShow(base, k, `${n} ÷ ${a} = ${k}, because ${a} × ${k} = ${n}.`) : base;
  }
  if (p.length === 2 && /Which is a factor pair of/.test(p[0])) {
    const labs = labelsOf(q);
    const m = /^(\d+) and (\d+)$/.exec(labs[0] ?? '');
    if (!m) return null;
    // Most choices start with the same number: one division finds its partner.
    const total = num(p[1].replace('?', ''));
    const pairs = labs.map((l) => /^(\d+) and (\d+)$/.exec(l)).filter((x): x is RegExpExecArray => !!x).map((x) => [Number(x[1]), Number(x[2])]);
    const counts = new Map<number, number>();
    for (const [x] of pairs) counts.set(x, (counts.get(x) ?? 0) + 1);
    const [shared, count] = [...counts.entries()].sort((x, y) => y[1] - x[1])[0] ?? [0, 0];
    const right = pairs.filter(([x, y]) => total !== null && x * y === total);
    if (total !== null && pairs.length === labs.length && count >= 2 && total % shared === 0 && right.length === 1 && right[0][0] === shared) {
      const partner = total / shared;
      const win = labs.find((l) => l === `${right[0][0]} and ${right[0][1]}`)!;
      return withShow(card('factors', 'Find the missing partner', `A factor pair multiplies to make ${total}.`,
        `${count === labs.length ? 'Every choice has' : `${['', '', 'Two', 'Three'][count] ?? 'Some'} choices have`} ${[8, 11, 18].includes(shared) || (shared >= 80 && shared < 90) ? 'an' : 'a'} ${shared}. Find its partner: ${total} ÷ ${shared} = ?`, `Which choice pairs ${shared} with that number? ?`),
      win, `${total} ÷ ${shared} = ${partner}.`, `${shared} and ${partner} is the choice that pairs them.`);
    }
    if (total !== null && pairs.length === labs.length && right.length === 1) {
      const win = labs.find((l) => l === `${right[0][0]} and ${right[0][1]}`)!;
      const wrong = pairs.filter(([x, y]) => x * y !== total).map(([x, y]) => `${x} × ${y} = ${x * y}, not ${total}.`);
      return withShow(card('factors', 'Multiply each pair', `A factor pair multiplies to make ${total}.`, 'Multiply the two numbers in each choice.', `Which pair makes ${total}?`),
        win, wrong.join(' '), `${right[0][0]} × ${right[0][1]} = ${total}.`);
    }
    return card('factors', 'Multiply each pair', `A factor pair multiplies to make ${p[1].replace('?', '')}.`, `Try the first choice: ${m[1]} × ${m[2]} = ?`, 'Do the same for the others. Which pair makes it? ?');
  }
  return null;
};

const remainders: Helper = (q) => {
  const p = q.parts;
  if (p.length === 6 && p[1] === '÷' && p[3] === '=' && /r$/.test(p[4]) && p[5] === '?') {
    const a = num(p[0]), b = num(p[2]), k = num(p[4].replace(/ r$/, ''));
    if (a === null || b === null || k === null) return null;
    return withShow(card('remainders', 'Whole lots, then what is left', `${k} lots of ${b} is ${k} × ${b} = ${k * b}.`, `How much is left over from ${a}?`, `${a} − ${k * b} = ?`),
      a - k * b, `${a} − ${k * b} = ${a - k * b}.`);
  }
  if (p.length === 7 && p[1] === '÷' && p[3] === '=' && p[4] === '?' && p[5] === 'r') {
    const a = num(p[0]), b = num(p[2]), r = num(p[6]);
    if (a === null || b === null || r === null) return null;
    return withShow(card('remainders', 'Take off the left-over bit first', `Take the ${r} left over off ${a}: ${a} − ${r} = ${a - r}.`, `${a - r} shares exactly into lots of ${b}.`, `${a - r} ÷ ${b} = ?`),
      (a - r) / b, `${a - r} ÷ ${b} = ${(a - r) / b}.`);
  }
  return null;
};

const squares: Helper = (q) => {
  const p = q.parts;
  if (p.length === 4 && (p[1] === 'squared' || p[1] === 'cubed') && p[2] === '=') {
    const n = num(p[0]);
    if (n === null) return null;
    if (p[1] === 'squared') {
      // Bigger squares: a times-table fact (5 or 10 times n) plus a small bit.
      const base = n >= 6 && n <= 9 ? 5 : n === 11 || n === 12 ? 10 : 0;
      if (!base) return withShow(card('squares', 'Times itself', 'Squared means a number times itself.', `${n} squared is ${n} × ${n}.`, `${n} × ${n} = ?`), n * n, `${n} × ${n} = ${n * n}.`);
      const k = n - base;
      return withShow(card('squares', 'Split one of the numbers', `${n} squared is ${n} × ${n}.`, `A fact you know: ${base} × ${n} = ${base * n}.`,
        `${n} is ${k} more than ${base}, so add ${k} × ${n} = ${k * n}.`, `${base * n} + ${k * n} = ?`), n * n, `${base * n} + ${k * n} = ${n * n}.`);
    }
    if (n === 4) return withShow(card('squares', 'Double, double', 'Cubed means 4 × 4 × 4.', 'Do the first two: 4 × 4 = 16.', '16 × 4 is double double 16. Double 16 = 32.', 'Double 32 = ?'), 64, 'Double 32 = 64.');
    if (n === 5) return withShow(card('squares', 'Half of times 10', 'Cubed means 5 × 5 × 5.', 'Do the first two: 5 × 5 = 25.', '25 × 5 is half of 25 × 10. 25 × 10 = 250.', 'Half of 250 = ?'), 125, 'Half of 250 = 125.');
    return withShow(card('squares', 'Times itself three times', `Cubed means ${n} × ${n} × ${n}.`, `Do the first two: ${n} × ${n} = ${n * n}.`, `${n * n} × ${n} = ?`), n ** 3, `${n * n} × ${n} = ${n ** 3}.`);
  }
  if (p.length === 4 && p[0] === 'Square root of' && p[2] === '=') {
    const n = num(p[1]);
    if (n === null || n <= 1) return null;
    const r = Math.round(Math.sqrt(n));
    const root = `The square root of ${n} is the number that times itself makes ${n}.`;
    const sq = (c: HelpCard) => withShow(c, r, `${r} × ${r} = ${n}.`);
    if (r <= 2) return sq(card('squares', 'Which number times itself?', root, `A fact you know: 1 × 1 = 1. ${n} is bigger, so the answer is more than 1.`, `Try the next number up: ? × ? = ${n}. Which number fits? ?`));
    // A times-table fact below the root, then one trial next to it (never the root itself).
    const k = Math.min(r - 2, 12) || 1;
    return sq(card('squares', 'Which number times itself?', root, `A fact you know: ${k} × ${k} = ${k * k}. ${n} is bigger, so the answer is more than ${k}. If a try is still too small, go up one more.`, `Try the next number up: ${k + 1} × ${k + 1} = ?`));
  }
  if (p.length === 4 && p[0] === 'Cube root of' && p[2] === '=') {
    const n = num(p[1]);
    if (n === null) return null;
    const r = Math.round(Math.cbrt(n));
    const root = `The cube root of ${n} is the number that, times itself 3 times, makes ${n}.`;
    const cb = (c: HelpCard) => withShow(c, r, `${r} × ${r} × ${r} = ${n}.`);
    if (r <= 2) return cb(card('squares', 'Which number times itself three times?', root, `A cube you know: 1 × 1 × 1 = 1. ${n} is bigger, so the answer is more than 1.`, `Try the numbers above 1: ? × ? × ? = ${n}. Which number fits? ?`));
    const t = r - 1;
    const cubes = [t - 2, t - 1].filter((x) => x >= 1).map((x) => `${x} × ${x} × ${x} = ${x ** 3}`);
    return cb(card('squares', 'Which number times itself three times?', root, `${cubes.length === 1 ? 'A cube you know' : 'Cubes you know'}: ${cubes.join(' and ')}. ${n} is bigger${cubes.length === 1 ? '' : ' than both'}. Too small? Try the next number up.`, `Try ${t} × ${t} × ${t} = ?`));
  }
  if (p.length === 4 && /next square number after/.test(p[0])) {
    const n = num(p[1]);
    if (n === null) return null;
    const r = Math.floor(Math.sqrt(n));
    return withShow(card('squares', 'Find the square just below', `Squares are numbers times themselves. Find the one just below ${n}: ${r} × ${r} = ${r * r}.`, `The next square uses the next number up: ${r + 1}.`, `${r + 1} × ${r + 1} = ?`), (r + 1) ** 2, `${r + 1} × ${r + 1} = ${(r + 1) ** 2}.`);
  }
  return null;
};

// ---------------------------------------------------------------- patterns the basic helper misses

const stepOf: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== 'goes up by' || p[2] !== '?') return null;
  const items = p[0].split(',').map((x) => num(x.trim()));
  if (items.length < 3 || items.some((x) => x === null)) return null;
  const v = items as number[];
  return withShow(card('pattern', 'Take away two neighbours', `Pick two numbers side by side: ${show(v[0])} and ${show(v[1])}.`,
    `Check with another pair, like ${show(v[v.length - 2])} and ${show(v[v.length - 1])}: the jump is the same.`, `Bigger − smaller: ${show(v[1])} − ${show(v[0])} = ?`),
  v[1] - v[0], `${show(v[1])} − ${show(v[0])} = ${show(v[1] - v[0])}.`);
};

// ---------------------------------------------------------------- BEDMAS and signs

const apply = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b);
const HIGH = (o: string) => o === '×' || o === '÷';

const bedmas: Helper = (q) => {
  const p = q.parts;
  if (p.length < 5 || p[p.length - 2] !== '=' || p[p.length - 1] !== '?') return null;
  const toks = p.slice(0, -2);
  const nums: number[] = [], ops: string[] = [];
  const lines: string[] = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (i % 2 === 1) { if (!['+', '−', '×', '÷'].includes(t)) return null; ops.push(t); continue; }
    const br = /^\((\d+) ([+−×÷]) (\d+)\)$/.exec(t);
    if (br) { const v = apply(Number(br[1]), br[2], Number(br[3])); nums.push(v); lines.push(`${t} = ${show(v)}`); }
    else { const v = num(t); if (v === null) return null; nums.push(v); }
  }
  if (nums.length < 2 || ops.length !== nums.length - 1) return null;
  if (nums.length < 3 && lines.length === 0) return null;
  const steps: { rule: string; text: string; ask: string }[] = lines.map((l) => ({ rule: 'Brackets first.', text: l, ask: `Work out ${l.split(' = ')[0]}.` }));
  const N = [...nums], O = [...ops];
  // Which numbers are answers already worked out (a bracket, or a × ÷ done first)?
  const F = toks.filter((_, i) => i % 2 === 0).map((t) => /^\(/.test(t));
  const mixed = O.some(HIGH) && O.some((o) => !HIGH(o));
  // What to do with an answer already worked out and the other number, without giving the result.
  const then = (n0: number, op: string, n1: number, f0: boolean, f1: boolean) => {
    if (f0 && f1) return `use ${op} on your two answers`;
    if (f1) return op === '+' ? `work out ${show(n0)} + your answer` : op === '×' ? `work out ${show(n0)} × your answer` : op === '−' ? `take your answer away from ${show(n0)}` : `divide ${show(n0)} by your answer`;
    return op === '+' ? `add ${show(n1)}` : op === '×' ? `multiply by ${show(n1)}` : op === '−' ? `take away ${show(n1)}` : `divide by ${show(n1)}`;
  };
  let first = true;
  const mark = (text: string, ruleText: string, ask: string) => { steps.push({ rule: first ? ruleText : '', text, ask }); first = false; };
  if (mixed) {
    first = true;
    const done: string[] = [], exprs: string[] = [];
    for (let i = 0; i < O.length;) {
      if (HIGH(O[i])) { const v = apply(N[i], O[i], N[i + 1]); exprs.push(`${show(N[i])} ${O[i]} ${show(N[i + 1])}`); done.push(`${exprs[exprs.length - 1]} = ${show(v)}`); N.splice(i, 2, v); F.splice(i, 2, true); O.splice(i, 1); } else i++;
    }
    mark(done.join(' and '), '× and ÷ come before + and −.', `Work out ${exprs.join(' and ')} first.`);
  }
  first = true;
  while (O.length > 1) {
    const v = apply(N[0], O[0], N[1]);
    const ask = F[0] || F[1] ? `Then ${then(N[0], O[0], N[1], F[0], F[1])}.` : `Work out ${show(N[0])} ${O[0]} ${show(N[1])} first.`;
    mark(`${show(N[0])} ${O[0]} ${show(N[1])} = ${show(v)}`, mixed ? 'Now left to right.' : 'Same level, so go left to right.', ask);
    N.splice(0, 2, v); O.shift(); F.splice(0, 2, true);
  }
  const final = apply(N[0], O[0], N[1]);
  const finalLine = `${show(N[0])} ${O[0]} ${show(N[1])} = ${show(final)}.`;
  // The steps say what to work out and in what order, never the answers along the way (those are in "Show me").
  const out: string[] = steps.map((s) => `${s.rule} ${s.ask}`.trim());
  out.push(F[0] || F[1] ? `Then ${then(N[0], O[0], N[1], F[0], F[1])}. What do you get?` : `${show(N[0])} ${O[0]} ${show(N[1])} = ?`);
  if (out.length === 1) out.unshift('Work through the sum in the right order (BEDMAS).');
  while (out.length > 4) out.splice(0, 2, `${out[0]} ${out[1]}`);
  return withShow(card('bedmas', 'Brackets, then × ÷, then + −', ...out), final, ...steps.map((s) => `${s.text}.`), finalLine);
};

const signs: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== '?' || !/sign/i.test(q.prompt ?? '')) return null;
  const side = (t: string) => {
    const m = /^([\d\s]+) ([+−×÷]) ([\d\s]+)$/.exec(t);
    return m && num(m[1]) !== null && num(m[3]) !== null ? { text: t, value: apply(num(m[1])!, m[2], num(m[3])!), calc: true } : num(t) !== null ? { text: t, value: num(t)!, calc: false } : null;
  };
  const l = side(p[0]), r = side(p[2]);
  if (!l || !r) return null;
  const lines: string[] = [];
  if (l.calc) lines.push(`Left: ${l.text} = ${show(l.value)}.`);
  if (r.calc) lines.push(`Right: ${r.text} = ${show(r.value)}.`);
  const first = 'Work out each side on its own first, then compare them.';
  const c = card('signs', 'Work out both sides, then compare', first, ...lines, `Which sign fits the left side and the right side? ?`);
  const holds = (sg: string) => (sg === '<' ? l.value < r.value : sg === '>' ? l.value > r.value : sg === '=' ? l.value === r.value : sg === '≤' ? l.value <= r.value : sg === '≥' ? l.value >= r.value : sg === '≠' ? l.value !== r.value : false);
  const fits = labelsOf(q).filter(holds);
  if (fits.length !== 1) return c;
  const word = l.value === r.value ? 'the same as' : l.value < r.value ? 'smaller than' : 'bigger than';
  return withShow(c, fits[0], `${show(l.value)} is ${word} ${show(r.value)}.`);
};

// ---------------------------------------------------------------- negative numbers

const intSums: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[3] !== '=') return null;
  const temp = p.some((t) => t.includes('°'));
  const clean = (t: string) => t.replace(/°/g, '').replace(/^\?$/, '?');
  const [A, op, B, , C] = [clean(p[0]), p[1], clean(p[2]), p[3], clean(p[4])];
  if (op !== '+' && op !== '−') return null;
  const a = num(A), b = num(B);
  if (C === '?' && a !== null && b !== null) {
    const res = op === '+' ? a + b : a - b;
    const u = temp ? '°' : '';
    const done = (c: HelpCard | null) => (c ? withShow(c, res, `${show(a)}${u} ${op} ${show(b)}${u} = ${show(res)}${u}.`) : c);
    const sh = (n: number) => `${show(n)}${u}`;
    const abs = (n: number) => show(Math.abs(n));
    if (op === '+' && a < 0 && b < 0) return done(card('negatives', 'Two negatives pile up', 'Two negatives together make a bigger negative, like owing $' + abs(a) + ' and then owing $' + abs(b) + ' more.', `Add the sizes: ${abs(a)} + ${abs(b)} = ?`, 'Put the minus sign back in front of that answer: ?'));
    if (op === '+' && a >= 0 && b < 0) return done(card('negatives', 'Adding a negative is taking away', 'Adding a negative number is the same as taking away.', `${show(a)} + ${show(b)} is ${show(a)} − ${abs(b)}.`, `${show(a)} − ${abs(b)} = ?`));
    if (op === '+' && a < 0 && b >= 0) {
      if (b >= -a) return done(card('negatives', 'Up to zero, then on', `Picture a number line. Start at ${sh(a)}.`, `Going up ${abs(b)} steps: ${abs(a)} ${abs(a) === '1' ? 'step gets' : 'steps get'} you to 0.`, `How many steps are left to go past 0? ${abs(b)} − ${abs(a)} = ?`));
      return done(card('negatives', 'Up the number line', `Picture a number line. Start at ${sh(a)}, which is ${abs(a)} below 0.`, `Go up ${abs(b)} steps. You stay below 0.`, `Work out ${abs(a)} − ${abs(b)}, then write the answer below 0 with a minus sign: ?`));
    }
    if (op === '−' && b < 0 && a >= 0) return done(card('negatives', 'Taking away a negative adds', 'Taking away a negative number is the same as adding.', `${show(a)} − ${show(b)} becomes ${show(a)} + ${abs(b)}.`, `${show(a)} + ${abs(b)} = ?`));
    if (op === '−' && b < 0 && a < 0) return done(card('negatives', 'Taking away a negative adds', 'Taking away a negative number is the same as adding.', `${show(a)} − ${show(b)} becomes ${show(a)} + ${abs(b)}.`, `Start at ${show(a)} and go up ${abs(b)} ${abs(b) === '1' ? 'step' : 'steps'}: ?`));
    if (op === '−' && a >= 0 && b > a) return done(card('negatives', 'Down past zero', `Picture a number line. Start at ${sh(a)}.`, a === 0 ? `Going down ${sh(b)} takes you below 0 right away.` : `Going down ${sh(b)}: it takes ${show(a)} ${a === 1 ? 'step' : 'steps'} to reach 0.`,
      a === 0 ? `Count ${show(b)} steps below 0 and put a minus sign on it: ?` : `The steps left go below 0, so the answer has a minus sign. ${show(b)} − ${show(a)} = ?`));
    if (op === '−' && a >= 0 && b >= 0) return temp ? done(card('negatives', 'Go down', `Start at ${sh(a)}.`, `Go down ${sh(b)}. You stay at or above 0.`, `${show(a)} − ${show(b)} = ?`)) : null;
    if (op === '−' && a < 0 && b >= 0) return done(card('negatives', 'Further below zero', `${sh(a)} is already below 0, and taking away goes down even more.`, `Add the sizes: ${abs(a)} + ${show(b)} = ?`, 'Put the minus sign back in front of that answer: ?'));
    return null;
  }
  if (C === '0' && op === '+' && B === '?' && a !== null && a !== 0) {
    const u = temp ? '°' : '';
    const pick = (q.choices?.length ?? 0) > 0;
    const opp = card('negatives', 'Opposites', `To end at 0, the number you add must be the opposite of ${show(a)}${u}.`, 'Opposites are the same distance from 0, one on each side of it.',
      a < 0 ? `Cover the minus sign on ${show(a)}${u}. What number is left? ?` : pick ? `Which choice is the same distance from 0 as ${show(a)}${u}, but on the other side? ?` : `How far is ${show(a)}${u} from 0? Write the number on the other side of 0: ?`);
    const line = `${show(a)}${u} is ${show(Math.abs(a))} from 0, so the opposite is ${show(-a)}${u}.`;
    if (!pick && !q.choiceLabels) return withShow(opp, -a, line);
    const lab = labelsOf(q).find((l) => num(l.replace(/°/g, '')) === -a);
    return lab ? withShow(opp, lab, line) : opp;
  }
  return null;
};

const negCompare: Helper = (q) => {
  const w = words(q);
  const small = /smallest|least|lowest/i.test(w), big = /biggest|largest|greatest|highest/i.test(w);
  if (small === big) return null;
  const labs = labelsOf(q);
  const vals = labs.map((l) => num(l));
  if (labs.length < 2 || vals.some((v) => v === null) || !vals.some((v) => v! < 0)) return null;
  const negs = labs.filter((_, i) => vals[i]! < 0);
  const pick = vals.reduce<number>((b, v, i) => (b < 0 || (small ? v! < vals[b]! : v! > vals[b]!) ? i : b), -1);
  const why = small ? `${labs[pick]} is furthest below 0, so it is the smallest.` : vals[pick]! < 0 ? `They are all below 0, and ${labs[pick]} is closest to 0, so it is the biggest.` : `${labs[pick]} is above 0, so it is the biggest.`;
  return withShow(card('negatives', small ? 'Furthest below zero is smallest' : 'Closest to zero is biggest',
    small ? 'Negative numbers are below 0, so any negative is smaller than any positive.' : 'Any positive number is bigger than any negative number, so look at the sizes.',
    `Look at the negatives: ${negs.join(', ')}.`,
    small ? 'The one with the biggest number after the minus is furthest below 0.' : 'The one with the smallest number after the minus is closest to 0.',
    `Which one is it? ?`), labs[pick], why);
};

// ---------------------------------------------------------------- powers

/** v × v for a two-digit v: tens and ones, with the easy half done and the harder half left. */
function bigSquare(v: number): string[] {
  if (v < 11 || v > 99) return [`${show(v)} × ${show(v)} = ?`];
  const t = Math.floor(v / 10) * 10, o = v - t;
  if (o === 0) return [`${v} × ${v} = ?`];
  return [`${v} × ${v}: think ${v} × ${t} and ${v} × ${o}. ${v} × ${t} = ${v * t}.`, `${v * t} + ${v} × ${o} = ?`];
}

const pow10: Helper = (q) => {
  const p = q.parts, w = q.prompt ?? '';
  if (p.length === 3 && p[1] === '=' && p[2] === '?') {
    const pw = power(p[0]);
    if (pw && pw.base === 10 && pw.exp === 1 && !w) return withShow(card('powers', 'Just one ten', `${p[0]} means one ten, on its own.`, 'Write it: ?'), 10, `${p[0]} is just 10.`);
    if (pw && pw.base === 10 && pw.exp > 2 && !w) return withShow(card('powers', 'Count the tens', `${p[0]} means ${pw.exp} tens multiplied together: ${Array(pw.exp).fill(10).join(' × ')}.`,
      `10 × 10 = 100 has 2 zeros.${pw.exp > 3 ? ' 10 × 10 × 10 = 1000 has 3 zeros.' : ''}`, `How many zeros for ${pw.exp} tens? Write the number: ?`), 10 ** pw.exp, `${pw.exp} tens give ${pw.exp} zeros: 1 and ${pw.exp} zeros is ${show(10 ** pw.exp)}.`);
    if (pw && pw.base === 10 && pw.exp < 0) {
      const n = -pw.exp, times = n === 1 ? 'one time' : `${n} times`;
      const val = 10 ** pw.exp, chain = Array.from({ length: n }, (_, k) => `${show(10 ** -k)} ÷ 10 = ${show(10 ** -(k + 1))}`);
      const pd = (c: HelpCard) => withShow(c, val, `${chain.join(', ')}.`);
      if (n === 1) return pd(card('powers', 'Divide by 10 again and again', `${p[0]} means 1 ÷ 10.`, '1 ÷ 10 = ?'));
      if (n === 2) return pd(card('powers', 'Divide by 10 again and again', `${p[0]} means 1 ÷ 10, ${times}.`, '1 ÷ 10 = 0.1. Then 0.1 ÷ 10 = ?'));
      return pd(card('powers', 'Divide by 10 again and again', `${p[0]} means 1 ÷ 10, ${times}.`, '1 ÷ 10 = 0.1. Then 0.1 ÷ 10 = ?',
        n === 3 ? 'Do ÷ 10 one more time and write the number: ?' : `Keep going until you have divided by 10 ${n} times in all. Write the number: ?`));
    }
    if (pw && (pw.base !== 10 || pw.exp === 2) && pw.exp >= 2 && pw.exp <= 6) {
      const b = pw.base;
      const run: string[] = [];
      for (let k = 2; k < pw.exp; k++) run.push(`${show(b ** (k - 1))} × ${b} = ${show(b ** k)}`);
      return withShow(card('powers', 'Write it as a multiplication', `${p[0]} means ${Array(pw.exp).fill(b).join(' × ')}.`,
        ...(pw.exp === 2 ? [`${b} × ${b} = ?`] : [`Work from the left: ${run.join(', ')}.`, `${show(b ** (pw.exp - 1))} × ${b} = ?`])),
      b ** pw.exp, `${show(b ** (pw.exp - 1))} × ${b} = ${show(b ** pw.exp)}.`);
    }
    if (pw && pw.base !== 10 && pw.exp > 6 && pw.exp <= 12) {
      // Long powers (2⁸): split into two equal halves the pupil can work out, rather than eight steps.
      const b = pw.base, h = Math.floor(pw.exp / 2), odd = pw.exp % 2 === 1;
      return withShow(card('powers', 'Split the power in half', `${p[0]} is ${b}${sup(h)} × ${b}${sup(h)}${odd ? ` × ${b}` : ''}: the small numbers add up to ${pw.exp}.`,
        `${b}${sup(h)} = ${Array(h).fill(b).join(' × ')} = ${show(b ** h)}.`, ...(odd ? [`${show(b ** h)} × ${show(b ** h)} × ${b} = ?`] : bigSquare(b ** h))),
      b ** pw.exp, `${show(b ** h)} × ${show(b ** h)}${odd ? ` × ${b}` : ''} = ${show(b ** pw.exp)}.`);
    }
    // "0.01 = ?" as a power of 10, "1 000 000 = ?" as a power of 10, "n = ?" with a prompt
    const dec = /^0\.0*1$/.test(p[0]);
    if (dec && /power of 10/.test(w)) {
      const c = card('powers', 'Divide by 10 again and again', '1 ÷ 10 = 0.1, and 0.1 is 10⁻¹.', 'Each ÷ 10 moves the 1 one place right and makes the power one smaller.',
        `In ${p[0]} the 1 is in the ${ordinal(p[0].length - 2)} place. Which power is it? ?`);
      const lab = labelsOf(q).find((l) => { const x = power(l); return x?.base === 10 && x.exp === -(p[0].length - 2); });
      return lab ? withShow(c, lab, `The 1 is in the ${ordinal(p[0].length - 2)} place after the point, so ${p[0]} is ${lab}.`) : c;
    }
    if (/^[1 ]*0[0 ]*$/.test(p[0]) && /^1(\s?000)*|^10*$/.test(plain(p[0])) && /power of 10/.test(w)) {
      const c = card('powers', 'Count the zeros', `Count the zeros in ${p[0]}.`, 'The small number in 10 to a power is the number of zeros.', 'Which choice has that small number? ?');
      const zs = plain(p[0]).length - 1;
      const lab = labelsOf(q).find((l) => { const x = power(l); return x?.base === 10 && x.exp === zs; });
      return lab ? withShow(c, lab, `${p[0]} has ${zs} zeros, so it is ${lab}.`) : c;
    }
    if (p[0] === 'n' && /10ⁿ/.test(w)) {
      const m = /^(\d[\d ]*) = 10ⁿ/.exec(w);
      if (m) { const zs = plain(m[1]).length - 1; return withShow(card('powers', 'Count the zeros', `Count the zeros in ${m[1]}.`, 'The number of zeros is the small number n.', 'How many zeros? ?'), zs, `${m[1]} has ${zs} zeros, so n is ${zs}.`); }
    }
  }
  const t = /^(\d+) × (10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(p.slice(0, 3).join(' '));
  if (t && p[3] === '=' && p[4] === '?') {
    const pw = power(t[2])!;
    return withShow(card('powers', 'Ten to a power is 1 and zeros', `${t[2]} is 1 followed by ${pw.exp} zeros: ${show(10 ** pw.exp)}.`, `${t[1]} × ${show(10 ** pw.exp)} = ?`),
      Number(t[1]) * 10 ** pw.exp, `${t[1]} × ${show(10 ** pw.exp)} = ${show(Number(t[1]) * 10 ** pw.exp)}.`);
  }
  return null;
};

/** 3² − 2 = ?, 8² − 5 = ?, 5² × 7 = ?, 2³ × 3² = ? */
const powerSums: Helper = (q) => {
  const p = q.parts;
  if (p.length < 5 || p[p.length - 2] !== '=' || p[p.length - 1] !== '?') return null;
  const toks = p.slice(0, -2);
  if (toks.length % 2 === 0 || !toks.some((t) => power(t))) return null;
  const vals: number[] = [], lines: string[] = [];
  for (let i = 0; i < toks.length; i++) {
    if (i % 2 === 1) { if (!['+', '−', '×'].includes(toks[i])) return null; continue; }
    const pw = power(toks[i]);
    if (pw) {
      if (pw.exp < 0 || pw.exp > 6) return null;
      const v = pw.base ** pw.exp;
      vals.push(v);
      lines.push(`${toks[i]} = ${Array(pw.exp).fill(pw.base).join(' × ')} = ${show(v)}`);
    } else { const v = num(toks[i]); if (v === null) return null; vals.push(v); }
  }
  if (vals.length !== 2) return null;
  const op = toks[1];
  const res = apply(vals[0], op, vals[1]);
  return withShow(card('powers', 'Do the power first', `Work out the power${lines.length > 1 ? 's' : ''} first: ${lines.join('. ')}.`, `${show(vals[0])} ${op} ${show(vals[1])} = ?`), res, `${show(vals[0])} ${op} ${show(vals[1])} = ${show(res)}.`);
};

const repeated: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== '=' || p[2] !== '?' || !/^\d+( × \d+)+$/.test(p[0])) return null;
  const f = p[0].split(' × ');
  if (new Set(f).size !== 1) return null;
  const c = card('powers', 'Count the repeats', 'A power is a short way to write the same number multiplied again and again.', `Count how many ${f[0]}s are multiplied in ${p[0]}.`, `Which choice has ${f[0]} with that small raised number? ?`);
  const lab = labelsOf(q).find((l) => { const x = power(l); return x?.base === Number(f[0]) && x.exp === f.length; });
  return lab ? withShow(c, lab, `${p[0]} has ${['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][f.length] ?? f.length} ${f[0]}s multiplied, so it is ${lab}.`) : c;
};

const primeFactors: Helper = (q) => {
  const p = q.parts, w = q.prompt ?? '';
  const m = /^(\d+) = (\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) × (\d+)ⁿ\./.exec(w);
  if (m && p[0] === 'n') {
    const N = Number(m[1]), base = Number(m[2]), e = power(m[2] + m[3])!.exp, other = Number(m[4]);
    const known = base ** e;
    let r = N / known, k = 0;
    while (r > 1 && r % other === 0) { r /= other; k++; }
    return withShow(card('prime-factors', `Take out the ${m[2]}s first`, `${m[2]}${m[3]} = ${known}.`, `${N} ÷ ${known} = ${N / known}.`, `How many ${other}s multiply together to make ${N / known}? ?`),
      k, `${N / known} = ${Array(k).fill(other).join(' × ')}, so n = ${k}.`);
  }
  const wh = /^Which is (\d+) as primes\?/.exec(w);
  if (wh) {
    const n = Number(wh[1]);
    let d = 2;
    while (n % d !== 0 && d < n) d++;
    const m2 = n / d;
    const smallest = (x: number) => { let k = 2; while (k < x && x % k !== 0) k++; return k; };
    const d2 = smallest(m2);
    // The prime factors of n, smallest first, and the choice that shows exactly those.
    const fs: number[] = [];
    for (let x = n, k = 2; x > 1;) { if (x % k === 0) { fs.push(k); x /= k; } else k++; }
    const parse = (l: string): number[] | null => {
      const out: number[] = [];
      for (const t of l.split(' × ')) { const pw = power(t); const v = pw ?? (num(t) !== null ? { base: num(t)!, exp: 1 } : null); if (!v) return null; for (let i = 0; i < v.exp; i++) out.push(v.base); }
      return out.sort((x, y) => x - y);
    };
    const lab = labelsOf(q).find((l) => { const f = parse(l); return !!f && f.length === fs.length && f.every((x, i) => x === fs[i]); });
    const chain: string[] = [];
    for (let x = n, k = 0; k < fs.length - 1; k++) { chain.push(`${x} ÷ ${fs[k]} = ${x / fs[k]}`); x /= fs[k]; }
    const pf = (c: HelpCard) => (lab ? withShow(c, lab, `${chain.join(', ')}, and ${fs[fs.length - 1]} is a prime.`, `${n} is ${fs.join(' × ')}.`) : c);
    if (m2 <= 1 || d2 === m2) return pf(card('prime-factors', 'Split into primes', `Divide by the smallest prime that goes in: ${n} ÷ ${d} = ${m2}.`, `${m2} is a prime, so stop there. Count each prime you used.`, 'Which choice has those primes? ?'));
    return pf(card('prime-factors', 'Split into primes', `Divide by the smallest prime that goes in: ${n} ÷ ${d} = ${m2}.`, `Do it again: ${m2} ÷ ${d2} = ?`,
      'Keep going until you reach 1. Count each prime you used.', 'Which choice has those primes? ?'));
  }
  return null;
};

const smallestFactor = (n: number) => { for (let k = 2; k * k <= n; k++) if (n % k === 0) return k; return n; };
const digitSum = (n: number) => `${[...String(n)].join(' + ')} = ${[...String(n)].reduce((t, c) => t + Number(c), 0)}`;

/** One line testing a number for "is it prime?": the divisor that breaks it, or the tests it passes. */
function primeLine(n: number, short = false): string {
  const d = smallestFactor(n);
  if (d === n && short) return `${show(n)}: no small number divides it, so it is prime.`;
  if (d === n) return `${show(n)}: not even, does not end in 5, digits ${digitSum(n)} not in the 3 times table${n > 49 ? ', not in the 7 times table' : ''}. Nothing divides it, so it is prime.`;
  return d === 2 ? `${show(n)} is even, so 2 divides it: not prime.`
    : d === 5 ? `${show(n)} ends in 5, so 5 divides it: not prime.`
      : d === 3 ? `${show(n)}: ${digitSum(n)} is in the 3 times table, so 3 divides it: not prime.`
        : `${show(n)} ÷ ${d} = ${show(n / d)}, so ${d} divides it: not prime.`;
}

/** Work every choice that is NOT the answer (composites for "which is prime", primes for "which is NOT prime"), then leave the pick. */
function primeTest(vals: (number | null)[], isNot: boolean): HelpCard | null {
  if (vals.length < 3 || vals.some((v) => v === null || !Number.isInteger(v) || v < 11)) return null;
  const v = vals as number[];
  const prime = (n: number) => smallestFactor(n) === n;
  const wrong = v.filter((n) => (isNot ? prime(n) : !prime(n)));
  const right = v.filter((n) => (isNot ? !prime(n) : prime(n)));
  if (!wrong.length || right.length !== 1) return null;
  return card('primes', 'Test the choices', 'A prime only has the factors 1 and itself.', ...wrong.map((n) => primeLine(n, true)),
    `Which choice is left, the one that is ${isNot ? 'NOT prime' : 'prime'}? ?`);
}

const primes: Helper = (q) => {
  const w = words(q);
  const isNot = /not prime/i.test(w);
  if (!(/prime/i.test(w)) || !q.choices?.length && !q.choiceLabels?.length) return null;
  if (/factor|pair/i.test(w)) return null;
  const labs = labelsOf(q), vals = labs.map((l) => num(l));
  const worked = primeTest(vals, isNot) ?? card('primes', 'Look for a number that divides it', 'A prime has only two factors: 1 and itself.',
    'Test each number: is it even? Does it end in 5? Do its digits add to a multiple of 3? Is it in the 7 times table?',
    isNot ? 'The one that is NOT prime has one of those. Which is it? ?' : 'The prime one fails all of those tests. Which is it? ?');
  if (vals.some((x) => x === null || !Number.isInteger(x) || x < 2)) return worked;
  const v = vals as number[];
  const hit = v.filter((n) => (smallestFactor(n) === n) !== isNot);
  if (hit.length !== 1) return worked;
  return withShow(worked, labs[v.indexOf(hit[0])], primeLine(hit[0]));
};

const divisible: Helper = (q) => {
  const m = /divisible by (\d+)/i.exec(words(q));
  if (!m || (!q.choices?.length && !q.choiceLabels?.length)) return null;
  const d = Number(m[1]);
  const rule: Record<number, string> = {
    2: 'Even numbers end in 0, 2, 4, 6 or 8.', 3: 'Add up the digits. If that total is in the 3 times table, so is the number.',
    4: 'Look at the last two digits. If they are in the 4 times table, so is the number.', 5: 'It must end in 0 or 5.',
    6: 'It must be even AND its digits add up to a number in the 3 times table.', 8: 'Halve it three times. If you always get a whole number, it works.',
    9: 'Add up the digits. If that total is in the 9 times table, so is the number.', 10: 'It must end in 0.',
    11: 'Add the 1st, 3rd, … digits, then the 2nd, 4th, … digits. If the totals differ by 0 or 11, it works.',
  };
  // Work every choice that fails, so the pupil sees the rule work, then leave the one that passes.
  const labs = labelsOf(q);
  const vals = labs.map((l) => num(l));
  const base = [rule[d] ?? `Check each number against the ${d} times table.`];
  const ok = vals.length >= 3 && vals.every((v) => v !== null && Number.isInteger(v) && v > 0);
  if (!ok) return card('divisible', `Test for ${d}`, `Divisible by ${d} means it shares into ${d} groups with nothing left over.`, ...base, `Test each choice. Which one passes? ?`);
  const v = vals as number[];
  const last = (n: number) => String(n).slice(-1);
  const sumTxt = (n: number) => { const t = [...String(n)].reduce((a, c) => a + Number(c), 0); return `${[...String(n)].join(' + ')} = ${t}. ${t} is not in the ${d === 6 ? 3 : d} times table`; };
  const whyNot = (n: number): string => {
    if (d === 2) return `it ends in ${last(n)}, which is not even`;
    if (d === 3 || d === 9) return sumTxt(n);
    if (d === 6) return n % 2 ? 'it is not even' : sumTxt(n);
    if (d === 5) return `it ends in ${last(n)}, not 0 or 5`;
    if (d === 10) return `it ends in ${last(n)}, not 0`;
    if (d === 4) return `its last two digits, ${String(n % 100).padStart(2, '0')}, are not in the 4 times table`;
    if (d === 8) {
      const st: string[] = [];
      let x = n;
      for (let i = 0; i < 3; i++) { if (x % 2) { st.push(`${x} cannot be halved`); break; } st.push(`${x} ÷ 2 = ${x / 2}`); x /= 2; }
      return `${st.join(', ')}, so it does not halve three times`;
    }
    return `${show(n)} ÷ ${d} leaves ${n % d} left over`;
  };
  const bad = v.filter((n) => n % d !== 0), good = v.filter((n) => n % d === 0);
  const c = card('divisible', `Test for ${d}`, `Divisible by ${d} means it shares into ${d} groups with nothing left over.`, ...base, ...bad.map((n) => `${show(n)}: ${whyNot(n)}, so it is out.`), `Which choice is left? ?`);
  return good.length === 1 ? withShow(c, labs[v.indexOf(good[0])], `${show(good[0])} ÷ ${d} = ${show(good[0] / d)}, with nothing left over.`) : c;
};

const hcfLcm: Helper = (q) => {
  const m = /^(HCF|LCM) of (\d+) and (\d+)$/.exec(q.parts[0] ?? '');
  if (!m || q.parts.length !== 3) return null;
  const x = Number(m[2]), y = Number(m[3]);
  if (m[1] === 'HCF') {
    const small = Math.min(x, y), big = Math.max(x, y);
    const fs: number[] = [];
    for (let i = 1; i <= small; i++) if (small % i === 0) fs.push(i);
    const g = gcd(x, y);
    const no = fs.filter((f) => f > g).reverse().map((f) => `${f} does not go into ${big}`);
    return withShow(card('hcf', 'List the factors', `Factors of ${small}: ${fs.join(', ')}.`,
      no.length ? `Check from the biggest down: ${no.join(', ')}.` : `Check the biggest first: does ${small} go into ${big}?`, 'The biggest one that goes into both: ?'),
    g, `${g} goes into ${small} (${small} ÷ ${g} = ${small / g}) and into ${big} (${big} ÷ ${g} = ${big / g}).`);
  }
  const bigger = Math.max(x, y), smaller = Math.min(x, y);
  const lcm = (bigger * smaller) / gcd(x, y), k = lcm / bigger;
  const both = `${bigger} × ${k} = ${lcm} and ${smaller} × ${lcm / smaller} = ${lcm}.`;
  if (gcd(x, y) === 1 && k > 2) return withShow(card('lcm', 'Nothing in common: multiply', `${x} and ${y} share no factor except 1.`, `So the smallest number in both times tables is ${x} × ${y}.`, `${x} × ${y} = ?`), lcm, `${x} × ${y} = ${lcm}.`);
  if (k === 1) return withShow(card('lcm', 'List the multiples', `Count in ${bigger}s.`, `Does ${smaller} go into ${bigger}?`, 'The smallest number in both times tables: ?'), lcm, `${smaller} goes into ${bigger}: ${bigger} ÷ ${smaller} = ${bigger / smaller}.`);
  const shown = Array.from({ length: Math.min(3, k - 1) }, (_, i) => bigger * (i + 1));
  return withShow(card('lcm', 'List the multiples', `Count in ${bigger}s: ${shown.join(', ')}, …`, `Stop at the first number that is also in the ${smaller} times table.`, 'The smallest number in both times tables: ?'), lcm, both);
};
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

// ---------------------------------------------------------------- estimating

const estimate: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '×' || p[3] !== '≈' || !/estimate|round first/i.test(q.prompt ?? '')) return null;
  const a = num(p[0]), b = num(p[2]);
  if (a === null || b === null) return null;
  const dec = !Number.isInteger(a) ? a : b;
  const other = dec === a ? b : a;
  const r = dec >= 10 ? Math.round(dec / 10) * 10 : Math.round(dec);
  return withShow(card('estimate', 'Round to something easy', `Round the tricky number first: ${show(dec)} is close to ${show(r)}.`, `Now do the easy multiplication with the rounded number.`, `${show(r)} × ${show(other)} = ?`),
    r * other, `${show(r)} × ${show(other)} = ${show(r * other)}.`);
};

// ----------------------------------------------------------------

/**
 * Tens and ones typed from Lizard's Bundles and Pigeon's line (earlyFacts numLine): "47 = 3 tens and ? ones" (untie a ten),
 * "23 sticks = ? bundles of ten and 3 sticks", "47 = ? tens and 7 ones", "4 tens and 7 ones = ?", the hundreds versions,
 * "10 more than 47 = ?", "47 + 1 bundle of ten = ?" and "Nearest ten to 47 = ?".
 */
const tensOnesHelp: Helper = (q) => {
  const text = q.parts.join(' ');
  let m = /^(\d+) = (\d+) tens? and \? ones$/.exec(text);
  if (m) {
    const n = Number(m[1]), t = Math.floor(n / 10), o = n % 10;
    const given = Number(m[2]), ones = n - given * 10;
    return withShow(card('place-value', 'Untie one ten', `${n} is ${t} tens and ${o === 1 ? '1 one' : `${o} ones`}.`, `Untie one ten: ${t} tens becomes ${t - 1 === 1 ? '1 ten' : `${t - 1} tens`}, and that ten turns into 10 ones.`, `Now there ${o === 1 ? 'is 1 one' : `are ${o} ones`} and 10 more ones. How many ones is that? ?`),
      ones, given === t - 1 ? `${o === 1 ? '1 one' : `${o} ones`} and 10 more ones is ${ones} ones.` : `${tn(given)} is ${given * 10}, and ${n} − ${given * 10} = ${ones}.`);
  }
  m = /^(\d+) sticks = \? bundles of ten and (\d+) sticks?$/.exec(text);
  if (m) {
    const n = Number(m[1]), o = Number(m[2]);
    return withShow(card('place-value', 'Bundles of ten', `Put the ${o === 1 ? 'loose stick' : `${o} loose sticks`} to one side: ${n} − ${o} = ${n - o}.`, `Count the rest in tens: 10, 20, 30...`, `How many tens make ${n - o}? ?`),
      (n - o) / 10, `${n - o} is ${tn((n - o) / 10)}.`);
  }
  m = /^(\d+) = \? (tens|hundreds)(.*)$/.exec(text);
  if (m) {
    const n = Number(m[1]), size = m[2] === 'tens' ? 10 : 100, big = Math.floor(n / size) * size;
    const rest = n - big;
    const others = [...m[3].matchAll(/(\d+) (hundreds?|tens?|ones?)/g)].reduce((t, x) => t + Number(x[1]) * (x[2].startsWith('h') ? 100 : x[2].startsWith('t') ? 10 : 1), 0);
    const count = (n - others) / size;
    const c = card('place-value', `Count the ${m[2]}`, ...(rest ? [`Take away the rest: ${n} − ${rest} = ${big}.`] : []), `Count in ${m[2]}: ${size}, ${size * 2}, ${size * 3}...`, `How many ${m[2]} make ${big}? ?`);
    const made = Number.isInteger(count) ? withShow(c, count, ...(others ? [`${n} − ${others} = ${n - others}.`] : []), `${n - others} is ${count} ${m[2]}.`) : c;
    // "480 = ? tens" is also 480 ÷ 10 (James, 5 Dec 2026).
    return !others && n >= 100 && size === 10 && Number.isInteger(count) ? { ...made, also: divideByCard(n, size as 10 | 100, m[2]) } : made;
  }
  m = /^(\d+) (tens?|hundreds?),?( .*)? = \?$/.exec(text);
  if (m) {
    const found = [...text.matchAll(/(\d+) (hundreds?|tens?|ones?)/g)];
    const places = found.map((x) => `${x[1]} ${x[2]}`);
    const vs = found.map((x) => Number(x[1]) * (x[2].startsWith('h') ? 100 : x[2].startsWith('t') ? 10 : 1));
    const total = vs.reduce((t, x) => t + x, 0);
    return withShow(card('place-value', 'Put the places together', `Each place gets one digit: ${places.join(', ')}.`, 'Write the digits in order, biggest place first. A place with none gets a 0.', 'What number is it? ?'),
      total, `${places.map((pl, i) => `${pl} is ${vs[i]}`).join(', ')}.`, ...(vs.length > 1 ? [`${vs.join(' + ')} = ${total}.`] : []));
  }
  const bundle = /^(\d+) ([+−]) 1 bundle of ten = \?$/.exec(text);
  m = /^(10|100) (more|less) than (\d+) = \?$/.exec(text);
  if (m || bundle) {
    const size = m ? Number(m[1]) : 10, more = m ? m[2] === 'more' : bundle![2] === '+', n = Number(m ? m[3] : bundle![1]);
    const place = size === 10 ? 'tens' : 'hundreds', have = Math.floor(n / size) % 10;
    const res = more ? n + size : n - size;
    if (n === size && !more) return withShow(card('place-value', `Take the ${size === 10 ? 'ten' : 'hundred'} away`, `${n} is 1 ${size === 10 ? 'ten' : 'hundred'}.`, `Take the one ${size === 10 ? 'ten' : 'hundred'} away. What is left?`), res, `${n} − ${size} = ${res}. Nothing is left.`);
    if (n === 100 && size === 10 && !more) return withShow(card('place-value', 'Only the tens change', '100 is 10 tens.', 'One less ten is 9 tens. What number is 9 tens?'), res, `${n} − ${size} = ${res}.`);
    return withShow(card('place-value', `Only the ${place} change`, `${n} has ${have} ${have === 1 ? place.slice(0, -1) : place}.`, `${more ? 'One more' : 'One less'} ${size === 10 ? 'ten' : 'hundred'} makes how many ${place}? The other digits stay the same.`, 'What is the number now? ?'),
      res, `${n} ${more ? '+' : '−'} ${size} = ${res}.`);
  }
  m = /^Nearest (ten|hundred) to (\d+) = \?$/.exec(text);
  if (m) {
    const size = m[1] === 'ten' ? 10 : 100, n = Number(m[2]), low = Math.floor(n / size) * size;
    const up = n - low >= size / 2;
    return withShow(card('rounding', `Which ${m[1]} is closer?`, `${n} is between ${low} and ${low + size}.`, `Halfway is ${low + size / 2}. Halfway or more rounds up, less rounds down.`, `Which ${m[1]} is ${n} nearest to? ?`),
      up ? low + size : low, `${n} is ${up ? 'halfway or more past' : 'less than halfway past'} ${low}, so it is nearest to ${up ? low + size : low}.`);
  }
  return null;
};


// ---------------------------------------------------------------- Year 4 number (times 0 and 1, patterns, place value, missing numbers)

const PLACE4 = ['ones', 'tens', 'hundreds', 'thousands'];

/** 7 × 0, 0 × 54, 36 × 1, 1 × 9: lots of nothing, and one lot. (Divide by 1 has the "share it out" card.) */
const timesZeroOne: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '×' || p[3] !== '=' || p[4] !== '?') return null;
  const a = num(p[0]), b = num(p[2]);
  if (a === null || b === null || !Number.isInteger(a) || !Number.isInteger(b)) return null;
  if (b === 0 && a >= 2) return withShow(card('times-0', 'Lots of nothing', `${a} × 0 means ${a} lots of 0.`, 'Imagine ' + a + ' empty bags with nothing in them.', 'How many things is that altogether? ?'), 0, `${a} lots of 0 is 0.`);
  if (a === 0 && b >= 2) return withShow(card('times-0', 'No lots at all', `0 × ${b} means 0 lots of ${b}.`, `You take no lots of ${b} at all.`, 'How many have you got? ?'), 0, `0 lots of ${b} is 0.`);
  if (b === 1 && a >= 2) return withShow(card('times-1', 'One in every lot', `${a} × 1 means ${a} lots of 1.`, `Imagine ${a} bags with 1 sweet in each.`, 'How many sweets is that altogether? ?'), a, `${a} lots of 1 is ${a}.`);
  if (a === 1 && b >= 2) return withShow(card('times-1', 'Just one lot', `1 × ${b} means 1 lot of ${b}.`, `You have only one bag, with ${b} in it.`, 'How many is that altogether? ?'), b, `1 lot of ${b} is ${b}.`);
  return null;
};

/** 3, 6, 12, 24, ?  and  2, 6, 18, ?: every number is the one before times 2 (or times 3). */
const timesPattern: Helper = (q) => {
  const p = q.parts;
  if (p.length < 4 || p[p.length - 1] !== '?') return null;
  const nums = p.slice(0, -1).map((t) => num(t.replace(/,$/, '')));
  if (nums.some((n) => n === null || !Number.isInteger(n))) return null;
  const ns = nums as number[];
  const ratio = ns[1] / ns[0];
  if ((ratio !== 2 && ratio !== 3) || ns.some((n, i) => i > 0 && n !== ns[i - 1] * ratio)) return null;
  const last = ns[ns.length - 1];
  const how = ratio === 2 ? 'double' : 'triple';
  return withShow(card('pattern-times', `Each number is ${ratio === 2 ? 'doubled' : 'times 3'}`, `Look at ${ns[0]} and ${ns[1]}: ${ns[1]} is ${how} ${ns[0]}.`, `Check ${ns[1]} and ${ns[2]}: ${ns[2]} is ${how} ${ns[1]} too.`, `The rule is ${ratio === 2 ? 'double' : 'times 3'} each time. ${ratio === 2 ? `Double ${last}` : `Work out ${last} × 3`}: ?`),
    last * ratio, `${ratio === 2 ? `Double ${last}` : `${last} × 3`} = ${last * ratio}.`);
};

/** 4000 + 50 + 2 = ?: each part has its own place, and an empty place needs a 0. */
const putTogether: Helper = (q) => {
  const p = q.parts;
  if (p.length < 5 || p[p.length - 1] !== '?' || p[p.length - 2] !== '=') return null;
  const terms = p.slice(0, -2).filter((_, i) => i % 2 === 0).map((t) => num(t));
  const ops = p.slice(0, -2).filter((_, i) => i % 2 === 1);
  if (terms.length !== 3 || ops.some((o) => o !== '+') || terms.some((t) => t === null || !/^[1-9]0*$/.test(String(t)))) return null;
  const ts = terms as number[];
  const places = ts.map((t) => zerosOf(t));
  if (places.some((e, i) => e > 3 || (i > 0 && e >= places[i - 1])) || ts[0] < 1000) return null;
  const list = ts.map((t, i) => `${t} in the ${PLACE4[places[i]]}`).join(', ');
  const total = ts.reduce((t, x) => t + x, 0);
  return withShow(card('place-value', 'Each part has its own place', `Each part goes in its own place: ${list}.`, 'Which place has no part? It needs a 0.', 'Write the number, thousands first: ?'), total, `${ts.join(' + ')} = ${total}.`);
};

/** 7050 = 7000 + ?: cover the part already written and read what is left. */
const splitRound: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '=' || p[3] !== '+' || p[4] !== '?') return null;
  const n = num(p[0]), a = num(p[2]);
  if (n === null || a === null || n < 1000 || n > 9999 || !/^[1-9]0{3}$|^[1-9]0{2}$/.test(String(a)) || a >= n) return null;
  const e = zerosOf(a);
  return withShow(card('place-value', 'Cover the part you have', `${p[0]} has digits in the thousands, hundreds, tens and ones places.`, `${a} is the ${PLACE4[e]} part. Cover it up.`, 'What is left? What is that digit worth? ?'), n - a, `${n} − ${a} = ${n - a}.`);
};

/** 4200 − ? = 4100: only one place is different. */
const takeRound: Helper = (q) => {
  const s = sum(q);
  if (!s || s.op !== '−' || s.a === null || s.b !== null || s.c === null) return null;
  const { a, c } = s;
  if (a < 1000 || a > 9999 || c < 1000 || a % 10 !== 0 || c % 10 !== 0) return null;
  const d = a - c;
  const e = [10, 100, 1000].find((u) => d % u === 0 && d / u <= 5 && a % u === 0);
  if (!e || d <= 0) return null;
  return withShow(card('missing', 'Which place changed?', `${a} − ? = ${c}: start at ${a} and take some away to get to ${c}.`, `Only one place is different in ${a} and ${c}. Find it.`, 'How much was taken away from that place? ?'), d, `${a} − ${c} = ${d}.`);
};

/** ? = 42 with sums as the choices: work each choice out. */
const whichSum: Helper = (q) => {
  const p = q.parts;
  const labels = q.choiceLabels;
  if (p.length !== 3 || p[0] !== '?' || p[1] !== '=' || num(p[2]) === null || !labels || labels.length !== 4) return null;
  if (!labels.every((l) => /^\d+ [×+] \d+$/.test(l))) return null;
  const times = labels[0].includes('×');
  const target = num(p[2])!;
  const vals = labels.map((l) => evaluate(l));
  const right = labels.filter((_, i) => vals[i] === target);
  const wrong = labels.map((l, i) => `${l} = ${show(vals[i] ?? 0)}, not ${p[2]}.`).filter((_, i) => vals[i] !== target);
  const c = card('which-sum', 'Work out each choice', `Work out each choice${times ? ', with your times tables' : ''}.`, `Which one makes ${p[2]}?`);
  return right.length === 1 ? withShow(c, right[0], wrong.join(' '), `${right[0]} = ${p[2]}.`) : c;
};

const Y4_NUMBER_HELPERS: Helper[] = [timesZeroOne, timesPattern, putTogether, splitRound, takeRound, whichSum];

export const NUMBER_HELPERS: Helper[] = [
  ...Y4_NUMBER_HELPERS, tensOnesHelp, bonds, rounding, timesTens, splitTimes, placeValue, biggest, negCompare, countBig, mentalBig, missingBig, factors, remainders, squares, stepOf,
  intSums, bedmas, signs, powerSums, pow10, repeated, primeFactors, primes, divisible, hcfLcm, estimate,
];
