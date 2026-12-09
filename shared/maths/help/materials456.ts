/**
 * Classroom materials in Help me for Years 4-6 (Years 4-6 review, 5 Dec 2026 NZ; mock-ups on
 * https://claude.ai/artifact/9XEpYrcXWUTum42SHECVHL). Same rules as the Years 1-3 ones (materials.ts): drawn inside a Help
 * me card, the question's own numbers, never the answer written in (the slot asked for shows '?').
 *
 * M1 Base 10 to thousands, M2 place value counters, M3 decimal squares, M4 fraction wall for adding, M5 rounding line,
 * M6 time line, M7 protractor, M8 cube layers, M9 levelling towers, M10 measuring tools, M11 month calendar, M12 numbered
 * sides, M13 place value slide (James: "Do all thirteen", 5 Dec 2026 NZ).
 */
import type { Blocks } from '../pictures/materials';
import { num, show } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion } from './types';
import type { MaterialHelp } from './materials';

const card = (kind: string, title: string, steps: string[], showMe: string[]): HelpCard => ({ kind, title, steps, show: showMe });
const isInt = (n: number | null): n is number => n !== null && Number.isInteger(n);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// ---------- M1 Base 10 to thousands ----------

const digits4 = (n: number): Blocks => ({ th: Math.floor(n / 1000), h: Math.floor(n / 100) % 10, t: Math.floor(n / 10) % 10, o: n % 10 });
const blocksKey = 'Each big cube is 1000, each flat is 100, each rod is 10, each little cube is 1.';
function blockWords(b: Blocks): string {
  const bits = [b.th ? plural(b.th, 'big cube') : '', b.h ? plural(b.h, 'flat') : '', b.t ? plural(b.t, 'rod') : '', b.o ? plural(b.o, 'little cube') : ''].filter(Boolean);
  return bits.length <= 1 ? bits[0] ?? 'no blocks' : `${bits.slice(0, -1).join(', ')} and ${bits[bits.length - 1]}`;
}
const PLACE_OF: Record<number, keyof Blocks> = { 1000: 'th', 100: 'h', 10: 't', 1: 'o' };
const PLACE_NAME: Record<number, string> = { 1000: 'big cube', 100: 'flat', 10: 'rod', 1: 'little cube' };

/** "6116 + 1000 = ?", "100 less than 3386 = ?": one block more or one crossed out. */
function oneBlock(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  let n: number | null = null;
  let by: number | null = null;
  let up = true;
  if (p.length === 5 && p[1] === '+' && p[3] === '=' && p[4] === '?') [n, by] = [num(p[0]), num(p[2])];
  else if (p.length === 5 && p[1] === 'less than' && p[3] === '=' && p[4] === '?') [n, by, up] = [num(p[2]), num(p[0]), false];
  if (!isInt(n) || !isInt(by) || n < 1000 || n > 9999 || !PLACE_OF[by]) return null;
  const b = digits4(n);
  const key = PLACE_OF[by];
  const res = up ? n + by : n - by;
  if (res < 1000 || res > 9999 || (up && (b[key] ?? 0) === 9) || (!up && !(b[key] ?? 0))) return null;
  const name = PLACE_NAME[by];
  return {
    material: up ? { kind: 'blocks', set: b, add: { [key]: 1 } } : { kind: 'blocks', set: b, cross: { [key]: 1 } },
    card: card('base-ten', up ? `Add one ${name}` : `Take away one ${name}`, [blocksKey, `${show(n)} is ${blockWords(b)}.`, `${up ? `Add 1 more ${name}` : `Cross out 1 ${name}`}. The other blocks don't change. What number is it now? ?`],
      [`${up ? 'One more' : 'One less'} ${name}: ${blockWords(digits4(res))}.`, answerLine(res)]),
  };
}

/** "4000 + 50 + 2 = ?": each part as blocks. */
function makeThousands(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length < 5 || p[p.length - 1] !== '?' || p[p.length - 2] !== '=') return null;
  const nums = p.slice(0, -2).filter((_, i) => i % 2 === 0).map(num);
  if (p.slice(0, -2).some((t, i) => i % 2 === 1 && t !== '+') || nums.some((v) => !isInt(v))) return null;
  const total = (nums as number[]).reduce((a, c) => a + c, 0);
  if (total < 1000 || total > 9999 || !(nums as number[]).some((v) => v >= 1000)) return null;
  return { material: { kind: 'blocks', set: digits4(total) } };
}

