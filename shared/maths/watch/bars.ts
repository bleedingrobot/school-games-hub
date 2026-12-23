/**
 * Lessons drawn with bars, circles and groups cut into equal parts: fractions, percentages, decimals as fractions, ratio,
 * chance, and units changed one block at a time ("2 h 30 min").
 */
import { show } from '../help/read';
import type { HelpQuestion } from '../help/types';
import { askOf, box, pen, range, scene, talk, text, type Label, type Lesson, type Scene, type Shape, type Tone } from './kit';

const lineOf = (q: HelpQuestion) => q.parts.join(' ').replace(/\u00a0/g, ' ');
const X = 16, W = 348;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
type Fraction = readonly [top: number, bottom: number];
type Steps = [say: string, picture: Scene, after?: number][];

/** A bar cut into equal parts: the first `on` parts in one colour, then (from `also`) more in others. Many parts lose their cuts. */
function bar(id: string, y: number, h: number, parts: number, colours: readonly [n: number, tone: Tone][], x = X, w = W): Shape[] {
  const each = w / parts, tones = colours.flatMap(([n, tone]) => range(1, n).map(() => tone));
  if (each < 6) {
    let at = 0;
    return [box(`${id}w`, x, y, w, h, 'pale', 3), ...colours.map(([n, tone], i) => { const piece = box(`${id}c${i}`, x + at * each, y, n * each, h, tone, 2); at += n; return piece; })];
  }
  return range(0, parts - 1).map((i) => box(`${id}${i}`, x + i * each, y, each, h, tones[i] ?? 'pale', 2));
}
/** 3/4 with its line, like on paper. */
const frac = (x: number, y: number, [top, bottom]: readonly [number | string, number | string], size = 24, tone: Tone = 'ink'): (Label | Shape)[] => {
  const wide = Math.max(String(top).length, String(bottom).length) * size * 0.62 + 6;
  return [text(x, y - size * 0.62, String(top), 90, size, tone), box(`f${x}-${y}`, x - wide / 2, y - 1.5, wide, 3, tone, 0), text(x, y + size * 0.68, String(bottom), 90, size, tone)];
};
const read = (t: string | undefined): Fraction | null => {
  const m = t?.match(/^(\d+)\/(\d+)$/);
  return m && Number(m[2]) ? [Number(m[1]), Number(m[2])] : null;
};
const labelsOf = (q: HelpQuestion) => q.choiceLabels ?? q.choices?.map(show);

// ---------------------------------------------------------------- how much is shaded, and chance

const slice = (i: number, n: number, r = 128, cx = 190, cy = 160) => {
  const at = (k: number) => [cx + r * Math.sin((2 * Math.PI * k) / n), cy - r * Math.cos((2 * Math.PI * k) / n)].map((v) => v.toFixed(1)).join(' ');
  return `M ${cx} ${cy} L ${at(i)} A ${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${at(i + 1)} Z`;
};
function circleLesson(q: HelpQuestion): Lesson | null {
  const f = q.figure as { kind?: string; parts?: number; shaded?: number } | undefined;
  if (f?.kind !== 'spinner' || !f.parts || f.parts < 2 || f.shaded === undefined) return null;
  const want = read(askOf(q)?.answer);
  const other = /not /i.test(`${q.prompt} ${lineOf(q)}`);
  const n = other ? f.parts - f.shaded : f.shaded;
  if (!want || want[0] !== n || want[1] !== f.parts) return null;
  const chance = /chance/i.test(`${q.prompt} ${lineOf(q)}`);
  const pie = (lit: boolean) => scene(range(0, f.parts! - 1).map((i): Shape => ({ id: `s${i}`, k: 'path', d: slice(i, f.parts!), tone: lit && other && i >= f.shaded! ? 'gold' : i < f.shaded! ? 'blue' : 'pale', fill: true, thick: 3 })));
  return talk('parts', q, [
    ['The parts are all the same size.', pie(false)],
    ['Count all the parts. That is the bottom number.', pie(false)],
    [other ? (chance ? 'Now count the parts that are not that colour. That is the top number.' : 'Now count the parts that are not shaded. That is the top number.') : chance ? 'Now count the parts with that colour. That is the top number.' : 'Now count the shaded parts. That is the top number.', pie(true)],
    [chance ? 'Your turn! What is the chance?' : 'Your turn! Which fraction is it?', pie(true)],
  ], 'Top number: the parts we want. Bottom number: all the parts.');
}

