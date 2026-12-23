/**
 * Lessons about what each digit is worth: hundreds, tens and ones as blocks, and a place value chart for bigger numbers,
 * decimals, comparing, and multiplying or dividing by 10, 100 and 1000 (which is also most changing of units).
 */
import { num, show } from '../help/read';
import type { HelpQuestion } from '../help/types';
import { askOf, box, pen, range, scene, talk, text, type Label, type Lesson, type Scene, type Shape, type Tone } from './kit';

const lineOf = (q: HelpQuestion) => q.parts.join(' ').replace(/\u00a0/g, ' ');

// ---------------------------------------------------------------- blocks

/** Hundreds as squares, tens as bars as long as a square is wide, ones as small squares. `lit` is drawn gold. */
function blocks(h: number, t: number, o: number, lit?: 'h' | 't' | 'o', words = true): Scene {
  const shapes: Shape[] = [];
  const tone = (z: 'h' | 't' | 'o', plain: Tone): Tone => (lit === z ? 'gold' : plain);
  const TOP = 40;
  if (h) {
    for (const i of range(0, h - 1)) shapes.push(box(`h${i}`, 8 + (i % 3) * 56, TOP + Math.floor(i / 3) * 56, 52, 52, tone('h', 'green')));
    for (const i of range(0, t - 1)) shapes.push(box(`t${i}`, 192 + (i % 5) * 16, TOP + Math.floor(i / 5) * 58, 10, 52, tone('t', 'blue'), 2));
    for (const i of range(0, o - 1)) shapes.push(box(`o${i}`, 292 + (i % 5) * 16, TOP + Math.floor(i / 5) * 18, 12, 12, tone('o', 'red'), 2));
  } else {
    for (const i of range(0, t - 1)) shapes.push(box(`t${i}`, 12 + i * 24, TOP, 18, 190, tone('t', 'blue'), 3));
    for (const i of range(0, o - 1)) shapes.push(box(`o${i}`, 262 + (i % 5) * 22, TOP + Math.floor(i / 5) * 24, 18, 18, tone('o', 'red'), 3));
    // Marks across each long bar, so it is seen as ten ones.
    for (const i of range(0, t - 1)) for (const k of range(1, 9)) shapes.push(pen(`k${i}-${k}`, `M ${12 + i * 24} ${TOP + k * 19} h 18`, 'line', 1));
  }
  const under = TOP + 218;
  return scene(shapes, words && (h ? [text(90, under, 'hundreds', 110, 20), text(228, under, 'tens', 80, 20), text(328, under, 'ones', 80, 20)] : [text(116, under, 'tens', 80, 20), text(316, under, 'ones', 80, 20)]));
}

