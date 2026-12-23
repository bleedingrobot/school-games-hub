/**
 * Lessons drawn as rows and squares: equal groups, sharing, left overs, area, boxes and prisms, 2-digit times, square
 * numbers, pairs for odd and even, and tables of everything that can happen.
 */
import { show } from '../help/read';
import type { HelpQuestion } from '../help/types';
import { askOf, box, pen, range, scene, talk, text, type Label, type Lesson, type Scene, type Shape, type Tone } from './kit';

const lineOf = (q: HelpQuestion) => q.parts.join(' ').replace(/\u00a0/g, ' ');
type Steps = [say: string, picture: Scene, after?: number][];

interface Rows { rows: number; cols: number; square?: boolean; extra?: number }
/** Rows of dots (or squares side by side), sized to fit, with room at the right for a label on each row. */
function layout({ rows, cols, square, extra = 0 }: Rows) {
  const all = rows + (extra ? 1 : 0), gap = extra ? 10 : 0;
  const d = Math.min(300 / cols, (270 - gap) / all, 50), x0 = (380 - d * cols) / 2 - 14, y0 = 28 + (270 - gap - d * all) / 2;
  const thing = (r: number, c: number, tone: Tone): Shape => square ? box(`g${r}-${c}`, x0 + c * d, y0 + r * d, d, d, tone, 1) : { id: `g${r}-${c}`, k: 'circle', x: x0 + (c + 0.5) * d, y: y0 + (r + 0.5) * d + (r >= rows ? gap : 0), r: d * 0.4, tone };
  return {
    d, x0, y0,
    /** The first `n` rows. */
    pic: (n: number, tone: (r: number, c: number) => Tone = () => 'blue') => range(0, n - 1).flatMap((r) => range(0, cols - 1).map((c) => thing(r, c, tone(r, c)))),
    left: () => range(0, extra - 1).map((c) => thing(rows, c, 'red')),
    end: (r: number, t: string): Label => text(x0 + cols * d + 26, y0 + (r + 0.5) * d, t, 46, Math.min(24, Math.max(14, d * 0.7))),
    top: (t: string): Label => text(x0 + (cols * d) / 2, y0 - 16, t, 200, 24),
    side: (t: string): Label => text(Math.max(13, x0 - 22), y0 + (rows * d) / 2, t, t.length > 1 ? 44 : 24, x0 < 36 ? 20 : 24),
  };
}

/** Rows (or groups) of so many: the total is asked. */
function total(q: HelpQuestion, rows: number, cols: number, kind: 'rows' | 'groups' | 'area'): Lesson | null {
  if (rows < 1 || cols < 1 || rows > 12 || cols > 12) return null;
  const g = layout({ rows, cols, square: kind === 'area' });
  const sentence = Boolean(q.choiceLabels);
  const sides = kind === 'area' && [g.top(show(cols)), g.side(show(rows))];
  const all = scene(g.pic(rows), sides), counted = scene(g.pic(rows), sides, range(1, rows).map((r) => g.end(r - 1, show(r * cols))));
  const steps: Steps = kind === 'area'
    ? [["Area is how many squares fit inside. Let's fill the shape with squares.", scene(sides || undefined)], ['Here is one row of squares.', scene(g.pic(1), sides)], ['Now fill it with rows, all the same.', all], ['Your turn! How many squares is that altogether?', all]]
    : [[kind === 'groups' ? "Let's draw the groups. Each row is one group." : "Let's work this out with rows of dots.", scene()], [kind === 'groups' ? 'Here is one group.' : 'Here is one row.', scene(g.pic(1))], [rows === 1 ? 'There is only one, so we are finished.' : kind === 'groups' ? 'Here are all the groups. They are all the same size.' : 'Here are all the rows. They are all the same size.', all], [sentence ? 'Your turn! Which number sentence matches the rows?' : 'Your turn! How many are there altogether?', all]];
  return talk('rows', q, steps, sentence ? [['Count how many rows there are, and how many are in each row.', all]] : [['Count in steps, one row at a time.', counted]]);
}