/** A group of things, counters in a bag, or the faces of a dice. */
function groupLesson(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), want = read(askOf(q)?.answer);
  if (!want) return null;
  const items = [...(q.parts[0] ?? '')].filter((c) => /\p{Extended_Pictographic}/u.test(c));
  const ask = 'Your turn! Which fraction is it?';
  if (items.length > 1 && items.length <= 12 && want[1] === items.length) {
    const across = items.length > 6 ? 4 : items.length > 4 ? 3 : items.length;
    const pic = (ring: boolean) => scene(ring && box('ring', 12, 40, 356, 240, 'pale', 24), items.map((e, i) => text(190 + ((i % across) - (across - 1) / 2) * 84, (items.length > across ? 100 : 160) + Math.floor(i / across) * 80, e, 200, 50)));
    return talk('group', q, [['Look at the whole group.', pic(false)], ['Count them all. That is the bottom number.', pic(true)], ['Now count only the ones the question asks about. That is the top number.', pic(true)], [ask, pic(true)]], 'Top number: the ones we want. Bottom number: all of them.');
  }
  const bag = q.prompt?.match(/^A bag has (\d+) (\w+) and (\d+) (\w+) counters/), colour = line.match(/^Chance of (\w+) = \?$/)?.[1];
  if (bag && colour) {
    const a = Number(bag[1]), b = Number(bag[3]), n = a + b;
    if (want[1] !== n || n > 15) return null;
    const tone = (c: string): Tone => (({ red: 'red', blue: 'blue', green: 'green', yellow: 'gold' }) as Record<string, Tone>)[c] ?? 'ink';
    const pic = (dim: boolean) => scene(range(0, n - 1).map((i): Shape => ({ id: `c${i}`, k: 'circle', x: 58 + (i % 5) * 66, y: 90 + Math.floor(i / 5) * 66, r: 26, tone: dim && (i < a ? bag[2] : bag[4]) !== colour ? 'off' : tone(i < a ? bag[2] : bag[4]) })));
    return talk('chance', q, [['Here are the counters in the bag.', pic(false)], ['Count them all. That is the bottom number.', pic(false)], ['Now count only the colour we want. That is the top number.', pic(true)], ['Your turn! What is the chance?', pic(true)]], 'Top number: the ones we want. Bottom number: all of them.');
  }
  if (/^A fair dice is rolled/.test(q.prompt ?? '')) {
    const m = line.match(/^Chance of (?:(less than|more than|not a|a) (\d)|an? (even|odd) number) = \?$/);
    if (!m) return null;
    const v = Number(m[2]);
    const good = range(1, 6).filter((k) => (m[3] ? (k % 2 === 0) === (m[3] === 'even') : m[1] === 'less than' ? k < v : m[1] === 'more than' ? k > v : m[1] === 'a' ? k === v : k !== v));
    if (good.length * want[1] !== want[0] * 6) return null;
    const pic = (lit: boolean) => scene(range(1, 6).flatMap((k) => { const x = 76 + ((k - 1) % 3) * 114, y = 96 + Math.floor((k - 1) / 3) * 120; return [box(`d${k}`, x - 42, y - 42, 84, 84, lit && good.includes(k) ? 'gold' : 'pale', 16), text(x, y, String(k), 60, 44)]; }));
    return talk('chance', q, [['Here is everything the dice can land on.', pic(false)], ['There are 6 ways it can land. 6 is the bottom number.', pic(false)], ['The gold ones are the ones we want. Count them for the top number.', pic(true)], [want[1] === 6 ? 'Your turn! What is the chance?' : 'Your turn! What is the chance? Make the fraction as simple as you can.', pic(true)]], want[1] === 6 ? 'Top number: the gold ones. Bottom number: all 6.' : 'Divide the top and the bottom by the same number.');
  }
  return null;
}

// ---------------------------------------------------------------- which is bigger, which is the same