function blockLesson(q: HelpQuestion): Lesson | null {
  if (q.figure || q.choiceLabels?.length) return null;
  const line = lineOf(q), parts = q.parts;
  const all = (n: number): [number, number, number] => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  // 53 = 4 tens and ? ones: one ten is broken up.
  let m = line.match(/^(\d+) = (\d+) tens? and \? ones$/);
  if (m) {
    const n = Number(m[1]), kept = Number(m[2]), o = n - kept * 10;
    if (o > 19 || o < 10) return null;
    const broken = scene(...blocks(0, kept, o).shapes!, ...blocks(0, kept, 1).labels);
    return talk('blocks', q, [["Let's make the number with tens and ones.", scene()], ['Here is the number.', blocks(0, kept + 1, o - 10)], ['Now break one ten into 10 ones.', broken, 700], ['Your turn! How many ones are there now?', broken]], 'There are 10 new ones, and the ones we had before.');
  }
  // 14 + 1 bundle of ten.
  m = line.match(/^(\d+) ([+−]) 1 bundle of ten = \?$/);
  if (m) {
    const n = Number(m[1]), up = m[2] === '+', [, t, o] = all(n);
    const after = up ? blocks(0, t + 1, o) : blocks(0, t - 1, o);
    return t + 1 > 10 ? null : talk('blocks', q, [["Let's make the number with tens and ones.", scene()], ['Here is the number.', blocks(0, t, o)], [up ? 'Put in one more ten.' : 'Take away one ten.', after, 500], ['Your turn! What number is it now?', after]], 'The ones stay the same. Only the tens change.');
  }
  // 48 = ? tens and 8 ones, 270 = ? hundreds, 7 tens and 0 ones, 54 sticks = ? bundles of ten and 4 sticks.
  m = line.match(/^(\d+)(?: sticks)? = \? (tens|hundreds|bundles of ten)\b/);
  if (m && Number(m[1]) < 1000) {
    const [h, t, o] = all(Number(m[1])), hundreds = m[2] === 'hundreds';
    if ((h > 0) !== hundreds) return null;
    const plain = blocks(h, t, o);
    return talk('blocks', q, [["Let's make the number with blocks.", scene()], ['Here is the number.', plain], [hundreds ? 'Each big square is a hundred.' : 'Each long bar is a ten.', blocks(h, t, o, hundreds ? 'h' : 't')], [hundreds ? 'Your turn! How many hundreds are there?' : 'Your turn! How many tens are there?', blocks(h, t, o, hundreds ? 'h' : 't')]], 'Count the gold ones.');
  }
  // 3 tens and 7 ones = ?, 7 hundreds = ?, 100 + 40 + 1 = ?.
  let made: number[] | null = null;
  m = line.match(/^(?:(\d+) hundreds?)?(?:,? ?(\d+) tens?)?(?: and (\d+) ones?)? = \?$/);
  if (m && (m[1] || m[2])) made = [Number(m[1] ?? 0), Number(m[2] ?? 0), Number(m[3] ?? 0)];
  else if (parts.length >= 5 && parts.at(-1) === '?' && parts.at(-2) === '=' && parts.slice(0, -2).every((p, i) => (i % 2 ? p === '+' : num(p) !== null))) {
    const each = parts.slice(0, -2).filter((_, i) => i % 2 === 0).map((p) => num(p)!);
    // Only when every part is a place of its own.
    const whole = each.reduce((x, y) => x + y, 0);
    if (each.length > 2 && whole < 1000 && each.every((e) => /^[1-9]0*$/.test(String(e))) && new Set(each.map((e) => String(e).length)).size === each.length) made = all(whole);
  }
  if (made) {
    const [h, t, o] = made;
    const steps: [string, Scene][] = [["Let's make the number with blocks.", scene()]];
    if (h) steps.push(['Here are the hundreds.', blocks(h, 0, 0)]);
    if (t) steps.push(['Here are the tens.', blocks(h, t, 0)]);
    if (o) steps.push(['And here are the ones.', blocks(h, t, o)]);
    steps.push(['Your turn! What number is that altogether?', blocks(h, t, o)]);
    return talk('blocks', q, steps, h && !t ? 'There are no tens, so the tens need a zero.' : !o ? 'There are no ones, so the ones need a zero.' : 'Say the big blocks first, then the small ones.');
  }
  return null;
}

// ---------------------------------------------------------------- the chart

const HEADS: Record<number, string> = { 7: '10M', 6: '1M', 5: '100 000', 4: '10 000', 3: '1000', 2: '100', 1: '10', 0: '1', [-1]: '0.1', [-2]: '0.01', [-3]: '0.001', [-4]: '0.0001' };
interface Chart { hi: number; lo: number; x: (p: number) => number; w: number; top: number; frame: (rows: number, lit?: number) => (Shape | Label)[] }
const ROW = 58;

