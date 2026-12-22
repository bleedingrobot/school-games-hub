/**
 * Help me cards for measures, time, shape, angles, compass, coordinates, averages and chance
 * (docs/plans/help-me/PLAN.md H4-H7). Each helper reads only what the pupil sees and teaches the way in: the unit fact,
 * the formula, the worked steps. The last step always leaves the final bit for the pupil.
 */
import { knownFactSteps } from './basic';
import { num, show, words } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
const numbersIn = (s: string) => [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const prompt = (q: HelpQuestion) => q.prompt ?? '';
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
/** A card with its "Show me" lines (the last is always the answer line). */
const S = (c: HelpCard, ...lines: string[]): HelpCard => ({ ...c, show: lines });
const sh = (v: number) => show(Math.round(v * 1e9) / 1e9);
const pad2 = (n: number) => String(n).padStart(2, '0');
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const fracLabel = (n: number, d: number) => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
/** 5, 10, 15 ... for the first k numbers on a clock. */
const fives = (k: number) => Array.from({ length: k }, (_, i) => (i + 1) * 5);

// ---------------------------------------------------------------- changing units

/** [bigger unit, smaller unit, how many small make one big]. */
const PAIRS: ReadonlyArray<readonly [string, string, number]> = [
  ['km', 'm', 1000], ['m', 'cm', 100], ['m', 'mm', 1000], ['cm', 'mm', 10],
  ['kg', 'g', 1000], ['L', 'mL', 1000], ['h', 'min', 60], ['min', 's', 60],
  ['m²', 'cm²', 10000], ['cm²', 'mm²', 100], ['L', 'cm³', 1000], ['mL', 'cm³', 1], ['m³', 'L', 1000],
];
const FACTS: Record<string, string> = {
  'm²-cm²': '1 m² = 10 000 cm², because 100 cm × 100 cm = 10 000 cm².',
  'cm²-mm²': '1 cm² = 100 mm², because 10 mm × 10 mm = 100 mm².',
  'm³-L': '1 m³ = 1000 L.',
  'L-cm³': '1 L = 1000 cm³.',
};
/** When the question is the unit fact itself ("1 m² = ? cm²"), a way to see it without being told it. */
const WHY: Record<string, string[]> = {
  'km-m': ['Kilo means a thousand.', 'So 1 kilometre is a thousand metres: how do you write a thousand? ?'],
  'kg-g': ['Kilo means a thousand.', 'So 1 kilogram is a thousand grams: how do you write a thousand? ?'],
  'm-cm': ['Centi means a hundredth: 1 cm is one hundredth of a metre.', 'How many hundredths make a whole? ?'],
  'm-mm': ['Milli means a thousandth: 1 mm is one thousandth of a metre.', 'How many thousandths make a whole? ?'],
  'L-mL': ['Milli means a thousandth: 1 mL is one thousandth of a litre.', 'How many thousandths make a whole? ?'],
  'cm-mm': ['Look at a ruler: the little marks between 0 and 1 cm are millimetres.', 'Count the gaps from 0 to 1 cm: ?'],
  'h-min': ['The long hand goes once round the clock in 1 hour.', 'It passes every minute mark on the way: how many minutes is once round? ?'],
  'min-s': ['The second hand goes once round the clock in 1 minute.', 'How many seconds is once round? ?'],
  'm²-cm²': ['Picture a square 1 m long and 1 m wide.', 'The picture cuts it into 10 rows of 10 big squares. Each big square is 10 cm by 10 cm, which is 100 cm².', '100 big squares × 100 cm² = ?'],
  'cm²-mm²': ['Picture a square 1 cm long and 1 cm wide.', 'Each side is 10 mm, so it is 10 rows of 10 tiny squares.', '10 × 10 = ?'],
  'L-cm³': ['A 1 litre box is 10 cm long, 10 cm wide and 10 cm high.', 'Count the 1 cm cubes inside: 10 × 10 × 10 = ?'],
  'm³-L': ['A 1 m cube is 10 cm boxes stacked 10 long, 10 wide and 10 high.', 'Each 10 cm box holds 1 litre.', '10 × 10 × 10 = ?'],
};
/** Time units as words in the steps (a teacher, 29 Nov 2026: "the s should be the full word seconds"). */
const TIME_WORDS: Record<string, [string, string]> = { h: ['hour', 'hours'], min: ['minute', 'minutes'], s: ['second', 'seconds'] };
const timeWord = (u: string, many: 0 | 1 = 1) => TIME_WORDS[u]?.[many] ?? u;
const fact = (big: string, small: string, f: number) => FACTS[`${big}-${small}`] ?? `1 ${big} = ${show(f)} ${small}.`;
const UNIT = '[A-Za-z²³]+';

interface Qty { whole: number | null; fracN: number; fracD: number; unit: string; text: string }

function qty(text: string | undefined): Qty | null {
  const m = new RegExp(`^(\\d+(?:\\.\\d+)?)?\\s*(½|\\d+/\\d+)?\\s*(${UNIT})$`).exec((text ?? '').trim());
  if (!m || (m[1] === undefined && m[2] === undefined)) return null;
  let fracN = 0, fracD = 1;
  if (m[2]) {
    if (m[2] === '½') { fracN = 1; fracD = 2; } else { const [a, b] = m[2].split('/').map(Number); fracN = a; fracD = b; }
  }
  return { whole: m[1] === undefined ? null : Number(m[1]), fracN, fracD, unit: m[3], text: `${m[1] ?? ''}${m[2] ?? ''}`.trim() };
}

function pairFor(a: string, b: string) {
  return PAIRS.find(([big, small]) => (big === a && small === b) || (big === b && small === a)) ?? null;
}

function placeTip(f: number, times: boolean): string[] {
  const d = Math.round(Math.log10(f));
  if (f < 10 || 10 ** d !== f) return [];
  return [times
    ? `Times ${show(f)} moves every digit ${d} ${plural(d, 'place', 'places')} to the left (fill any gap with a 0).`
    : `Divide by ${show(f)} and every digit moves ${d} ${plural(d, 'place', 'places')} to the right.`];
}

function convertOne(q: Qty, to: string): HelpCard | null {
  const c = convertCard(q, to);
  const pair = pairFor(q.unit, to);
  if (!c || !pair) return c;
  const [big, small, f] = pair;
  const times = q.unit === big;
  const n = q.whole ?? 0;
  const v = n + (q.fracN ? q.fracN / q.fracD : 0);
  const ans = Math.round((times ? v * f : v / f) * 1e9) / 1e9;
  const u = (x: string, k: number) => (TIME_WORDS[x] ? timeWord(x, k === 1 ? 0 : 1) : x);
  let lines: string[];
  if (f === 1) lines = [`1 mL and 1 cm³ are the same amount, so ${q.text} ${q.unit} = ${sh(ans)} ${to}.`];
  else if (q.fracN > 0) {
    const each = f / q.fracD;
    lines = q.whole
      ? [`${show(n)} × ${show(f)} = ${show(n * f)} ${to}.`, `${q.fracN}/${q.fracD} of ${show(f)} = ${sh(each * q.fracN)} ${to}.`, `${show(n * f)} + ${sh(each * q.fracN)} = ${sh(ans)} ${to}.`]
      : q.fracN === 1 ? [`${show(f)} ÷ ${q.fracD} = ${sh(ans)} ${to}.`] : [`${show(f)} ÷ ${q.fracD} = ${sh(each)}.`, `${q.fracN} × ${sh(each)} = ${sh(ans)} ${to}.`];
  } else if (times && n === 1) lines = [fact(big, small, f)];
  else if (!times && n === f) lines = [`${show(f)} ${u(q.unit, f)} is one whole ${u(big, 1)}.`];
  else lines = [`${q.text} ${times ? '×' : '÷'} ${show(f)} = ${sh(ans)}, so ${q.text} ${u(q.unit, v)} = ${sh(ans)} ${u(to, ans)}.`];
  return S(c, ...lines, answerLine(ans));
}

function convertCard(q: Qty, to: string): HelpCard | null {
  const pair = pairFor(q.unit, to);
  if (!pair || q.unit === to) return null;
  const [big, small, f] = pair;
  const times = q.unit === big;
  const n = q.whole ?? 0;
  if (times && n === 1 && !q.fracN && WHY[`${big}-${small}`]) return card('units', `How many ${small} in 1 ${big}?`, ...WHY[`${big}-${small}`]);
  if (f === 1) {
    // Why they match, from the litre box, without stating the answer.
    const ask = q.unit === 'mL' ? `How many cm³ is ${q.text} mL? ?` : `How many mL is ${q.text} cm³? ?`;
    return card('units', 'Think of a litre box', 'A 1 litre box is 10 cm long, 10 cm wide and 10 cm high.',
      '10 × 10 × 10 = 1000 cm³, so the box holds 1000 cm³.',
      'The same box holds 1000 mL of water. So 1000 mL and 1000 cm³ are the same amount.',
      `Share the box into 1000 equal parts. Each part is the same size in mL and in cm³. ${ask}`);
  }
  if (q.fracN > 0) {
    if (!times) return null;
    const each = f / q.fracD;
    const part = q.fracN === 1 ? `1/${q.fracD} of ${show(f)}` : `${q.fracN}/${q.fracD} of ${show(f)}`;
    if (q.whole) {
      const w = `${show(n)} whole ${q.unit}: ${show(n)} × ${show(f)} = ${show(n * f)} ${to}.`;
      return card('units', 'Whole ones, then the part', fact(big, small, f), w, `Now ${part}: ${show(each * q.fracN)} ${to}. Add: ${show(n * f)} + ${show(each * q.fracN)} = ?`);
    }
    return card('units', `Part of one ${timeWord(q.unit, 0)}`, fact(big, small, f),
      q.fracN === 1 ? `1/${q.fracD} means ${q.fracD} equal parts, so share ${show(f)} into ${q.fracD} equal parts.` : `1/${q.fracD} of ${show(f)} is ${show(f)} ÷ ${q.fracD} = ${show(each)}.`,
      q.fracN === 1 ? `${show(f)} ÷ ${q.fracD} = ?` : `${q.fracN} × ${show(each)} = ?`);
  }
  // Dividing a whole unit ("1000 mL = ? L"): the fact would be the answer, so ask for it another way.
  if (!times && n === f) {
    if (q.unit === 'min') return card('units', 'Once round the clock', 'The long hand takes 60 min to go once round the clock.', 'One trip round the clock is how many hours? ?');
    if (q.unit === 's') return card('units', 'Once round the clock', 'The second hand takes 60 seconds to go once round the clock.', 'One trip round the clock is how many minutes? ?');
    return card('units', `Divide by ${show(f)}`, `${q.unit} is the smaller unit, so you need fewer of them: divide.`, `How many lots of ${show(f)} ${q.unit} are in ${show(f)} ${q.unit}?`, `${show(f)} ÷ ${show(f)} = ?`);
  }
  // Minutes to hours: 240 min is 24 tens and 60 is 6 tens, so 24 ÷ 6.
  if (!times && f === 60 && big === 'h' && n % 60 === 0 && n / 60 > 1) {
    return card('units', 'Divide by 60', fact(big, small, f), `${show(n)} min is ${show(n / 10)} tens, and 60 is 6 tens.`, `${show(n / 10)} ÷ 6 = ?`);
  }
  const tip = placeTip(f, times);
  // Dividing a whole number by 10, 100, 1000 where the answer is under 1: not enough digits to move.
  if (!times && tip.length && !q.fracN && q.whole !== null && Number.isInteger(n) && n > 0 && n < f) {
    const len = String(n).length, d = Math.round(Math.log10(f));
    const gap = len < d ? `${n} has only ${len} ${plural(len, 'digit', 'digits')}, so fill the empty places with 0s.` : `All ${d} digits of ${n} go after the point, so put a 0 in front of it.`;
    return card('units', `Divide by ${show(f)}`, `Going up the ladder is ÷. ${q.unit} to ${to} is ÷ ${show(f)}.`,
      `÷ ${show(f)} moves every digit ${d} ${plural(d, 'place', 'places')} to the right. ${gap}`, `${q.text} ÷ ${show(f)} = ?`);
  }
  const step1 = FACTS[`${big}-${small}`]
    ? `${fact(big, small, f)} ${times ? `${to} is the smaller unit, so multiply.` : `${to} is the bigger unit, so divide.`}`
    : `1 ${timeWord(big, 0)} = ${show(f)} ${timeWord(small)}, so you need ${times ? 'more' : 'fewer'} ${timeWord(to)} than ${timeWord(q.unit)}: ${times ? 'multiply' : 'divide'}.`;
  const sum = times ? `${q.text} × ${show(f)} = ?` : `${q.text} ÷ ${show(f)} = ?`;
  return card('units', times ? `Multiply by ${show(f)}` : `Divide by ${show(f)}`, step1, ...tip, sum);
}

const convert: Helper = (q) => {
  const p = q.parts;
  const ask = p.indexOf('?');
  if (p[1] !== '=' || ask < 0) return null;
  // "105 min = 1 h ? min": the hours are already taken out, find the minutes left.
  if (p.length === 5 && ask === 3) {
    const whole = qty(p[0]), taken = qty(p[2]);
    if (!whole || !taken || whole.whole === null || taken.whole === null || p[4] !== whole.unit) return null;
    const pair = pairFor(taken.unit, whole.unit);
    if (!pair || pair[0] !== taken.unit) return null;
    const f = pair[2];
    const left = whole.whole - taken.whole * f;
    if (taken.whole === 1) return S(card('units', `Take the ${timeWord(taken.unit, 0)} out`, fact(pair[0], pair[1], f), `Take the 1 ${taken.unit} away: ${show(whole.whole)} − ${show(f)} = ?`), `${show(whole.whole)} − ${show(f)} = ${sh(left)}.`, answerLine(left));
    return S(card('units', `Take the ${timeWord(taken.unit)} out`, fact(pair[0], pair[1], f),
      `${show(taken.whole)} ${taken.unit} = ${show(taken.whole)} × ${show(f)} = ${show(taken.whole * f)} ${whole.unit}.`,
      `${show(whole.whole)} − ${show(taken.whole * f)} = ?`),
    `${show(taken.whole)} ${taken.unit} = ${show(taken.whole * f)} ${whole.unit}.`, `${show(whole.whole)} − ${show(taken.whole * f)} = ${sh(left)}.`, answerLine(left));
  }
  // "1 h 30 min = ? min", "4 L 750 mL = ? L": two parts.
  const two = /^(\d+(?:\.\d+)?) (\S+) (\d+(?:\.\d+)?) (\S+)$/.exec(p[0]);
  if (two && p.length === 4 && ask === 2) {
    const [, a, ua, b, ub] = two;
    const to = p[3];
    const pair = pairFor(ua, ub);
    if (!pair || pair[0] !== ua) return null;
    const f = pair[2];
    if (to === ub) {
      return S(card('units', 'Change the big part, then add', fact(ua, ub, f),
        `Change the ${timeWord(ua)} part: ${a} × ${show(f)} = ${show(Number(a) * f)} ${ub}.`,
        `Add the ${b} ${ub}: ${show(Number(a) * f)} + ${b} = ?`),
      `${a} ${ua} = ${show(Number(a) * f)} ${ub}.`, `${show(Number(a) * f)} + ${b} = ${sh(Number(a) * f + Number(b))}.`, answerLine(Number(a) * f + Number(b)));
    }
    if (to === ua) {
      const small = Math.round((Number(b) / f) * 1e9) / 1e9;
      return S(card('units', 'Keep the big part, change the small', fact(ua, ub, f),
        `Keep the ${a} ${ua}. Change the ${b} ${ub} into ${ua}: ${b} ÷ ${show(f)} = ? ${ua}.`,
        `Put them together: ${a} ${ua} and ? ${ua} = ?`),
      `${b} ${ub} ÷ ${show(f)} = ${sh(small)} ${ua}.`, `${a} ${ua} and ${sh(small)} ${ua} make ${sh(Number(a) + small)} ${ua}.`, answerLine(Number(a) + small));
    }
    return null;
  }
  if (p.length === 4 && ask === 2) {
    const from = qty(p[0]);
    if (!from) return null;
    return convertOne(from, p[3]);
  }
  return null;
};

// ---------------------------------------------------------------- time

const clock = (t: string) => {
  const m = /^(\d{1,2}):(\d{2}) (am|pm)$/.exec(t);
  if (!m) return null;
  return { h: Number(m[1]), m: Number(m[2]), pm: m[3] === 'pm' };
};

const elapsed: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 6 || p[1] !== 'to' || p[3] !== '=' || p[4] !== '?' || p[5] !== 'min') return null;
  const a = clock(p[0]), b = clock(p[2]);
  if (!a || !b) return null;
  const mins = (t: { h: number; m: number; pm: boolean }) => ((t.h % 12) + (t.pm ? 12 : 0)) * 60 + t.m;
  const total = (mins(b) - mins(a) + 1440) % 1440;
  const toNext = a.m > 0 ? 60 - a.m : 0;
  const rest = total - toNext;
  const hours = Math.floor(rest / 60) * 60, end = rest % 60;
  const nextHour = (a.h % 12) + 1 || 12;
  const hourText = `${a.m > 0 ? nextHour : a.h}:00`;
  // Same minutes one hour later: the long hand has gone once round.
  const A = p[0].split(' ')[0], B = p[2].split(' ')[0];
  if (total === 60 && a.m === b.m) {
    return S(card('elapsed', 'Same minutes, one hour later', `${A} and ${B} have the same minutes: the long hand has gone once round the clock.`, 'The hour hand has moved on 1 hour.', '1 h = ? min'),
      `${A} and ${B} are 1 hour apart, and 1 h = 60 min.`, answerLine(60));
  }
  const steps: string[] = ['Count up in jumps: to the next o\'clock, then on to the end time.'];
  const parts: (number | string)[] = [];
  if (toNext) { parts.push(toNext); steps.push(`${p[0].split(' ')[0]} up to ${hourText} is ${toNext} min.`); }
  if (hours) { parts.push(hours); steps.push(`Whole hours after that: ${hours / 60} h = ${hours} min.`); }
  // The last jump is left for the pupil.
  if (end) { parts.push('?'); steps.push(`Then on to ${p[2].split(' ')[0]}: how many min?`); }
  const jumps = [...(toNext ? [toNext] : []), ...(hours ? [hours] : []), ...(end ? [end] : [])];
  const lines: string[] = [];
  if (toNext) lines.push(`${A} up to ${hourText} is ${toNext} min.`);
  if (hours) lines.push(`Whole hours after that: ${hours / 60} h = ${hours} min.`);
  if (end) lines.push(`Then on to ${B}: ${end} min.`);
  lines.push(rest < 0 || jumps.length < 2 ? `From ${A} to ${B} is ${total} min.` : `${jumps.join(' + ')} = ${total} min.`);
  if (parts.length === 1) return S(card('elapsed', 'Count up to the hour', `Count up from ${A} to ${B}.`, toNext ? `A whole hour is 60 min, so take away what is already gone: 60 − ${a.m} = ?` : `${hours / 60} h = ? min`), ...(rest < 0 || lines.length === 2 ? [lines.at(-1)!] : lines), answerLine(total));
  return S(card('elapsed', 'Jump to the o\'clock', steps[1], ...steps.slice(2), `Add the jumps: ${parts.join(' + ')} = ?`), ...(rest < 0 ? [lines.at(-1)!] : lines), answerLine(total));
};