/** The size of "3/4", "0.4", "80%", and how many parts to cut its bar into. */
function amount(t: string): { v: number; on: number; parts: number } | null {
  const f = read(t.replace('½', '1/2'));
  if (f) return { v: f[0] / f[1], on: f[0], parts: f[1] };
  const p = t.match(/^(\d+(?:\.\d+)?)%$/), d = p ? Number(p[1]) / 100 : /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
  if (d === null) return null;
  const parts = Number.isInteger(Math.round(d * 1000) / 100) ? 10 : 100;
  return { v: d, on: Math.round(d * parts), parts };
}
function compareBars(q: HelpQuestion): Lesson | null {
  const labels = labelsOf(q), line = lineOf(q);
  if (!labels || labels.length !== 4) return null;
  const each = labels.map(amount);
  if (each.some((a) => !a) || !labels.some((l) => /[/%]/.test(l) || line.includes('/') || line.includes('½') || line.includes('%'))) return null;
  const all = `${q.prompt ?? ''} ${line}`;
  const m = line.replace(/^Simplify /, '').match(/^(\S+) (?:=|is the same as|is about) \?$/);
  const half = line.match(/^Which is (more|less) than 1\/2 \?$/);
  const ref = m ? amount(m[1]) : half ? amount('1/2') : null;
  const mode = half ? half[1] : m && ref ? (/about/.test(line) ? 'about' : 'same') : /smallest/i.test(all) ? 'smallest' : /biggest/i.test(all) ? 'biggest' : null;
  if (!mode || (ref && (ref.v > 1 || !ref.v))) return null;
  const w = 268, x = 96, H = 34, first = ref ? 78 : 22, step = ref ? 58 : 72;
  const top = ref && [...bar('r', 14, H, ref.parts, [[ref.on, 'gold']], x, w), text(48, 14 + H / 2, half ? '1/2' : m![1], 84, 24)];
  const lines = ref && pen('cut', `M ${x + ref.v * w} 8 V ${first + 3 * step + H + 6}`, 'red', 3);
  const rows = (n: number) => each.slice(0, n).flatMap((a, i) => [...bar(`b${i}`, first + i * step, H, a!.v > 1 ? 1 : a!.parts, [[a!.v > 1 ? 1 : a!.on, a!.v > 1 ? 'red' : 'blue']], x, w), text(48, first + i * step + H / 2, labels[i], 84, 24)]);
  const wall = scene(top ?? undefined, rows(4)), cut = scene(top ?? undefined, rows(4), lines || undefined);
  const steps: Steps = [["Let's draw each one as a bar. The bars are all the same length.", scene(top ?? undefined)]];
  if (ref) {
    steps.push([half ? 'The gold bar is one half.' : 'The gold bar is the one we start with.', scene(top!)], ['Here are the ones to choose from.', wall], ['Follow the red line down from the gold bar.', cut]);
    steps.push([mode === 'more' ? 'Your turn! Which one goes past the line?' : mode === 'less' ? 'Your turn! Which one stops before the line?' : mode === 'about' ? 'Your turn! Which one stops closest to the line?' : 'Your turn! Which one stops exactly at the line?', cut]);
  } else steps.push(['Here they are. More blue means a bigger number.', wall], [mode === 'biggest' ? 'Your turn! Which one is the biggest?' : 'Your turn! Which one is the smallest?', wall]);
  return talk('compare-bars', q, steps, ref ? 'Look where each blue part ends.' : mode === 'biggest' ? 'Look for the longest blue part.' : 'Look for the shortest blue part.');
}

/** 1/4 = ?/24, 3/5 = 9/?, 6/12 = 1/?, 3/3 = ?, 1 = ?/8. */
function sameSize(q: HelpQuestion): Lesson | null {
  if (labelsOf(q)) return null;
  const line = lineOf(q);
  let m = line.match(/^1 = \?\/(\d+)$/) ?? line.match(/^(\d+)\/\1 = \?$/);
  if (m) {
    const n = Number(m[1]), one = [text(190, 60, '1 whole', 200, 24)], all = scene(one, bar('b', 90, 70, n, [[n, 'blue']])), top = line.startsWith('1');
    return talk('whole', q, [['Here is one whole bar.', scene(one, box('w', X, 90, W, 70, 'blue'))], ['Now cut it into equal parts.', all], [top ? 'Your turn! How many parts make the whole bar?' : 'Your turn! All the parts are blue. How much is that?', all]], top ? 'Count every part.' : 'All of the parts together make one whole.');
  }
  m = line.match(/^(\d+)\/(\d+) = (\d+|\?)\/(\d+|\?)$/);
  const answer = askOf(q)?.value;
  if (!m || !answer || !line.includes('?')) return null;
  const a: Fraction = [Number(m[1]), Number(m[2])], b: Fraction = [m[3] === '?' ? answer : Number(m[3]), m[4] === '?' ? answer : Number(m[4])];
  const under = (n: number) => scene(bar('a', 40, 62, a[1], [[a[0], 'blue']]), frac(190, 134, a, 22, 'blue'), n > 0 && bar('b', 176, 62, b[1], n > 1 ? [[b[0], 'gold']] : []), n > 1 && frac(190, 270, [m![3], m![4]], 22));
  return talk('same-size', q, [['Here is the first fraction.', under(0)], ['This bar is the same length, cut into a different number of parts.', under(1)], ['Colour the same amount.', under(2)], [m[3] === '?' ? 'Your turn! How many parts are gold?' : 'Your turn! How many parts are there altogether?', under(2)]], m[3] === '?' ? 'The bottom number was multiplied or divided. Do the same to the top number.' : 'The top number was multiplied or divided. Do the same to the bottom number.');
}

/** 9/10 = ? %, 0.17 = ? %, 1/2 = ? as a decimal: a hundred square. */
function hundredSquare(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(\S+) = \? ?(%?)$/);
  if (!m || labelsOf(q)) return null;
  const a = amount(m[1]), n = a && Math.round(a.v * 100);
  if (!a || !n || a.v >= 1 || Math.abs(a.v * 100 - n) > 1e-9 || !/[/.]/.test(m[1])) return null;
  const S = 27, x0 = 55, y0 = 20, f = read(m[1]);
  const pic = (on: number) => scene(range(0, 99).map((i) => box(`q${i}`, x0 + Math.floor(i / 10) * S, y0 + (i % 10) * S, S, S, i < on ? 'blue' : 'pale', 0)), box('edge', x0 - 2, y0 - 2, 0, 0, 'ink'));
  const steps: Steps = [['Here is a square cut into 100 small parts.', pic(0)]];
  if (f && f[1] < 100) steps.push(['We need this fraction of the 100 parts. So divide 100 by the bottom number.', pic(100 / f[1])], ['Then take as many of those as the top number says.', pic(n)]);
  else steps.push(['Colour in the part we have.', pic(n)]);
  if (f?.[0] === 1 && f[1] < 100) steps.splice(2, 1);
  steps.push([m[2] ? 'Percent means out of 100.' : 'Each small square is one hundredth. That is 0.01.', pic(n)], [m[2] ? 'Your turn! How many out of 100 are blue?' : 'Your turn! How much is blue? Write it as a decimal.', pic(n)]);
  return talk('hundred', q, steps, 'Each full column is 10. Count the columns, then the small squares left over.');
}