/** A total shared into rows: how many rows, or how many in each. */
function share(q: HelpQuestion, whole: number, known: number, ask: 'rows' | 'each'): Lesson | null {
  const other = whole / known;
  if (!Number.isInteger(other) || known < 1 || known > 12 || other > 12 || other < 1) return null;
  const [rows, cols] = ask === 'rows' ? [other, known] : [known, other];
  const g = layout({ rows, cols }), top = text(190, 12, show(whole), 200, 22);
  const all = scene(top, g.pic(rows));
  const steps: Steps = ask === 'rows'
    ? [["Let's work this out with rows of dots. We know the whole amount.", scene(top)], ['We know how many go in each row.', scene(top, g.pic(1))], ['Keep putting in rows until they are all used.', all], ['Your turn! How many rows is that?', all]]
    : [["Let's share them out. We know the whole amount.", scene(top)], ['We know how many rows to make. Put one in each row.', scene(top, range(0, rows - 1).map((r) => g.pic(rows).filter((s) => s.id === `g${r}-0`)[0]))], ['Keep sharing until they are all used.', all], ['Your turn! How many are in each row?', all]];
  return talk('share', q, steps, ask === 'rows' ? [['Count the rows, one at a time.', scene(top, g.pic(rows), range(1, rows).map((r) => g.end(r - 1, show(r))))]] : 'Count the dots in the top row.');
}

function groupsLesson(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), story = `${q.prompt ?? ''} ${line}`;
  const answer = askOf(q)?.value ?? null;
  let m = story.match(/(\d+) \w+(?: \w+)? with (\d+) \w+ (?:on|in) each/);
  if (m && (q.choiceLabels || answer === Number(m[1]) * Number(m[2]))) return total(q, Number(m[1]), Number(m[2]), 'groups');
  if (/true|sign/i.test(q.prompt ?? '')) return null;
  if (answer === null) return null;
  m = story.match(/Share (\d+) \w+ between (\d+)/) ?? story.match(/(\d+) \w+ are shared equally between (\d+)/) ?? story.match(/^(\d+) \w+ (?:sit in|go into|are dealt equally to) (\d+) (?:equal|players)/);
  if (m && answer === Number(m[1]) / Number(m[2])) return share(q, Number(m[1]), Number(m[2]), 'each');
  if ((m = line.match(/^How many (\d+)s in (\d+) = \?$/))) return share(q, Number(m[2]), Number(m[1]), 'rows');
  if ((m = story.match(/A rectangle of squares: (\d+) rows of (\d+)/))) return total(q, Number(m[1]), Number(m[2]), 'area');
  if ((m = line.match(/^A rectangle (\d+) cm long and (\d+) cm wide/)) || (/^Area/.test(line) && (m = (q.prompt ?? '').match(/^A rectangle (\d+) c?m by (\d+) c?m/)))) return total(q, Number(m![2]), Number(m![1]), 'area');
  if ((m = (q.prompt ?? '').match(/^A = lw, when l = (\d+) and w = (\d+)/))) return total(q, Number(m[2]), Number(m[1]), 'area');
  if ((m = line.match(/^The area is (\d+) cm²\. One side is (\d+) cm\./))) return share(q, Number(m[1]), Number(m[2]), 'rows');
  // A number times itself.
  if ((m = line.match(/^(\d+)(?: squared|²) = \?$/))) return total(q, Number(m[1]), Number(m[1]), 'area');
  if ((m = `${q.prompt} ${line}`.match(/^When (\w) = (\d+) \1² = \?$/))) return total(q, Number(m[2]), Number(m[2]), 'area');
  if ((m = line.match(/^Square root of (\d+) = \?$/))) return rootLesson(q, answer);
  if ((m = line.match(/^(\d+) × \$?(\d+) = (?:\$ )?\?$/))) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (!a || !b) return zeroLesson(q);
    return Math.min(a, b) === 1 ? oneLesson(q, Math.max(a, b)) : total(q, a, b, 'rows');
  }
  if ((m = line.match(/^(\d+) ÷ (\d+) = \?$/))) return m[2] === '1' ? oneLesson(q, Number(m[1])) : share(q, Number(m[1]), Number(m[2]), 'rows');
  if ((m = line.match(/^\? × (\d+) = (\d+)$/)) || (m = line.match(/^(\d+) × \? = (\d+)$/)) || (m = line.match(/^(\d+) and \? are a factor pair of (\d+)$/))) return share(q, Number(m[2]), Number(m[1]), 'rows');
  if ((m = line.match(/^(\d+) ÷ \? = (\d+)$/))) return share(q, Number(m[1]), Number(m[2]), 'each');
  if ((m = line.match(/^\? ÷ (\d+) = (\d+)$/))) return total(q, Number(m[2]), Number(m[1]), 'rows');
  // 5 + 5 + 5 = ? × 5.
  if ((m = line.match(/^(\d+)((?: \+ \1)+) = \? × \1$/))) return share(q, Number(m[1]) * (m[2].split('+').length), Number(m[1]), 'rows');
  if ((m = line.match(/^\? × (\d+)c = \$(\d+)$/))) {
    const each = Number(m[1]), one = 100 / each, dollars = Number(m[2]);
    if (!Number.isInteger(one) || dollars > 5) return null;
    const H = Math.min(60, 270 / dollars - 8);
    const pic = (n: number) => scene(range(0, n - 1).flatMap((r) => { const w = 260 / one; return [...range(0, one - 1).flatMap((i) => [box(`c${r}-${i}`, 100 + i * w, 30 + r * (H + 8), w - 3, H, 'blue', 8), text(100 + (i + 0.5) * w - 1.5, 30 + r * (H + 8) + H / 2, `${each}c`, w - 1, 20, 'pale')]), text(50, 30 + r * (H + 8) + H / 2, '$1', 60, 26)]; }));
    return talk('coins', q, [["Let's make one dollar first.", scene()], ['These coins make one dollar.', pic(1)], ['Do the same for every dollar.', pic(dollars)], ['Your turn! How many coins is that altogether?', pic(dollars)]], 'Count the coins in one row. Then count in steps, one row at a time.');
  }
  return null;
}
function zeroLesson(q: HelpQuestion): Lesson | null {
  const plates = scene(range(0, 2).map((i): Shape => ({ id: `p${i}`, k: 'circle', x: 74 + i * 116, y: 150, r: 46, tone: 'pale' })));
  return talk('zero', q, [['Times means groups of something.', scene()], ['Here are some plates with nothing on them.', plates], ['More empty plates would still have nothing on them.', plates], ['Your turn! How much is it altogether?', plates]], 'Zero groups, or groups of zero, is always nothing.');
}
function oneLesson(q: HelpQuestion, n: number): Lesson | null {
  const one = scene(box('g', 60, 90, 260, 110, 'blue', 24), text(190, 145, show(n), 220, 54, 'pale'));
  return talk('one', q, [["Let's draw one group.", scene()], ['Here is the group. There is only one.', one], ['One group of a number is just that number.', one], ['Your turn! How much is it altogether?', one]], 'Multiplying or dividing by 1 does not change a number.');
}
function rootLesson(q: HelpQuestion, side: number): Lesson | null {
  if (side > 12) return null;
  const g = layout({ rows: side, cols: side, square: true }), pic = scene(g.pic(side), g.top('?'), g.side('?'));
  return talk('root', q, [["Let's make a square with this many small squares.", scene()], ['Both sides of a square are the same length.', pic], ['The square root is how long one side is.', pic], ['Your turn! Which number times itself makes this many squares?', pic]], 'Count the squares along the top.');
}

