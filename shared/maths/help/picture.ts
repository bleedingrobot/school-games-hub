/**
 * Help that matches the question's picture (James, 26 Nov 2026: "give two types of help, the help that matches the image
 * most closely first, followed by other strategies"). The picture (shared/maths/pictures) shows the numbers one way, an
 * area box split into tens and ones, ten-frames, a number line; this card walks through the question using that picture,
 * with the question's own numbers. Like every card, it never gives the answer: the last step ends with "?".
 *
 * Returns null where the topic card already reads the picture (track patterns, clocks, towers, chance) or there is no
 * picture.
 */
import { spokenFraction } from '../banded';
import type { Picture } from '../pictures/types';
import { parseLin } from './algebra';
import { ringCard } from './measure';
import { num, show, solve, sum } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });

const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

/** A choice label as a number: "−5", "47%", "3/4", "4 1/3", "0.8". Null for anything else. */
function labelValue(label: string): number | null {
  const t = label.replace(/−/g, '-').trim();
  const pc = /^(-?\d+(?:\.\d+)?)%$/.exec(t);
  if (pc) return Number(pc[1]) / 100;
  const mixed = /^(\d+) (\d+)\/(\d+)$/.exec(t);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fr = /^(-?\d+)\/(\d+)$/.exec(t);
  if (fr && Number(fr[2]) > 0) return Number(fr[1]) / Number(fr[2]);
  return num(t);
}

/**
 * The answer as the pupil gives it: the number for a typed question, or the choice with that value for a pick-one
 * question ("3/4" for 0.75). Among equal choices the one in `prefer`, then the one in lowest terms. Null if no choice fits.
 */
function ans(q: HelpQuestion, value: number, prefer?: RegExp): string | number | null {
  const labels = q.choiceLabels ?? [];
  if (!labels.length) return r6(value);
  const hits = labels.filter((l) => {
    const v = labelValue(l);
    return v !== null && Math.abs(v - value) < 1e-9;
  });
  const lowest = (l: string) => {
    const m = /(\d+)\/(\d+)$/.exec(l);
    return !m || gcd(Number(m[1]), Number(m[2])) === 1;
  };
  return (prefer && hits.find((l) => prefer.test(l))) || hits.find(lowest) || hits[0] || null;
}

/** The card with its "Show me": the working lines, then the answer line. No answer, no "Show me". */
function done(c: HelpCard, answer: string | number | null, ...lines: string[]): HelpCard {
  if (answer !== null) c.show = [...lines, answerLine(answer)];
  return c;
}

const PLACES = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million', 'ten million', 'hundred million', 'billion'];
const SMALL_PLACES = ['tenth', 'hundredth', 'thousandth', 'ten thousandth', 'hundred thousandth', 'millionth'];

/** The name of the column worth 10^e ("tens", "tenths"), plural unless `one`. Null off the chart. */
function placeName(e: number, one = false): string | null {
  const base = e >= 0 ? PLACES[e] : SMALL_PLACES[-e - 1];
  if (!base) return null;
  return one ? base : e === 0 ? 'ones' : `${base}s`;
}

/** The first digit that is not 0 in a number as written, and the power of ten of its column: "0.14" is 1 at −1. */
function leadOf(text: string): { digit: number; e: number } | null {
  const [whole = '', frac = ''] = text.replace(/[,\s\u00A0$]/g, '').split('.');
  const digits = whole + frac;
  const i = digits.search(/[1-9]/);
  if (i < 0 || !/^\d+$/.test(digits)) return null;
  return { digit: Number(digits[i]), e: i < whole.length ? whole.length - 1 - i : -(i - whole.length + 1) };
}

/** The second digit that is not 0 ("7.2" has 2 at −1), when the number has exactly two; null otherwise. */
function nextDigitOf(text: string, lead: { digit: number; e: number } | null): { digit: number; e: number } | null {
  if (!lead) return null;
  const [whole = '', frac = ''] = text.replace(/[,\s\u00A0$]/g, '').split('.');
  const digits = whole + frac;
  const at = [...digits].map((d, i) => (d !== '0' ? i : -1)).filter((i) => i >= 0);
  if (at.length !== 2) return null;
  const i = at[1];
  return { digit: Number(digits[i]), e: i < whole.length ? whole.length - 1 - i : -(i - whole.length + 1) };
}

/** "The 9 ones become 9 tens." for a digit sliding `shift` places (left is bigger). Null off the chart. */
function slideLine(lead: { digit: number; e: number }, shift: number): string | null {
  const from = placeName(lead.e, lead.digit === 1);
  const to = placeName(lead.e + shift, lead.digit === 1);
  if (!from || !to) return null;
  return `The ${lead.digit} ${from} ${lead.digit === 1 ? 'becomes' : 'become'} ${lead.digit} ${to}.`;
}

/** "sevenths", "1 third": a fraction's parts in words, never "3ths". */
function partsName(d: number, n = 2): string {
  const said = spokenFraction(`${n}/${d}`);
  return said.includes(' over ') ? `parts of ${d}` : said.slice(said.indexOf(' ') + 1);
}