// ---------------------------------------------------------------- adding, making a whole, mixed numbers

function addFractions(q: HelpQuestion): Lesson | null {
  const line = lineOf(q);
  const bond = line.match(/^(\d+)\/(\d+) \+ \?(?:\/\2)? = 1$/) ?? line.match(/^\?(?:\/\d+)? \+ (\d+)\/(\d+) = 1$/);
  if (bond) {
    const [k, n] = [Number(bond[1]), Number(bond[2])];
    const pic = (gold: boolean) => scene(text(190, 60, '1 whole', 200, 24), bar('b', 90, 74, n, gold ? [[k, 'blue'], [n - k, 'gold']] : [[k, 'blue']]), gold && [...frac(X + (W * k) / n / 2, 200, [k, n], 24, 'blue'), text(X + W * (k / n + (1 - k / n) / 2), 200, '?', 40, 34)]);
    return talk('make-one', q, [["Let's fill up one whole bar.", scene(text(190, 60, '1 whole', 200, 24), bar('b', 90, 74, n, []))], ['Here is the part we have.', pic(false)], ['The gold part is what is missing.', pic(true)], [line.includes('?/') ? 'Your turn! How many gold parts are there?' : 'Your turn! Which fraction is gold?', pic(true)]], 'Count the gold parts. The bottom number stays the same.');
  }
  const m = line.match(/^(\d+)(?:\/(\d+))? ([+−]) (\d+)\/(\d+) = (1 )?\?(?:\/(\d+))?$/);
  if (!m) return null;
  const a: Fraction = [Number(m[1]), Number(m[2] ?? 1)], b: Fraction = [Number(m[4]), Number(m[5])], plus = m[3] === '+';
  const n = lcm(a[1], b[1]), x = (a[0] * n) / a[1], y = (b[0] * n) / b[1], total = plus ? x + y : x - y;
  const top = plus ? total : x;
  if (n > 40 || top > 2 * n) return null;
  const long = top > n, cut = a[1] !== n || b[1] !== n;
  // Up to two bars, one under the other; the parts run on from the first to the second.
  const strip = (id: string, y0: number, parts: number, tones: readonly Tone[]) => range(0, long ? 1 : 0).flatMap((r) => { const mine = tones.slice(r * parts, (r + 1) * parts); return range(0, parts - 1).map((i) => box(`${id}${r}-${i}`, X + (i * W) / parts, y0 + r * 66, W / parts, 56, mine[i] ?? 'pale', 2)); });
  const fill = (k: number, tone: Tone) => range(1, k).map(() => tone);
  const first = scene(strip('b', 60, a[1], fill(a[0], 'blue')));
  const recut = scene(strip('b', 60, n, fill(x, 'blue')));
  const done = scene(strip('b', 60, n, plus ? [...fill(x, 'blue'), ...fill(y, 'red')] : [...fill(x - y, 'blue'), ...fill(y, 'off')]));
  const steps: Steps = [[m[2] ? 'Here is the first fraction.' : a[0] === 1 ? 'Here is one whole bar.' : 'Here are the whole bars.', first]];
  if (cut) steps.push(['The parts must be the same size. So cut them up smaller.', recut]);
  steps.push([plus ? 'Now put in the other fraction, in red.' : 'Now take the other fraction away. Those parts go grey.', done, 300]);
  const one = Boolean(m[6]), simple = q.choiceLabels && read(askOf(q)?.answer)?.[1] !== n;
  steps.push([one ? 'Your turn! The top bar is one whole. How many parts are in the next bar?' : m[7] ? (plus ? 'Your turn! How many parts are coloured?' : 'Your turn! How many blue parts are left?') : simple ? 'Your turn! Which fraction is it? Make it as simple as you can.' : plus ? 'Your turn! Which fraction is coloured?' : 'Your turn! Which fraction is still blue?', done]);
  return talk('add-fractions', q, steps, one ? 'Only count the coloured parts in the second bar.' : 'Count the parts for the top number. The bottom number is how many parts make one whole.');
}