/** Columns from 10^hi down to 10^lo, with room for `rows` numbers. */
function chart(hi: number, lo: number, rows = 1): Chart {
  // In the middle of the board, a little high.
  const TOP = 46 + Math.max(6, (260 - rows * ROW) * 0.4);
  const n = hi - lo + 1, w = Math.min(74, 368 / n), left = (380 - w * n) / 2;
  const x = (p: number) => left + (hi - p + 0.5) * w;
  // In a narrow column 100 000 goes on two lines, or it is too small to read on a phone.
  const head = (p: number) => (w < 62 && HEADS[p].includes(' ') ? HEADS[p].split(' ').map((t, i) => text(x(p), TOP - 34 + i * 19, t, w - 6, 18)) : [text(x(p), TOP - 24, HEADS[p], w - 6, 20)]);
  return {
    hi, lo, x, w, top: TOP,
    frame: (shown, lit) => {
      const h = shown * ROW;
      return [
        ...range(lo, hi).flatMap((p) => [box(`c${p}`, x(p) - w / 2 + 1, TOP - 46, w - 2, h + 46, p === lit ? 'gold' : 'pale', 6), ...head(p)]),
        pen('under', `M ${left} ${TOP} H ${left + w * n}`, 'line', 3),
        ...(lo < 0 && hi >= 0 ? [box('point', x(0) + w / 2 - 4, TOP + 36, 8, 8, 'ink', 4)] : []),
      ];
    },
  };
}
/** The digits of a number by place: { 2: 4, 0: 6 } for 406 (its zero included). */
function digitsOf(n: number): Map<number, number> {
  const [whole, dec = ''] = String(n).split('.');
  const out = new Map<number, number>();
  [...whole].forEach((d, i) => out.set(whole.length - 1 - i, Number(d)));
  [...dec].forEach((d, i) => out.set(-1 - i, Number(d)));
  return out;
}
const row = (c: Chart, digits: ReadonlyMap<number, number | string>, r = 0, tone?: (p: number) => Tone | undefined, id?: string): Label[] =>
  [...digits].map(([p, d]) => ({ x: c.x(p), y: c.top + 30 + r * ROW, text: String(d), size: Math.min(36, c.w * 0.8), ...(tone?.(p) ? { tone: tone(p) } : {}), ...(id ? { slide: `${id}${p}` } : {}) }));

const INTRO = "Let's put it in a place value chart.";

function chartLesson(q: HelpQuestion): Lesson | null {
  const line = lineOf(q);
  // In 7638, the 7 is worth ?
  let m = line.match(/^In ([\d ]+), the (\d) is worth \?$/);
  if (m) {
    const n = num(m[1])!, digits = digitsOf(n), places = [...digits].filter(([, d]) => d === Number(m![2])).map(([p]) => p);
    if (places.length !== 1) return null;
    const c = chart(digits.size - 1, 0), here = places[0];
    const pic = (lit?: number) => scene(c.frame(1, lit), row(c, digits));
    return talk('place', q, [[INTRO, scene(c.frame(1))], ['Every digit goes in its own column.', pic()], ['Here is the digit we want.', pic(here)], ['Your turn! Look at the top of its column. How much is this digit worth?', pic(here)]], 'Say the digit, then the name at the top of its column.');
  }
  // 7000 + 30 + 3 = ? and 530 600 = 500 000 + ? + 600.
  const plus = line.match(/^([\d ]+(?: \+ [\d ]+)+) = \?$/) ?? null;
  if (plus) {
    const each = plus[1].split(' + ').map((p) => num(p)!);
    const total = each.reduce((x, y) => x + y, 0);
    if (total < 1000 || each.length < 2 || new Set(each.map((e) => String(e).length)).size !== each.length || !each.every((e) => /^[1-9]0*$/.test(String(e)))) return null;
    const digits = digitsOf(total), c = chart(digits.size - 1, 0);
    const upTo = (k: number) => new Map(each.slice(0, k).map((e) => [String(e).length - 1, Number(String(e)[0])]));
    const end = upTo(each.length);
    const gaps = digits.size > each.length;
    const full = scene(c.frame(1), row(c, end));
    return talk('expand', q, [[INTRO, scene(c.frame(1))], ['The first part goes in its own column.', scene(c.frame(1), row(c, upTo(1)))], ['Now put in the other parts.', full], ...(gaps ? ([['An empty column needs a zero.', scene(c.frame(1), row(c, new Map([...digits].map(([p, d]) => [p, d || '0'])), 0, (p) => (end.has(p) ? undefined : 'red')))]] as [string, Scene][]) : []), ['Your turn! What number is it?', full]], gaps ? 'Read across the columns, and put a zero in every empty one.' : 'Read across the columns.');
  }
  m = line.match(/^([\d ]+) = ([\d ]+) \+ \? \+ ([\d ]+)$/);
  if (m) {
    const n = num(m[1])!, known = [num(m[2])!, num(m[3])!], digits = digitsOf(n), c = chart(digits.size - 1, 0);
    const left = digitsOf(n - known[0] - known[1]);
    const used = (p: number) => known.some((k) => digitsOf(k).get(p) === digits.get(p) && digits.get(p) !== 0);
    const plain = scene(c.frame(1), row(c, digits)), off = scene(c.frame(1, left.size - 1), row(c, digits, 0, (p) => (used(p) ? 'off' : undefined)));
    return talk('expand', q, [[INTRO, plain], ['Rub out the parts we already have.', off, 300], ['Your turn! Which part is still missing?', off]], 'Say the digit that is left, then the name at the top of its column.');
  }
  // 820 = ? tens, 2000 = ? boxes of 100, ? thousands make 4 million.
  m = line.match(/^\$?([\d ]+) = \? (tens|packs of 10|\$10 notes|boxes of 100)$/);
  if (m) {
    const n = num(m[1])!, zeros = /100$/.test(m[2]) ? 2 : 1, digits = digitsOf(n), c = chart(digits.size - 1, 0);
    const pic = (cover: boolean) => scene(c.frame(1), row(c, digits, 0, (p) => (cover && p < zeros ? 'off' : undefined)), cover && box('lid', c.x(zeros - 1) - c.w / 2 + 3, c.top + 4, c.w * zeros - 6, ROW - 8, 'red', 8));
    return talk('tens-in', q, [[INTRO, pic(false)], [zeros === 1 ? 'We are counting tens. So cover the ones.' : 'We are counting hundreds. So cover the tens and the ones.', pic(true), 300], [zeros === 1 ? 'Your turn! Read what is left. How many tens is that?' : 'Your turn! Read what is left. How many hundreds is that?', pic(true)]], 'Read all the digits that are not covered, as one number.');
  }
  return null;
}