/** 58 ÷ 8 = 7 r ? and 44 ÷ 9 = ? r 8. */
function remainder(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(\d+) ÷ (\d+) = (\?|\d+) r (\?|\d+)$/);
  if (!m) return null;
  const whole = Number(m[1]), cols = Number(m[2]), rows = Math.floor(whole / cols), extra = whole - rows * cols;
  if (rows > 12 || rows < 1 || !extra) return null;
  const g = layout({ rows, cols, extra }), top = text(190, 12, show(whole), 200, 22);
  const full = scene(top, g.pic(rows)), all = scene(top, g.pic(rows), g.left());
  return talk('remainder', q, [["Let's make rows of dots. We know the whole amount.", scene(top)], ['Put in as many full rows as we can.', full], ['These red ones are left over. They do not fill a row.', all], [m[3] === '?' ? 'Your turn! How many full rows are there?' : 'Your turn! How many are left over?', all]], [[m[3] === '?' ? 'Count the blue rows, one at a time.' : 'Count only the red dots.', m[3] === '?' ? scene(top, g.pic(rows), g.left(), range(1, rows).map((r) => g.end(r - 1, show(r)))) : all]]);
}

/** Is 7 odd or even?, by making pairs. */
function pairs(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^Is (\d+) odd or even\?$/);
  if (!m) return null;
  const n = Number(m[1]);
  if (n > 20 || n < 1) return null;
  const cols = Math.ceil(n / 2), d = Math.min(56, 340 / cols), x0 = 190 - (cols * d) / 2;
  const pic = (lit: boolean) => scene(range(0, n - 1).map((i): Shape => ({ id: `d${i}`, k: 'circle', x: x0 + (Math.floor(i / 2) + 0.5) * d, y: 120 + (i % 2) * d, r: d * 0.4, tone: lit && n % 2 && i === n - 1 ? 'red' : 'blue' })));
  return talk('pairs', q, [["Let's give everyone a partner.", scene()], ['Put them in twos.', pic(false)], ['Look at the end. Does everyone have a partner?', pic(true)], ['Your turn! Even means everyone has a partner. Odd means one is left out.', pic(true)]], 'If there is a red one on its own, the number is odd.');
}