/** "19:25" in 12-hour time, as the choice reads: "7:25 pm". */
const as12 = (t: string): string | null => {
  const m = /^(\d{2}):(\d{2})$/.exec(t);
  if (!m) return null;
  const h = Number(m[1]);
  return `${h === 0 ? 12 : h > 12 ? h - 12 : h}:${m[2]} ${h < 12 ? 'am' : 'pm'}`;
};
/** "6:15 pm" in 24-hour time: "18:15". */
const as24 = (t: { h: number; m: number; pm: boolean }) => `${pad2(t.pm ? (t.h === 12 ? 12 : t.h + 12) : t.h === 12 ? 0 : t.h)}:${pad2(t.m)}`;

const time24: Helper = (q) => {
  const p = q.parts;
  const pr = prompt(q);
  if (p.length !== 3 || p[1] !== '=' || p[2] !== '?') return null;
  if (/12-hour/.test(pr)) {
    const m = /^(\d{2}):(\d{2})$/.exec(p[0]);
    if (!m) return null;
    const h = Number(m[1]);
    const ans12 = as12(p[0])!;
    if (h === 0) return S(card('time24', '24-hour to 12-hour', '00:00 is midnight, the start of the day.', 'The hour is 12, and it is am.', 'Write it with am: ?'), `${p[0]} is just after midnight, so the hour is 12 and it is am.`, answerLine(ans12));
    if (h < 12) return S(card('time24', 'Before or after noon?', 'Noon is 12:00. Times before noon are am. Times from noon on are pm.', `Is ${p[0]} before noon or after?`, `If it is before noon, the hour and minutes stay the same. Write ${p[0]} with am or pm: ?`), `${p[0]} is before noon, so the hour and minutes stay the same and it is am.`, answerLine(ans12));
    if (h === 12) return S(card('time24', 'Noon hour is pm', '12:00 to 12:59 is just after noon: pm.', 'The hour number stays 12.', `Write ${p[0]} with am or pm: ?`), `${p[0]} is just after noon, so the hour stays 12 and it is pm.`, answerLine(ans12));
    return S(card('time24', 'Take 12 off', 'Times from 12:00 on are pm.', 'For 13:00 and later, take 12 off the hour. The minutes stay the same.', `${h} − 12 = ? That is the hour, then the minutes, then pm.`), `${h} − 12 = ${h - 12}, so the hour is ${h - 12} and it is pm.`, answerLine(ans12));
  }
  if (/24-hour/.test(pr)) {
    const t = clock(p[0]);
    if (!t) return null;
    const ans24 = as24(t);
    if (!t.pm) {
      return t.h === 12
        ? S(card('time24', 'Midnight hour', '12 am is just after midnight, the start of the day.', 'In 24-hour time the hour is 00.', `Write ${p[0].split(' ')[0]} as a 4-digit time: ?`), 'The hour 12 am becomes 00 in 24-hour time. The minutes stay the same.', answerLine(ans24))
        : S(card('time24', 'Morning times keep their hour', 'For am times the hour stays the same.', 'A 24-hour time has 2 digits for the hour and 2 for the minutes.', `Write ${p[0].split(' ')[0]} am with 2 hour digits and 2 minute digits: ?`), 'It is am, so the hour stays the same. Use 2 digits for the hour and 2 for the minutes.', answerLine(ans24));
    }
    if (t.h === 12) return S(card('time24', 'Noon stays 12', '12 pm is noon, so the hour stays 12.', `Write ${p[0].split(' ')[0]} as a 4-digit time: ?`), 'It is just after noon, so the hour stays 12. The minutes stay the same.', answerLine(ans24));
    return S(card('time24', 'Add 12 to pm hours', 'For pm times, add 12 to the hour. The minutes stay the same.', `${t.h} + 12 = ?`), `${t.h} + 12 = ${t.h + 12}, so the hour is ${t.h + 12}.`, answerLine(ans24));
  }
  return null;
};