/** "6000 − ? = 5000", "5690 − ? = 5680": the blocks of the first number, the ones taken away crossed out. */
function takeThousands(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '−' || p[2] !== '?' || p[3] !== '=') return null;
  const a = num(p[0]), c = num(p[4]);
  if (!isInt(a) || !isInt(c) || a < 1000 || a > 9999 || c >= a) return null;
  const gone = a - c;
  const place = [1000, 100, 10].find((v) => gone % v === 0 && gone / v <= 9);
  if (!place) return null;
  const k = gone / place;
  const key = PLACE_OF[place];
  const b = digits4(a);
  if ((b[key] ?? 0) < k) return null;
  const name = PLACE_NAME[place];
  return {
    material: { kind: 'blocks', set: b, cross: { [key]: k } },
    card: card('base-ten', `Cross out ${name}s`, [`Each ${name} is ${show(place)}. ${show(a)} is ${blockWords(b)}.`, `${show(c)} is left. Cross out ${name}s until the blocks show ${show(c)}.`, `How many ${name}s are crossed out, and what number is that? ?`],
      [`${plural(k, name)} crossed out: ${k} × ${show(place)}.`, answerLine(gone)]),
  };
}

/** "Double 150 = ?", "Half of 120 = ?": the blocks, twice or shared in two. */
function doubleHalf(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 4 || p[2] !== '=' || p[3] !== '?' || (p[0] !== 'Double' && p[0] !== 'Half of')) return null;
  const n = num(p[1]);
  if (!isInt(n) || n < 100 || n > 999) return null;
  const b = digits4(n);
  if (p[0] === 'Double') return { material: { kind: 'blocks', set: b, add: b } };
  return { material: { kind: 'blocks', set: b } };
}

// ---------- M2 place value counters ----------

const HEAD = ['1s', '10s', '100s', '1000s', '10 000s', '100 000s'];
/** "187 850 + 10 000 = ?", "10 000 less than 759 150 = ?": one counter in or out of its column. */
function counters(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  let n: number | null = null;
  let by: number | null = null;
  let up = true;
  if (p.length === 5 && p[1] === '+' && p[3] === '=' && p[4] === '?') [n, by] = [num(p[0]), num(p[2])];
  else if (p.length === 5 && p[1] === 'less than' && p[3] === '=' && p[4] === '?') [n, by, up] = [num(p[2]), num(p[0]), false];
  if (!isInt(n) || !isInt(by) || n < 10000 || n > 999999) return null;
  const col = Math.log10(by);
  if (!Number.isInteger(col) || col < 3 || col > 5) return null;
  const width = String(n).length;
  const ds = String(n).split('').map(Number);
  const digit = ds[width - 1 - col];
  if ((up && digit === 9) || (!up && digit === 0)) return null;
  const res = up ? n + by : n - by;
  const headings = HEAD.slice(0, width).reverse();
  const at = width - 1 - col;
  return {
    material: { kind: 'counters', headings, counts: ds, change: { col: at, by: up ? 1 : -1, label: show(by) } },
    card: card('counters', `${up ? 'Add' : 'Take'} one ${show(by)} counter`, [`Each counter is worth its column. ${show(n)} has ${digit} in the ${HEAD[col]} column.`, `${up ? 'One more' : 'One less'} ${show(by)} counter: ${digit} ${up ? '+' : '−'} 1 = ? in that column.`, 'The other columns stay the same. Read the number: ?'],
      [`The ${HEAD[col]} column now has ${up ? digit + 1 : digit - 1}.`, answerLine(res)]),
  };
}

// ---------- M3 decimal squares ----------

const hundredthsOf = (t: string): { wholes: number; hundredths: number } | null => {
  const d = /^(\d)\.(\d{1,2})$/.exec(t);
  if (d) return { wholes: Number(d[1]), hundredths: Number(d[2].padEnd(2, '0')) };
  const f = /^(\d)\/10$/.exec(t);
  if (f) return { wholes: 0, hundredths: Number(f[1]) * 10 };
  return null;
};

/** "Which is biggest?" of 0.7, 4/10 …; "4.23 + 0.2 = ?": the tenths and hundredths as squares. */
function decimals(q: HelpQuestion): MaterialHelp | null {
  const labels = q.choiceLabels ?? [];
  if (labels.length && /\b(biggest|smallest)\b/i.test(`${q.prompt ?? ''} ${q.parts.join(' ')}`)) {
    const items = labels.map((l) => ({ label: l, ...hundredthsOf(l)! }));
    if (labels.some((l) => !hundredthsOf(l)) || items.some((i) => i.wholes)) return null;
    return { material: { kind: 'decimals', items, tenthsOnly: items.every((i) => i.hundredths % 10 === 0) } };
  }
  const p = q.parts;
  if (p.length === 5 && (p[1] === '+' || p[1] === '−') && p[3] === '=' && p[4] === '?') {
    const a = hundredthsOf(p[0]), b = hundredthsOf(p[2]);
    if (!a || !b || a.wholes > 3 || b.wholes) return null;
    return { material: { kind: 'decimals', items: [{ label: p[0], ...a }, { label: `${p[1]} ${p[2]}`, ...b }], tenthsOnly: a.hundredths % 10 === 0 && b.hundredths % 10 === 0 } };
  }
  return null;
}