/** 1 2/4 = ?/4, 25/6 = ? 1/6, 5/2 = ?. */
function mixed(q: HelpQuestion): Lesson | null {
  const line = lineOf(q);
  const up = line.match(/^(\d+) (\d+)\/(\d+) = \?\/\3$/), down = line.match(/^(\d+)\/(\d+) = \?(?: (\d+)\/\2)?$/);
  const labels = labelsOf(q);
  if (!up && !(down && (down[3] || labels?.every((l) => /^\d+ \d+\/\d+$/.test(l))))) return null;
  const n = Number((up ?? down)![up ? 3 : 2]), k = up ? Number(up[1]) * n + Number(up[2]) : Number(down![1]);
  const rows = Math.ceil(k / n);
  if (rows > 6 || rows < 1 || k <= n) return null;
  const H = Math.min(44, 280 / rows - 8), y = (r: number) => 24 + r * (H + 8);
  const pic = (cuts: boolean, count: number) => scene(range(0, rows - 1).flatMap((r) => { const on = Math.min(n, Math.max(0, count - r * n)); return cuts || on < n ? bar(`r${r}-`, y(r), H, n, [[on, on === n ? 'blue' : 'red']]) : [box(`w${r}`, X, y(r), W, H, 'blue')]; }));
  if (up) return talk('mixed', q, [['Here are the whole bars, and the part of a bar.', pic(false, k)], ['Now cut every whole bar into the same parts.', pic(true, k)], ['Your turn! How many parts are coloured altogether?', pic(true, k)]], 'Multiply the whole bars by the parts in each one. Then add the extra parts.');
  return talk('mixed', q, [["Let's fill up whole bars.", pic(true, 0)], ['The bottom number says how many parts make one whole.', pic(true, n)], ['Keep filling until all the parts are used.', pic(true, k)], [down![3] ? 'Your turn! How many whole bars are full?' : 'Your turn! How many whole bars, and what fraction is left over?', pic(true, k)]], 'Blue bars are full. The red parts are left over.');
}

/** 5/10, 6/10, 7/10, ? and 4/5, 3/5, 2/5, ?. */
function countFractions(q: HelpQuestion): Lesson | null {
  const cells = q.parts.join(' ').split(/,\s*/).map((c) => c.trim());
  if (cells.length < 3 || cells.at(-1) !== '?') return null;
  const known = cells.slice(0, -1).map(read);
  if (known.some((f) => !f || f[1] !== known[0]![1])) return null;
  const n = known[0]![1], H = 44, row = (i: number) => 24 + i * 72;
  const pic = (upTo: number, ask: boolean) => scene(known.slice(0, upTo).flatMap((f, i) => [...bar(`r${i}-`, row(i), H, n, [[f![0], 'blue']], 84, 280), text(40, row(i) + H / 2, cells[i], 74, 24)]), ask && [...bar('q', row(known.length), H, n, [], 84, 280), text(40, row(known.length) + H / 2, '?', 40, 32)]);
  const up = known[1]![0] > known[0]![0];
  return talk('count-fractions', q, [["Let's draw them as bars.", pic(1, false)], [up ? 'Every bar has one more part.' : 'Every bar has one less part.', pic(known.length, false)], ['Your turn! What comes next?', pic(known.length, true)]], 'The bottom number stays the same. Only the top number changes.');
}

/** 3 ÷ 1/5 and 1/2 ÷ 5. */
function divideFractions(q: HelpQuestion): Lesson | null {
  const line = lineOf(q);
  let m = line.match(/^(\d+) ÷ 1\/(\d+) = \?$/);
  if (m && Number(m[1]) <= 9) {
    const k = Number(m[1]), n = Number(m[2]), gap = k > 6 ? 5 : 10, H = Math.min(50, 274 / k - gap);
    const pic = (cut: boolean) => scene(range(0, k - 1).flatMap((r) => (cut ? bar(`r${r}-`, 24 + r * (H + gap), H, n, [[n, 'blue']]) : [box(`w${r}`, X, 24 + r * (H + gap), W, H, 'blue')])));
    return talk('divide-fractions', q, [['Here are the whole bars.', pic(false)], ['How many small parts fit in them? Cut every bar into those parts.', pic(true)], ['Your turn! How many parts are there altogether?', pic(true)]], 'Multiply the bars by the parts in each bar.');
  }
  m = line.match(/^1\/(\d+) ÷ (\d+) = \?$/);
  if (!m) return null;
  const n = Number(m[1]), k = Number(m[2]);
  if (n * k > 48) return null;
  const pic = (step: number) => scene(step < 1 ? bar('b', 90, 80, n, [[1, 'blue']]) : bar('b', 90, 80, n * k, [[1, 'gold'], [k - 1, 'blue']]));
  return talk('divide-fractions', q, [['Here is the fraction, in blue.', pic(0)], ['Now share it into equal parts. Cut the rest of the bar the same way.', pic(1)], ['Your turn! What fraction of the whole bar is the gold part?', pic(1)]], 'The gold part is one part. Count all the parts in the whole bar.');
}

// ---------------------------------------------------------------- a fraction, a percent or a share of an amount