/**
 * The card for the two-ring clock picture (24-hour times outside, 12-hour inside): read the matching number off the rings.
 * Null where the rule card says it best (midnight, noon, am times in 24-hour time).
 */
export const ringCard = (q: HelpQuestion): HelpCard | null => {
  const p = q.parts;
  const pr = prompt(q);
  if (p.length !== 3 || p[1] !== '=' || p[2] !== '?') return null;
  if (/12-hour/.test(pr)) {
    const m = /^(\d{2}):(\d{2})$/.exec(p[0]);
    const h = m ? Number(m[1]) : 0;
    if (h >= 13) return S(card('time24', 'Use the two rings', 'The outside ring is 24-hour time. The inside ring is 12-hour time.', `Find ${h} on the outside ring. Which number is just inside it?`, 'Write that number, then the minutes, then pm: ?'), `On the outside ring ${h} sits next to ${h - 12} on the inside ring. It is after noon, so it is pm.`, answerLine(as12(p[0])!));
    if (h >= 1 && h <= 11) return S(card('time24', 'Use the two rings', 'The outside ring is 24-hour time. The inside ring is 12-hour time.', `Find ${h} on the inside ring: it has the same hour as the 24-hour time.`, 'Write the hour and minutes, then am or pm: ?'), `On the rings ${h} is the same number inside and outside. It is before noon, so it is am.`, answerLine(as12(p[0])!));
    return null;
  }
  if (/24-hour/.test(pr)) {
    const t = clock(p[0]);
    if (!t || !t.pm || t.h === 12) return null;
    return S(card('time24', 'Use the two rings', 'The inside ring is 12-hour time. The outside ring is 24-hour time.', `Find ${t.h} on the inside ring. Which number is just outside it?`, 'Write that number, then the minutes: ?'), `On the rings ${t.h} on the inside ring sits next to ${t.h + 12} on the outside ring.`, answerLine(as24(t)));
  }
  return null;
};