// ---------- M4 fraction wall for adding ----------

const frac = (t: string | undefined) => {
  const m = /^(\d+)\/(\d+)$/.exec(t ?? '');
  return m ? { n: Number(m[1]), d: Number(m[2]) } : null;
};
/** "7/10 + 1/10 = ?/10", "7/10 + 1/5 = ?": a strip for each fraction, and the smaller pieces for a different bottom. */
function wallAdd(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 5 || (p[1] !== '+' && p[1] !== '−') || p[3] !== '=') return null;
  const a = frac(p[0]), b = frac(p[2]);
  if (!a || !b || a.n > a.d || b.n > b.d || a.d > 12 || b.d > 12) return null;
  const strips = [{ ...a, label: p[0] }, { ...b, label: p[2] }];
  if (a.d !== b.d) {
    const [big, small] = a.d > b.d ? [a, b] : [b, a];
    if (big.d % small.d) return null;
    const k = big.d / small.d;
    strips.push({ n: small.n * k, d: big.d, label: `${small.n * k}/${big.d}` });
  }
  return { material: { kind: 'wall', strips } };
}

// ---------- M5 rounding line ----------

/** "Round 66 618 to the nearest ten thousand = ?", "$4.70 ≈ $ ?": the two ends, halfway, and the number. */
function roundingLine(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  let n: number | null = null;
  let size = 0;
  let money = false;
  if (p.length === 5 && p[0] === 'Round' && p[3] === '=') {
    n = num(p[1]);
    size = /hundred thousand/.test(p[2]) ? 100000 : /ten thousand/.test(p[2]) ? 10000 : /thousand/.test(p[2]) ? 1000 : 0;
  } else if (p.length === 4 && p[1] === '≈' && p[2] === '$' && /nearest dollar/i.test(q.prompt ?? '')) {
    n = num(p[0].replace('$', ''));
    size = 1;
    money = true;
  }
  if (n === null || !size || n % size === 0) return null;
  const lo = Math.floor(n / size) * size, hi = lo + size, mid = lo + size / 2;
  const f = (v: number) => (money ? `$${Number.isInteger(v) ? v : v.toFixed(2)}` : show(v));
  const up = n >= mid;
  return {
    material: { kind: 'picture', picture: { kind: 'number-line', from: lo, to: hi, step: size / 10, labels: [lo, hi], marks: [{ at: n, label: f(n) }], words: [{ at: mid, label: 'halfway' }] } },
    card: card('rounding-line', 'Which end is it nearer?', [`${f(n)} is between ${f(lo)} and ${f(hi)} on the line.`, `Halfway between them is ${f(mid)}.`, `Is ${f(n)} before or after halfway? Which end is it nearer? ?`],
      [`${f(n)} is ${n === mid ? 'exactly halfway, so it rounds up' : up ? 'after halfway' : 'before halfway'}, so it is ${up ? f(hi) : f(lo)}.`, answerLine(up ? hi : lo)]),
  };
}

// ---------- M6 time line ----------

const clock = (t: string) => {
  const m = /^(\d{1,2}):(\d\d)(?: (am|pm))?$/.exec(t);
  return m ? { h: Number(m[1]), m: Number(m[2]), text: t.replace(/ (am|pm)$/, '') } : null;
};
/** "7:30 am to 8:20 am = ? min", "7:50 is ? minutes to 8": jumps to the o'clock, then on. */
function timeLine(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  let a, b;
  if (p.length === 6 && p[1] === 'to' && p[3] === '=' && p[4] === '?' && p[5] === 'min') [a, b] = [clock(p[0]), clock(p[2])];
  else if (p.length === 4 && p[1] === 'is' && p[2] === '?' && /^minutes to \d{1,2}$/.test(p[3])) {
    a = clock(p[0]);
    const h = Number(p[3].split(' ').pop());
    b = { h, m: 0, text: `${h}:00` };
  }
  if (!a || !b) return null;
  const start = a.h * 60 + a.m;
  let end = b.h * 60 + b.m;
  if (end <= start) end += 12 * 60;
  if (end - start > 120 || a.m === 0) return null;
  const oclock = (Math.floor(start / 60) + 1) * 60;
  const hr = (v: number) => `${((Math.floor(v / 60) - 1) % 12) + 1}:${String(v % 60).padStart(2, '0')}`;
  const points = [{ at: 0, label: a.text }];
  const jumps: { from: number; to: number; label: string }[] = [];
  if (oclock < end) {
    points.push({ at: oclock - start, label: hr(oclock) });
    jumps.push({ from: 0, to: oclock - start, label: `${oclock - start} min` }, { from: oclock - start, to: end - start, label: '? min' });
  } else jumps.push({ from: 0, to: end - start, label: '? min' });
  points.push({ at: end - start, label: b.text });
  return { material: { kind: 'jumps', points, jumps } };
}