const WORDS: Record<string, Fraction> = { half: [1, 2], quarter: [1, 4], third: [1, 3] };
const HOW_MANY: Record<string, string> = { half: 'Half means two equal parts.', third: 'A third means three equal parts.', quarter: 'A quarter means four equal parts.' };
/** 20% as 1 part of 5, 75% as 3 of 4. */
const percent = (p: number): Fraction => [p / gcd(p, 100), 100 / gcd(p, 100)];
function shareOf(t: string): Fraction | null {
  const p = t.match(/^(\d+)%$/);
  return p ? percent(Number(p[1])) : (WORDS[t.toLowerCase().replace(/^an? /, '')] ?? read(t));
}
const brace = (y: number, x1: number, x2: number, up = true) => pen(`br${y}-${Math.round(x1)}`, up ? `M ${x1 + 2} ${y} v -12 H ${x2 - 2} v 12` : `M ${x1 + 2} ${y} v 12 H ${x2 - 2} v -12`, 'line', 3);

/** The bar with its total on top and what one part is worth. */
function shareBar(parts: number, tones: readonly [number, Tone][], total: string, one: string | null, under?: readonly [from: number, to: number, label: string]): Scene {
  const each = W / parts;
  return scene(bar('b', 110, 72, parts, tones), brace(100, X, X + W), text(190, 66, total, 300, 30), one !== null && parts <= 12 && range(0, parts - 1).map((i) => { const dark = tones.flatMap(([n, t]) => range(1, n).map(() => t))[i]; return text(X + (i + 0.5) * each, 146, one, each - 4, 26, dark === 'blue' || dark === 'red' ? 'pale' : 'ink'); }), under && [brace(192, X + under[0] * each, X + under[1] * each, false), text(Math.min(320, Math.max(60, X + ((under[0] + under[1]) / 2) * each)), 230, under[2], 200, 32)]);
}
function fractionOf(q: HelpQuestion): Lesson | null {
  const line = lineOf(q);
  let m: string[] | null = line.match(/^(.+?) of (\d+|\?) (?:=|is) (\d+|\?)$/) ?? (/^(?:\d+\/\d+|½) (?:h = \? min|min = \? s)$/.test(line) ? [line, line.split(' ')[0].replace('½', '1/2'), '60', '?'] : null);
  const words = q.prompt === 'What is the whole?' || /so the whole is/.test(line) ? line.match(/^(.+?) is (\d+) so the whole is \?$/) : null;
  if (words) m = [line, words[1], '?', words[2]];
  const back = line.match(/^(\d+)\/(\d+) of \? = (\d+)$/);
  if (!m) return null;
  const f = shareOf(m[1]);
  if (!f || f[1] < 2 || f[1] > 12 || f[0] >= f[1]) return null;
  const [k, n] = f, many = k > 1;
  const cut = /%/.test(m[1]) ? 'First cut the bar into equal parts to match the percent.' : HOW_MANY[line.startsWith('½') ? 'half' : m[1].toLowerCase().replace(/^an? /, '')] ?? 'The bottom number says how many equal parts to make.';
  if (m[2] === '?') {
    const part = Number(m[3]), one = part / k;
    if (!Number.isInteger(one)) return null;
    const known = (each: string | null) => shareBar(n, [[k, 'blue']], '?', each, [0, k, show(part)]);
    return talk('find-whole', q, [["Let's draw a bar. We don't know how long it is yet.", shareBar(1, [], '?', null)], [cut, shareBar(n, [], '?', null)], [back && many ? 'We know how much the blue parts are.' : 'We know how much the blue part is.', known(null)], ['So every part is the same as this one.', known(show(one))], ['Your turn! How much is the whole bar?', known(show(one))]], 'Multiply one part by how many parts there are.');
  }
  if (m[3] !== '?') return null;
  const total = Number(m[2]), one = total / n;
  if (!Number.isFinite(one) || !(total > 0)) return null;
  const steps: Steps = [['This bar is the whole amount.', shareBar(1, [], show(total), null)], [cut, shareBar(n, [], show(total), null)]];
  if (many) steps.push(['Divide to find one part.', shareBar(n, [], show(total), show(one))], ['Your turn! How much are the blue parts altogether?', shareBar(n, [[k, 'blue']], show(total), show(one), [0, k, '?'])]);
  else steps.push(['Your turn! Share it out. How much is in the blue part?', shareBar(n, [[1, 'blue']], show(total), null, [0, 1, '?'])]);
  return talk('fraction-of', q, steps, many ? 'Multiply one part by how many blue parts there are.' : 'Divide the whole amount by the number of parts.');
}