const clockFace: Helper = (q) => {
  if (!/What time does the clock show/.test(prompt(q)) || q.parts.length < 3) return null;
  const t = q.parts.join(' ');
  const long = /long hand on (\d+)/.exec(t);
  const short = /Short hand (?:on|between|halfway|just past|just before|nearly at) (\d+)(?: to |, | and )?(\d+)?/.exec(t);
  if (!long || !short) return null;
  const mark = Number(long[1]);
  const hour = Number(short[1]);
  // Words ("quarter past 2") or a time ("2:15") to pick?
  const isWords = (q.choiceLabels ?? []).some((c) => /past|to \d|o'clock/.test(c));
  const first = mark === 12
    ? 'The long hand shows minutes. Each number is 5 minutes, and 12 is the very top of the clock.'
    : `The long hand is on ${mark}. Each number is 5 minutes. Count in 5s round to the ${mark}: ${[...fives(mark - 1), '?'].join(', ')}`;
  // The time it shows, for "Show me" (the hour the short hand has passed, and the minutes).
  const mins = mark === 12 ? 0 : mark * 5;
  const wrap12 = (h: number) => ((h - 1 + 12) % 12) + 1;
  const passed = /nearly at|just before/.test(t) ? wrap12(hour - 1) : hour;
  const minLine = mark === 12 ? 'The long hand is on the 12, so it is 0 minutes.' : `Counting in 5s to the ${mark} gives ${mins} minutes.`;
  const hourLine = /nearly at|just before/.test(t) ? `The short hand is nearly at ${hour}, so the hour is ${passed}.` : `The short hand has passed ${passed}, so the hour is ${passed}.`;
  const hourStep = /halfway/.test(t) ? `The short hand is halfway between ${short[1]} and ${short[2]}. It has not got to ${short[2]}, so the hour is ${short[1]}.`
    : /nearly at|just before/.test(t) ? `The short hand is nearly at ${hour}, so it is not ${hour} o'clock yet: the time is before ${hour}.`
    : mark === 9 && isWords ? `For quarter to, the hour is the NEXT one after ${hour}.`
    : /between/.test(t) ? `The short hand is between ${short[1]} and ${short[2]}. It has passed ${short[1]}, so the hour is ${short[1]}.`
    : /just (past|after)/.test(t) ? `The short hand tells the hour: it has just passed ${hour}.`
    : `The short hand tells the hour: it is on ${hour}.`;
  if (isWords) {
    const word = mins === 0 ? `${passed} o'clock` : mins === 15 ? `quarter past ${passed}` : mins === 30 ? `half past ${passed}` : mins === 45 ? `quarter to ${wrap12(passed + 1)}` : null;
    const made = card('clock', 'Match the minutes to the words', first,
      "Quarter past is 15 minutes, half past is 30 minutes, quarter to is 45 minutes, and o'clock is 0 minutes (the long hand on 12).",
      hourStep, 'Put the words and the hour together: ?');
    const label = (q.choiceLabels ?? []).find((c) => word !== null && c.replace(/’/g, "'") === word);
    return label ? S(made, minLine, `${mins} minutes is ${word}.`, answerLine(label)) : made;
  }
  const hourKnown = /between|halfway|just past/.test(t) || !/nearly at|just before/.test(t);
  const hh = /between|halfway/.test(t) ? short[1] : String(hour);
  return S(card('clock', 'Minutes on the long hand', first, hourStep, `Put the hour and the minutes together: ${hourKnown ? `${hh}:?` : '?'}`), minLine, hourLine, `The time is ${passed}:${pad2(mins)}.`, answerLine(`${passed}:${pad2(mins)}`));
};

// ---------------------------------------------------------------- shapes: perimeter, area, volume

const SIDES: Record<string, number> = {
  triangle: 3, square: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, nonagon: 9, decagon: 10, dodecagon: 12,
};

const shapes: Helper = (q) => {
  const p0 = (q.parts[0] ?? '').toLowerCase();
  const all = words(q);
  // Side from a square's perimeter.
  if (p0 === 'side' && /square/i.test(prompt(q))) {
    const per = numbersIn(prompt(q))[0];
    return S(card('perimeter', 'Share the perimeter', 'A square has 4 equal sides.', `The sides together make ${show(per)}, so share it into 4 equal parts.`, `${show(per)} ÷ 4 = ?`), `${show(per)} ÷ 4 = ${sh(per / 4)}.`, answerLine(per / 4));
  }
  if (/perimeter/i.test(all) && !/perimeter of/i.test(all)) {
    const n = numbersIn(all);
    if (/rectangle/i.test(all) && n.length >= 2) {
      return S(card('perimeter', 'Two lengths and two widths', 'Perimeter is the distance all the way round the edge.',
        `A rectangle has 2 sides of ${show(n[0])} cm and 2 sides of ${show(n[1])} cm.`,
        `${show(n[0])} + ${show(n[1])} + ${show(n[0])} + ${show(n[1])} = ?`),
      `${show(n[0])} + ${show(n[1])} + ${show(n[0])} + ${show(n[1])} = ${sh(2 * (n[0] + n[1]))}.`, answerLine(2 * (n[0] + n[1])));
    }
    const name = Object.keys(SIDES).find((k) => new RegExp(k, 'i').test(all));
    if (name && n.length >= 1) {
      const count = SIDES[name];
      const side = n[n.length - 1];
      const adj = /equilateral/i.test(all) ? 'equilateral ' : /regular/i.test(all) || name !== 'square' ? 'regular ' : '';
      const own = `${/^[aeiou]/i.test(adj + name) ? 'An' : 'A'} ${adj}${name}`;
      const last = count === 8 ? `Double ${show(side)} = ${show(side * 2)}, double again = ${show(side * 4)}, double again = ?`
        : count === 4 ? `Double ${show(side)} = ${show(side * 2)}, double again = ?` : `${count} × ${show(side)} = ?`;
      const total = count * side;
      const made = S(card('perimeter', 'Equal sides: times', 'Perimeter is the distance all the way round the edge.',
        `${own} has ${count} equal sides of ${show(side)} cm.`, last), `${count} × ${show(side)} = ${sh(total)}.`, answerLine(total));
      // A fact they know as well (James, 27 Nov 2026): 8 sides of 7 cm from 10 × 7 and 2 × 7.
      const fact = Number.isInteger(side) && side > 0 && side <= 12 ? knownFactSteps(count, side, ' cm') : null;
      return fact ? { ...made, also: S(card('known-fact', 'Use a fact you know', `${count} sides of ${show(side)} cm is ${count} lots of ${show(side)}.`, ...fact), `${count} × ${show(side)} = ${sh(total)}.`, answerLine(total)) } : made;
    }
    return null;
  }
  if (p0 === 'area') {
    const n = numbersIn(prompt(q));
    if (/triangle/i.test(prompt(q)) && n.length >= 2) {
      const tri = (n[0] * n[1]) / 2;
      const half = S(card('area', 'A triangle is half a rectangle', 'Draw a rectangle with the same base and height.',
        `Its area is ${show(n[0])} × ${show(n[1])} = ${show(n[0] * n[1])}.`, `A triangle is half of that: half of ${show(n[0] * n[1])} = ?`), `Half of ${show(n[0] * n[1])} = ${sh(tri)}.`, answerLine(tri));
      // Then the formula that idea gives (a teacher, 28 Nov 2026: "it should also cover the formula").
      const formula = S(card('area-formula', 'Use the formula', 'Area of a triangle = ½ × base × height.',
        `Base × height: ${show(n[0])} × ${show(n[1])} = ${show(n[0] * n[1])}.`, `½ × ${show(n[0] * n[1])} = ?`), `½ × ${show(n[0] * n[1])} = ${sh(tri)}.`, answerLine(tri));
      return { ...half, also: formula };
    }
    if (/rectangle/i.test(prompt(q)) && n.length >= 2) {
      // A side over 10: split it into tens and the rest, so the pupil uses the 10 times table.
      const big = n[0] > 10 ? n[0] : n[1] > 10 ? n[1] : 0;
      const other = big === n[0] ? n[1] : n[0];
      if (big && Number.isInteger(big) && big % 10 !== 0) {
        const t = big - (big % 10), r = big % 10;
        return S(card('area', 'Length × width', 'Area counts the squares inside the shape.',
          `The grid has ${show(n[1])} rows with ${show(n[0])} squares in each row.`,
          `Split the ${show(big)}: ${t} × ${show(other)} = ${show(t * other)} and ${r} × ${show(other)} = ${show(r * other)}.`, `${show(t * other)} + ${show(r * other)} = ?`),
        `${show(t * other)} + ${show(r * other)} = ${sh(n[0] * n[1])}.`, answerLine(n[0] * n[1]));
      }
      return S(card('area', 'Length × width', 'Area counts the squares inside the shape.',
        `The grid has ${show(n[1])} rows with ${show(n[0])} squares in each row.`, `${show(n[0])} × ${show(n[1])} = ?`), `${show(n[0])} × ${show(n[1])} = ${sh(n[0] * n[1])}.`, answerLine(n[0] * n[1]));
    }
    return null;
  }
  if (p0 === 'volume') {
    const n = numbersIn(prompt(q));
    if (/cube/i.test(prompt(q)) && !/cuboid/i.test(prompt(q)) && n.length >= 1) {
      const s0 = n[0], b0 = s0 * s0, t0 = b0 - (b0 % 10), r0 = b0 % 10;
      // A big bottom layer: two easier facts, then add.
      if (b0 > 20 && r0) {
        return S(card('volume', 'Length × width × height', 'Volume counts the little cubes inside. A cube is the same length, width and height.',
          `The bottom layer: ${show(s0)} × ${show(s0)} = ${show(b0)} cubes.`,
          `There are ${show(s0)} layers. ${show(t0)} × ${show(s0)} = ${show(t0 * s0)} and ${r0} × ${show(s0)} = ${show(r0 * s0)}.`, `${show(t0 * s0)} + ${show(r0 * s0)} = ?`),
        `${show(t0 * s0)} + ${show(r0 * s0)} = ${sh(b0 * s0)}.`, answerLine(b0 * s0));
      }
      return S(card('volume', 'Length × width × height', 'Volume counts the little cubes inside. A cube is the same length, width and height.',
        `The bottom layer: ${show(n[0])} × ${show(n[0])} = ${show(n[0] * n[0])} cubes.`, `There are ${show(n[0])} layers: ${show(n[0] * n[0])} × ${show(n[0])} = ?`),
      `${show(b0)} × ${show(s0)} = ${sh(b0 * s0)}.`, answerLine(b0 * s0));
    }
    if (n.length >= 3) {
      // Height 1 is one layer: writing the bottom layer's product would be the answer.
      if (n[2] === 1) {
        return S(card('volume', 'Bottom layer, then the layers', 'Volume counts the little cubes inside: length × width × height.',
          'Height 1 means the box is just 1 layer.', `How many cubes in that layer? ${show(n[0])} × ${show(n[1])} = ?`), `${show(n[0])} × ${show(n[1])} = ${sh(n[0] * n[1])}, and there is just 1 layer.`, answerLine(n[0] * n[1]));
      }
      return S(card('volume', 'Bottom layer, then the layers', 'Volume counts the little cubes inside: length × width × height.',
        `The bottom layer: ${show(n[0])} × ${show(n[1])} = ${show(n[0] * n[1])} cubes.`, `Height ${show(n[2])} means ${show(n[2])} ${plural(n[2], 'layer', 'layers')}: ${show(n[0] * n[1])} × ${show(n[2])} = ?`),
      `${show(n[0] * n[1])} × ${show(n[2])} = ${sh(n[0] * n[1] * n[2])}.`, answerLine(n[0] * n[1] * n[2]));
    }
  }
  return null;
};

const circle: Helper = (q) => {
  const pr = prompt(q);
  const n = numbersIn(pr)[0];
  if (!/circle/i.test(pr) || n === undefined) return null;
  if (q.parts[0] === 'Diameter') return S(card('circle', 'Diameter is two radii', 'The radius goes from the centre to the edge.', 'The diameter goes right across, through the centre: two radii end to end.', `Double ${show(n)} = ?`), `Double ${show(n)} = ${sh(n * 2)}.`, answerLine(n * 2));
  if (q.parts[0] === 'Radius') return S(card('circle', 'Radius is half the diameter', 'The diameter goes right across the circle, through the centre.', 'The radius is only to the centre: half way.', `Half of ${show(n)} = ?`), `Half of ${show(n)} = ${sh(n / 2)}.`, answerLine(n / 2));
  return null;
};

// ---------------------------------------------------------------- angles

const angleNames: Helper = (q) => {
  const pr = prompt(q);
  if (!/kind of angle/.test(pr) || q.parts.length < 3) return null;
  const t = q.parts[0];
  const n = /(\d+)°/.exec(t);
  const kindOf = (d: number) => (d < 90 ? 'acute' : d === 90 ? 'right' : d < 180 ? 'obtuse' : d === 180 ? 'straight' : 'reflex');
  const labelFor = (word: string) => (q.choiceLabels ?? []).find((c) => c.toLowerCase().replace(/ angle$/, '') === word) ?? word;
  if (/^(Between|Less|More|Exactly)/.test(t)) {
    const word = /^Less/.test(t) ? 'acute' : /^Exactly 90/.test(t) ? 'right' : /^Between/.test(t) ? 'obtuse' : /^Exactly 180/.test(t) ? 'straight' : 'reflex';
    const clue = /^Less/.test(t) ? 'smaller than a square corner' : /^Exactly 90/.test(t) ? 'exactly a square corner' : /^Between/.test(t) ? 'bigger than a square corner but smaller than a straight line'
      : /^Exactly 180/.test(t) ? 'exactly a straight line' : 'bigger than a straight line';
    return S(card('angle-names', 'Match the clue to a picture', 'A square corner is 90° and a straight line is 180°.',
      `"${t.replace(/ is$/, '')}" means ${clue}. Look at the five pictures below: which one is that?`, 'What name is under that picture? ?'),
    `"${t.replace(/ is$/, '')}" means ${clue}.`, answerLine(labelFor(word)));
  }
  if (!n) return null;
  const d = Number(n[1]);
  return S(card('angle-names', 'Compare with 90° and 180°',
    q.figure ? 'Look at the angle in the picture. Is it smaller than, the same as, or bigger than a square corner (90°)?' : `Is ${n[1]}° smaller than, the same as, or bigger than a square corner (90°)?`,
    `A straight line is 180°. Is ${n[1]}° smaller than, equal to, or bigger than 180°?`, `Find that size in the pictures below. Which name fits ${n[1]}°? ?`),
  `${n[1]}° is ${d < 90 ? 'smaller than 90°' : d === 90 ? 'exactly a square corner (90°)' : d < 180 ? 'bigger than 90° but smaller than 180°' : d === 180 ? 'exactly a straight line (180°)' : 'bigger than a straight line (180°)'}.`, answerLine(labelFor(kindOf(d))));
};

const angleIsosceles: Helper = (q) => {
  const pr = prompt(q);
  const t = /top angle is (\d+)°/.exec(pr)?.[1];
  if (!/isosceles/i.test(pr) || q.parts[0] !== 'Base angle' || t === undefined) return null;
  const top = Number(t), left = 180 - top;
  return S(card('angle-sum', 'The two base angles are equal: share what is left', 'The angles in a triangle add up to 180°.',
    `Take away the top angle: 180 − ${top} = ${left}. That is what is left for the two base angles.`, `The two base angles are equal, so share ${left} between them: ${left} ÷ 2 = ?`),
  `180 − ${top} = ${left}.`, `${left} ÷ 2 = ${left / 2}.`, answerLine(left / 2));
};

const angleSum: Helper = (q) => {
  const p = q.parts;
  const last = p[p.length - 1];
  if (!p.includes('?°') || p[p.length - 2] !== '=' || (last !== '180°' && last !== '360°')) return null;
  const known = p.slice(0, -2).filter((t) => t !== '+' && t !== '?°').map((t) => parseInt(t, 10));
  if (!known.length || known.some((n) => Number.isNaN(n))) return null;
  const total = parseInt(last, 10);
  const pr = prompt(q);
  const rule = /triangle/i.test(pr) ? 'The angles in a triangle add up to 180°.'
    : /point/i.test(pr) ? 'Angles round a point add up to 360°, a full turn.'
    : 'Angles on a straight line add up to 180°.';
  const steps: string[] = [rule];
  if (/isosceles/i.test(pr)) steps.push('An isosceles triangle has two equal base angles.');
  const have = known.reduce((a, b) => a + b, 0);
  if (known.length > 1) steps.push(`Add the angles you know: ${known.join(' + ')} = ${have}.`);
  steps.push(`${total} − ${have} = ?`);
  return S(card('angle-sum', 'Take the known angles from the total', ...steps),
    ...(known.length > 1 ? [`${known.join(' + ')} = ${have}.`] : []), `${total} − ${have} = ${total - have}.`, answerLine(total - have));
};

const angleNext: Helper = (q) => {
  const pr = prompt(q);
  const n = numbersIn(pr)[0];
  if (q.parts[0] === 'Next angle' && n !== undefined) return S(card('angle-sum', 'Angles on a line add to 180°', 'Two angles side by side on a straight line make 180°.', `180 − ${show(n)} = ?`), `180 − ${show(n)} = ${sh(180 - n)}.`, answerLine(180 - n));
  if (q.parts[0] === 'Opposite angle' && n !== undefined) return S(card('angle-opposite', 'Opposite angles are equal', 'The lines cross in the middle.', `The ${show(n)}° angle and the ? angle are across from each other.`, 'Across angles are the same size. How big is the ? angle?'), `Angles across from each other are equal, so the missing angle is ${show(n)}°.`, answerLine(n));
  return null;
};

const polygons: Helper = (q) => {
  const pr = prompt(q);
  const m = /\((\d+) sides\)/.exec(pr);
  if (!m) return null;
  const n = Number(m[1]);
  if (q.parts[0] === 'Exterior angle') return S(card('polygon', 'Outside angles make a full turn', 'The outside (exterior) angles of any polygon add up to 360°.', `A regular shape has ${n} equal ones.`, `360 ÷ ${n} = ?`), `360 ÷ ${n} = ${sh(360 / n)}.`, answerLine(360 / n));
  // The question shows the plain shape; the card draws it cut up.
  if (q.parts[0] === 'Angle sum') return { ...S(card('polygon', 'Cut into triangles', 'Split the shape into triangles from one corner.',
    `${n === 8 || n === 11 ? 'An' : 'A'} ${n}-sided shape makes ${n} − 2 = ${n - 2} triangles.`, `Each triangle has 180°: ${n - 2} × 180 = ?`), `${n - 2} × 180 = ${(n - 2) * 180}.`, answerLine((n - 2) * 180)), material: { kind: 'picture', picture: { kind: 'figure', figure: { kind: 'polygon', sides: n, cut: true } } } };
  return null;
};

// ---------------------------------------------------------------- compass and coordinates

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

const compass: Helper = (q) => {
  const p = q.parts;
  const pr = prompt(q);
  if (p.length === 5 && p[1] === 'to' && p[3] === '=' && p[4] === '?°' && DIRS.includes(p[0]) && DIRS.includes(p[2])) {
    const i = DIRS.indexOf(p[0]);
    const path: string[] = [p[0]];
    for (let k = 1; k <= 8 && path[path.length - 1] !== p[2]; k++) path.push(DIRS[(i + k) % 8]);
    // Straight across is a half turn: no need to count eight 45° steps.
    if (path.length === 5) return { ...S(card('compass', 'Half a turn', 'A full turn is 360°.', `${p[0]} to ${p[2]} is straight across the compass: half a turn.`, 'Half of 360 = ?'), 'Half of 360 = 180.', answerLine(180)), material: { kind: 'turn', points: DIRS, start: i, steps: 4 } };
    return { ...S(card('compass', 'Count the 45° steps', 'Compass points in order, clockwise (the way clock hands go): N, NE, E, SE, S, SW, W, NW. Each step is 45°.',
      `Go clockwise from ${p[0]}: ${path.join(' → ')}.`, 'How many steps is that?', 'Steps × 45 = ?'), `${p[0]} to ${p[2]} is ${path.length - 1} ${plural(path.length - 1, 'step', 'steps')}.`, `${path.length - 1} × 45 = ${(path.length - 1) * 45}.`, answerLine((path.length - 1) * 45)), material: { kind: 'turn', points: DIRS, start: i, steps: path.length - 1 } };
  }
  if (p.length === 5 && p[1] === 'is' && p[2] === '?°' && DIRS.includes(p[0]) && /from north/.test(pr)) {
    const i = DIRS.indexOf(p[0]);
    if (i % 2 === 0) {
      return S(card('compass', 'Quarter turns', 'Going clockwise from N, the next points are E, S, W. Each is one more quarter turn, and 4 quarter turns make a full turn of 360°.',
        `How many quarter turns from N to ${p[0]}?`, 'One quarter turn is 360 ÷ 4 = ?°', 'Quarter turns × degrees in one = ?'),
      `N to ${p[0]} is ${i / 2} quarter ${plural(i / 2, 'turn', 'turns')}, and one quarter turn is 360 ÷ 4 = 90°.`, `${i / 2} × 90 = ${i * 45}.`, answerLine(i * 45));
    }
    const base = 'Clockwise from N: E is 90°, S is 180°, W is 270°, and N is 360° after a full turn.';
    const lo = DIRS[i - 1], hi = DIRS[(i + 1) % 8];
    return S(card('compass', 'Halfway between', base, `${p[0]} is halfway between ${lo} and ${hi}.`, `Halfway between ${i === 7 ? 270 : (i - 1) * 45}° and ${i === 7 ? 360 : (i + 1) * 45}° is ?`),
      `Halfway between ${i === 7 ? 270 : (i - 1) * 45}° and ${i === 7 ? 360 : (i + 1) * 45}° is ${i * 45}°.`, answerLine(i * 45));
  }
  return null;
};

const compassTurn: Helper = (q) => {
  if (!/Which way are you (now facing|facing now)/.test(prompt(q))) return null;
  const t = q.parts.join(' ');
  const face = /(?:Face|You face) (north|east|south|west)/i.exec(t);
  if (!face) return null;
  const anti = /anticlockwise/.test(t);
  const k = /half turn/.test(t) ? 2 : (/(\d+) quarter/.exec(t) ? Number(/(\d+) quarter/.exec(t)![1]) : /quarter/.test(t) ? 1 : 0);
  if (!k) return null;
  const k3 = k === 3;
  // Where the turn ends up: the points in clockwise order, k steps from the start.
  const ring = ['north', 'east', 'south', 'west'];
  const start = ring.indexOf(face[1].toLowerCase());
  const route = Array.from({ length: k + 1 }, (_, j) => ring[(((start + (anti ? -j : j)) % 4) + 4) % 4]);
  const endAt = route[k];
  const way = `${face[1].toLowerCase()} → ${route.slice(1).join(' → ')}`;
  const turn = (c: HelpCard): HelpCard => ({ ...c, material: { kind: 'turn', points: ring, start, steps: anti ? -k : k, hideEnd: true } });
  if (k === 2) {
    return turn(S(card('compass', 'Half turn: the other way round', 'A half turn means you face the other way. Clockwise or anticlockwise, you end up in the same place.', `Look at the compass. Put a finger on ${face[1]} and go straight across the middle to the other side.`, 'Which point do you reach? ?'),
      `A half turn is 2 quarter turns: ${way}.`, answerLine(endAt)));
  }
  if (k3) {
    const other = anti ? 'clockwise' : 'anticlockwise';
    return turn(S(card('compass', '3 turns is 1 turn the other way',
      `Going ${other}: ${anti ? 'north → east → south → west → north' : 'north → west → south → east → north'}.`,
      `3 quarter turns ${anti ? 'anticlockwise' : 'clockwise'} is the same as 1 quarter turn ${other}.`,
      `Start at ${face[1]} and take 1 step ${other}: ?`), `3 quarter turns ${anti ? 'anticlockwise' : 'clockwise'}: ${way}.`, answerLine(endAt)));
  }
  // The order starts where you face (James, 5 Dec 2026), with the turn drawn on a clock.
  const order = Array.from({ length: 5 }, (_, j) => ring[(((start + (anti ? -j : j)) % 4) + 4) % 4]).join(' → ');
  const turnStep = /half/.test(t) ? 'A half turn is 2 quarter turns, so 2 steps.' : k === 1 ? 'A quarter turn is 1 step to the next point.' : `${k} quarter turns is ${k} steps.`;
  return turn(S(card('compass', 'Step round the compass', `Going ${anti ? 'anticlockwise (the other way to clock hands)' : 'clockwise (the way clock hands go)'}: ${order}.`, turnStep, `Start at ${face[1]} and take ${k} ${plural(k, 'step', 'steps')}: ?`), `${k} ${plural(k, 'step', 'steps')} ${anti ? 'anticlockwise' : 'clockwise'}: ${way}.`, answerLine(endAt)));
};

const coord: Helper = (q) => {
  const pr = prompt(q);
  // One point on a grid: read its x value (across) or y value (up) (James, 26 Nov 2026).
  const value = /^What is the (x|y) value of the point\?/.exec(pr);
  if (value) {
    const pt = (q.figure as { points?: { x: number; y: number }[] } | undefined)?.points?.[0];
    const at = pt && typeof pt.x === 'number' && typeof pt.y === 'number' ? pt : null;
    const lines = (v: 'x' | 'y') => (at ? [`The point is at (${at.x}, ${at.y}), so ${v} = ${at[v]}.`, answerLine(at[v])] : null);
    const made = value[1] === 'x'
      ? card('coord', 'Read across', 'A point is (across, up). x is how far across.', 'Put your finger on the point and slide straight down to the bottom line (the x-axis).', 'Read the number there: x = ?')
      : card('coord', 'Read up', 'A point is (across, up). y is how far up.', 'Put your finger on the point and slide straight across to the side line (the y-axis).', 'Read the number there: y = ?');
    const l = lines(value[1] as 'x' | 'y');
    return l ? S(made, ...l) : made;
  }
  const ax = /(x|y)-axis/.exec(pr);
  if (ax) {
    const labels = q.choiceLabels ?? [];
    const hits = labels.filter((c) => (ax[1] === 'y' ? /^\(0,/ : /,\s*0\)$/).test(c));
    const made = ax[1] === 'y'
      ? card('coord', 'On the y-axis, x is 0', 'A point is (across, up). The y-axis is the line going up, so you have not moved across at all.', 'That means the first number is 0.', 'Which point has 0 as its first number? ?')
      : card('coord', 'On the x-axis, y is 0', 'A point is (across, up). The x-axis is the line going across, so you have not moved up at all.', 'That means the second number is 0.', 'Which point has 0 as its second number? ?');
    return hits.length === 1 ? S(made, `A point on the ${ax[1]}-axis has ${ax[1] === 'y' ? '0 as its first number' : '0 as its second number'}: ${hits[0]}.`, answerLine(hits[0])) : made;
  }
  const move = /^Move (\d+) (left|right|up|down)\.?$/.exec(q.parts[1] ?? '');
  const start = /^Start at \((\d+), (\d+)\)\.?$/.exec(q.parts[0] ?? '');
  if (!move || !start) return null;
  const n = Number(move[1]);
  const horiz = move[2] === 'left' || move[2] === 'right';
  const v = Number(start[horiz ? 1 : 2]);
  const plus = move[2] === 'right' || move[2] === 'up';
  const moved = plus ? v + n : v - n;
  return S(card('coord', `Moving ${move[2]} changes ${horiz ? 'x' : 'y'}`,
    `A point is (across, up): the first number is x, the second is y.`,
    `Moving ${move[2]} changes the ${horiz ? 'first' : 'second'} number. ${plus ? 'Right and up add.' : 'Left and down take away.'}`,
    `${v} ${plus ? '+' : '−'} ${n} = ?`), `${v} ${plus ? '+' : '−'} ${n} = ${moved}.`, answerLine(moved));
};

// ---------------------------------------------------------------- averages

const nums = (q: HelpQuestion): number[] | null => {
  const m = /^The numbers (.+)$/.exec(prompt(q));
  if (!m) return null;
  const v = m[1].split(',').map((s) => num(s.trim()));
  return v.length && v.every((x) => x !== null) ? (v as number[]) : null;
};

const averages: Helper = (q) => {
  const v = nums(q);
  const what = q.parts[0];
  if (!v || q.parts[1] !== '=' || q.parts[2] !== '?') return null;
  if (what === 'Mean') {
    const total = v.reduce((a, b) => a + b, 0);
    return S(card('mean', 'Add up, then share out', 'The mean is the fair share: how much each tower would be if they were all the same height.', `Add all the numbers: ${v.map(show).join(' + ')} = ${show(total)}.`, `Share between ${v.length}: ${show(total)} ÷ ${v.length} = ?`), `${show(total)} ÷ ${v.length} = ${sh(total / v.length)}.`, answerLine(total / v.length));
  }
  if (what === 'Range') {
    return S(card('range', 'Biggest minus smallest', 'The range tells how spread out the numbers are.', `The biggest is ${show(Math.max(...v))} and the smallest is ${show(Math.min(...v))}.`, `${show(Math.max(...v))} − ${show(Math.min(...v))} = ?`), `${show(Math.max(...v))} − ${show(Math.min(...v))} = ${sh(Math.max(...v) - Math.min(...v))}.`, answerLine(Math.max(...v) - Math.min(...v)));
  }
  if (what === 'Mode') {
    const counts = [...new Set(v)].map((x) => [x, v.filter((y) => y === x).length] as const);
    const top = counts.reduce((a, b) => (b[1] > a[1] ? b : a));
    return S(card('mode', 'The one that shows up most', 'The mode is the number that appears the most times.', `Count each number: ${[...new Set(v)].map((x) => `${show(x)} → ?`).join(', ')}.`, 'Which number has the biggest count? ?'),
      `Counts: ${counts.map(([x, c]) => `${show(x)} → ${c}`).join(', ')}.`, `${show(top[0])} shows up the most, ${top[1]} times.`, answerLine(top[0]));
  }
  if (what === 'Median') {
    const sorted = [...v].sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    const median = v.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    return v.length % 2
      ? S(card('median', 'The middle number', `Put ${v.map(show).join(', ')} in order, smallest to biggest.`, v.length === 3 ? 'Cross off the biggest and the smallest.' : 'Cross off the biggest and the smallest. Do it again.', 'Which number is left in the middle? ?'),
        `In order: ${sorted.map(show).join(', ')}.`, `The middle number is ${show(median)}.`, answerLine(median))
      : S(card('median', 'Halfway between the middle two', 'Write the numbers in order, smallest to biggest.', 'Cross off the biggest and smallest until two are left in the middle.', 'Add those two, then halve: ?'),
        `In order: ${sorted.map(show).join(', ')}.`, `The middle two are ${show(sorted[mid - 1])} and ${show(sorted[mid])}. ${show(sorted[mid - 1])} + ${show(sorted[mid])} = ${sh(sorted[mid - 1] + sorted[mid])}, and half of that is ${sh(median)}.`, answerLine(median));
  }
  return null;
};

// ---------------------------------------------------------------- chance

/** The faces of a dice a phrase fits: "even number", "number less than 6", "7". Null for a phrase this does not know. */
const diceFaces = (what: string): number[] | null => {
  const faces = [1, 2, 3, 4, 5, 6];
  const cmp = /^(?:number )?(less than|more than) (\d+)$/.exec(what);
  if (what === 'even number') return faces.filter((f) => f % 2 === 0);
  if (what === 'odd number') return faces.filter((f) => f % 2 === 1);
  if (cmp) return faces.filter((f) => (cmp[1] === 'less than' ? f < Number(cmp[2]) : f > Number(cmp[2])));
  if (/^\d+$/.test(what)) return faces.filter((f) => f === Number(what));
  return null;
};
/** The chance word for `hits` outcomes out of `of`. */
const chanceWord = (hits: number, of: number) => (hits === 0 ? 'impossible' : hits === of ? 'certain' : hits * 2 === of ? 'even chance' : hits * 2 < of ? 'unlikely' : 'likely');
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

const chance: Helper = (q) => {
  const pr = prompt(q);
  const t = q.parts[0] ?? '';
  const WORDS_LINE = 'About half is even chance. A few is unlikely. Most is likely.';
  if (/How likely is it/.test(pr)) {
    const dice = /^Rolling an? (.+) on a dice$/i.exec(t);
    if (dice || /dice/i.test(t)) {
      const made = card('chance', 'Count the faces that fit', 'A dice has 6 faces: 1, 2, 3, 4, 5, 6.', `How many faces fit "${t.replace(/ on a dice$/, '').toLowerCase()}"? Out of 6.`,
        'None is impossible. All is certain.', `${WORDS_LINE} Which word fits? ?`);
      const faces = dice ? diceFaces(dice[1]) : null;
      if (!faces) return made;
      const n = faces.length, word = chanceWord(n, 6);
      const why = word === 'impossible' ? 'No face fits, so it can never happen.' : word === 'certain' ? 'All 6 faces fit, so it always happens.'
        : word === 'even chance' ? '3 out of 6 is exactly half.' : word === 'unlikely' ? `${n} out of 6 is only a few.` : `${n} out of 6 is most of them.`;
      return S(made, n ? `Faces that fit: ${faces.join(', ')}. That is ${n} out of 6.` : 'Faces that fit: none. That is 0 out of 6.', `${why} So it is ${word}.`, answerLine(word));
    }
    // Things that always come in the same order (days, seasons, months): they ALWAYS happen.
    const seq = /^(.+) coming after (.+)$/i.exec(t);
    if (seq) {
      const [, next, before] = seq;
      const low = before.toLowerCase();
      const order = DAYS.includes(low) ? 'The days of the week always go in the same order: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, then Monday again.'
        : SEASONS.includes(low) ? 'The seasons always go in the same order: spring, summer, autumn, winter, then spring again.'
        : MONTHS.includes(low) ? 'The months always go in the same order: January to December, then January again.'
        : 'Things that go in a set order always come in that order.';
      const name = (x: string) => (SEASONS.includes(x.toLowerCase()) ? x.toLowerCase() : x);
      const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
      return S(card('chance', 'Does it ALWAYS happen?', order, `Does "${t}" ALWAYS happen, every single time? Think of the order above.`,
        'If it never happens the word is impossible. If it always happens the word is certain. Which word fits? ?'),
      `${cap(name(before))} is always followed by ${name(next)}, every single time.`, 'It ALWAYS happens, so it is certain.', answerLine('certain'));
    }
    if (/coin/i.test(t)) {
      const side = /landing (\w+)/.exec(t)?.[1];
      return S(card('chance', 'Count the ways', 'A coin has 2 sides: heads and tails.', side ? `How many of them are ${side}? Out of 2.` : 'How many of them fit? Out of 2.',
        'None is impossible. All is certain.', `${WORDS_LINE} Which word fits? ?`),
      `A coin has 2 sides, heads and tails. ${side ? `1 of them is ${side}` : '1 of them fits'}, so it is 1 out of 2.`, '1 out of 2 is exactly half, so it is an even chance.', answerLine('even chance'));
    }
    return card('chance', 'How sure are we?', 'Think about how many ways it can happen, and whether it ALWAYS happens.', 'None is impossible. All is certain.', `${WORDS_LINE} Which word fits? ?`);
  }
  if (/Which number fits/.test(pr)) {
    const w = t.replace(/ (means|is a chance of).*$/, '').toLowerCase();
    const near = w === 'likely' ? ['On the line, 0 is impossible, 0.5 is even chance and 1 is certain.', 'Likely is on the right side, between 0.5 and 1.', 'Which choice is between 0.5 and 1? ?']
      : w === 'unlikely' ? ['On the line, 0 is impossible, 0.5 is even chance and 1 is certain.', 'Unlikely is on the left side, between 0 and 0.5.', 'Which choice is between 0 and 0.5? ?']
      : w === 'even chance' ? ['The line runs from 0 at the left end to 1 at the right end.', 'Even chance is exactly halfway along the line.', 'Which choice sits there? ?']
      : ['The line runs from 0 at the left end to 1 at the right end.', `${w === 'impossible' ? 'Impossible means it can never happen' : 'Certain means it always happens'}. Which end of the line is that?`, 'Which choice sits there? ?'];
    const labels = q.choiceLabels ?? q.choices?.map((c) => show(c)) ?? [];
    const fits = labels.filter((l) => { const v = Number(l); return w === 'impossible' ? v === 0 : w === 'certain' ? v === 1 : w === 'even chance' ? v === 0.5 : w === 'likely' ? v > 0.5 && v < 1 : v > 0 && v < 0.5; });
    const made = card('chance', `${w.charAt(0).toUpperCase()}${w.slice(1)} is a chance of ?`, ...near);
    const range = w === 'impossible' ? 'is 0' : w === 'certain' ? 'is 1' : w === 'even chance' ? 'is 0.5, halfway' : w === 'likely' ? 'is between 0.5 and 1' : 'is between 0 and 0.5';
    return fits.length === 1 ? S(made, `On the line from 0 to 1, ${w} ${range}.`, answerLine(fits[0])) : made;
  }
  if (/Which chance word fits/.test(pr)) {
    const v = /^A chance of ([\d.]+)/.exec(t)?.[1];
    const word = v === undefined ? '' : Number(v) === 0 ? 'impossible' : Number(v) === 1 ? 'certain' : Number(v) === 0.5 ? 'even chance' : Number(v) < 0.5 ? 'unlikely' : 'likely';
    if (v === '1') return S(card('chance', 'Find 1 on the line', '0 is impossible: it can never happen.', '1 is at the other end of the line.', 'What word do we use for something that is sure to happen? ?'), 'A chance of 1 is the very top of the line: it always happens.', answerLine(word));
    if (v === '0') return S(card('chance', 'Find 0 on the line', '1 is certain: it always happens.', '0 is at the other end of the line.', 'What word do we use for something that can never happen? ?'), 'A chance of 0 is the very start of the line: it can never happen.', answerLine(word));
    if (v === '0.5') return S(card('chance', 'Find 0.5 on the line', 'The line runs from 0 to 1.', 'Is 0.5 close to an end, or halfway?', 'Which word is that? ?'), '0.5 is exactly halfway along the line from 0 to 1.', answerLine(word));
    if (v) return S(card('chance', 'Find it on the line', 'On the line, 0 is impossible and 1 is certain.', `${v} is close to ${Number(v) < 0.5 ? '0' : '1'} but not at ${Number(v) < 0.5 ? '0' : '1'}.`, 'Which word fits? ?'), `${v} is ${Number(v) < 0.5 ? 'close to 0 but not at 0' : 'close to 1 but not at 1'}.`, answerLine(word));
  }
  return null;
};

const probability: Helper = (q) => {
  const pr = prompt(q);
  const t = q.parts[0] ?? '';
  if (q.parts[1] !== '=' || q.parts.length < 3) return null;
  if (/^Chance of (no|not) /.test(t)) {
    const given = /is ([\d.]+\/\d+|[\d.]+)\s*$/.exec(pr);
    if (given && !/dice/i.test(pr)) {
      const v = given[1];
      if (v.includes('/')) {
        const [nn, d] = v.split('/').map(Number);
        const label = `${d - nn}/${d}`;
        return S(card('chance', 'It happens or it does not: they make 1', 'The chances of "happens" and "does not happen" add to 1, a whole.', `1 is the same as ${d}/${d}.`, `${d}/${d} − ${v} = ?`),
          `${d}/${d} − ${v} = ${label}.`, answerLine((q.choiceLabels ?? []).includes(label) ? label : fracLabel(d - nn, d)));
      }
      return S(card('chance', 'It happens or it does not: they make 1', 'The chances of "happens" and "does not happen" add to 1, a whole.', `1 − ${v} = ?`), `1 − ${v} = ${sh(1 - Number(v))}.`, answerLine(1 - Number(v)));
    }
  }
  if (/dice/i.test(pr)) {
    const keep = /^Chance of (.+)$/.exec(t);
    if (!keep) return null;
    const made = card('chance', 'Faces that fit, out of 6', 'A fair dice has 6 faces, all equally likely: 1, 2, 3, 4, 5, 6.', `Which faces are "${keep[1]}"? Count them.`, 'That many faces out of 6: ?/6');
    const cmp = /^(not a|more than|less than) (\d)$/.exec(keep[1]);
    if (!cmp) return made;
    const nn = Number(cmp[2]);
    const faces = [1, 2, 3, 4, 5, 6].filter((f) => (cmp[1] === 'not a' ? f !== nn : cmp[1] === 'more than' ? f > nn : f < nn));
    const k = faces.length;
    const label = fracLabel(k, 6);
    return S(made, `Faces that fit: ${faces.join(', ')}. That is ${k} out of 6, so ${k}/6.`, ...(label !== `${k}/6` ? [`${k}/6 = ${label} in simplest form.`] : []), answerLine(label));
  }
  const bag = /(\d+) (\w+) and (\d+) (\w+)/.exec(pr);
  if (bag && /^Chance of /.test(t)) {
    const total = Number(bag[1]) + Number(bag[3]);
    const colour = t.replace(/^Chance of /, '');
    const want = colour === bag[2] ? Number(bag[1]) : Number(bag[3]);
    return S(card('chance', 'Wanted over all', 'The chance is a fraction: the ones you want, over all the ones there are.',
      `Count all the counters: ${bag[1]} + ${bag[3]} = ${total}. That is the bottom number.`, `The top is the number of ${colour} counters. Chance = ?/${total}`),
    `There are ${total} counters and ${want} of them are ${colour}.`, `The chance of ${colour} is ${want}/${total}.`, answerLine(fracLabel(want, total)));
  }
  const spin = /(\d+) equal parts\. (\d+) are (\w+)/.exec(pr);
  if (spin && /^Chance of /.test(t)) {
    const colour = t.replace(/^Chance of /, '');
    const all = Number(spin[1]);
    const want = colour === spin[3] ? Number(spin[2]) : all - Number(spin[2]);
    return S(card('chance', 'Wanted over all', 'The chance is a fraction: the ones you want, over all the parts.',
      `All the parts are the bottom number: ${spin[1]}.`, `The top is how many parts are ${spin[3]}. Chance = ?/${spin[1]}`),
    `There are ${all} equal parts and ${want} of them are ${colour}.`, `The chance of ${colour} is ${want}/${all}.`, answerLine(fracLabel(want, all)));
  }
  return null;
};

const percentOf: Helper = (q) => {
  const m = /^(\d+) in (\d+)$/.exec(q.parts[0] ?? '');
  if (!m || q.parts[1] !== '=' || q.parts[3] !== '%') return null;
  const a = Number(m[1]), d = Number(m[2]);
  const pc = (a * 100) / d;
  if (100 % d === 0 && a === 1) return S(card('percent', 'Make it out of 100', 'Per cent means "out of 100".', `1 in ${d} means 1 share out of ${d} equal shares.`, `Share 100 into ${d} equal parts: 100 ÷ ${d} = ?`), `100 ÷ ${d} = ${sh(pc)}, so 1 in ${d} is ${sh(pc)}%.`, answerLine(pc));
  if (100 % d === 0) return S(card('percent', 'Make it out of 100', 'Per cent means "out of 100".', `Out of ${d} to out of 100: ${d} × ${100 / d} = 100.`, `Do the same to the top: ${a} × ${100 / d} = ?`), `${a} × ${100 / d} = ${sh(pc)}, so ${a} in ${d} is ${sh(pc)}%.`, answerLine(pc));
  return S(card('percent', 'Divide, then times 100', 'Per cent means "out of 100".', `Find 1 share: 100 ÷ ${d} = ${show(100 / d)}.`, `${a} × ${show(100 / d)} = ?`), `${a} × ${show(100 / d)} = ${sh(pc)}, so ${a} in ${d} is ${sh(pc)}%.`, answerLine(pc));
};


// ---------------------------------------------------------------- Year 4: days and weeks, mixed units, turns, shape names, clock minutes, past and to
// (docs/plans/ladder-y4/PLAN.md). Each reads only the Year 4 question shape it is for, so the Year 5 and 6 cards are untouched.

const TIME_UNIT = '(week|weeks|day|days|hour|hours|minute|minutes|second|seconds)';
const lots = (per: number, n: number) => Array(n).fill(per).join(' + ');

const daysAndWeeks: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || p[1] !== '=' || p[2] !== '?') return null;
  const m = new RegExp(`^(\\d+) ${TIME_UNIT}$`).exec(p[0]);
  if (!m) return null;
  const n = Number(m[1]);
  const from = m[2].replace(/s$/, '');
  const to = p[3];
  if (from === 'week' && to === 'days') {
    if (n === 1) return S(card('time', 'Count the days', 'Think of the days of the week.', 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.', 'How many days did you count? ?'), 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday is 7 days.', answerLine(7));
    return S(card('time', 'Lots of 7 days', 'A week has 7 days.', `${n} weeks is ${n} lots of 7 days.`, `${lots(7, n)} = ?`), `${lots(7, n)} = ${n * 7}.`, answerLine(n * 7));
  }
  if (from === 'day' && to === 'hours') {
    if (n === 1) return S(card('time', 'Twice round the clock', 'A day goes from midnight to midnight.', 'The short hand goes round the clock twice in one day, and once round is 12 hours.', '12 + 12 = ?'), '12 + 12 = 24.', answerLine(24));
    return S(card('time', 'Lots of 24 hours', 'The short hand goes round the clock twice in one day: 12 hours, then 12 more.', `${n} days is ${n} lots of 24 hours.`, `${lots(24, n)} = ?`), `${lots(24, n)} = ${n * 24}.`, answerLine(n * 24));
  }
  if (from === 'hour' && to === 'days') {
    return S(card('time', 'Count in days', 'The short hand goes round the clock twice in one day: 12 hours, then 12 more.', 'Count in days: 24 hours, 48 hours, 72 hours. Each count is one more day.', `Which count do you reach at ${n} hours? ?`), `Count in 24s up to ${n}: ${Array.from({ length: Math.max(1, Math.round(n / 24)) }, (_, i) => (i + 1) * 24).join(', ')}. That is ${sh(n / 24)} ${plural(n / 24, 'day', 'days')}.`, answerLine(n / 24));
  }
  if (from === 'minute' && to === 'seconds') {
    if (n === 1) return S(card('time', 'Once round the clock', 'The second hand goes once all the way round the clock in 1 minute.', 'It passes 60 little marks on the way.', 'How many seconds is 1 minute? ?'), '1 minute is 60 seconds.', answerLine(60));
    return S(card('time', 'Lots of 60 seconds', 'The second hand goes once round the clock in 1 minute, which is 60 seconds.', `${n} minutes is ${n} lots of 60 seconds.`, `${lots(60, n)} = ?`), `${lots(60, n)} = ${n * 60}.`, answerLine(n * 60));
  }
  if (from === 'second' && to === 'minutes') {
    return S(card('time', 'Count in minutes', '1 minute is 60 seconds: the second hand goes once round the clock.', 'Count in minutes: 60 seconds, 120 seconds, 180 seconds. Each count is one more minute.', `Which count do you reach at ${n} seconds? ?`), `Count in 60s up to ${n}: ${Array.from({ length: Math.max(1, Math.round(n / 60)) }, (_, i) => (i + 1) * 60).join(', ')}. That is ${sh(n / 60)} ${plural(n / 60, 'minute', 'minutes')}.`, answerLine(n / 60));
  }
  return null;
};