// ---------- M7 protractor ----------

/** Angle kinds and angles on a line: the angle on a protractor (turns keep their clock-hand card). */
function protractor(q: HelpQuestion): MaterialHelp | null {
  const all = `${q.prompt ?? ''} ${q.parts.join(' ')}`;
  if (/kind of angle/i.test(q.prompt ?? '')) {
    const d = /^(?:This |An angle of )?(\d+)°(?: angle)?$/.exec(q.parts[0] ?? '');
    if (!d) return null;
    const deg = Number(d[1]);
    return { material: { kind: 'protractor', deg, full: deg > 180, label: `${deg}°` } };
  }
  const p = q.parts;
  if (/straight line/i.test(all) && p.length === 5 && p[1] === '+' && p[2] === '?°' && p[4] === '180°') {
    const known = num(p[0].replace('°', ''));
    return isInt(known) && known > 0 && known < 180 ? { material: { kind: 'protractor', deg: known, label: `${known}°`, rest: '?' } } : null;
  }
  return null;
}

// ---------- M8 cube layers ----------

/** "A box: length 3 cm, width 2 cm, height 4 cm": the layers of cubes. */
function layers(q: HelpQuestion): MaterialHelp | null {
  const m = /length (\d+) cm, width (\d+) cm, height (\d+) cm/.exec(q.prompt ?? '');
  if (!m || q.parts[0] !== 'Volume') return null;
  const [l, w, h] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (l > 6 || w > 6 || h > 6) return null;
  return {
    material: { kind: 'layers', l, w, h },
    card: card('layers', 'Count the cubes in layers', [`Volume = length × width × height. One layer is ${l} by ${w}: ${l} × ${w} = ${l * w} cubes.`, `The box is ${plural(h, 'layer')} high.`, `${l * w} × ${h} = ?`], [`${l * w} cubes in each layer, ${plural(h, 'layer')}: ${l * w} × ${h} = ${l * w * h}.`, answerLine(l * w * h)]),
  };
}

// ---------- M9 levelling towers ----------

/** "The numbers 3, 5, 7 · Mean = ?": move cubes from tall towers to short ones until they are all the same. */
function level(q: HelpQuestion): MaterialHelp | null {
  const m = /^The numbers ([\d, ]+)$/.exec(q.prompt ?? '');
  if (!m || q.parts[0] !== 'Mean') return null;
  const values = m[1].split(',').map((v) => Number(v.trim()));
  const total = values.reduce((a, b) => a + b, 0);
  if (values.length < 2 || values.length > 6 || total % values.length || Math.max(...values) > 20) return null;
  const mean = total / values.length;
  const moved = values.reduce((a, v) => a + Math.max(0, v - mean), 0);
  return {
    material: { kind: 'level', values },
    card: card('level', 'Make the towers fair', [`The towers are ${values.join(', ')} cubes tall.`, `Move cubes from the tall towers to the short ones${moved ? ` (${plural(moved, 'cube')} move)` : ''} until every tower is the same height.`, 'How tall is each tower now? ?'],
      [`${values.join(' + ')} = ${total} cubes, shared by ${values.length} towers: ${total} ÷ ${values.length} = ${mean}.`, answerLine(mean)]),
  };
}

// ---------- M10 measuring tools ----------

