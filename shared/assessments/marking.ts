/**
 * Maths Assessments stage 3 (docs/ASSESSMENTS-PLAN.md): the lenient auto-marker. Fixed rules, no AI.
 *
 * A typed box is compared with the key the way a teacher would read it: spaces or commas inside numbers, ".45" for 0.45,
 * units optional unless the key needs them (and converted: 75 mm = 7.5 cm), x and × the same, / and ÷ the same,
 * equivalent fractions only where the key accepts them, angle ranges from the key, times and durations in any common
 * form ("1 h 35 min" = "1 hour 35 minutes" = "95 minutes"), case and extra spaces ignored. A typed answer that matches one
 * of the key's known wrong answers, or a wrong multiple-choice option, records the misconception it shows.
 *
 * A part's mark comes from its boxes (James, 1 Dec 2026): every box right = Correct, some = Partly, none = Not yet, all
 * blank = Not answered; parts with 5 or more boxes: Correct with at most one wrong, Partly with half or more right.
 * Teacher-marked and paper parts are "waiting for teacher marking" until the teacher marks them, never wrong.
 */
import { modeIn, type PartRef, type Selection } from './index';
import type { PartAnswer } from './sitting';
import type { AnswerBox, Part, PartMode } from './types';

/** The scale for a part (James, 1 Dec 2026). */
export type Mark = 'correct' | 'partly' | 'not-yet' | 'not-answered';
export const MARKS: readonly Mark[] = ['correct', 'partly', 'not-yet', 'not-answered'];
export const MARK_LABEL: Record<Mark | 'waiting', string> = {
  correct: 'Correct',
  partly: 'Partly',
  'not-yet': 'Not yet',
  'not-answered': 'Not answered',
  waiting: 'Waiting for teacher marking',
};
/** The app's mark: a Mark, or 'waiting' for the teacher (teacher and paper parts, rules it can't check). */
export type AutoMark = Mark | 'waiting';

/** A misconception the pupil's answer shows. */
export interface Flag {
  box: string;
  answer: string;
  why: string;
}

export type BoxResult = 'right' | 'wrong' | 'blank' | 'unsure';

// ---------------------------------------------------------------------------------------------------------------------
// Reading answers
// ---------------------------------------------------------------------------------------------------------------------