/** 4.9 × 10, 780 ÷ 1000, 95 mm = ? cm: the digits slide. */
function slideLesson(q: HelpQuestion): Lesson | null {
  if (q.choiceLabels?.length) return null;
  const line = lineOf(q);
  let from: number | null = null, by = 0;
  let m = line.match(/^([\d. ]+) ([×÷]) (10|100|1000) = \?$/);
  let unit = false;
  if (m) [from, by] = [num(m[1]), (m[2] === '×' ? 1 : -1) * (m[3].length - 1)];
  else if ((m = line.match(/^10 times (bigger|smaller) than ([\d ]+) is \?$/))) [from, by] = [num(m[2]), m[1] === 'bigger' ? 1 : -1];
  else if ((m = line.match(/^(0\.\d+) = \?\/1000$/))) [from, by] = [num(m[1]), 3];
  else if ((m = line.match(/^(\d+)\/(10|100) = \?$/)) && Number(m[1]) < Number(m[2])) [from, by] = [num(m[1]), m[2] === '10' ? -1 : -2];
  else if ((m = line.match(/^(\d+\.\d) = \?\/10$/))) [from, by] = [num(m[1]), 1];
  else if ((m = line.match(/^(\d+)% = \?$/)) && Number(m[1]) < 100) [from, by] = [num(m[1]), -2];
  else if ((m = line.match(/^1% of (\d+) = \?$/))) [from, by] = [num(m[1]), -2];
  else if ((m = line.match(/^([\d. ]+) (km|m|cm|mm|kg|g|L|mL) = \? (km|m|cm|mm|kg|g|L|mL)$/))) {
    const size: Record<string, number> = { km: 6, m: 3, cm: 1, mm: 0, kg: 13, g: 10, L: 23, mL: 20 };
    [from, by] = [num(m[1]), size[m[2]] - size[m[3]]];
    unit = true;
    if (Math.abs(by) > 3) return null;
  }
  if (!from || !by) return null;
  const to = Number((from * 10 ** by).toFixed(6)), before = digitsOf(from);
  // Zeros at the front ("0.34") are only there to hold the place, so they do not slide.
  const lead = Math.max(...[...before].filter(([, d]) => d).map(([p]) => p)), last = Math.min(...[...before].filter(([, d]) => d).map(([p]) => p));
  const real = [...before].filter(([p]) => p <= lead && (p >= last || by < 0 ? p >= Math.min(last, 0) : true));
  const after = digitsOf(to);
  const hi = Math.max(lead, 0, ...after.keys()), lo = Math.min(...real.map(([p]) => p), 0, ...after.keys());
  if (hi - lo > 8) return null;
  const c = chart(hi, lo);
  const start = scene(c.frame(1), row(c, new Map(real), 0, undefined, 'd'));
  // The digits that count slide; zeros past the end are dropped.
  const slid = new Map(real.filter(([p]) => after.has(p + by)).map(([p, d]) => [p, d]));
  const moved: Label[] = [...slid].map(([p, d]) => ({ x: c.x(p + by), y: c.top + 30, text: String(d), size: Math.min(36, c.w * 0.8), slide: `d${p}` }));
  const gaps = [...after.keys()].filter((p) => ![...slid.keys()].some((s) => s + by === p));
  const end = scene(c.frame(1), moved), asked = scene(c.frame(1), gaps.map((p) => box(`g${p}`, c.x(p) - c.w / 2 + 5, c.top + 6, c.w - 10, 46, 'gold', 8)), moved);
  const steps = Math.abs(by), up = by > 0;
  const many = ['', '1 column', '2 columns', '3 columns'][steps];
  const how = `${up ? 'Every digit slides to the left' : 'Every digit slides to the right'}, ${many}.`;
  const by10 = ['', '10', '100', '1000'][steps];
  return talk('slide', q, [
    [INTRO, scene(c.frame(1))],
    ['Here is the number we start with.', start],
    [unit ? (up ? `One big unit is ${by10} small ones. So we multiply by ${by10}.` : `${by10} small ones make one big unit. So we divide by ${by10}.`) : up ? `It gets ${by10} times bigger.` : `It gets ${by10} times smaller.`, start],
    [how, end, 700],
    [gaps.length ? 'Your turn! The gold spaces need zeros. What number is it now?' : 'Your turn! What number is it now?', asked],
  ], gaps.length ? 'Read across the columns, with a zero in each gold space.' : 'Read across the columns. Remember where the point is.', scene(c.frame(1), row(c, after)));
}