// ---------------------------------------------------------------- bigger times

/** 23 × 4 in two pieces: 20 × 4 and 3 × 4. */
function splitTimes(q: HelpQuestion): Lesson | null {
  const line = lineOf(q);
  const m = line.match(/^(\d+) × (\d+) = (?:\?|(\d+) \+ \?)$/);
  if (!m || q.choiceLabels) return null;
  let [a, b] = [Number(m[1]), Number(m[2])];
  if (b % 10 && b > a) [a, b] = [b, a];
  if (b < 2 || a < 11 || a > 99 || a % 10 === 0 || (b > 12 && b % 10)) return null;
  const tens = a - (a % 10), ones = a % 10, wide = 230;
  const pic = (step: number) => scene(
    box('t', 60, 90, wide, 130, 'blue', 4), box('o', 60 + wide, 90, 76, 130, 'red', 4), text(60 + wide / 2, 68, show(tens), 200, 28), text(98 + wide, 68, show(ones), 70, 28), text(32, 155, show(b), 50, 28),
    step > 0 && text(60 + wide / 2, 155, show(tens * b), 200, 38, 'pale'), step > 1 && text(98 + wide, 155, m[3] ? '?' : show(ones * b), 70, 28, 'pale'));
  return talk('split-times', q, [["Let's break the big number into tens and ones.", pic(0)], ['Multiply the tens first.', pic(1)], ['Then multiply the ones.', pic(2)], [m[3] ? 'Your turn! How much is the red part?' : 'Your turn! Add the two parts. How much is that altogether?', pic(2)]], m[3] ? 'Multiply the ones by the number on the left.' : 'Add the blue part and the red part.');
}

/** 5 × 70, 60 × 30, 0.6 × 6, 0.4 × 0.4, 3 × 10³: the fact first, then the zeros or the places. */
function nearFact(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^([\d. ]+) × ([\d. ]+) = \?$/) ?? lineOf(q).match(/^([\d.]+) ÷ (\d+) = \?$/);
  if (!m || q.choiceLabels) return null;
  const times = lineOf(q).includes('×');
  const bare = (t: string): [digits: number, power: number] | null => {
    const v = Number(t.replace(/\s/g, ''));
    if (!v) return null;
    let d = v, p = 0;
    while (!Number.isInteger(Number(d.toFixed(6)))) { d *= 10; p--; }
    d = Math.round(d);
    while (d % 10 === 0) { d /= 10; p++; }
    return [d, p];
  };
  const a = bare(m[1]), b = bare(m[2]);
  if (!a || !b || (a[1] === 0 && b[1] === 0) || (a[0] !== 1 && b[0] !== 1 && (a[0] > 99 || b[0] > 12))) return null;
  if (!times) {
    if (b[1] === 0 && a[1] < 0 && a[0] % b[0] === 0) return near(q, `${show(a[0])} ÷ ${show(b[0])} = ${show(a[0] / b[0])}`, `÷ ${show(10 ** -a[1])}`, false);
    // 280 ÷ 7: the zeros wait.
    if (b[1] !== 0 || a[1] < 1 || (a[0] * 10 ** a[1]) % b[0] || b[0] < 2) return null;
    const cut = [10 ** a[1], 10 ** (a[1] - 1)].find((z) => ((a[0] * 10 ** a[1]) / z) % b[0] === 0);
    if (!cut || cut === 1) return null;
    const easy = (a[0] * 10 ** a[1]) / cut;
    return near(q, `${show(easy)} ÷ ${show(b[0])} = ${show(easy / b[0])}`, `× ${show(cut)}`, true);
  }
  const by = a[1] + b[1], easy = a[0] * b[0];
  if (!by && Math.abs(a[1]) !== 1) return null;
  if (!by) return slab(q, [['Make one number 10 times bigger, and the other 10 times smaller. The answer stays the same.', `${show(a[0])} × ${show(b[0])} = ?`]], 'One number is small, and the other is big.', 'near-fact', 'Your turn! Do the easy fact. What is the answer?', 'It is a times table fact now.');
  return near(q, `${show(a[0])} × ${show(b[0])} = ${show(easy)}`, by > 0 ? `× ${show(10 ** by)}` : `÷ ${show(10 ** -by)}`, by > 0);
}
export function near(q: HelpQuestion, fact: string, then: string, up: boolean): Lesson | null {
  const pic = (step: number) => scene(step > 0 && [box('f', 40, 60, 300, 76, 'blue', 14), text(190, 98, fact, 280, 34, 'pale')], step > 1 && [pen('ar', 'M 190 146 V 196 M 178 183 L 190 197 L 202 183', 'ink', 4), text(268, 172, then, 130, 26)], step > 1 && [box('a', 90, 208, 200, 70, 'gold', 14), text(190, 243, '?', 60, 40)]);
  return talk('near-fact', q, [[up ? 'Leave the zeros out for now. Do the easy fact first.' : 'Leave the decimal point out for now. Do the easy fact first.', pic(0)], ['Here is the easy fact.', pic(1)], [up ? 'Now put the zeros back.' : 'We made the numbers bigger. So make the answer smaller again.', pic(2)], ['Your turn! What goes in the gold box?', pic(2)]], up ? 'Write the answer to the easy fact, then the zeros we left out.' : 'Move the digits to the right, once for each decimal place we left out.');
}