/** Lower case, × and ÷ as one sign each, the minus sign, single spaces, no full stop at the end. */
export function tidy(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[−–—]/g, '-')
    .replace(/[*✕✖]/g, '×')
    .replace(/(\d)\s*x\s*(\d)/g, '$1×$2')
    .replace(/[∕⁄]/g, '/')
    .replace(/[“”"']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '');
}

/** A plain number from "406 250", "406,250", ".45", "$16.25", "-3". Null if it isn't one. */
export function readNumber(raw: string): number | null {
  let s = tidy(raw).replace(/^\$\s*/, '').replace(/\s*\$$/, '');
  // Spaces and commas inside a number group thousands: "406 250", "406,250".
  if (/^-?\d{1,3}([ ,]\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/[ ,]/g, '');
  s = s.replace(/^(-?)\./, '$10.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

/** A number, a fraction ("3/4", "1 1/2", "3 out of 4"), a decimal or a percentage, as its value. */
export function readValue(raw: string): number | null {
  const s = tidy(raw);
  const n = readNumber(s);
  if (n !== null) return n;
  const pct = s.match(/^(.+?)\s*(%|percent|per cent)$/);
  if (pct) {
    const v = readNumber(pct[1]);
    return v === null ? null : v / 100;
  }
  const f = readFraction(s);
  return f ? f.whole + f.num / f.den : null;
}

/** "7/8", "1 1/2", "3 out of 4", "3 in 4", "3 over 4". */
export function readFraction(raw: string): { whole: number; num: number; den: number } | null {
  const s = tidy(raw).replace(/\s*(?:out of|in|over|÷)\s*/g, '/').replace(/\s*\/\s*/g, '/');
  // Whole numbers only: "3.5/10" isn't a fraction a Year 6 key accepts (it's a known slip).
  const m = s.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
  if (!m) return null;
  const den = Number(m[3]);
  if (den === 0) return null;
  return { whole: m[1] ? Number(m[1]) : 0, num: Number(m[2]), den };
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** Units the marker can convert, to a base unit of each family. */
const UNITS: Record<string, [family: string, size: number]> = {
  mm: ['length', 0.001], millimetre: ['length', 0.001], millimetres: ['length', 0.001], millimeter: ['length', 0.001], millimeters: ['length', 0.001],
  cm: ['length', 0.01], centimetre: ['length', 0.01], centimetres: ['length', 0.01], centimeter: ['length', 0.01], centimeters: ['length', 0.01],
  m: ['length', 1], metre: ['length', 1], metres: ['length', 1], meter: ['length', 1], meters: ['length', 1],
  km: ['length', 1000], kilometre: ['length', 1000], kilometres: ['length', 1000],
  g: ['mass', 1], gram: ['mass', 1], grams: ['mass', 1], gm: ['mass', 1],
  kg: ['mass', 1000], kilogram: ['mass', 1000], kilograms: ['mass', 1000], kgs: ['mass', 1000],
  ml: ['volume', 1], millilitre: ['volume', 1], millilitres: ['volume', 1], milliliter: ['volume', 1], milliliters: ['volume', 1],
  l: ['volume', 1000], litre: ['volume', 1000], litres: ['volume', 1000], liter: ['volume', 1000], liters: ['volume', 1000],
};

/** Units that are only a label (degrees, area, volume): spelt many ways, never converted. */
function labelUnit(u: string): string | null {
  const s = u.replace(/\s+/g, ' ').trim();
  // Degrees of an angle or of temperature: the box says which, so "18 degrees" is fine for °C.
  if (/^(°|º|degrees?|deg|°c|ºc|c|degrees? c|degrees? celsius|celsius)$/.test(s)) return '°';
  if (/^(cm²|cm2|cm\^2|sq cm|square cm|square centimetres?|square centimeters?|cm squared)$/.test(s)) return 'cm²';
  if (/^(m²|m2|m\^2|sq m|square m|square metres?|square meters?|m squared)$/.test(s)) return 'm²';
  if (/^(cm³|cm3|cm\^3|cubic cm|cubic centimetres?|cubic centimeters?|cm cubed|cc)$/.test(s)) return 'cm³';
  return null;
}

/** A measure such as "7.5 cm", "1 kg 750 g", "75", "60 cm³": its value in the family's base, and the unit family given. */
export function readMeasure(raw: string, boxUnit?: string): { value: number; unit: string | null } | null {
  const s = tidy(raw)
    .replace(/(^|[^a-z])(cm|mm|km|m)\^?2\b/g, '$1$2²')
    .replace(/(^|[^a-z])(cm|mm|m)\^?3\b/g, '$1$2³');
  const scale = boxUnit && UNITS[boxUnit.toLowerCase()] ? UNITS[boxUnit.toLowerCase()][1] : 1;
  const plain = readNumber(s);
  if (plain !== null) return { value: plain * scale, unit: null };
  const pieces = [...s.matchAll(/(-?\d[\d,]*(?:\.\d+)?|-?\.\d+)\s*([^\d]*)/g)];
  if (!pieces.length || s.slice(0, pieces[0].index).trim()) return null;
  let total = 0;
  let family: string | null = null;
  let label: string | null = null;
  for (const p of pieces) {
    const n = readNumber(p[1]);
    if (n === null) return null;
    const u = p[2].replace(/\band\s*$/, '').trim();
    if (!u) {
      if (pieces.length > 1) return null;
      return { value: n * scale, unit: null };
    }
    const conv = UNITS[u];
    if (conv) {
      if (family && family !== conv[0]) return null;
      family = conv[0];
      total += n * conv[1];
      continue;
    }
    const l = labelUnit(u);
    if (!l || pieces.length > 1) return null;
    label = l;
    total = n;
  }
  return { value: total, unit: label ?? family };
}

/** The unit family or label a box is in ("length", "°", "cm²"). */
const unitOf = (unit: string | undefined) => (unit ? (UNITS[unit.toLowerCase()]?.[0] ?? labelUnit(tidy(unit))) : null);

/** Minutes from "1 h 35 min", "1 hour 35 minutes", "95 minutes", "95", "1:35", "1 hr 35". */
export function readDuration(raw: string): number | null {
  const s = tidy(raw).replace(/\band\b/g, ' ');
  const plain = readNumber(s);
  if (plain !== null) return plain;
  const clock = s.match(/^(\d+):(\d{2})$/);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const m = s.match(/^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b)?\s*(?:(\d+)\s*(?:m|min|mins|minute|minutes)?)?$/);
  if (!m || (m[1] === undefined && m[2] === undefined)) return null;
  return (m[1] ? Number(m[1]) * 60 : 0) + (m[2] ? Number(m[2]) : 0);
}

/** A clock time: minutes after midnight, and whether am/pm was said. "1:20 pm", "1.20pm", "13:20". */
export function readTime(raw: string): { minutes: number; half: boolean } | null {
  const s = tidy(raw).replace(/\./g, ':').replace(/\s+/g, '');
  const m = s.match(/^(\d{1,2})(?::(\d{2}))?(am|pm|a:m:|p:m:)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  if (h > 23 || min > 59) return null;
  const half = m[3] ? (m[3].startsWith('a') ? 'am' : 'pm') : null;
  if (half && (h < 1 || h > 12)) return null;
  if (half === 'pm' && h < 12) h += 12;
  if (half === 'am' && h === 12) h = 0;
  return { minutes: h * 60 + min, half: half !== null || h > 12 || h === 0 };
}

/** Words for a word box: lower case, no spaces or hyphens, so "right-angled triangle" = "Right angled triangle". */
const squash = (s: string) => tidy(s).replace(/[\s\-_,]/g, '');

/** Items of a list: split on commas, semicolons, "and", or spaces when there is nothing else. */
function listItems(raw: string, numeric: boolean): string[] {
  const s = tidy(raw);
  let items = s.split(/\s*(?:,|;|\band\b|\n)\s*/).filter(Boolean);
  if (items.length === 1 && s.includes(' ')) items = s.split(' ');
  return items.map((i) => (numeric ? String(readNumber(i) ?? squash(i)) : squash(i)));
}

/** Pairs such as "1 and 24, 2 and 12" or "red heads, blue tails": each pair as a sorted key, any order. */
function pairItems(raw: string): string[] {
  const s = tidy(raw);
  let items = s.split(/\s*(?:,|;|\n)\s*/).filter(Boolean);
  const tokens = (i: string) => (i.match(/\d+(?:\.\d+)?|[a-z]+/g) ?? []).filter((t) => t !== 'and' && t !== 'x' && t !== 'by');
  // "1 × 24 2 × 12" with no commas: two numbers make a pair.
  if (items.length === 1) {
    const all = tokens(s);
    if (all.length > 2 && all.length % 2 === 0 && all.every((t) => /^\d/.test(t))) items = Array.from({ length: all.length / 2 }, (_, i) => `${all[2 * i]} ${all[2 * i + 1]}`);
  }
  return items.map((i) => tokens(i).sort().join(' '));
}

const sameMultiset = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

/** A number sentence: signs tidied, no spaces; "8 = 48 ÷ 6" reads the same as "48 ÷ 6 = 8". */
function equationForms(raw: string): string[] {
  const s = tidy(raw).replace(/x/g, '×').replace(/\//g, '÷').replace(/\s+/g, '');
  const [l, r, ...rest] = s.split('=');
  return rest.length || r === undefined ? [s] : [s, `${r}=${l}`];
}

// ---------------------------------------------------------------------------------------------------------------------
// Comparing one answer with one key answer
// ---------------------------------------------------------------------------------------------------------------------

/** Does the pupil's answer `given` say the same as the key answer `key`, for this box? */
export function sameAnswer(box: AnswerBox, given: string, key: string, typedChoice = false): boolean {
  if (tidy(given) === tidy(key)) return true;
  if (box.kind === 'choice' || typedChoice) {
    // Typed in place of picking (the teacher switched the part to typed): an order of numbers, or words.
    if (key.includes(',')) {
      const a = listItems(given, true);
      const b = listItems(key, true);
      return a.length === b.length && a.every((x, i) => x === b[i]);
    }
    return squash(given) === squash(key);
  }
  switch (box.kind) {
    case 'number':
    case 'money': {
      const a = readNumber(given.replace(/\s*(dollars?|cents?)$/i, ''));
      const b = readNumber(key);
      return a !== null && b !== null && near(a, b);
    }
    case 'decimal':
    case 'percent': {
      // A decimal box takes "7/10" when the key lists it; a percent box takes "60" for "60%".
      const strip = (s: string) => (box.kind === 'percent' ? tidy(s).replace(/\s*(%|percent|per cent)$/, '') : s);
      const a = box.kind === 'percent' ? readNumber(strip(given)) : readNumber(given);
      const b = box.kind === 'percent' ? readNumber(strip(key)) : readNumber(key);
      return a !== null && b !== null && near(a, b);
    }
    case 'fraction': {
      const a = readFraction(given);
      const b = readFraction(key);
      if (!a || !b) return false;
      if (box.equivalent) return near(a.whole + a.num / a.den, b.whole + b.num / b.den);
      return a.whole === b.whole && a.num === b.num && a.den === b.den;
    }
    case 'probability': {
      const a = readValue(given);
      const b = readValue(key);
      return a !== null && b !== null && near(a, b);
    }
    case 'measure': {
      const a = readMeasure(given, box.unit);
      const b = readMeasure(key, box.unit);
      if (!a || !b || !near(a.value, b.value)) return false;
      const want = b.unit ?? unitOf(box.unit);
      if (box.unitRequired) return a.unit !== null && a.unit === want;
      // A unit is optional, but a different one is wrong ("60 cm²" for cm³).
      return a.unit === null || want === null || a.unit === want;
    }
    case 'duration': {
      const a = readDuration(given);
      const b = readDuration(key);
      return a !== null && b !== null && near(a, b);
    }
    case 'time': {
      const a = readTime(given);
      const b = readTime(key);
      // The key says am or pm, so the answer must too (1:20 alone is a known slip).
      return !!a && !!b && a.minutes === b.minutes && (a.half || !b.half);
    }
    case 'word':
      return squash(given) === squash(key) || (/^(yes|no)$/.test(squash(key)) && tidy(given).split(/[\s,.!]/)[0] === squash(key));
    case 'list': {
      const numeric = /^[\d\s,.]+$/.test(key);
      const a = listItems(given, numeric);
      const b = listItems(key, numeric);
      return box.ordered ? a.length === b.length && a.every((x, i) => x === b[i]) : sameMultiset(a, b);
    }
    case 'pairs': {
      const a = pairItems(given);
      const b = pairItems(key);
      return sameMultiset(a, b);
    }
    case 'equation': {
      const a = equationForms(given);
      const b = equationForms(key);
      return a.some((x) => b.includes(x));
    }
    default:
      return false;
  }
}

/** One box: right, wrong, blank, or 'unsure' (no key to check against: the teacher decides). */
export function markBox(box: AnswerBox, raw: string | undefined, mode: PartMode): { result: BoxResult; flag?: string } {
  const given = (raw ?? '').trim();
  if (!given) return { result: 'blank' };
  if (box.kind === 'text') return { result: 'unsure' };
  const typedChoice = box.kind === 'choice' && mode === 'auto';
  if (box.kind === 'choice' && !typedChoice) {
    const option = box.options?.find((o) => o.text === given);
    if (!option) return { result: 'unsure' };
    return option.correct ? { result: 'right' } : { result: 'wrong', flag: option.misconception };
  }
  if (box.range) {
    const m = readMeasure(given);
    if (m && m.value >= box.range[0] && m.value <= box.range[1]) return { result: 'right' };
  }
  const keys = box.accept ?? [];
  if (keys.some((k) => sameAnswer(box, given, k, typedChoice))) return { result: 'right' };
  if (box.anyOf) {
    if (box.anyOf.some((k) => squash(k) === squash(given))) return { result: 'right' };
  }
  const known = Object.entries(box.misconceptions ?? {}).find(([wrong]) => sameAnswer(box, given, wrong, typedChoice));
  if (typedChoice) {
    const option = box.options?.find((o) => !o.correct && sameAnswer(box, given, o.text, true));
    if (option) return { result: 'wrong', flag: option.misconception };
  }
  if (!keys.length && !box.anyOf && !box.range) return known ? { result: 'wrong', flag: known[1] } : { result: 'unsure' };
  return { result: 'wrong', flag: known?.[1] };
}

// ---------------------------------------------------------------------------------------------------------------------
// A part
// ---------------------------------------------------------------------------------------------------------------------

export interface PartResult {
  /** The app's mark (before the teacher changes anything). */
  auto: AutoMark;
  boxes: Record<string, BoxResult>;
  flags: Flag[];
}

/** Box results to a part mark (James's cut-offs). */
export function markFromBoxes(results: BoxResult[]): AutoMark {
  if (!results.length || results.every((r) => r === 'blank')) return 'not-answered';
  if (results.includes('unsure')) return 'waiting';
  const right = results.filter((r) => r === 'right').length;
  const wrong = results.length - right;
  if (results.length >= 5) return wrong <= 1 ? 'correct' : right * 2 >= results.length ? 'partly' : 'not-yet';
  return wrong === 0 ? 'correct' : right > 0 ? 'partly' : 'not-yet';
}

/** The app's mark for one part of one pupil. */
export function markPart(part: Part, mode: PartMode, answer: PartAnswer | undefined): PartResult {
  const typed = answer?.boxes ?? {};
  const boxes: Record<string, BoxResult> = {};
  const flags: Flag[] = [];
  for (const b of part.boxes) {
    const r = markBox(b, typed[b.id], mode);
    boxes[b.id] = r.result;
    if (r.flag) flags.push({ box: b.id, answer: typed[b.id].trim().slice(0, 80), why: r.flag });
  }
  // Two answers in any order (two facts, two letters): the same answer twice counts once.
  if (part.anyOrder) {
    const seen: string[] = [];
    for (const b of part.boxes) {
      if (boxes[b.id] !== 'right') continue;
      const v = squash(typed[b.id] ?? '');
      if (seen.includes(v)) boxes[b.id] = 'wrong';
      seen.push(v);
    }
  }
  if (part.check) {
    const auto = checkRule(part, typed, boxes);
    return { auto: mode === 'teacher' || mode === 'paper' ? 'waiting' : auto, boxes, flags };
  }
  const results = part.boxes.map((b) => boxes[b.id]);
  if (mode === 'paper') return { auto: 'waiting', boxes, flags };
  if (mode === 'teacher') return { auto: results.every((r) => r === 'blank') ? 'not-answered' : 'waiting', boxes, flags };
  return { auto: markFromBoxes(results), boxes, flags };
}

/** "Make your own" parts, marked by their rule (James, 1 Dec 2026; the teacher can override). */
function checkRule(part: Part, typed: Record<string, string>, boxes: Record<string, BoxResult>): AutoMark {
  const check = part.check!;
  const values = part.boxes.map((b) => (b.kind === 'measure' ? readMeasure(typed[b.id] ?? '')?.value ?? null : readNumber(typed[b.id] ?? '')));
  const filled = part.boxes.filter((b) => (typed[b.id] ?? '').trim()).length;
  if (filled === 0) return 'not-answered';
  if (check.kind === 'sequence') {
    let good = 0;
    for (let i = 1; i < values.length; i++) {
      const ok = values[i] !== null && values[i - 1] !== null && near(values[i]! - values[i - 1]!, check.step);
      if (ok) good++;
    }
    part.boxes.forEach((b, i) => {
      const ok = values[i] !== null && ((i > 0 && values[i - 1] !== null && near(values[i]! - values[i - 1]!, check.step)) || (i < values.length - 1 && values[i + 1] !== null && near(values[i + 1]! - values[i]!, check.step)));
      boxes[b.id] = (typed[b.id] ?? '').trim() ? (ok ? 'right' : 'wrong') : 'blank';
    });
    return good === values.length - 1 ? 'correct' : good > 0 ? 'partly' : 'not-yet';
  }
  const [len, wid, area] = values;
  const sides = len !== null && wid !== null && near(len + wid, check.halfPerimeter) && !(sameSet([len, wid], check.not));
  const areaOk = len !== null && wid !== null && area !== null && near(len * wid, area);
  part.boxes.forEach((b, i) => {
    boxes[b.id] = !(typed[b.id] ?? '').trim() ? 'blank' : (i < 2 ? sides : areaOk) ? 'right' : 'wrong';
  });
  return sides && areaOk ? 'correct' : sides || areaOk ? 'partly' : 'not-yet';
}
const sameSet = (a: number[], b: number[]) => (near(a[0], b[0]) && near(a[1], b[1])) || (near(a[0], b[1]) && near(a[1], b[0]));

// ---------------------------------------------------------------------------------------------------------------------
// The whole sitting
// ---------------------------------------------------------------------------------------------------------------------

/** What the teacher has set for one part of one pupil (stage 3's table): their mark, or nothing (the app's mark stands). */
export type TeacherMarks = Readonly<Record<string, Mark | undefined>>;

/** The mark that counts: the teacher's when they set one, otherwise the app's. */
export const finalMark = (auto: AutoMark, teacher: Mark | undefined): AutoMark => teacher ?? auto;

/** Counts of final marks for a list of parts (the review screen's tallies). */
export function tally(marks: AutoMark[]): Record<AutoMark, number> {
  const out: Record<AutoMark, number> = { correct: 0, partly: 0, 'not-yet': 0, 'not-answered': 0, waiting: 0 };
  for (const m of marks) out[m]++;
  return out;
}

/** Every part of a sitting for one pupil, marked. */
export function markPupil(parts: PartRef[], selection: Selection, answers: Readonly<Record<string, PartAnswer>>): Record<string, PartResult> {
  const out: Record<string, PartResult> = {};
  for (const { part } of parts) out[part.id] = markPart(part, modeIn(selection, part), answers[part.id]);
  return out;
}