// ---------------------------------------------------------------- comparing

const SIGNS = /^(\S.*?) ?([<>=≤≥]) ?(.*\S)$/;

function compareLesson(q: HelpQuestion): Lesson | null {
  const labels = q.choiceLabels ?? q.choices?.map(show);
  if (!labels) return null;
  const line = lineOf(q), ask = `${q.prompt ?? ''} ${line}`;
  const big = /biggest/i.test(ask), small = /smallest = |smallest number is|smallest\?/i.test(ask);
  if (/true/i.test(ask) && labels.every((l) => SIGNS.test(l))) {
    // Two numbers and the sign between them.
    // A choice may slip in another number: only the pair most choices use is drawn.
    const pairs = labels.map((l) => l.match(SIGNS)!).map((s) => [s[1], s[3]].sort().join()), most3 = pairs.find((p) => pairs.filter((o) => o === p).length > 2);
    const [, a, , b] = labels[pairs.indexOf(most3 ?? '')]?.match(SIGNS) ?? [];
    const x = a ? num(a) : null, y = b ? num(b) : null;
    if (x === null || y === null || x === y) return null;
    const wide = 300, most = Math.max(x, y), low = Math.min(x, y) * 0.75;
    const len = (v: number) => 60 + ((v - low) / (most - low)) * (wide - 60);
    const pic = (n: number) => scene([x, y].slice(0, n).flatMap((v, i) => [box(`b${i}`, 12, 70 + i * 90, len(v), 56, i ? 'red' : 'blue', 8), { ...text(12 + len(v) / 2, 98 + i * 90, show(v), 90, 26, 'pale') }]));
    return talk('compare-two', q, [['Which number is bigger? Look at the bars.', pic(0)], ['Here is the first number.', pic(1)], ['And here is the other one.', pic(2)], ['The wide side of the sign goes next to the bigger number.', pic(2)], ['Your turn! Which one is true?', pic(2)]], 'Find the bigger number. The wide side of the sign must be next to it.');
  }
  const n = labels.map(num);
  if (!big && !small) return null;
  if (n.some((v) => v === null)) return null;
  const values = n as number[];
  if (values.some((v) => v < 0)) {
    // On a number line: the smallest is furthest left.
    const lo = Math.min(...values), hi = Math.max(...values, 0), x = (v: number) => 34 + ((v - lo) / (hi - lo)) * 312;
    const Y = 190, sorted = [...values].sort((a, b) => a - b);
    // A label goes up a step only when the one beside it is too close.
    const steps: number[] = [];
    sorted.forEach((v, i) => steps.push(i && x(v) - x(sorted[i - 1]) < 62 ? steps[i - 1] + 1 : 0));
    const base = [pen('line', `M 12 ${Y} H 368`, 'line', 5), box('zero', x(0) - 2, Y - 18, 4, 36, 'line', 2), text(x(0), Y + 38, '0', 30, 22)];
    const all = scene(base, sorted.flatMap((v, i) => [{ id: `p${i}`, k: 'circle' as const, x: x(v), y: Y, r: 9, tone: 'blue' as const }, ...[text(Math.min(350, Math.max(30, x(v))), Y - 34 - steps[i] * 32, show(v), 60, 21, 'blue')]]));
    return talk('compare-line', q, [["Let's put them on a number line.", scene(base)], ['Numbers below zero go on the left.', all], [small ? 'The further left a number is, the smaller it is.' : 'The further right a number is, the bigger it is.', all], [small ? 'Your turn! Which one is the smallest?' : 'Your turn! Which one is the biggest?', all]], small ? 'Look for the number at the left end.' : 'Look for the number at the right end.');
  }
  const places = values.map(digitsOf);
  const hi = Math.max(...places.flatMap((d) => [...d.keys()])), lo = Math.min(...places.flatMap((d) => [...d.keys()]));
  const c = chart(hi, lo, values.length);
  /** `still`: the numbers still in it; the others fade. */
  const pic = (lit?: number, still: readonly Map<number, number>[] = places) => scene(c.frame(values.length, lit), places.flatMap((d, r) => row(c, d, r, () => (still.includes(d) ? undefined : 'off'))), lo < 0 && range(1, values.length - 1).map((r) => box(`pt${r}`, c.x(0) + c.w / 2 - 4, c.top + 36 + r * ROW, 8, 8, 'ink', 4)));
  const at = (d: Map<number, number>, p: number) => d.get(p) ?? 0;
  // The places looked at, from the left, until only one number is still in it.
  let left = places;
  const looks: number[] = [], ins: Map<number, number>[][] = [];
  for (let p = hi; p >= lo && left.length > 1; p--) {
    const best = (big ? Math.max : Math.min)(...left.map((d) => at(d, p)));
    const kept = left.filter((d) => at(d, p) === best);
    looks.push(p);
    ins.push(left);
    left = kept;
  }
  if (!looks.length) return null;
  const word = big ? 'biggest' : 'smallest';
  return talk('compare', q, [
    ["Let's line the numbers up in a place value chart.", scene(c.frame(values.length))],
    ['Every digit goes in its own column.', pic()],
    [`Start with the column on the left. Look for the ${word} digit. An empty space counts as zero.`, pic(looks[0])],
    ...(looks.length > 1 ? ([['Two or more are the same. So look at the next column.', pic(looks[1], ins[1])]] as [string, Scene][]) : []),
    ...(looks.length > 2 ? ([['Still the same? Keep going to the right.', pic(looks[looks.length - 1], ins[looks.length - 1])]] as [string, Scene][]) : []),
    [`Your turn! Which number is the ${word}?`, pic(looks[looks.length - 1], ins[looks.length - 1])],
  ], 'Look down one column at a time, starting on the left.');
}