/** 20% off $40, 25% more than $60. */
function percentChange(q: HelpQuestion): Lesson | null {
  const off = q.prompt?.match(/^(\d+)% off \$(\d+)$/), more = q.prompt?.match(/^(\d+)% more than \$(\d+)$/), m = off ?? more;
  if (!m) return null;
  const [k, n] = percent(Number(m[1])), total = Number(m[2]), one = total / n;
  if (n > 12 || k >= n) return null;
  const money = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
  const plain = shareBar(n, [], money(total), null), each = shareBar(n, [], money(total), money(one));
  const end = off ? shareBar(n, [[n - k, 'blue'], [k, 'off']], money(total), money(one), [0, n - k, '?'])
    : scene(bar('b', 110, 60, n + k, [[n, 'blue'], [k, 'red']]), brace(100, X, X + (W * n) / (n + k)), text(X + (W * n) / (n + k) / 2, 66, money(total), 300, 30), range(0, n + k - 1).map((i) => text(X + ((i + 0.5) * W) / (n + k), 140, money(one), W / (n + k) - 4, 24, 'pale')), brace(182, X, X + W, false), text(190, 220, '?', 100, 32));
  return talk('percent-change', q, [['This bar is the old price.', shareBar(1, [], money(total), null)], ['Cut it into equal parts to match the percent.', plain], ['Divide to find one part.', each], [off ? 'Off means take that part away.' : 'More means put that part on the end.', end], ['Your turn! What is the new price?', end]], off ? 'Take the grey part away from the old price.' : 'Add the red part to the old price.');
}

function ratioLesson(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), share = q.prompt?.match(/^Share (\d+) in the ratio (\d+) : (\d+)\.$/);
  if (share && line === 'Bigger part = ?') {
    const [total, a, b] = share.slice(1).map(Number), n = a + b, one = total / n;
    if (n > 14 || !Number.isInteger(one)) return null;
    const tones: [number, Tone][] = [[a, 'blue'], [b, 'red']], big = b > a ? ([a, n] as const) : ([0, a] as const);
    const blank = shareBar(n, tones, show(total), null);
    return talk('ratio-share', q, [['Draw one box for every part of the ratio.', blank], ['Count all the boxes. Then divide the whole amount by them.', blank], ['That is how much goes in each box.', shareBar(n, tones, show(total), show(one))], ['Your turn! How much is the bigger part?', shareBar(n, tones, show(total), show(one), [...big, '?'])]], 'Multiply one box by the number of boxes in the bigger part.');
  }
  // Two rows that are multiplied or divided by the same number.
  const eq = line.match(/^(\d+) : (\d+) = (\d+) : \?$/), colours = q.prompt?.match(/^(\d+) red to (\d+) blue\. There are (\d+) red\.$/);
  const m = eq ?? colours;
  const rate = q.prompt?.match(/^(?:A machine makes|A tap fills|A printer prints) (\d+) (toys|L|pages) in (\d+) minutes\.$/), long = line.match(/^In (\d+) minutes it (?:makes|fills|prints) \? (?:toys|L|pages)$/);
  let grid: { head: [string, string]; a: number; b: number; c: number } | null = null;
  if (m) grid = { head: colours ? ['red', 'blue'] : ['first', 'second'], a: Number(m[1]), b: Number(m[2]), c: Number(m[3]) };
  else if (rate && long) grid = { head: ['minutes', rate[2]], a: Number(rate[3]), b: Number(rate[1]), c: Number(long[1]) };
  if (!grid) return null;
  const { a, b, c, head } = grid, up = c > a, by = up ? c / a : a / c;
  if (!Number.isInteger(by)) return null;
  const sign = `${up ? '×' : '÷'}${by}`;
  const cell = (id: string, x: number, y: number, t: string, tone: Tone) => [box(id, x - 54, y - 36, 108, 72, tone, 12), text(x, y, t, 98, 36, tone === 'gold' ? 'ink' : 'pale')];
  const arrow = (x: number, side: 1 | -1) => [pen(`ar${x}`, `M ${x} 96 q ${side * 46} 56 0 112 M ${x + side * 2} 192 L ${x} 208 L ${x + side * 18} 206`, 'ink', 4), text(x + side * 48, 152, sign, 62, 22)];
  const pic = (step: number) => scene(text(134, 26, head[0], 120, 22), text(246, 26, head[1], 120, 22), cell('a', 134, 82, String(a), 'red'), cell('b', 246, 82, String(b), 'blue'), step > 0 && cell('c', 134, 222, String(c), 'red'), step > 0 && cell('d', 246, 222, '?', 'gold'), step > 1 && arrow(78, -1), step > 2 && arrow(302, 1));
  return talk('ratio', q, [["Let's put the numbers in a table.", pic(0)], ['Here is what we know on the next row.', pic(1)], ['Look down the first side. What was it multiplied or divided by?', pic(2)], ['Do the same to the other side.', pic(3)], ['Your turn! What number goes in the gold box?', pic(3)]], 'Whatever happens on one side must happen on the other side too.');
}

// ---------------------------------------------------------------- units, one block at a time