const MIXED_UNITS: Record<string, [string, number]> = { m: ['cm', 100], L: ['mL', 1000], kg: ['g', 1000] };

const mixedUnits: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || p[1] !== '=' || p[2] !== '?') return null;
  const m = /^(\d+) (m|L|kg) (\d+) (cm|mL|g)$/.exec(p[0]);
  if (!m || p[3] !== m[4] || MIXED_UNITS[m[2]]?.[0] !== m[4]) return null;
  const [n, big, left, small] = [Number(m[1]), m[2], Number(m[3]), m[4]];
  const per = MIXED_UNITS[big][1];
  const all = n * per + left;
  if (n === 1) return S(card('units', 'Big part, then the rest', `1 ${big} is ${show(per)} ${small}.`, `Now add the ${show(left)} ${small} that are left over.`, `${show(per)} + ${show(left)} = ?`), `${show(per)} + ${show(left)} = ${show(all)}.`, answerLine(all));
  return S(card('units', 'Change the big part, then add', `1 ${big} is ${show(per)} ${small}.`, `${n} ${big} is ${n} lots of ${show(per)} ${small}: ${n} × ${show(per)} = ${show(n * per)} ${small}.`, `Add the ${show(left)} ${small} that are left over: ${show(n * per)} + ${show(left)} = ?`), `${show(n * per)} + ${show(left)} = ${show(all)}.`, answerLine(all));
};