/** "Which number is between 82 and 88?" and "Which list goes from smallest to largest?". */
function orderLesson(q: HelpQuestion): Lesson | null {
  const labels = q.choiceLabels ?? q.choices?.map(show);
  const between = q.prompt?.match(/^Which number is between ([\d ]+) and ([\d ]+)\?$/);
  if (between && labels) {
    const a = num(between[1])!, b = num(between[2])!, Y = 190;
    const base = [pen('line', `M 12 ${Y} H 368`, 'line', 5)];
    const ends = [...base, ...[[90, a], [290, b]].flatMap(([x, v]) => [box(`t${x}`, x - 3, Y - 18, 6, 36, 'line', 2), text(x, Y + 40, show(v), 110, 26)])];
    const zone = scene(box('zone', 96, Y - 60, 188, 56, 'gold', 14), ends, text(190, Y - 32, '?', 60, 34));
    return talk('between', q, [["Let's use a number line.", scene(base)], ['Here are the two numbers.', scene(ends)], ['The number we want goes in this space.', zone], ['Your turn! Which number is bigger than the first one, and smaller than the second one?', zone]], 'It must be bigger than the left number, and smaller than the right number.');
  }
  if (!/smallest to largest/i.test(`${q.prompt} ${lineOf(q)}`) || !labels?.length) return null;
  const values = labels[0].split(', ').map(num);
  if (values.some((v) => v === null) || values.length > 5) return null;
  const list = values as number[];
  const c = chart(Math.max(...list.map((v) => String(v).length)) - 1, 0, list.length);
  const pic = (lit?: number) => scene(c.frame(list.length, lit), list.flatMap((v, r) => row(c, digitsOf(v), r)));
  return talk('order', q, [["Let's line the numbers up in a place value chart.", scene(c.frame(list.length))], ['Every digit goes in its own column.', pic()], ['The fewest digits is the smallest number.', pic(c.hi)], ['If they have the same number of digits, start at the left and look for the smaller digit.', pic(c.hi)], ['Your turn! Which list goes from smallest to largest?', pic(c.hi)]], 'Find the smallest number first. Then look for the next one up.');
}