/** "You know 5 × 12 = 60. 10 × 12 = ?" and "20 × 13 = 260. So 21 × 13 is ?". */
function knownFact(q: HelpQuestion): Lesson | null {
  const k = q.prompt?.match(/(\d+) × (\d+) = (\d+)\.?$/), m = lineOf(q).match(/^(?:So )?(\d+) × (\d+) (?:=|is) \?$/);
  if (!k || !m) return null;
  const [a, b, c] = k.slice(1).map(Number), [x, y] = m.slice(1).map(Number);
  // One side stays; the other grows, shrinks or doubles.
  const same = b === y ? b : a === x ? a : null, from = b === y ? a : b, to = b === y ? x : y;
  if (same === null) return null;
  const twice = to === from * 2 && from !== 1, one = Math.abs(to - from) === 1;
  if (!twice && !one) return null;
  const wide = 270, H = twice ? 84 : 130;
  const know = [box('k', 70, 50, wide, H, 'blue', 4), text(205, 50 + H / 2, show(c), 200, 40, 'pale'), text(205, 28, show(same), 200, 26), text(36, 50 + H / 2, show(from), 60, 26)];
  const more = to > from, h2 = twice ? H : 34;
  const pic = scene(know, box('m', 70, more ? 50 + H + 3 : 50 + H - h2, wide, h2, more ? 'red' : 'off', 4), text(205, more ? 50 + H + 3 + h2 / 2 : 50 + H - h2 / 2, twice ? show(c) : show(same), 200, twice ? 40 : 26, more ? 'pale' : 'ink'), text(190, 292, twice ? `${show(c)} + ${show(c)} = ?` : `${show(c)} ${more ? '+' : '−'} ${show(same)} = ?`, 340, 32));
  return talk('known-fact', q, [['Use the fact you know.', scene(know)], [twice ? 'We want twice as many rows. So draw it again.' : more ? 'We want one more row. So put it on, in red.' : 'We want one less row. So take it off, in grey.', pic], ['Your turn! Start with the fact you know. How much is it now?', pic]], twice ? 'Double the fact you know.' : more ? 'Add the red row to the fact you know.' : 'Take the grey row away from the fact you know.');
}

// ---------------------------------------------------------------- around and inside shapes

const poly = (n: number, r = 100, cx = 190, cy = 165, turn = Math.PI / n) => range(0, n - 1).map((i) => [cx + r * Math.sin(turn + (2 * Math.PI * i) / n), cy + r * Math.cos(turn + (2 * Math.PI * i) / n)] as const);
function perimeter(q: HelpQuestion): Lesson | null {
  if (!/^Perimeter/.test(lineOf(q))) return null;
  const p = q.prompt ?? '';
  const rect = p.match(/rectangle (\d+) \w+ by (\d+)/), side = Number(p.match(/sides of (\d+)/)?.[1] ?? 0);
  const n = /square/i.test(p) ? 4 : /triangle/.test(p) ? 3 : /pentagon/.test(p) ? 5 : /hexagon/.test(p) ? 6 : /octagon/.test(p) ? 8 : 0;
  const pts = rect ? ([[70, 235], [310, 235], [310, 95], [70, 95]] as const) : n && side ? poly(n) : null;
  if (!pts) return null;
  const lens = rect ? [rect[1], rect[2], rect[1], rect[2]] : range(1, n).map(() => String(side));
  const cx = 190, cy = 165;
  const pic = (upTo: number) => scene(range(0, pts.length - 1).flatMap((i) => { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, far = 1 + 26 / Math.hypot(mx - cx, my - cy); return [pen(`e${i}`, `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, 'line', 5), i < upTo && pen(`w${i}`, `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, 'red', 9), i < upTo && text(cx + (mx - cx) * far, cy + (my - cy) * far, lens[i], 44, 26)]; }).filter(Boolean) as (Shape | Label)[]);
  return talk('perimeter', q, [['Perimeter means all the way around the outside.', pic(0)], ['Walk along the first side.', pic(1)], ['Keep walking until you are back at the start.', pic(pts.length)], ['Your turn! Add up all the sides. How far is it?', pic(pts.length)]], 'Count every side, one after the other.');
}