const turnDegrees: Helper = (q) => {
  const p = q.parts;
  const m = /^A (quarter|half|three-quarter|whole) turn$/.exec(p[0] ?? '');
  if (!m || p[1] !== 'is' || p[2] !== '?°') return null;
  const clock = 'Look at the minute hand of the clock. Once all the way round is a whole turn and takes 60 minutes.';
  const onClock = (c: HelpCard): HelpCard => ({ ...c, material: { kind: 'turn', points: ['12', '3', '6', '9'], start: 0, steps: { quarter: 1, half: 2, 'three-quarter': 3, whole: 4 }[m[1] as 'quarter'] } });
  if (m[1] === 'quarter') return onClock(S(card('turns', 'A clock hand turning', clock, 'A quarter turn takes the hand from the 12 to the 3: 15 minutes, a quarter of the way round.', 'Four quarter turns make a whole turn of 360°. 360 ÷ 4 = ?'), '360 ÷ 4 = 90.', answerLine(90)));
  if (m[1] === 'half') return onClock(S(card('turns', 'A clock hand turning', clock, 'A half turn takes the hand from the 12 to the 6: 30 minutes, halfway round.', 'A whole turn is 360°. Half of 360 = ?'), 'Half of 360 = 180.', answerLine(180)));
  if (m[1] === 'three-quarter') return onClock(S(card('turns', 'A clock hand turning', clock, 'A three-quarter turn takes the hand from the 12 to the 9: 45 minutes.', 'A quarter turn is a square corner, 90°. Three of them: 90 + 90 + 90 = ?'), '90 + 90 + 90 = 270.', answerLine(270)));
  return onClock(S(card('turns', 'A clock hand turning', clock, 'A whole turn takes the hand all the way round, back to the 12.', 'It is 4 quarter turns, and a quarter turn is 90°: 90 + 90 + 90 + 90 = ?'), '90 + 90 + 90 + 90 = 360.', answerLine(360)));
};