const PER: Record<string, number> = { 'weeks>days': 7, 'week>days': 7, 'day>hours': 24, 'days>hours': 24, 'minute>seconds': 60, 'minutes>seconds': 60, 'h>min': 60, 'min>s': 60, 'hours>minutes': 60, 'hour>minutes': 60, 'm>cm': 100, 'L>mL': 1000, 'kg>g': 1000, 'km>m': 1000, 'cm>mm': 10 };
function unitBlocks(q: HelpQuestion): Lesson | null {
  const line = lineOf(q).replace('½', ' 1/2').replace(/\s+/g, ' ');
  if (labelsOf(q)) return null;
  const per = (a: string, b: string) => PER[`${a}>${b}`];
  const blocks = (list: readonly { t: string; w: number; tone: Tone }[], shown = list.length) => {
    const across = list.length > 4 ? Math.ceil(list.length / 2) : list.length, w = Math.min(110, 356 / across - 8);
    return list.slice(0, shown).flatMap((b, i) => { const x = 190 + ((i % across) - (across - 1) / 2) * (w + 8), y = (list.length > across ? 90 : 130) + Math.floor(i / across) * 96; return [box(`u${i}`, x - w / 2, y - 38, w * b.w, 76, b.tone, 10), text(x - w / 2 + (w * b.w) / 2, y, b.t, w * b.w - 6, 28, b.tone === 'gold' ? 'ink' : 'pale')]; });
  };
  // 2 h 30 min = ? min, 3 weeks = ? days, 1½ h = ? min.
  let m = line.match(/^(\d+)(?: (1\/2))? ?([A-Za-z]+)(?: (\d+) ([A-Za-z]+))? = \? ([A-Za-z]+)$/);
  if (m) {
    const k = Number(m[1]), n = per(m[3], m[6]);
    if (n && k <= 8 && (!m[5] || m[5] === m[6])) {
      const extra = m[2] ? n / 2 : Number(m[4] ?? 0);
      const list = [...range(1, k).map(() => ({ t: show(n), w: 1, tone: 'blue' as Tone })), ...(extra ? [{ t: show(extra), w: m[2] ? 0.5 : 0.8, tone: 'red' as Tone }] : [])];
      if (list.length < 2) return talk('units', q, [['Here is one big unit.', scene(box('u0', 130, 90, 120, 76, 'blue', 10), text(190, 128, `1 ${m[3]}`, 112, 28, 'pale'))], ['Your turn! How many small ones are in it?', scene(box('u0', 130, 90, 120, 76, 'blue', 10), text(190, 128, `1 ${m[3]}`, 112, 28, 'pale'), text(190, 206, `= ? ${m[6]}`, 200, 28))]], 'This is one to remember.');
      return talk('units', q, [["Let's change the big units first. One block for each.", scene()], ['This is how many small ones are in each big one.', scene(blocks(list, k)), 200], ...(extra ? ([['Then put in the extra part.', scene(blocks(list))]] as Steps) : []), ['Your turn! Add up the blocks. How many is that?', scene(blocks(list))]], 'Multiply the blue blocks. Then add any extra part.');
    }
    // 6 m 25 cm = ? m.
    const small = m[5] ? per(m[3], m[5]) : undefined;
    if (small && m[6] === m[3] && m[4]) {
      const pic = (done: boolean) => scene(box('a', 24, 90, 160, 76, 'blue', 10), text(104, 128, `${m![1]} ${m![3]}`, 150, 30, 'pale'), box('b', 196, 90, 160, 76, done ? 'gold' : 'red', 10), text(276, 128, done ? `${show(Number(m![4]) / small)} ${m![3]}` : `${m![4]} ${m![5]}`, 150, 30, done ? 'ink' : 'pale'));
      return talk('units', q, [['The big unit can stay. The small one needs to change.', pic(false)], ['Divide the small one, to turn it into the big unit.', pic(true)], ['Your turn! Put the two parts together. How much is that?', pic(true)]], 'The whole number goes before the point.');
    }
  }
  // 240 min = ? h, 215 min = 3 h ? min, 48 hours = ? days.
  m = line.match(/^(\d+) ([A-Za-z]+) = (?:\?|(\d+)) ([A-Za-z]+)(?: \? ([A-Za-z]+))?$/);
  if (m) {
    const n = per(m[4], m[2]) ?? per(m[4].replace(/s$/, ''), m[2]), total = Number(m[1]);
    if (!n || (m[5] && m[5] !== m[2])) return null;
    const k = Math.floor(total / n), rest = total - k * n;
    if (k < 1 || k > 8 || (rest > 0) !== Boolean(m[5])) return null;
    const list = [...range(1, k).map(() => ({ t: show(n), w: 1, tone: 'blue' as Tone })), ...(rest ? [{ t: '?', w: 0.8, tone: 'gold' as Tone }] : [])];
    const top = text(190, 26, `${show(total)} ${m[2]}`, 300, 28);
    return talk('units', q, [["Let's make groups. Each group is one big unit.", scene(top)], ['This is how many small ones go in each group.', scene(top, blocks(list, k)), 200], [rest ? 'Your turn! How much is left over?' : 'Your turn! How many groups is that?', scene(top, blocks(list))]], rest ? 'Take all the blue blocks away from the start number.' : 'Count the blue blocks.');
  }
  return null;
}

export const BAR_LESSONS: ((q: HelpQuestion) => Lesson | null)[] = [circleLesson, groupLesson, compareBars, sameSize, mixed, addFractions, countFractions, divideFractions, fractionOf, percentChange, ratioLesson, unitBlocks, hundredSquare];