/** Triangles, leaning shapes, boxes and prisms. */
function areaOther(q: HelpQuestion): Lesson | null {
  const p = q.prompt ?? '', line = lineOf(q);
  let m = p.match(/triangle: base (\d+) \w+, height (\d+)/);
  const three = p.match(/end: base (\d+) cm, height (\d+) cm\. It is (\d+) cm long/);
  if (three && /^Volume/.test(line)) {
    const [b, h, l] = three.slice(1).map(Number), end = (b * h) / 2;
    return slab(q, [['First find the area of the end.', `${b} × ${h} ÷ 2 = ${show(end)}`], ['Then multiply by how long it is.', `${show(end)} × ${l} = ?`]], 'A prism is the same shape all the way along.');
  }
  if (m && /^Area/.test(line)) {
    const [b, h] = [Number(m[1]), Number(m[2])];
    const pic = (step: number) => scene(step > 0 && box('r', 70, 60, 240, 170, 'pale', 2), { id: 't', k: 'path', d: 'M 70 230 L 310 230 L 70 60 Z', tone: 'blue', fill: true }, text(190, 252, show(b), 100, 26), text(44, 145, show(h), 50, 26), step > 1 && text(190, 294, `${b} × ${h} ÷ 2 = ?`, 340, 32));
    return talk('half-area', q, [['Here is the triangle.', pic(0)], ['Two of them make a rectangle. So a triangle is half of it.', pic(1)], ['Find the rectangle, then halve it.', pic(2)], ['Your turn! What is the area of the triangle?', pic(2)]], 'Multiply the two sides, then halve your answer.');
  }
  if ((m = p.match(/parallelogram: base (\d+) \w+, height (\d+)/))) {
    const pic = (step: number) => scene(step ? box('r', 70, 80, 220, 140, 'pale', 2) : undefined, { id: 's', k: 'path', d: step ? 'M 70 80 H 290 V 220 H 70 Z' : 'M 120 80 H 340 L 290 220 H 70 Z', tone: 'blue', fill: true }, pen('cut', 'M 120 80 V 220', 'line', 3), text(180, 246, m![1], 90, 26), text(150, 150, m![2], 50, 26, 'pale'), step > 1 && text(190, 292, `${m![1]} × ${m![2]} = ?`, 340, 32));
    return talk('lean-area', q, [['Here is the shape. It leans over.', pic(0)], ['Cut off the end and slide it to the other side. Now it is a rectangle!', pic(1)], ['So multiply the base by the height.', pic(2)], ['Your turn! What is the area?', pic(2)]], 'Base times height, just like a rectangle.');
  }
  if ((m = p.match(/trapezium: parallel sides (\d+) cm and (\d+) cm, height (\d+)/))) {
    const [a, b, h] = m.slice(1).map(Number);
    return slab(q, [['Add the two sides that never meet.', `${a} + ${b} = ${a + b}`], ['Halve that, to find the middle length.', `${a + b} ÷ 2 = ${show((a + b) / 2)}`], ['Then multiply by the height.', `${show((a + b) / 2)} × ${h} = ?`]], "Let's turn it into a rectangle with the same area.");
  }
  // Boxes and stacks: one layer, then the layers.
  const solid = p.match(/(\d+) long, (\d+) wide, (\d+) high/) ?? p.match(/length (\d+) \w+, width (\d+) \w+, height (\d+)/);
  const layers = p.match(/has (\d+) layers\. Each layer has (\d+)/), prism = p.match(/area of (\d+) cm²\. It is (\d+) cm long/);
  if (solid) {
    const [l, w, h] = solid.slice(1).map(Number);
    return l * w > 60 || h > 12 ? null : layerLesson(q, l, w, h);
  }
  if (layers) return slab(q, [['Every layer has the same number of cubes.', `${layers[2]} in each layer`], ['Multiply by how many layers there are.', `${layers[2]} × ${layers[1]} = ?`]], "Let's count one layer first.");
  if (prism) return slab(q, [['We know the area of the end.', `${prism[1]} cm²`], ['Multiply by how long it is.', `${prism[1]} × ${prism[2]} = ?`]], 'A prism is the same shape all the way along.');
  return null;
}
/** A few sums, one under the other; the last is asked. */
export function slab(q: HelpQuestion, rows: readonly (readonly [say: string, line: string])[], intro: string, kind = 'steps', ask = 'Your turn! Work out the gold one. What do you get?', fix = 'Look at the gold line again.'): Lesson | null {
  const H = Math.min(74, 280 / rows.length - 12), y = (i: number) => 24 + (280 - rows.length * (H + 12)) / 2 + i * (H + 12);
  const pic = (n: number) => scene(rows.slice(0, n).flatMap(([, t], i) => [box(`s${i}`, 14, y(i), 352, H, i === rows.length - 1 ? 'gold' : 'pale', 14), text(190, y(i) + H / 2, t, 334, 34)]));
  return talk(kind, q, [[intro, scene()], ...rows.map(([say], i): [string, Scene] => [say, pic(i + 1)]), [ask, pic(rows.length)]], fix);
}
function layerLesson(q: HelpQuestion, l: number, w: number, h: number): Lesson | null {
  const d = Math.min(200 / l, 90 / w, 26), tall = Math.min(24, 150 / h);
  const slant = 0.6, x0 = 190 - (l * d + w * d * slant) / 2, base = 252;
  // One layer: its top as a slanted grid.
  const layer = (k: number, tone: Tone): Shape[] => {
    const y = base - k * tall;
    return [{ id: `f${k}`, k: 'path', d: `M ${x0} ${y} h ${l * d} v ${-tall} h ${-l * d} Z`, tone, fill: true }, { id: `s${k}`, k: 'path', d: `M ${x0 + l * d} ${y} l ${w * d * slant} ${-w * d * 0.6} v ${-tall} l ${-w * d * slant} ${w * d * 0.6} Z`, tone, fill: true }];
  };
  const top = (k: number): Shape[] => { const y = base - (k + 1) * tall; return range(0, w - 1).flatMap((r) => range(0, l - 1).map((c): Shape => ({ id: `t${r}-${c}`, k: 'path', d: `M ${(x0 + c * d + r * d * slant).toFixed(1)} ${(y - r * d * 0.6).toFixed(1)} h ${d} l ${d * slant} ${-d * 0.6} h ${-d} Z`, tone: 'gold', fill: true }))); };
  const pic = (n: number, words?: string) => scene(range(0, n - 1).flatMap((k) => layer(k, k % 2 ? 'green' : 'blue')), top(n - 1), words !== undefined && text(190, 292, words, 350, 32));
  const one = `${l} × ${w} = ${l * w}`;
  return talk('layers', q, [["Let's fill the bottom layer first.", pic(1)], ['Multiply to count the cubes in one layer.', pic(1, one)], [h === 1 ? 'There is only one layer.' : 'Now stack up all the layers.', pic(h, one)], ['Your turn! How many cubes is that altogether?', pic(h, `${l * w} × ${h} = ?`)]], 'Multiply one layer by how many layers there are.');
}