const turnName: Helper = (q) => {
  const p = q.parts;
  const m = /^(\d+)°$/.exec(p[0] ?? '');
  if (!m || p[1] !== 'is a' || p[2] !== '?' || p[3] !== 'turn') return null;
  const d = Number(m[1]);
  const count = Array.from({ length: d / 90 }, (_, i) => 90 * (i + 1)).join(', ');
  const name = ['quarter', 'half', 'three-quarter', 'whole'][d / 90 - 1];
  return { ...S(card('turns', 'Count the quarter turns',
    'Look at the minute hand of the clock. A quarter turn is a square corner, 90°.',
    `Count in 90s up to ${d}: ${count}.`,
    'One quarter turn is a quarter, two is a half, three is a three-quarter, and four is a whole turn. Which name fits? ?'),
  `Counting in 90s: ${count}. That is ${d / 90} quarter ${plural(d / 90, 'turn', 'turns')}.`, `${d / 90} quarter ${plural(d / 90, 'turn', 'turns')} is a ${name} turn.`, answerLine(name)), material: { kind: 'turn', points: ['12', '3', '6', '9'], start: 0, steps: d / 90 } };
};

/** The number clue at the start of each shape name, as a question the pupil already knows the answer to. */
const NAME_CLUE: Record<string, [string, string]> = {
  triangle: ['Triangle starts with tri, like tricycle.', 'How many wheels has a tricycle? ?'],
  quadrilateral: ['Quadrilateral starts with quad, like a quad bike.', 'How many wheels has a quad bike? ?'],
  pentagon: ['Pentagon starts with penta, like the pentathlon sport.', 'Penta means the same number as the fingers on one hand. How many fingers? ?'],
  hexagon: ['Hexagon starts with hexa, like hexapod, which means an insect.', 'How many legs has an insect? ?'],
  heptagon: ['The shapes go in order: hexagon has 6 sides, heptagon comes next, then octagon has 8 sides.', 'Which number is between 6 and 8? ?'],
  octagon: ['Octagon starts with oct, like octopus.', 'How many arms has an octopus? ?'],
  nonagon: ['The shapes go in order: octagon has 8 sides, nonagon comes next, then decagon has 10 sides.', 'Which number is between 8 and 10? ?'],
  decagon: ['Decagon starts with deca, like decade.', 'How many years in a decade? ?'],
  dodecagon: ['Dodecagon starts with dodeca, like dozen.', 'How many eggs in a dozen? ?'],
};