/** "4 m = ? cm", "1 L 500 mL = ? mL", "5 kg = ? g", "5 cm = ? mm": the tool that shows the two units together. */
function measuring(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 4 || p[1] !== '=' || p[2] !== '?') return null;
  const units = new Set([...(p[0].match(/\b(mm|cm|m|km|g|kg|mL|L)\b/g) ?? []), p[3]]);
  const has = (...u: string[]) => u.every((x) => units.has(x)) && units.size === u.length;
  const tool = has('m', 'cm') ? 'metre' : has('cm', 'mm') ? 'ruler' : has('L', 'mL') ? 'jug' : has('kg', 'g') ? 'scales' : null;
  if (!tool) return null;
  // The scales and the jug show the question's own amount when it fits (up to 1 kg or 1 L), else they are full.
  let at: number | undefined;
  if (tool === 'scales' || tool === 'jug') {
    const big = tool === 'scales' ? 'kg' : 'L';
    const small = tool === 'scales' ? 'g' : 'mL';
    const parts = [...p[0].matchAll(/(\d+(?:\.\d+)?)\s*(kg|g|L|mL)\b/g)];
    if (parts.length) {
      const amount = parts.reduce((t, m) => t + Number(m[1]) * (m[2] === big ? 1000 : m[2] === small ? 1 : 0), 0);
      at = amount > 0 && amount <= 1000 ? amount / 1000 : 1;
    }
  }
  return { material: at === undefined ? { kind: 'measure', tool } : { kind: 'measure', tool, at } };
}

// ---------- M11 month calendar ----------

/** "4 weeks = ? days": a month calendar, a row per week. */
function month(q: HelpQuestion): MaterialHelp | null {
  const m = /^(\d) weeks?$/.exec(q.parts[0] ?? '');
  if (!m || q.parts[3] !== 'days' || Number(m[1]) < 1 || Number(m[1]) > 5) return null;
  return { material: { kind: 'month', weeks: Number(m[1]) } };
}

// ---------- M12 numbered sides ----------

const SHAPES: [string, number, string][] = [
  ['triangle', 3, 'tri'], ['quadrilateral', 4, 'quad'], ['pentagon', 5, 'penta'], ['hexagon', 6, 'hexa'], ['heptagon', 7, 'hepta'],
  ['octagon', 8, 'octa'], ['nonagon', 9, 'nona'], ['decagon', 10, 'deca'], ['dodecagon', 12, 'dodeca'],
];
/** "A hexagon has ? sides": the shape with its sides numbered. */
function sides(q: HelpQuestion): MaterialHelp | null {
  const m = /^An? (\w+)$/.exec(q.parts[0] ?? '');
  if (!m || q.parts[1] !== 'has' || q.parts[3] !== 'sides') return null;
  const s = SHAPES.find(([name]) => name === m[1]);
  return s ? { material: { kind: 'sides', name: s[0], sides: s[1], clue: s[2] } } : null;
}

// ---------- M13 place value slide ----------

const SLIDE_HEAD = ['1000s', '100s', '10s', '1s', 'tenths', 'hundredths', 'thousandths'];
/** "0.14 × 1000 = ?", "52 ÷ 1000 = ?": the digits on the chart and the columns they slide to. */
function slide(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 5 || (p[1] !== '×' && p[1] !== '÷') || p[2] !== '1000' || p[3] !== '=' || p[4] !== '?') return null;
  const m = /^(\d+)(?:\.(\d+))?$/.exec(p[0]);
  if (!m) return null;
  const whole = m[1].replace(/^0+(?=\d)/, ''), dec = m[2] ?? '';
  if (whole.length > 4 || dec.length > 3) return null;
  const digits = SLIDE_HEAD.map(() => '');
  // Zeros only holding a place (the 0 of 0.27, the 00 of 8200) don't move a value, so only the other digits slide.
  const lastWhole = dec ? whole.length : whole.replace(/0+$/, '').length;
  [...whole].forEach((d, i) => {
    if (whole !== '0' && i < lastWhole) digits[4 - whole.length + i] = d;
  });
  const lead = whole === '0' ? (/^0*/.exec(dec)?.[0].length ?? 0) : 0;
  [...dec].forEach((d, i) => {
    if (i >= lead) digits[4 + i] = d;
  });
  const filled = digits.map((d, i) => (d ? i : -1)).filter((i) => i >= 0);
  const dir = p[1] === '×' ? 'left' : 'right';
  if (filled.some((i) => (dir === 'left' ? i - 3 < 0 : i + 3 > 6))) return null;
  return { material: { kind: 'slide', headings: SLIDE_HEAD, digits, by: 3, dir } };
}

/** The Years 4-6 material for a question, most specific first. Null when none fits. */
export function materialFor456(q: HelpQuestion, figure = false): MaterialHelp | null {
  // A question with its own figure (an angle, a clock) only gets a material that adds to it.
  const rules = figure ? [protractor, timeLine, layers] : [protractor, oneBlock, makeThousands, takeThousands, doubleHalf, counters, decimals, wallAdd, roundingLine, timeLine, level, measuring, month, sides, slide];
  for (const rule of rules) {
    try {
      const made = rule(q);
      if (made) return made;
    } catch {
      // A rule that can't read this question isn't the one for it.
    }
  }
  return null;
}