function circleParts(q: HelpQuestion): Lesson | null {
  const f = q.figure as { kind?: string; radius?: string; diameter?: string } | undefined;
  if (f?.kind !== 'circle' || !f.radius || !f.diameter) return null;
  const wantAcross = f.diameter === '?';
  const pic = (step: number) => scene({ id: 'c', k: 'circle', x: 190, y: 160, r: 125, tone: 'pale' }, step > 0 && pen('r1', 'M 190 160 H 65', 'red', 6), step > 1 && pen('r2', 'M 190 160 H 315', 'blue', 6), { id: 'm', k: 'circle', x: 190, y: 160, r: 6, tone: 'ink' }, step > 0 && text(128, 136, wantAcross ? f.radius! : '?', 110, 24, 'red'), step > 1 && text(252, 136, wantAcross ? f.radius! : '?', 110, 24, 'blue'), step > 1 && !wantAcross && text(190, 196, f.diameter!, 200, 26));
  return talk('circle', q, [['Here is the circle, with a dot in the middle.', pic(0)], ['The radius goes from the middle to the edge.', pic(1)], ['The diameter goes all the way across. That is two of them.', pic(2)], [wantAcross ? 'Your turn! How far is it all the way across?' : 'Your turn! How far is it from the middle to the edge?', pic(2)]], wantAcross ? 'Double the radius.' : 'Halve the diameter.');
}

// ---------------------------------------------------------------- everything that can happen, and fractions of fractions