function frac(t: string | undefined): { n: number; d: number } | null {
  const m = /^(\d+)\/(\d+)$/.exec(t ?? '');
  return m && Number(m[2]) > 0 ? { n: Number(m[1]), d: Number(m[2]) } : null;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const isInt = (n: number) => Number.isInteger(Math.round(n * 1e6) / 1e6);

/** "3, 6, 9" for the first `count` multiples of `step`. */
function counting(step: number, count: number): string {
  return Array.from({ length: count }, (_, i) => show(step * (i + 1))).join(', ');
}

function splitBox(q: HelpQuestion, p: Extract<Picture, { kind: 'split-box' }>): HelpCard {
  const big = p.tens + p.ones;
  const intro = `Split ${big} into ${p.tens} and ${p.ones}, like the box.`;
  const parts = q.parts;
  const bigPart = p.by * p.tens;
  const smallPart = p.by * p.ones;
  if (parts.length === 7 && parts[5] === '+') {
    if (parts[6] === '?') {
      return done(card('box', 'Use the box: tens and ones', intro, `The big part is ${p.by} × ${p.tens} = ${bigPart}.`, `The small part is ${p.by} × ${p.ones} = ?`),
        ans(q, smallPart), `The small part is ${p.by} × ${p.ones} = ${show(smallPart)}.`);
    }
    return done(card('box', 'Use the box: tens and ones', intro, `The small part is ${p.by} × ${p.ones} = ${smallPart}.`, `The big part is ${p.by} × ${p.tens} = ?`),
      ans(q, bigPart), `The big part is ${p.by} × ${p.tens} = ${show(bigPart)}.`);
  }
  const s = sum(q);
  const total = s ? solve(s) : p.by * big;
  return done(card('box', 'Use the box: tens and ones', intro,
    `The big part: ${p.by} × ${p.tens} = ${bigPart}.`,
    `The small part: ${p.by} × ${p.ones} = ${smallPart}.`,
    `Add the two parts: ${bigPart} + ${smallPart} = ?`),
  ans(q, total), `The big part: ${p.by} × ${p.tens} = ${show(bigPart)}.`, `The small part: ${p.by} × ${p.ones} = ${show(smallPart)}.`, `Add the two parts: ${show(bigPart)} + ${show(smallPart)} = ${show(bigPart + smallPart)}.`);
}

function array(q: HelpQuestion, p: Extract<Picture, { kind: 'array' }>): HelpCard | null {
  const s = sum(q);
  if (q.parts[0] === 'Half' && p.groups) {
    // "Half of 6 = ?": 2 equal rows. Kept as an array-divide card so it still goes first.
    const all = p.rows * p.cols;
    return done(card('array-divide', 'Use the array', `The ${all} dots are in 2 equal rows.`, 'Each row is one equal group.', 'How many dots in each row? ?'),
      ans(q, all / 2), `The ${show(all)} dots make 2 equal rows. ${show(all)} ÷ 2 = ${show(all / 2)} ${all / 2 === 1 ? 'dot' : 'dots'} in each row.`);
  }
  if (s && s.op === '÷' && s.a !== null) {
    // "16 ÷ 4 = ?": 4 equal rows, count one row; "9 ÷ 9 = ?": rows of 9, count the rows. Not counting in lots, so it goes first.
    const k = (s.b ?? s.c)!;
    const value = solve(s);
    const line = `${show(s.a)} ÷ ${show(k)} = ${show(value)}.`;
    if (p.rows === k) {
      if (k === 1 && s.b === null) {
        // "12 ÷ ? = 1": one dot in each group, so count the groups (not "1 row").
        return done(card('array-divide', 'Use the array', `The ${s.a} dots make 1 ring.`, `${s.a} ÷ ? = 1 means all the dots are in that 1 group.`, 'How many dots are in the ring? ?'), ans(q, value), `All ${s.a} dots are in the 1 ring, so ${show(s.a)} ÷ ${show(value)} = 1.`);
      }
      if (k === 1) {
        const intro = s.b === 1 ? `Share the ${s.a} dots into 1 group: they all go in 1 row.` : `All ${s.a} dots make just 1 group: 1 row.`;
        return done(card('array-divide', 'Use the array', intro, 'How many dots are in the row? ?'), ans(q, value), line);
      }
      return done(card('array-divide', 'Use the array', `The ${s.a} dots are in ${k} equal rows.`, 'Each row is one equal group.', 'How many dots in each row? ?'), ans(q, value), line);
    }
    return done(card('array-divide', 'Use the array', `The ${s.a} dots are in rows of ${k}.`, `Each row is one group of ${k}.`, 'How many rows? ?'), ans(q, value), line);
  }
  if (q.parts[1] === '÷' && q.parts[5] === 'r') {
    // "29 ÷ 8 = ? r 5": rows of 8, the short last row is the left-over.
    const a = num(q.parts[0]);
    const b = num(q.parts[2]);
    const c = card('array-divide', 'Count the full rows', `The ${a === null ? '' : `${show(a)} `}dots are in rows of ${p.cols}.`,
      p.extra ? 'The short last row is the left-over.' : 'No dots are left over.', `How many full rows of ${p.cols}? ?`);
    if (a === null || b === null || q.parts[4] !== '?') return c;
    const rows = Math.floor(a / b);
    return done(c, ans(q, rows), `${rows} full rows of ${show(b)} make ${show(rows * b)}.`, `${show(a)} − ${show(rows * b)} = ${show(a - rows * b)} left over.`);
  }
  if (p.groups) return null; // Remainders: the topic card ("whole lots, then what is left") is the picture already.
  // Area in squares (Year 3) is drawn as squares, so the card says squares.
  const thing = p.squares ? 'square' : 'dot';
  const total = s ? solve(s) : p.rows * p.cols;
  if (p.rows === 1) {
    return done(card('array', `Count the ${thing}s`, `There is 1 row of ${p.cols} ${thing}${p.cols === 1 ? '' : 's'}.`, 'Count them: ?'), ans(q, total),
      `1 row of ${p.cols} ${thing}${p.cols === 1 ? '' : 's'} is ${show(p.cols)} ${thing}${p.cols === 1 ? '' : 's'}.`);
  }
  return done(card('array', `Count the rows of ${thing}s`, `There are ${p.rows} rows of ${p.cols} ${thing}${p.cols === 1 ? '' : 's'}.`,
    `Count in ${p.cols}s, one row at a time: ${counting(p.cols, p.rows - 1)}, …`, `Keep going to the last row. How many ${thing}s? ?`),
  ans(q, total), `Count in ${p.cols}s, one row at a time: ${counting(p.cols, p.rows)}.`, `${p.rows} × ${p.cols} = ${show(p.rows * p.cols)}.`);
}

function dotRows(q: HelpQuestion, p: Extract<Picture, { kind: 'dot-rows' }>): HelpCard | null {
  if (p.rows.length === 2) {
    const n = p.rows[0];
    const total = p.rows[0] + p.rows[1];
    if (n === 10) return done(card('dots', 'Use the tens', 'Each row is 10 dots: two 5s.', 'Two rows of 10 is 2 tens.', '2 tens make ?'), ans(q, total), '2 tens make 20.');
    if (n > 5) {
      return done(card('dots', 'Use the fives in each row', `Each row is 5 and ${n - 5} more.`, `The two 5s make 10. The two ${n - 5}s make ${2 * (n - 5)}.`, `10 + ${2 * (n - 5)} = ?`),
        ans(q, total), `10 + ${2 * (n - 5)} = ${total}.`);
    }
    return done(card('dots', 'Count both rows', `Two rows of ${n} dot${n === 1 ? '' : 's'}.`, `The top row is ${n}. Keep counting along the bottom row.`, `How many dots? ?`),
      ans(q, total), `The top row is ${n}. Count on ${p.rows[1]} more: ${n} + ${p.rows[1]} = ${total}.`);
  }
  return null;
}

const counters = (n: number) => (n === 1 ? '1 counter is' : `${n} counters are`);

function frames(q: HelpQuestion, p: Extract<Picture, { kind: 'frames' }>): HelpCard | null {
  const s = sum(q);
  if (!s) return null;
  const size = p.size;
  if (s.op === '+' && s.c === null && s.a !== null && s.b !== null) {
    const [a, b] = [s.a, s.b];
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const total = a + b;
    if (small === 0) return null;
    if (total <= size) {
      return done(card('frames', 'Count the counters', `${a} counter${a === 1 ? '' : 's'}, then ${b} more.`, ...(a < b ? [`Turn it round: ${a} + ${b} is the same as ${b} + ${a}.`] : []), `Start at ${big} and count on ${small} more.`, 'How many counters? ?'),
        ans(q, total), `Start at ${big} and count on ${small}: ${big} + ${small} = ${total}.`);
    }
    if (big === 10) return done(card('frames', 'A full ten-frame', 'One frame is full: that is 10.', `The other frame has ${small}.`, `10 and ${small} make ?`), ans(q, total), `10 and ${small} make ${total}.`);
    // A teen number and a few more (14 + 3, Year 1): its ten-frame is already full, so count on from it.
    if (big > 10) {
      return done(card('frames', 'A full ten-frame and some more', `${big} is a full frame of 10 and ${big - 10} more.`, `Start at ${big} and count on the other ${small}.`, 'How many counters? ?'),
        ans(q, total), `Start at ${big} and count on ${small}: ${big} + ${small} = ${total}.`);
    }
    if (size === 5) {
      // Five-frames: a frame holds 5, not 10.
      if (big === 5) return done(card('frames', 'A full five-frame', 'One frame is full: that is 5.', `The other frame has ${small}.`, `5 and ${small} make ?`), ans(q, total), `5 and ${small} make ${total}.`);
      if (big < 5) {
        const fill5 = 5 - big;
        return done(card('frames', 'Fill the five-frame first', `Move ${fill5} of the ${small} counters to fill the frame with ${big}.`, `Now one frame is full (5) and ${small - fill5} ${small - fill5 === 1 ? 'is' : 'are'} left.`, `5 + ${small - fill5} = ?`),
          ans(q, total), `5 + ${small - fill5} = ${total}.`);
      }
      return done(card('frames', 'Count the counters', `${a} counter${a === 1 ? '' : 's'}, then ${b} more.`, ...(a < b ? [`Turn it round: ${a} + ${b} is the same as ${b} + ${a}.`] : []), `Start at ${big} and count on ${small} more.`, 'How many counters? ?'),
        ans(q, total), `Start at ${big} and count on ${small}: ${big} + ${small} = ${total}.`);
    }
    const fill = 10 - big;
    return done(card('frames', 'Fill the ten-frame first', `Move ${fill} of the ${small} counters to fill the frame with ${big}.`, `Now one frame is full (10) and ${small - fill} ${small - fill === 1 ? 'is' : 'are'} left.`, `10 + ${small - fill} = ?`),
      ans(q, total), `10 + ${small - fill} = ${total}.`);
  }
  if (s.op === '+' && s.c !== null) {
    const known = s.a ?? s.b!;
    const value = s.c - known;
    if (s.c > 10 && s.c < 20 && known === s.c - 10) {
      return done(card('frames', 'A ten and the ones already there', `${s.c} is 1 ten and ${known} ${known === 1 ? 'one' : 'ones'}.`, `The ${known} ${known === 1 ? 'one is' : 'ones are'} already there. How many more do you need? ?`),
        ans(q, value), `${s.c} is 10 + ${known}, so ${known} + ${show(value)} = ${s.c}.`);
    }
    if (s.c > 10 && known < 10) {
      return done(card('frames', 'Fill the frame, then count on', `${counters(known)} in the first frame.`,
        `Fill the first frame: ${known} and how many more make 10?`, `Then count on to ${s.c}. Add the two jumps: ?`),
      ans(q, value), `${known} and ${10 - known} make 10.`, `Then count on from 10 to ${s.c}: ${s.c - 10} more.`, `${10 - known} + ${s.c - 10} = ${show(value)}.`);
    }
    if (s.c > 10 && known === 10) {
      return done(card('frames', 'Fill the second frame', 'One frame is full: 10 counters.', `Fill the second frame until the total is ${s.c}.`, 'How many counters do you add? ?'),
        ans(q, value), `10 and ${show(value)} more make ${s.c}.`);
    }
    return done(card('frames', 'Count the marked squares', `${counters(known)} in.`, `The empty squares up to ${s.c} are marked. Count the marked empty squares.`,
      `How many counters do you add to make ${s.c}? ?`), ans(q, value), `${known} and ${show(value)} more make ${s.c}.`);
  }
  if (s.op === '−' && s.a !== null) {
    const value = solve(s);
    if (s.b !== null) {
      return done(card('frames', 'Take them off the frame', `${s.a} counters are in the frame.`, `Take away ${s.b}: cross them off from the end.`, 'How many are left? ?'),
        ans(q, value), `${s.a} − ${s.b} = ${show(value)}.`);
    }
    if (s.c !== null) {
      return done(card('frames', 'Take them off the frame', `${s.a} counters are in the frame.`, `Cross off counters until ${s.c} are left.`, 'How many did you cross off? ?'),
        ans(q, value), `${s.a} − ${show(value)} = ${s.c}.`);
    }
  }
  return null;
}

function numberLine(q: HelpQuestion, p: Extract<Picture, { kind: 'number-line' }>): HelpCard | null {
  const parts = q.parts;
  const prompt = q.prompt ?? '';
  if (/likely|chance word|number fits/i.test(prompt)) return null;
  const count = /^Count (back|on)\./i.exec(prompt);
  if (count) {
    // "Count back. 5, 0, −5, ?": a tick for every jump, only the shown numbers labelled.
    const shown = parts.slice(0, -1).map((t) => t.replace(/,$/, ''));
    const back = count[1].toLowerCase() === 'back';
    const c = card('line', 'Use the line', `${shown.join(', ')} are on the line. Each tick is one jump.`,
      `Count ${back ? 'back' : 'on'}: go one more tick to the ${back ? 'left' : 'right'} of ${shown[shown.length - 1]}.`, 'Which number is on that tick? ?');
    const nums = shown.map(num);
    const last = nums[nums.length - 1];
    if (last === null || last === undefined) return c;
    const prev = nums.length > 1 ? nums[nums.length - 2] : null;
    const jump = prev === null || prev === undefined ? p.step : Math.abs(last - prev);
    const next = back ? last - jump : last + jump;
    return done(c, ans(q, next), `Each jump is ${show(jump)}. One more jump ${back ? 'back' : 'on'} from ${show(last)} lands on ${show(next)}.`);
  }
  const which = /^Which is the (\w+)\?/.exec(prompt);
  if (which) {
    const small = /small|least|low/i.test(which[1]);
    const list = prompt.slice(which[0].length).trim().split(', ').filter(Boolean);
    const vals = list.map(num);
    const both = vals.some((v) => v !== null && v < 0) && vals.some((v) => v !== null && v > 0);
    const names = list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : 'each number';
    const c = card('line', 'Put them on the line', `Find ${names} on the line.`,
      ...(both ? ['Any number below 0 is smaller than any number above 0.'] : []),
      `Further ${small ? 'left' : 'right'} is ${small ? 'smaller' : 'bigger'}. Which one is furthest ${small ? 'left' : 'right'}? ?`);
    const known = vals.filter((v): v is number => v !== null);
    if (known.length !== vals.length || !known.length) return c;
    const best = small ? Math.min(...known) : Math.max(...known);
    return done(c, ans(q, best), `${show(best)} is furthest ${small ? 'left' : 'right'}, so it is the ${small ? 'smallest' : 'biggest'}.`);
  }
  // "Which number is between 65 and 78?" has its own card (help/patNumber.ts between).
  if (/^Which number is between/.test(prompt)) return null;
  const mark = p.marks?.[0];
  if (parts[0] === 'Round' && mark) {
    const mid = (p.from + p.to) / 2;
    const between = `${show(mark.at)} is between ${show(p.from)} and ${show(p.to)}.`;
    if (Math.abs(mark.at - mid) < 1e-9) {
      return done(card('line', 'Find it on the line', between, 'It sits exactly on the middle mark, so it is not nearer to either end.',
        'When it is exactly halfway, we round up. Which end is that? ?'), ans(q, p.to), `${show(mark.at)} is exactly halfway, so we round up to ${show(p.to)}.`);
    }
    const end = mark.at < mid ? p.from : p.to;
    return done(card('line', 'Find it on the line', between, `The middle mark is ${show(mid)}.`, `Which end is ${show(mark.at)} nearer? ?`),
      ans(q, end), `${show(mark.at)} is ${mark.at < mid ? 'before' : 'after'} the middle mark ${show(mid)}, so it is nearer to ${show(end)}.`);
  }
  if (parts.length === 3 && parts[1] === '=' && mark) {
    const cut = `The line from ${show(p.from)} to ${show(p.to)} is cut into 10 tenths.`;
    const tenths = Math.round(mark.at * 10);
    if (p.from > 0) {
      // "2.1 = ?/10": the wholes are tenths too.
      return done(card('line', 'Count the tenths on the line', cut, `${show(p.from)} whole${p.from === 1 ? ' is' : 's are'} already ${show(p.from)} × 10 = ${show(p.from * 10)} tenths.`,
        `Count the jumps from ${show(p.from)} to the mark, then add them to ${show(p.from * 10)}: ?`),
      ans(q, tenths), `${show(p.from)} × 10 = ${show(p.from * 10)} tenths, and ${show(tenths - p.from * 10)} more jumps to the mark.`, `${show(p.from * 10)} + ${show(tenths - p.from * 10)} = ${show(tenths)} tenths, so ${show(mark.at)} = ${show(tenths)}/10.`);
    }
    const fromFrac = frac(parts[0]);
    const last = fromFrac ? 'Write that many tenths as a decimal: ?' : parts[2] === '?/10' ? 'How many tenths is that? ?/10' : 'Write that many tenths as a fraction: ?';
    const c = card('line', 'Count the tenths on the line', cut, `Count the jumps from ${show(p.from)} to the mark.`, last);
    if (fromFrac) return done(c, ans(q, tenths / 10), `The mark is ${show(tenths)} ${tenths === 1 ? 'jump' : 'jumps'} along, so ${show(tenths)} tenths = ${show(tenths / 10)}.`);
    if (parts[2] === '?/10') return done(c, ans(q, tenths), `The mark is ${show(tenths)} ${tenths === 1 ? 'jump' : 'jumps'} along, so ${show(mark.at)} = ${show(tenths)}/10.`);
    const offered = ans(q, tenths / 10, /\/10$/);
    const low = typeof offered === 'string' ? frac(offered) : null;
    if (low && low.d < 10) {
      const by = 10 / low.d;
      c.steps.splice(c.steps.length, 0, `Then divide the top and the bottom by ${by}: ?`);
      c.steps[c.steps.length - 2] = 'Write that many tenths as a fraction.';
      return done(c, offered, `The mark is ${show(tenths)} jumps along, so ${show(mark.at)} = ${show(tenths)}/10.`, `Divide the top and the bottom by ${by}: ${offered}.`);
    }
    return done(c, offered, `The mark is ${show(tenths)} ${tenths === 1 ? 'jump' : 'jumps'} along, so ${show(mark.at)} = ${show(tenths)}/10.`);
  }
  const s = sum(q);
  if (!s || !mark) return null;
  const known = [s.a, s.b, s.c].filter((n): n is number => n !== null);
  if (s.op === '+' && s.c !== null && known.every(isInt) && (known.some((n) => n < 0) || s.c < (s.a ?? s.b!))) {
    // "13 + ? = 0": from the start to the total; going left means adding a number below zero.
    const k = (s.a ?? s.b)!;
    const left = s.c < k;
    const pick = (q.choiceLabels ?? []).length > 0;
    const far = `How far is it from ${show(k)} to ${show(s.c)}?`;
    const value = solve(s);
    return done(card('line', 'Jump along the line', `Start at ${show(k)} on the line and find ${show(s.c)}.`,
      left ? `${show(s.c)} is to the left, so the number you add is below 0.` : `${show(s.c)} is to the right, so the number you add is above 0.`,
      left ? (pick ? `${far} Then pick the choice with that size and a minus sign.` : `${far} Write it with a minus sign: ?`) : `${far} ?`),
    ans(q, value), `From ${show(k)} to ${show(s.c)} is ${show(Math.abs(s.c - k))} steps to the ${left ? 'left' : 'right'}.`,
    left ? `Going left means adding a number below 0, so it is −${show(Math.abs(s.c - k))}.` : `So ${show(k)} + ${show(value)} = ${show(s.c)}.`);
  }
  if (known.some((n) => n < 0) || (s.op === '−' && s.c === null && s.a !== null && s.b !== null && isInt(s.a) && isInt(s.b) && s.a < s.b)) {
    if (s.c !== null || s.a === null || s.b === null) return null;
    const right = (s.op === '+') === (s.b > 0);
    const how = s.op === '+' ? (s.b > 0 ? 'Adding moves right.' : 'Adding a negative moves left.') : s.b > 0 ? 'Taking away moves left.' : 'Taking away a negative moves right.';
    const value = solve(s);
    return done(card('line', 'Jump along the line', `Start at ${show(s.a)} on the line.`, `${how} Jump ${show(Math.abs(s.b))} to the ${right ? 'right' : 'left'}.`,
      `${show(s.a)} ${s.op} ${s.b < 0 ? `(${show(s.b)})` : show(s.b)} = ?`),
    ans(q, value), `Start at ${show(s.a)} and jump ${show(Math.abs(s.b))} to the ${right ? 'right' : 'left'}.`, `You land on ${show(value)}.`);
  }
  const tenthsIn = (n: number) => Math.round((n - Math.floor(n)) * 10);
  const tenthWord = (t: number) => `${t} tenth${t === 1 ? '' : 's'}`;
  if (s.op === '+' && s.c !== null) {
    const k = s.a ?? s.b!;
    const next = Math.ceil(k);
    const t = tenthsIn(k);
    const value = r6(s.c - k);
    if (next >= s.c && isInt(k * 10)) {
      // "1.1 + ? = 2": fill up 10 tenths (a bond to 10), then write it as a decimal.
      const whole = Math.floor(k);
      const need = 10 - t;
      return done(card('line', 'Make 10 tenths', `${show(k)} is marked on the line. Each little jump is 1 tenth.`,
        `${show(k)} is ${whole ? `${whole} and ` : ''}${tenthWord(t)}. To reach ${show(s.c)} you fill up 10 tenths: ${tenthWord(t)} + ? tenths = 10 tenths.`,
        'Write that many tenths as a decimal: ?'),
      ans(q, value), `${tenthWord(t)} + ${tenthWord(need)} = 10 tenths.`, `${tenthWord(need)} is ${show(value)}.`);
    }
    if (next >= s.c) {
      return done(card('line', 'Jump along the line', `${show(k)} is marked on the line.`, `Count the tenths from ${show(k)} up to ${show(s.c)}.`, 'How many tenths is that? Write it as a decimal: ?'),
        ans(q, value), `From ${show(k)} to ${show(s.c)} is ${tenthWord(Math.round(value * 10))}, which is ${show(value)}.`);
    }
    return done(card('line', 'Jump to the whole number, then on', `${show(k)} is marked on the line.`,
      `Jump to the next whole number: ${show(k)} to ${show(next)} is ${show(next - k)}.`, `Then jump on from ${show(next)} to ${show(s.c)}: ${show(s.c)} − ${show(next)} = ?`,
      `Add the two jumps: ${show(next - k)} + your answer to step 3 = ?`),
    ans(q, value), `The first jump is ${show(next - k)}.`, `The second jump: ${show(s.c)} − ${show(next)} = ${show(s.c - next)}.`, `${show(next - k)} + ${show(s.c - next)} = ${show(value)}.`);
  }
  if (s.op === '−' && s.a !== null && s.b !== null) {
    const value = solve(s);
    if (p.marks && p.marks.length === 2) {
      // "1.1 − 0.5": count up from the smaller number, in tenths.
      const sa = s.a, sb = s.b, mid = Math.ceil(sb);
      const counting = (): HelpCard => done(card('line', 'Count up in tenths', `${show(sb)} and ${show(sa)} are marked. Each little jump is 1 tenth.`,
        `Count the tenths from ${show(sb)} up to ${show(mid)}, then on to ${show(sa)}.`, 'How many tenths in all? Write that many tenths as a decimal: ?'),
      ans(q, value), `From ${show(sb)} up to ${show(mid)} is ${tenthWord(Math.round((mid - sb) * 10))}. From ${show(mid)} on to ${show(sa)} is ${tenthWord(Math.round((sa - mid) * 10))}.`,
      `That is ${tenthWord(Math.round(value * 10))} in all, which is ${show(value)}.`);
      // Jump to the whole number first (a short jump, then a whole-number jump); counting every tenth comes second.
      if (!isInt(sa) && !isInt(sb) && isInt(sb * 10) && sa > mid) {
        const bt = Math.round((sb - Math.floor(sb)) * 10), j1 = Math.round((mid - sb) * 10) / 10, j2 = Math.round((sa - mid) * 10) / 10;
        return done({ ...card('line', 'Count up from the smaller number', `${show(sb)} and ${show(sa)} are marked. Count up from ${show(sb)} to ${show(sa)} in two jumps.`,
          `First jump to ${mid}: ${bt} tenths + ? tenths = 10 tenths. Write that jump as a decimal.`, `Then from ${mid} on to ${show(sa)} is ${show(j2)}. Add the two jumps: ? + ${show(j2)} = ?`), also: counting() },
        ans(q, value), `${bt} tenths + ${10 - bt} tenths = 10 tenths, so the first jump is ${show(j1)}.`, `${show(j1)} + ${show(j2)} = ${show(value)}.`);
      }
      return counting();
    }
    if (isInt(s.a) && s.b > 0 && s.b < 1 && isInt(s.b * 10)) {
      // "9 − 0.6": the line is the last whole, 8 to 9, in tenths.
      return done(card('line', 'Jump back along the line', `The line from ${show(p.from)} to ${show(p.to)} is cut into 10 tenths.`,
        `Start at ${show(s.a)}, the right-hand end.`, `Jump back ${tenthWord(tenthsIn(s.b))}. Where do you land? ?`),
      ans(q, value), `Start at ${show(s.a)} and jump back ${tenthWord(tenthsIn(s.b))}.`, `You land on ${show(value)}.`);
    }
    const w = Math.floor(s.b);
    const bit = Math.round((s.b - w) * 1e6) / 1e6;
    if (mark && isInt(s.a) && isInt(bit * 10) && Math.abs(p.to - p.from - 1) < 1e-9 && p.step === 0.1) {
      if (Math.abs(mark.at - s.b) < 1e-9) {
        // "10 − 9.9": the answer is the gap between 9.9 and 10.
        return done(card('line', `How far to ${show(s.a)}?`, `${show(s.b)} is marked on the line. ${show(s.a)} is the right-hand end.`,
          `The answer is the gap between ${show(s.b)} and ${show(s.a)}.`, `Count the tenths from ${show(s.b)} up to ${show(s.a)}, then write that many tenths as a decimal: ?`),
        ans(q, value), `From ${show(s.b)} up to ${show(s.a)} is ${tenthWord(Math.round(value * 10))}, which is ${show(value)}.`);
      }
      if (w > 0 && Math.abs(mark.at - p.to) < 1e-9) {
        // "10 − 5.2": whole part first, then the tenths on the zoomed line.
        return done(card('line', 'Jump back along the line', `Start at ${show(s.a)}.`, `Jump back the whole part first: ${show(s.a)} − ${w} = ${show(s.a - w)}.`,
          `The line shows ${show(p.from)} to ${show(p.to)} in tenths. Start at ${show(p.to)}, the right-hand end, and jump back ${tenthWord(tenthsIn(bit))}: ${show(p.to)} − ${show(bit)} = ?`),
        ans(q, value), `${show(s.a)} − ${w} = ${show(s.a - w)}.`, `${show(p.to)} − ${show(bit)} = ${show(value)}.`);
      }
    }
    const steps = [`Start at ${show(s.a)} on the line.`];
    if (w > 0) steps.push(`Jump back the whole part first: ${show(s.a)} − ${w} = ${show(s.a - w)}.`);
    steps.push(isInt(bit * 10) ? `Then jump back ${tenthWord(tenthsIn(bit))} from ${show(s.a - w)}. Where do you land? ?` : `Then jump back ${show(bit)}: ${show(s.a - w)} − ${show(bit)} = ?`);
    return done(card('line', 'Jump back along the line', ...steps), ans(q, value),
      ...(w > 0 ? [`${show(s.a)} − ${w} = ${show(s.a - w)}.`] : []), `${show(s.a - w)} − ${show(bit)} = ${show(value)}.`);
  }
  return null;
}

function thermometer(q: HelpQuestion, p: Extract<Picture, { kind: 'thermometer' }>): HelpCard | null {
  const parts = q.parts;
  const b = num(parts[2]?.replace(/°$/, ''));
  if (b === null) return null;
  const up = parts[1] === '+';
  const end = up ? p.start + b : p.start - b;
  const deg = (n: number) => `${show(n)} degree${n === 1 ? '' : 's'}`;
  const steps = [`Find ${show(p.start)}° on the thermometer.`];
  const lines: string[] = [];
  if ((p.start < 0 && end > 0) || (p.start > 0 && end < 0)) {
    // Up to 0° first, then the rest: the pupil works out the rest.
    const to0 = Math.abs(p.start);
    steps.push(`Going ${up ? 'up' : 'down'} to 0° is ${deg(to0)}.`,
      `You go ${up ? 'up' : 'down'} ${show(b)}° in all, so ${show(b)} − ${show(to0)} = ? more degrees ${up ? 'above' : 'below'} 0°.`);
    lines.push(`Going ${up ? 'up' : 'down'} to 0° is ${deg(to0)}.`, `${show(b)} − ${show(to0)} = ${show(b - to0)} more ${b - to0 === 1 ? 'degree' : 'degrees'} ${up ? 'above' : 'below'} 0°.`);
  } else if (p.to - p.from <= 30) {
    // The thermometer has a small mark for every 1° up to 30° (QuestionPicture Thermometer).
    steps.push(`Each small mark is 1°. Go ${up ? 'up' : 'down'} ${show(b)} mark${b === 1 ? '' : 's'}.`);
    lines.push(`Go ${up ? 'up' : 'down'} ${show(b)} mark${b === 1 ? '' : 's'} from ${show(p.start)}°.`);
  } else {
    steps.push(`Go ${up ? 'up' : 'down'} ${deg(b)}.`);
    lines.push(`Go ${up ? 'up' : 'down'} ${deg(b)} from ${show(p.start)}°.`);
  }
  steps.push('Where do you stop? ?°');
  lines.push(`You stop at ${show(end)}°.`);
  return done(card('thermometer', 'Use the thermometer', ...steps), ans(q, end), ...lines);
}

function hundred(q: HelpQuestion, p: Extract<Picture, { kind: 'hundred' }>): HelpCard | null {
  const parts = q.parts;
  const n = Math.round(p.shaded);
  const squares = (k: number) => `${k} square${k === 1 ? ' is' : 's are'}`;
  // The square is shaded row by row from the top (QuestionPicture Hundred), so read it in rows of 10.
  if (parts.length === 3 && parts[1] === '=') {
    const rows = Math.floor(n / 10);
    const ones = n % 10;
    const read = rows ? `${rows} full row${rows === 1 ? '' : 's'} of 10 and ${ones ? `${ones} single square${ones === 1 ? '' : 's'}` : 'no single squares'}` : `no full rows, just ${ones} single square${ones === 1 ? '' : 's'}`;
    const labels = q.choiceLabels ?? [];
    if (labels.length && labels.every((l) => l.endsWith('%'))) {
      return done(card('hundred', 'Read the hundred square', 'Each small square is 1 out of 100.',
        'Count the shaded squares: the full rows of 10 first, then the single squares.', 'Percent means out of 100. How many out of 100 are shaded? ?%'),
      ans(q, n / 100), `${n} squares are shaded out of 100.`, `Percent means out of 100, so that is ${n}%.`);
    }
    if (labels.length && labels.every((l) => l.includes('/'))) {
      // "75% = ?", "0.75 = ?" with fraction choices: equal parts of the square, counted.
      const g = gcd(n, 100);
      const each = g % 10 === 0 ? ` (${g / 10} row${g === 10 ? '' : 's'} each)` : '';
      return done(card('hundred', 'Read the hundred square', `${squares(n)} shaded out of 100: that is ${n}/100.`,
        p.quarters ? `The thick lines cut the square into equal parts of ${g} squares.` : `Cut the square into equal groups of ${g} squares${each}.`,
        `How many groups of ${g} are shaded, and how many in all? ?/?`),
      ans(q, n / 100), `${n}/100 is ${n / g} group${n / g === 1 ? '' : 's'} of ${g} squares out of ${100 / g} groups.`, `So ${n}/100 = ${n / g}/${100 / g}.`);
    }
    if (/decimal/i.test(q.prompt ?? '')) {
      const f = frac(parts[0]);
      const value = n / 100;
      const lines = [`${n} hundredths is ${rows} tenth${rows === 1 ? '' : 's'} and ${ones} hundredth${ones === 1 ? '' : 's'}.`, `As a decimal that is ${show(value)}.`];
      if (!f) {
        return done(card('hundred', 'Read the hundred square', 'Each small square is one hundredth. Each row of 10 is one tenth.',
          'Count the shaded rows of 10, then the single squares.', 'Rows go in the tenths place, single squares in the hundredths place: 0.??'), ans(q, value), ...lines);
      }
      return done(card('hundred', 'Read the hundred square',
        'Bottom number (denominator) 100: each square is 1 hundredth. Each row of 10 is 1 tenth.',
        `Top number (numerator) ${n}: ${read} ${n === 1 ? 'is' : 'are'} shaded.`,
        'Write the full rows (tenths) and the single squares (hundredths) as a decimal: ?'), ans(q, value), ...lines);
    }
    return done(card('hundred', 'Read the hundred square', 'Each small square is one hundredth. Each row of 10 is one tenth.',
      'Count the shaded squares: full rows of 10 first, then the single squares.', 'How many hundredths are shaded? ?'),
    ans(q, n), `Count the shaded squares: ${read}.`, `${rows * 10} + ${ones} = ${n} hundredths.`);
  }
  const s = sum(q);
  if (!s) return null;
  const value = solve(s);
  if (s.c === 1 || s.a === 1) {
    return done(card('hundred', 'What is left of 100', `${squares(n)} shaded out of 100. Each square is one hundredth of the whole.`,
      s.a === 1 ? `1 whole is 100 squares, so the white squares are 100 − ${n} = ?` : `The white squares are what is left of the 100: 100 − ${n} = ?`,
      'Write that many hundredths as a decimal: ?'),
    ans(q, value), `100 − ${n} = ${100 - n} white squares.`, `${100 - n} hundredths is ${show(value)}.`);
  }
  return done(card('hundred', 'Count the empty squares', `${squares(n)} shaded out of 100.`,
    'Count the empty squares: the empty rows of 10 first, then the single squares.', 'How many squares are empty? ?'),
  ans(q, value), `${n} shaded and ${show(100 - n)} empty make 100.`, `100 − ${n} = ${show(100 - n)}.`);
}

function bars(q: HelpQuestion, p: Extract<Picture, { kind: 'bars' }>): HelpCard | null {
  const parts = q.parts;
  const bar = p.bars[0];
  const prompt = q.prompt ?? '';
  // "50% of 30", "2/3 of 30", "1/2 of ? = 25"
  const pct = /^(\d+)%$/.exec(parts[0] ?? '');
  const f = frac(parts[0]);
  if ((pct || f) && parts[1] === 'of') {
    const name = parts[0];
    if (parts[2] === '?') {
      const v = num(parts[4]);
      if (v === null) return null;
      const steps = [`The shaded part is ${name} of the bar, and it is ${show(v)}.`];
      const whole = (v * bar.parts) / bar.shaded;
      const lines: string[] = [];
      if (bar.shaded === 1) {
        const same = bar.parts === 2 ? 'Both parts are the same size' : `All ${bar.parts} parts are the same size`;
        steps.push(`${same}.`, `${bar.parts} × ${show(v)} = ?`);
        lines.push(`${same}: ${bar.parts} × ${show(v)} = ${show(whole)}.`);
      } else {
        const one = v / bar.shaded;
        steps.push(`One part is ${show(v)} ÷ ${bar.shaded}${isInt(one) ? ' = ?' : '.'}`, `The whole is ${bar.parts} parts. ${bar.parts} × (one part) = ?`);
        lines.push(`One part is ${show(v)} ÷ ${bar.shaded} = ${show(one)}.`, `The whole bar is ${bar.parts} parts: ${bar.parts} × ${show(one)} = ${show(whole)}.`);
      }
      return done(card('bars', 'Use the bar', ...steps), ans(q, whole), ...lines);
    }
    const N = num(parts[2]);
    if (N === null) return null;
    const intro = `The bar is ${show(N)}, cut into ${bar.parts} equal parts.`;
    const one = N / bar.parts;
    const value = one * bar.shaded;
    // Always end on how many parts the answer is: the top number (James, 26 Nov 2026). The share is left for the pupil.
    const howMany = f ? `The top number is ${bar.shaded}` : `${name} is ${bar.shaded} of the ${bar.parts} parts`;
    if (bar.shaded === 1) {
      return done(card('bars', 'Use the bar', intro, `One part is ${show(N)} ÷ ${bar.parts}.`, `${howMany}: take just 1 part. ${show(N)} ÷ ${bar.parts} = ?`),
        ans(q, value), `One part is ${show(N)} ÷ ${bar.parts} = ${show(one)}.`, `Take just 1 part: ${show(one)}.`);
    }
    return done(card('bars', 'Use the bar', intro, `One part is ${show(N)} ÷ ${bar.parts} = ?`,
      `${howMany}: take ${bar.shaded} of those parts.`, `${bar.shaded} × (one part) = ?`),
    ans(q, value), `One part is ${show(N)} ÷ ${bar.parts} = ${show(one)}.`, `Take ${bar.shaded} parts: ${bar.shaded} × ${show(one)} = ${show(value)}.`);
  }
  // Ratio sharing.
  const share = /^Share (\d+) in the ratio (\d+) : (\d+)/.exec(prompt);
  if (share) {
    const total = Number(share[1]);
    const n = bar.parts;
    const which = /^(bigger|smaller)/i.exec(parts[0] ?? '');
    const intro = `The bar is ${total}, cut into ${n} equal boxes: ${share[2]} for the first share and ${share[3]} for the second.`;
    const one = total / n;
    if (!which) return card('bars', 'Use the bar', intro, `One box is ${total} ÷ ${n} = ?`, 'Count the boxes for the share you want, and times by one box: ?');
    return done(card('bars', 'Use the bar', intro, `The ${which[1].toLowerCase()} share is the ${bar.shaded} shaded boxes. One box is ${total} ÷ ${n} = ?`,
      `${bar.shaded} boxes: ${bar.shaded} × (one box) = ?`),
    ans(q, one * bar.shaded), `One box is ${total} ÷ ${n} = ${show(one)}.`, `${bar.shaded} boxes: ${bar.shaded} × ${show(one)} = ${show(one * bar.shaded)}.`);
  }
  if (/ to \d+ /.test(prompt)) return null;
  // "1 = ?/5": the whole bar, one part shaded.
  if (parts.length === 3 && parts[0] === '1' && parts[1] === '=') {
    return done(card('bars', 'Use the bar', `The bar is 1 whole. One part is shaded: it is 1/${bar.parts}.`, 'Count all the parts in the whole bar.',
      `How many 1/${bar.parts} parts fill the whole bar? ?`), ans(q, bar.parts), `The whole bar is ${bar.parts} parts, and each part is 1/${bar.parts}.`, `So 1 = ${bar.parts}/${bar.parts}.`);
  }
  // "? + 3/5 = 1", "1 − 1/4 = ?"
  if (parts.length === 5 && (parts[4] === '1' || (parts[0] === '1' && parts[1] === '−'))) {
    const c = card('bars', 'Use the bar', `The bar is cut into ${bar.parts} parts. ${bar.shaded === 1 ? '1 is' : `${bar.shaded} are`} shaded.`, `One whole is all ${bar.parts} parts.`, `How many parts are not shaded? ?/${bar.parts}`);
    const given = frac(parts[0]) ?? frac(parts[2]);
    if (!given) return c;
    const left = given.d - given.n;
    // "1/6 + ?/6 = 1" asks for the top number; the others for the whole fraction.
    const topOnly = parts.some((t) => /^\?\/\d+$/.test(t));
    return done(c, topOnly ? ans(q, left) : ans(q, left / given.d), `One whole is ${given.d}/${given.d}.`, `${given.d} − ${given.n} = ${left}, so ${left}/${given.d} ${left === 1 ? 'is' : 'are'} not shaded.`);
  }
  // "6/7 − 2/7 = ?", "1/8 + 3/4 = ?"
  if (p.bars.length === 2 && p.bars[0].shade) {
    const [a, b] = p.bars;
    const add = parts[1] === '+';
    const opw = add ? '+' : '−';
    if (a.parts === b.parts) {
      const top = add ? a.shaded + b.shaded : a.shaded - b.shaded;
      return done(card('bars', 'Use the bars', `Both bars are cut into ${a.parts} parts.`,
        add ? `Put the shaded parts together: ${a.shaded} and ${b.shaded}.` : `Take ${b.shaded} parts away from the ${a.shaded}.`,
        `How many ${partsName(a.parts)}? ?/${a.parts}`),
      ans(q, top / a.parts), `${a.shaded} ${opw} ${b.shaded} = ${top}, so ${top} ${partsName(a.parts, top)}.`, `That is ${top}/${a.parts}.`);
    }
    const l = (a.parts * b.parts) / gcd(a.parts, b.parts);
    const x = (a.shaded * l) / a.parts;
    const y = (b.shaded * l) / b.parts;
    const top = add ? x + y : x - y;
    const g2 = gcd(top, l);
    return done(card('bars', 'Make the parts the same size', `The bars are cut into ${a.parts} and ${b.parts} parts: different sizes.`,
      `Cut both into ${l} parts: ${[a, b].map((t, i) => (t.parts === l ? `${t.shaded}/${t.parts} stays` : `${t.shaded}/${t.parts} becomes ${i ? y : x}/${l}`)).join(', ')}.`,
      `${add ? 'Add' : 'Take away'} the tops: ${x} ${add ? '+' : '−'} ${y} = ?`),
    ans(q, top / l), `${x} ${opw} ${y} = ${top}, so it is ${top}/${l}.`, ...(g2 > 1 ? [`Simplify it: ${top}/${l} = ${top / g2}/${l / g2}.`] : []));
  }
  // Equivalent fractions.
  const q2 = [...parts];
  if (q2[0] === 'Simplify') q2.shift();
  const g = frac(q2[0]);
  if (!g) return null;
  const right = q2[2] ?? '';
  if (right === '?' && p.bars.length === 2 && p.bars[1].parts === 10 && p.bars[1].shaded === 0) {
    // "4/5 = ?" as a decimal: the tenths bar under the fraction bar.
    const k = 10 / g.d;
    return done(card('bars', 'Use the bars', `The top bar is cut into ${g.d} parts, with ${g.n} shaded.`,
      `The bottom bar is cut into 10 parts: each top part is ${k} bottom parts.`, `Shade the same amount of the bottom bar: ${g.n} × ${k} = ? tenths.`,
      'Write that many tenths as a decimal: ?'),
    ans(q, g.n / g.d), `${g.n} × ${k} = ${g.n * k} tenths.`, `${g.n * k} tenths is ${show(g.n / g.d)}.`);
  }
  const over = /^\?\/(\d+)$/.exec(right);
  if (over && p.bars[1]) {
    const m = Number(over[1]);
    const intro = `The top bar is cut into ${g.d} parts, with ${g.n} shaded.`;
    if (m < g.d && isInt(g.d / m)) {
      // "12/16 = ?/4": join the top parts into groups, one group for each bottom part (whole numbers, no decimals).
      const grp = g.d / m;
      return done(card('bars', 'Use the bars', intro, `The bottom bar is cut into ${m}. Join the top parts into groups so the ${g.d} parts make ${m} groups. How many parts in each group?`,
        `Put the ${g.n} shaded parts into groups that size. How many groups? ${g.n} ÷ (parts in a group) = ?`),
      ans(q, g.n / grp), `${g.d} ÷ ${m} = ${grp} parts in each group.`, `${g.n} ÷ ${grp} = ${show(g.n / grp)} shaded groups.`);
    }
    const k = m / g.d;
    return done(card('bars', 'Use the bars', intro, `The bottom bar is cut into ${m}. How many bottom parts is each top part?`, `${g.n} × (that number) = ?`),
      ans(q, g.n * k), `${m} ÷ ${g.d} = ${show(k)} bottom parts for each top part.`, `${g.n} × ${show(k)} = ${show(g.n * k)}.`);
  }
  const top = /^(\d+)\/\?$/.exec(right);
  if (top && Number(top[1]) < g.n && isInt(g.n / Number(top[1]))) {
    // "2/4 = 1/?": the shaded parts make fewer, bigger groups.
    const t = Number(top[1]);
    const grp = g.n / t;
    const value = g.d / grp;
    const lines = [`${g.n} ÷ ${grp} = ${t}.`, `${g.d} ÷ ${grp} = ${show(value)}.`];
    const how = grp === 2 ? 'Halve' : `Divide by ${grp}:`;
    const same = [`${g.n} out of ${g.d} is the same as ${t} out of how many? ${how} the top: ${g.n} ÷ ${grp} = ${t}.`.replace(`${how} the top`, grp === 2 ? 'Halve the top' : `Divide the top by ${grp}`), `${grp === 2 ? 'Halve the bottom too' : `Divide the bottom by ${grp} too`}: ${g.d} ÷ ${grp} = ?`];
    if (p.bars[1]?.fill) {
      // The 25/30 bar in groups, and the 5/? bar under it with its 5 parts as long as the 25.
      const how = t === 1
        ? [`1 shaded part on the bottom bar is the same as ${grp} parts on the top bar.`, `How many groups of ${grp} parts fit in all ${g.d} parts? ?`]
        : [`The bottom bar shades the same amount with just ${t} parts, so the ${g.n} parts make ${t} equal groups. How many parts in each group?`, `How many groups that size make all ${g.d} parts? ${g.d} ÷ (parts in a group) = ?`];
      const made = done(card('bars', 'Use the bars', `The top bar is cut into ${g.d} parts, with ${g.n} shaded.`, ...how), ans(q, value), ...lines);
      made.material = { kind: 'picture', picture: { ...p, bars: p.bars.map(({ helpOnly: _, ...bar }) => bar) } };
      return made;
    }
    return done(card('bars', 'Use the bar', `The bar is cut into ${g.d} parts, with ${g.n} shaded.`, ...same), ans(q, value), ...lines);
  }
  if (top && isInt(Number(top[1]) / g.n)) {
    const k = Number(top[1]) / g.n;
    return done(card('bars', 'Use the bar', `The bar is cut into ${g.d} parts, with ${g.n} shaded.`,
      `To make ${top[1]} shaded parts, cut every part into ${k}.`, `How many parts now? ${g.d} × ${k} = ?`),
    ans(q, g.d * k), `${top[1]} ÷ ${g.n} = ${k}, so cut every part into ${k}.`, `${g.d} × ${k} = ${g.d * k} parts now.`);
  }
  if (parts[0] === 'Simplify') {
    const d = gcd(g.n, g.d);
    return done(card('bars', 'Use the bar', `The bar is cut into ${g.d} parts, with ${g.n} shaded.`,
      'Put the parts into equal groups, as big as you can, with none left over. How many parts in a group?',
      'Count the groups: shaded groups over all the groups = ?/?'),
    ans(q, g.n / g.d), `The biggest group that fits ${g.n} and ${g.d} is ${d} parts.`, `${g.n} ÷ ${d} = ${g.n / d} and ${g.d} ÷ ${d} = ${g.d / d}, so ${g.n / d}/${g.d / d}.`);
  }
  return null;
}

function wholes(q: HelpQuestion, p: Extract<Picture, { kind: 'wholes' }>): HelpCard | null {
  const parts = q.parts;
  if (parts[1] === '÷') {
    if (p.shaded === 0) {
      return done(card('wholes', 'Count the parts', `Each circle is one whole, cut into ${p.parts} parts.`, `There are ${p.count} circles.`, `How many parts in all? ${p.count} × ${p.parts} = ?`),
        ans(q, p.count * p.parts), `${p.count} × ${p.parts} = ${p.count * p.parts} parts in all.`);
    }
    const g = frac(parts[0]);
    const k = num(parts[2]);
    if (!g || k === null || g.n !== 1) return null;
    return done(card('wholes', 'Cut the part smaller', `The shaded part is 1/${g.d} of the circle.`, `Cut it into ${k} equal pieces. Cut every part the same way.`,
      `Now the circle has ${g.d} × ${k} pieces, so each piece is 1/?`),
    ans(q, 1 / (g.d * k)), `${g.d} × ${k} = ${g.d * k} pieces in the circle.`, `Each piece is 1/${g.d * k}.`);
  }
  const m = /^(\d+) (\d+)\/(\d+)$/.exec(parts[0] ?? '');
  if (m) {
    const w = Number(m[1]);
    const top = w * p.parts + Number(m[2]);
    return done(card('wholes', 'Count the parts in the circles', `Each circle is one whole, cut into ${p.parts} parts.`,
      `${w} full circle${w > 1 ? 's' : ''}: ${w} × ${p.parts} = ${w * p.parts} parts.`, `Add the ${m[2]} part${m[2] === '1' ? '' : 's'} of the last circle: ${w * p.parts} + ${m[2]} = ?`),
    ans(q, top), `${w} × ${p.parts} = ${w * p.parts} parts.`, `${w * p.parts} + ${m[2]} = ${top} parts in all.`);
  }
  const full = Math.floor(p.shaded / p.parts);
  const left = p.shaded - full * p.parts;
  const mixed = `${full} full circle${full === 1 ? '' : 's'} and ${left} part${left === 1 ? '' : 's'} left over.`;
  // A mixed number to type or tap: the whole circles, or the whole mixed number when the choices are mixed numbers.
  const answer = (q.choiceLabels ?? []).length ? ans(q, p.shaded / p.parts) : ans(q, full);
  const lines = [`${p.shaded} ÷ ${p.parts} = ${full} with ${left} left over: ${mixed}`, ...(left ? [`As a mixed number: ${full} ${left}/${p.parts}.`] : [])];
  if (p.packed === false) {
    // Loose slices: the pupil makes the full circles.
    const pick = (q.choiceLabels ?? []).length > 0;
    return done(card('wholes', 'Make full circles', `Each circle holds ${p.parts} parts.`, `The picture shows ${p.shaded} parts.`,
      ...(pick ? [`The parts left over after the full circles go on top of ${p.parts}.`] : []),
      `How many full circles of ${p.parts} can you make? ${p.shaded} ÷ ${p.parts} = ?`), answer, ...lines);
  }
  return done(card('wholes', 'Fill the circles', `Each circle uses ${p.parts} parts.`, `How many full circles do ${p.shaded} parts fill? ${p.shaded} ÷ ${p.parts}.`,
    'Write the number of full circles, then the parts left over in the last circle, as a mixed number: ?'), answer, ...lines);
}

/** "9.4 × ? = 940" is worked from the shown result: the digits slide until the lead digit is where it is there. */
function place(q: HelpQuestion): HelpCard | null {
  const parts = q.parts;
  if (parts[0] === 'In') {
    const digit = parts[3];
    const c = card('place', 'Read the chart', `Find the ${digit} in the chart.`, 'Read the heading above it.', `So the ${digit} is worth ?`);
    const lead = leadOf(parts[1]?.replace(/,$/, '') ?? '');
    const text = (parts[1] ?? '').replace(/[,\s ]/g, '');
    const first = text.indexOf(digit);
    if (!lead || first < 0 || text.indexOf(digit, first + 1) >= 0) return c;
    const [whole = '', dec = ''] = text.split('.');
    const e = first < whole.length ? whole.length - 1 - first : -(first - whole.length);
    const name = placeName(e, Number(digit) === 1);
    if (!name || dec === undefined) return c;
    const value = Number(digit) * 10 ** e;
    return done(c, ans(q, value), `The ${digit} is in the ${placeName(e)} column of ${parts[1]!.replace(/,$/, '')}.`, `${digit} ${name} is ${show(r6(value))}.`);
  }
  if (parts[1] === '×' && parts.includes('?') && parts[3] === '=' && parts[4] !== '?') {
    // "9.4 × ? = 940": slide the digits left, count the columns.
    const known = parts[0] === '?' ? parts[2] : parts[0];
    const lead = /[1-9]/.exec(known)?.[0] ?? '';
    const c = card('place', 'Slide the digits along the chart', `Each digit of ${known} sits in its column.`,
      `Slide the digits left until the ${lead} is where it is in ${parts[4]}.`,
      `How many columns did the ${lead} slide? Then × 10, × 100 or × 1000: ?`);
    const a = num(known);
    const res = num(parts[4]);
    if (a === null || res === null || a === 0) return c;
    const ratio = r6(res / a);
    const shift = Math.round(Math.log10(ratio));
    const leadPos = leadOf(known);
    const move = leadPos ? slideLine(leadPos, shift) : null;
    return done(c, ans(q, ratio), `The ${lead} slides ${shift} column${shift === 1 ? '' : 's'} to the left, so it is × ${show(ratio)}.`, ...(move ? [move] : []), `${known} × ${show(ratio)} = ${show(res)}.`);
  }
  if ((parts[1] === '×' || parts[1] === '÷') && parts[4] === '?') {
    // "1.1 × 10 = ?": the digits slide along the chart; the empty columns are where they go.
    const k = num(parts[2]);
    if (k === null) return null;
    const shift = Math.round(Math.log10(k));
    const times = parts[1] === '×';
    const a = num(parts[0]);
    const lead = leadOf(parts[0]);
    const move = lead ? slideLine(lead, times ? shift : -shift) : null;
    const steps = [`Each digit of ${parts[0]} sits in its column.`,
      `${parts[1]} ${parts[2]}: move every digit ${shift} column${shift === 1 ? '' : 's'} to the ${times ? 'left, to bigger places' : 'right, to smaller places'}. Put a 0 in any gap.`];
    if (move) steps.push(move);
    steps.push('Read the new number: ?');
    const c = card('place', 'Slide the digits along the chart', ...steps);
    if (a === null) return c;
    const value = times ? a * k : a / k;
    return done(c, ans(q, value), ...(move ? [move] : []), `${parts[0]} ${parts[1]} ${parts[2]} = ${show(r6(value))}.`);
  }
  if (parts[1] === '×' || parts[1] === '÷') return null;
  const c = card('place', 'Read the chart', `Each digit of ${parts[0]} sits under its heading.`,
    'Cross off the parts already written.', 'Which column is left? What is its digit worth? ?');
  // "3002 = 3000 + ?": the total less the parts written.
  const total = num(parts[0]);
  if (total === null || parts[1] !== '=' || parts.filter((t) => t === '?').length !== 1) return c;
  const written = parts.slice(2).filter((t) => t !== '+' && t !== '?').map(num);
  if (written.some((v) => v === null)) return c;
  const sumWritten = written.reduce((acc: number, v) => acc + (v ?? 0), 0);
  return done(c, ans(q, total - sumWritten), written.length > 1 ? `${written.map((v) => show(v ?? 0)).join(' and ')} are written. What is left of ${show(total)} is ${show(total - sumWritten)}.` : `Take the written part off ${show(total)}: ${show(total)} − ${show(sumWritten)} = ${show(total - sumWritten)}.`);
}

/** True when taking the number off both pans would leave the other pan below zero (the picture cannot show that). */
export function balanceBelowZero(p: Picture | null): boolean {
  if (p?.kind !== 'balance') return false;
  const r = num(p.right), e = parseLin(p.left);
  if (r === null || !e || !e.op) return false;
  const mid = e.op === '+' ? r - e.k : r + e.k;
  return mid < 0;
}

function balance(q: HelpQuestion, p: Extract<Picture, { kind: 'balance' }>): HelpCard {
  const intro = `The two pans balance: ${p.left} weighs the same as ${p.right}.`;
  const r = num(p.right);
  const div = /^([a-z]) ÷ (\d+)$/.exec(p.left);
  const e = parseLin(p.left);
  const steps = (...rest: string[]) => card('balance', 'Keep it balanced', intro, ...rest);
  if (r !== null && div) {
    const d = Number(div[2]);
    return done(steps(`${div[1]} is shared into ${div[2]}. Make each pan ${div[2]} times bigger.`, `${show(r)} × ${div[2]} = ?`), ans(q, r * d), `${show(r)} × ${div[2]} = ${show(r * d)}.`);
  }
  if (r !== null && e) {
    const v = e.letter;
    const k = show(e.k);
    // Said as squares when the picture draws them.
    const drawn = !!(p.leftBlocks?.units || p.leftBlocks?.gone);
    const ks = drawn ? `${k} square${e.k === 1 ? '' : 's'}` : k;
    if (e.coef === 1 && e.op === '+') return done(steps(`To get ${v} on its own, take ${ks} off the left pan. Take ${ks} off the other pan too.`, `${show(r)} − ${k} = ?`), ans(q, r - e.k), `${show(r)} − ${k} = ${show(r - e.k)}.`);
    if (e.coef === 1 && e.op === '−') {
      return done(steps(`${v} has ${k} taken away (the dashed ${e.k === 1 ? 'square' : 'squares'}). Put ${ks} back on the left pan, and ${ks} on the other pan too.`, `${show(r)} + ${k} = ?`),
        ans(q, r + e.k), `${show(r)} + ${k} = ${show(r + e.k)}.`);
    }
    if (e.coef > 1 && !e.op) {
      return done(steps(`${e.coef}${v} is ${e.coef} equal boxes of ${v}. Share each pan into ${e.coef} equal parts.`, `One part of the ${show(r)} pan: ${show(r)} ÷ ${e.coef} = ?`),
        ans(q, r / e.coef), `${show(r)} ÷ ${e.coef} = ${show(r / e.coef)}.`);
    }
    if (e.coef > 1 && e.op) {
      const back = e.op === '+' ? `Take ${ks} off both pans: ${show(r)} − ${k} = ?` : `Put ${ks} back on both pans: ${show(r)} + ${k} = ?`;
      const mid = e.op === '+' ? r - e.k : r + e.k;
      return done(steps(back, `Now share the ${e.coef}${v} pan into ${e.coef} equal parts: that number ÷ ${e.coef} = ?`), ans(q, mid / e.coef),
        `${show(r)} ${e.op === '+' ? '−' : '+'} ${k} = ${show(mid)}.`, `${show(mid)} ÷ ${e.coef} = ${show(mid / e.coef)}.`);
    }
  }
  return steps('Whatever you take off or share out on one pan, do the same to the other pan.', 'Keep going until the letter is on its own. What is it? ?');
}

/** "1 m is 100 cm. 2 m is 2 lots of 100 cm. 2 × 100 = ?" (up: "How many lots of 100 cm in 300 cm?"). Never the answer. */
function lotsCard(q: HelpQuestion, amount: string, from: string, to: string, factor: number, down: boolean, value: number): HelpCard {
  const lot = (n: number) => `${n} ${n === 1 ? 'lot' : 'lots'}`;
  const n = Number(amount);
  if (down) {
    return done(card('ladder', 'Lots of the small unit', `1 ${from} is ${factor} ${to}.`, `${amount} ${from} is ${lot(n)} of ${factor} ${to}.`, `${amount} × ${factor} = ?`),
      ans(q, value), `${amount} × ${factor} = ${show(value)}.`, `${amount} ${from} is ${show(value)} ${to}.`);
  }
  return done(card('ladder', 'Lots of the small unit', `${factor} ${from} make 1 ${to}.`, `Each lot of ${factor} ${from} is 1 ${to}.`, `How many lots of ${factor} ${from} are in ${amount} ${from}?`),
    ans(q, value), `${amount} ÷ ${factor} = ${show(value)}, so there are ${lot(value)}.`, `${amount} ${from} is ${show(value)} ${to}.`);
}

function unitLadder(q: HelpQuestion, p: Extract<Picture, { kind: 'unit-ladder' }>): HelpCard | null {
  const [from, to] = p.highlight;
  const i = p.units.indexOf(from);
  const j = p.units.indexOf(to);
  if (i < 0 || j < 0 || i === j) return null;
  const lo = Math.min(i, j);
  const hi = Math.max(i, j);
  const factor = p.links.slice(lo, hi).reduce((acc, l) => acc * Number(l.replace(/\D/g, '')), 1);
  const down = j > i;
  const places = Math.round(Math.log10(factor));
  const op = down ? '×' : '÷';
  // "50 g ÷ 1000": fewer digits than places to move, so the empty places are 0s.
  const amountText = (q.parts[0] ?? '').split(' ')[0] ?? '';
  const amount = /^\d+$/.exec(amountText)?.[0];
  const short = !down && amount && amount.length < places ? ` ${amount} has only ${amount.length} digit${amount.length === 1 ? '' : 's'}, so fill the empty places with 0s.` : '';
  // The real digits: "9000 has 9 thousands. ÷ 1000 turns 9 thousands into 9 ones."
  const lead = leadOf(amountText);
  const fromName = lead ? placeName(lead.e, lead.digit === 1) : null;
  const toName = lead ? placeName(lead.e + (down ? places : -places), lead.digit === 1) : null;
  const next = nextDigitOf(amountText, lead);
  const nextFrom = next ? placeName(next.e, next.digit === 1) : null;
  const nextTo = next ? placeName(next.e + (down ? places : -places), next.digit === 1) : null;
  const also = next && nextFrom && nextTo ? { has: ` and ${next.digit} ${nextFrom}`, turns: `, and ${next.digit} ${nextFrom} into ${next.digit} ${nextTo}` } : { has: '', turns: '' };
  const digits = lead && fromName && toName ? [`${amountText} has ${lead.digit} ${fromName}${also.has}. ${op} ${factor} turns ${lead.digit} ${fromName} into ${lead.digit} ${toName}${also.turns}.`] : [];
  // The real digits are only for Show me. The card asks where they go, so it never says the answer.
  const asks = lead && fromName && toName
    ? [next && nextFrom && nextTo ? (next.digit === lead.digit ? `Which places do the two ${lead.digit}s move to?` : `Which places do the ${lead.digit} and the ${next.digit} move to?`) : `Which place does the ${lead.digit} move to?`]
    : [];
  const main = card('ladder', 'Use the unit ladder', `Going down the ladder is ×, going up is ÷. ${from} to ${to} is ${op} ${factor}.`,
    `${op} ${factor} moves each digit ${places} place${places === 1 ? '' : 's'} to the ${down ? 'left' : 'right'}.${short}`, ...asks, `${q.parts[0]} ${op} ${factor} = ?`);
  const a = num(amountText);
  if (a !== null) {
    const value = down ? a * factor : a / factor;
    done(main, ans(q, value), ...digits, `${q.parts[0]} ${op} ${factor} = ${show(r6(value))} ${to}.`);
    // A whole number of the unit (2 m, 300 cm): the concrete way in first, "lots of the small unit", then the ladder.
    const lots = a > 0 && Number.isInteger(a) && (down || a % factor === 0) && !/^0?\.5 /.test(q.parts[0] ?? '') ? lotsCard(q, amount ?? String(a), from, to, factor, down, value) : null;
    if (lots) {
      lots.also = main;
      return lots;
    }
  }
  // A half of the big unit: halve the whole factor.
  if (down && /^0?\.5 /.test(q.parts[0] ?? '')) {
    main.also = done(card('half-whole', 'Half of the whole', '0.5 is a half.', `1 ${from} = ${factor} ${to}.`, `Half of ${factor} = ?`), ans(q, factor / 2), `Half of ${factor} = ${show(factor / 2)}.`);
  }
  return main;
}

/** The card that walks through the question using its picture, or null. */
export function pictureCard(q: HelpQuestion, picture: Picture | null): HelpCard | null {
  if (!picture) return null;
  switch (picture.kind) {
    case 'split-box': return splitBox(q, picture);
    case 'array': return array(q, picture);
    case 'dot-rows': return dotRows(q, picture);
    case 'frames': return frames(q, picture);
    case 'number-line': return numberLine(q, picture);
    case 'thermometer': return thermometer(q, picture);
    case 'hundred': return hundred(q, picture);
    case 'bars': return bars(q, picture);
    case 'wholes': return wholes(q, picture);
    case 'place': return place(q);
    case 'balance': return balance(q, picture);
    case 'place-strip': {
      const c = card('place-strip', 'Move the 1 one place right for each ÷ 10', 'The 1 starts in the ones.',
        `${q.parts[0]} is ÷ 10, ${picture.places} time${picture.places === 1 ? '' : 's'}: move the 1 one place right each time.`, 'Where does the 1 end up? Write the number: ?');
      const path = Array.from({ length: picture.places }, (_, i) => show(Number(`1e-${i + 1}`))).join(' → ');
      return done(c, ans(q, Number(`1e-${picture.places}`)), `Move the 1 one place right each time: 1 → ${path}.`);
    }
    case 'unit-ladder': return unitLadder(q, picture);
    case 'clock-24': return ringCard(q);
    default: return null;
  }
}

/**
 * Topic cards that already say what the picture card says. With a picture card first, these are left out, so the second
 * card is always another way.
 */
export const SAME_AS_PICTURE = new Set([
  'Split the big number',
  'Make a ten',
  'Count up to the total',
  'Count the tenths',
  'Count up to the next whole number',
  'Furthest below zero is smallest',
  'Closest to zero is biggest',
  'Ten and some ones',
  'Count the parts, find one part',
  'Work back to one part',
  'Make the bottom 10',
  'Groups of 1',
  'Each whole is a full set of parts',
]);