/** Bigger numbers: odd or even is all in the last digit. Small ones are paired up (grid.ts). */
function oddEven(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), labels = q.choiceLabels ?? q.choices?.map(show);
  const pick = line.match(/^(Odd|Even) = \?$/), next = line.match(/^The next (odd|even) number after ([\d ]+) is \?$/);
  if (!pick && !next) return null;
  const values = pick ? (labels ?? []).map(num) : [num(next![2])];
  if (!values.length || values.some((v) => v === null || v < 0)) return null;
  const list = values as number[], even = /even/i.test((pick ?? next)![1]);
  const c = chart(Math.max(...list.map((v) => String(v).length)) - 1, 0, list.length);
  const pic = (lit?: number) => scene(c.frame(list.length, lit), list.flatMap((v, r) => row(c, digitsOf(v), r)));
  const rule = even ? 'Even numbers end in 0, 2, 4, 6 or 8.' : 'Odd numbers end in 1, 3, 5, 7 or 9.';
  return talk('odd-even', q, [['Is it odd or even? The last digit tells you.', pic()], ['Only look at the ones.', pic(0)], [rule, pic(0)], [next ? 'Your turn! Count on until you get to one of those.' : even ? 'Your turn! Which number is even?' : 'Your turn! Which number is odd?', pic(0)]], rule);
}

/** Rounding first, to get an easy sum: 703 + 197 is about ?, 59.7 × 4 ≈ ?. */
function estimateLesson(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^([\d. ]+) ([+−×÷]) ([\d. ]+) (?:is about|≈) \?$/);
  if (!m || !askOf(q)) return null;
  const a = num(m[1])!, b = num(m[3])!;
  const to = Number(q.prompt?.match(/nearest (10|100)\b/)?.[1] ?? (/nearest thousand/.test(q.prompt ?? '') ? 1000 : 10));
  const near = (v: number) => (v < 10 && Number.isInteger(v) ? v : Math.round(v / to) * to);
  const pic = (first: boolean, second: boolean, asks: boolean) =>
    scene(
      [[a, 86, first, 'blue'], [b, 294, second, 'red']].flatMap(([v, x, done, tone]) => [
        box(`n${x}`, (x as number) - 74, 20, 148, 62, tone as Tone, 12),
        text(x as number, 51, show(v as number), 136, 32, 'pale'),
        ...(done ? [pen(`a${x}`, `M ${x} 92 V 136 M ${(x as number) - 11} 124 L ${x} 137 L ${(x as number) + 11} 124`, 'ink', 4), box(`r${x}`, (x as number) - 74, 148, 148, 62, 'gold', 12), text(x as number, 179, show(near(v as number)), 136, 32)] : []),
      ]),
      text(190, 51, m[2], 40, 34),
      second && text(190, 179, m[2], 40, 34),
      asks && text(190, 262, `${show(near(a))} ${m[2]} ${show(near(b))} = ?`, 340, 34),
    );
  return talk('estimate', q, [['About means close to. So make the numbers easy first.', pic(false, false, false)], ['Round the first number.', pic(true, false, false)], ['Now the second number.', pic(true, true, false)], ['Your turn! Work out the easy one. About how much is it?', pic(true, true, true)]], 'Use the gold numbers.');
}

export const BLOCK_LESSONS: ((q: HelpQuestion) => Lesson | null)[] = [blockLesson, chartLesson, compareLesson, orderLesson, oddEven, estimateLesson, slideLesson];