function twoEvents(q: HelpQuestion): Lesson | null {
  const p = q.prompt ?? '', line = lineOf(q);
  const count = (t: string) => (/coin/.test(t) ? 2 : /dice/.test(t) ? 6 : Number(t.match(/(\d+) (?:colours|equal parts)/)?.[1] ?? t.match(/1 of (\d+)/)?.[1] ?? 0));
  const [one, two] = /two dice/i.test(p) ? ['dice', 'dice'] : /two coins/i.test(p) ? ['coin', 'coin'] : p.split(' and ');
  if (!two || !/different results|^Chance of/.test(line)) return null;
  const rows = count(one), cols = count(two), answer = askOf(q);
  if (!rows || !cols || rows > 8 || cols > 8 || !answer) return null;
  const d = Math.min(300 / cols, 230 / rows, cols > 2 ? 46 : 76), x0 = 200 - (cols * d) / 2, y0 = 60;
  const even = /tail and an even number|head and an even number/.test(line), odd = /and an odd number/.test(line), sixes = /two sixes/.test(line);
  // Heads are first on both sides of the table.
  const flips: ((r: number, c: number) => boolean) | undefined = /two heads/.test(line) ? (r, c) => r + c === 0 : /two tails/.test(line) ? (r, c) => r + c === 2 : /one head and one tail/.test(line) ? (r, c) => r + c === 1 : /at least one head/.test(line) ? (r, c) => r + c < 2 : /a head and a 6/.test(line) ? (r, c) => r === 0 && c === 5 : undefined;
  if (/^Chance/.test(line) && !even && !odd && !sixes && !flips) return null;
  const lit = (r: number, c: number) => (flips ? flips(r, c) : sixes ? r === rows - 1 && c === cols - 1 : (even || odd) && r === 1 && (c % 2 === 1) === even);
  const n = range(0, rows - 1).flatMap((r) => range(0, cols - 1).filter((c) => lit(r, c))).length;
  if (/^Chance/.test(line)) { const [a, b] = answer.answer.split('/').map(Number); if (!b || a * rows * cols !== n * b) return null; }
  const heads = [...range(1, cols).map((c) => text(x0 + (c - 0.5) * d, y0 - 18, /coin/.test(two) ? ['H', 'T'][c - 1] : String(c), d, 20)), ...range(1, rows).map((r) => text(x0 - 26, y0 + (r - 0.5) * d, /coin/.test(one) ? ['H', 'T'][r - 1] : String(r), 40, 20))];
  const pic = (upTo: number, gold: boolean) => scene(heads, range(0, upTo - 1).flatMap((r) => range(0, cols - 1).map((c) => box(`e${r}-${c}`, x0 + c * d, y0 + r * d, d, d, gold && lit(r, c) ? 'gold' : 'blue', 4))));
  const chance = /^Chance/.test(line);
  return talk('two-events', q, [["Let's make a table. One thing goes down the side, and the other goes along the top.", pic(0, false)], ['Each box in this row is one way it can turn out.', pic(1, false)], ['Fill in the rest of the table.', pic(rows, false)], ...(chance ? ([['The gold boxes are the ones we want.', pic(rows, true)]] as Steps) : []), [chance ? 'Your turn! How many gold boxes, out of all the boxes? Make it as simple as you can.' : 'Your turn! How many boxes are there altogether?', pic(rows, chance)]], chance ? 'Top number: gold boxes. Bottom number: all the boxes.' : 'Multiply the rows by the boxes in each row.');
}
function timesFractions(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(\d+)\/(\d+) × (\d+)\/(\d+) = \?$/);
  if (!m) return null;
  const [a, b, c, d] = m.slice(1).map(Number);
  if (b > 12 || d > 12) return null;
  const S = 260, x0 = 60, y0 = 26;
  const pic = (step: number) => scene(range(0, (step ? d : 1) - 1).flatMap((r) => range(0, b - 1).map((k) => box(`q${r}-${k}`, x0 + (k * S) / b, y0 + (r * S) / (step ? d : 1), S / b, S / (step ? d : 1), step > 1 && k < a && r < c ? 'gold' : k < a ? 'blue' : 'pale', 1))));
  return talk('times-fractions', q, [['The big square is one whole. Here is the first fraction, in blue.', pic(0)], ['Cut it the other way, to match the second fraction.', pic(1)], ['The gold part is where the two fractions cross.', pic(2)], ['Your turn! What fraction of the big square is gold? Make it as simple as you can.', pic(2)]], 'Count the gold boxes. Then count all the boxes.');
}

export const GRID_LESSONS: ((q: HelpQuestion) => Lesson | null)[] = [remainder, pairs, knownFact, splitTimes, nearFact, perimeter, circleParts, twoEvents, timesFractions, areaOther, groupsLesson];