const SIDE_COUNT: Record<string, number> = { ...SIDES, quadrilateral: 4 };

const polySides: Helper = (q) => {
  const p = q.parts;
  const m = /^An? (\w+)$/.exec(p[0] ?? '');
  if (!m || p[1] !== 'has' || p[2] !== '?' || p[3] !== 'sides' || !NAME_CLUE[m[1]]) return null;
  const [clue, ask] = NAME_CLUE[m[1]];
  const count = SIDE_COUNT[m[1]];
  return S(card('polygon-name', 'The name is a number clue', "The start of a shape's name is a clue for how many sides it has.", clue, ask), clue, `So ${/^[aeiou]/.test(m[1]) ? 'an' : 'a'} ${m[1]} has ${count} sides.`, answerLine(count));
};

const polyName: Helper = (q) => {
  const m = /^A shape with (\d+) sides$/.exec(q.parts[0] ?? '');
  if (!m || q.parts[1] !== 'is a' || q.parts[2] !== '?') return null;
  const name = Object.keys(SIDE_COUNT).find((k) => k !== 'square' && SIDE_COUNT[k] === Number(m[1]));
  const clue = { triangle: 'tri', quadrilateral: 'quad', pentagon: 'penta', hexagon: 'hexa', heptagon: 'hepta', octagon: 'oct', nonagon: 'nona', decagon: 'deca', dodecagon: 'dodeca' }[name ?? ''];
  const made = card('polygon-name', 'Name clues',
    "The start of a shape's name is a number clue.",
    'tri 3 (tricycle), quad 4 (quad bike), penta 5, hexa 6, hepta 7, oct 8 (octopus), nona 9, deca 10 (decade), dodeca 12 (dozen).',
    `Which name starts with the clue for ${m[1]}? ?`);
  return name ? S(made, `The clue for ${m[1]} is ${clue}, so the name starts with ${clue}.`, answerLine(name)) : made;
};

const clockMinute: Helper = (q) => {
  const a = /^Short hand between (\d+) and (\d+),$/.exec(q.parts[0] ?? '');
  const b = /^long hand (\d+) marks? past the (\d+):$/.exec(q.parts[1] ?? '');
  if (!a || !b) return null;
  const [h, next, marks, number] = [Number(a[1]), Number(a[2]), Number(b[1]), Number(b[2])];
  const five = (number % 12) * 5;
  const total = five + marks;
  const time = `${h}:${pad2(total)}`;
  return S(card('clock', 'Hour, then minutes',
    `The short hand shows the hour. It is between ${h} and ${next}, so it has passed ${h} but not got to ${next}: the hour is ${h}.`,
    number === 12 ? 'The long hand is just past the 12, which is 0 minutes. Each little mark after it is 1 minute.' : `The long hand has passed the ${number}. Each number is 5 minutes. Count in 5s round to the ${number}: ${[...fives(number - 1), '?'].join(', ')}`,
    `Add the ${marks} little ${plural(marks, 'mark', 'marks')} to that count, then write the time: ${h}:?`),
  number === 12 ? `The ${marks} little ${plural(marks, 'mark', 'marks')} after the 12 are ${marks} ${plural(marks, 'minute', 'minutes')}.` : `Counting in 5s to the ${number} gives ${five} minutes. ${five} + ${marks} = ${total} minutes.`, `The hour is ${h}, so the time is ${time}.`, answerLine(time));
};

const pastToMinutes: Helper = (q) => {
  const p = q.parts;
  const t = /^(\d+):(\d\d)$/.exec(p[0] ?? '');
  const to = /^minutes to (\d+)$/.exec(p[3] ?? '');
  if (!t || !to || p[1] !== 'is' || p[2] !== '?') return null;
  const m = Number(t[2]);
  return S(card('past-to', 'Count the minutes to go',
    'Minutes PAST the hour are counted on the right half of the clock. Minutes TO the next hour are counted on the left half.',
    `At ${p[0]} the long hand is on the left half, on the ${m / 5}. The next hour is ${to[1]}.`,
    'All the way round the clock is 60 minutes. Minutes to go = 60 minus the minutes gone.',
    `60 − ${m} = ?`), `All the way round is 60 minutes, and ${m} have gone.`, `60 − ${m} = ${60 - m}.`, answerLine(60 - m));
};

const pastToQuarter: Helper = (q) => {
  const p = q.parts;
  const m = /^(Quarter to|Quarter past|Half past) (\d+)$/.exec(p[0] ?? '');
  if (!m || p[1] !== 'is' || !/^\d+:$/.test(p[2] ?? '') || p[3] !== '?') return null;
  const upTo = (k: number) => `Each number is 5 minutes. Count in 5s round to the ${k}: ${[...fives(k - 1), '?'].join(', ')}`;
  const counted = (k: number) => `Count in 5s round to the ${k}: ${fives(k).join(', ')}.`;
  if (m[1] === 'Quarter to') {
    return S(card('past-to', 'Quarter to: the left side',
      '"To" is the left half of the clock. A quarter is 15 minutes, so quarter to means 15 minutes before the next hour: the long hand is on the 9.',
      `The short hand has not got to ${m[2]} yet, so the time starts with ${p[2]}`,
      upTo(9)), counted(9), 'So the long hand is at 45 minutes.', answerLine(45));
  }
  if (m[1] === 'Quarter past') {
    return S(card('past-to', 'Quarter past: the right side',
      '"Past" is the right half of the clock. A quarter is a quarter of the way round, so the long hand is on the 3.',
      `The hour is still ${m[2]}, so the time starts with ${p[2]}`,
      upTo(3)), counted(3), 'So the long hand is at 15 minutes.', answerLine(15));
  }
  return S(card('past-to', 'Half past: halfway round',
    '"Past" is the right half of the clock. Half past means the long hand has gone halfway round: it is on the 6, at the bottom.',
    `The hour is still ${m[2]}, so the time starts with ${p[2]}`,
    upTo(6)), counted(6), 'So the long hand is at 30 minutes.', answerLine(30));
};

const pastToWords: Helper = (q) => {
  const p = q.parts;
  const m = /^(\d+) (past|to) (\d+)$/.exec(p[0] ?? '');
  if (!m || p[1] !== 'is' || p[2] !== '?') return null;
  const [mins, h] = [Number(m[1]), Number(m[3])];
  if (m[2] === 'past') {
    return S(card('past-to', 'Past: after the hour',
      '"Past" is the right half of the clock. It counts the minutes after the hour.',
      `${mins} minutes past ${h} means ${h} o'clock has gone by, and ${mins} more minutes.`,
      `Which time has the hour ${h} and ${mins} minutes after it? ?`), `${mins} minutes past ${h} is the hour ${h} with ${mins} minutes after it.`, answerLine(`${h}:${pad2(mins)}`));
  }
  const before = ((h - 2 + 12) % 12) + 1;
  return S(card('past-to', 'To: before the next hour',
    '"To" is the left half of the clock. It counts the minutes left until the next hour.',
    `${mins} minutes to ${h} means we have not got to ${h} yet, so the hour is still ${before}.`,
    `All the way round is 60 minutes, so the minutes are 60 − ${mins}. Which time starts with ${before} and has those minutes? ?`),
  `The hour is still ${before}. 60 − ${mins} = ${60 - mins} minutes.`, answerLine(`${before}:${pad2(60 - mins)}`));
};

export const MEASURE_HELPERS: Helper[] = [
  daysAndWeeks, mixedUnits, turnDegrees, turnName, polySides, polyName, clockMinute, pastToMinutes, pastToQuarter, pastToWords,
  convert, elapsed, time24, clockFace, shapes, circle, angleNames, angleIsosceles, angleSum, angleNext, polygons, compass, compassTurn,
  coord, averages, chance, probability, percentOf,
];
