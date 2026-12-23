/**
 * Lessons on a number line, and taking away on ten frames: adding and taking away any numbers, missing numbers, patterns,
 * what comes before and after, rounding, negative numbers, time that has gone by, and story sums.
 */
import { helpCardsFor } from '../help';
import { num, show, sum } from '../help/read';
import type { HelpQuestion } from '../help/types';
import { pictureFor } from '../pictures';
import type { Material } from '../pictures/materials';
import { askedLine, askOf, BOARD, EMPTY, lesson, range, sayNumber, type Beat, type Box, type Dot, type Label, type Lesson, type Scene, type Shape, type Token } from './kit';

const LINE_Y = 214;
const LEFT = 34, RIGHT_X = 346;
interface Stop { at: number; label: string; tone?: 'gold' }
interface Arc { from: number; to: number; label: string }

/** Places stops along the line: in proportion where there is room, never closer than their numbers need. */
function placer(values: readonly number[]): (v: number) => number {
  const sorted = [...new Set(values)].sort((x, y) => x - y);
  if (sorted.length < 2) return () => BOARD.w / 2;
  const width = RIGHT_X - LEFT, gaps = sorted.length - 1;
  const least = Math.min(width / gaps, 62);
  const whole = sorted[gaps] - sorted[0];
  // Each gap gets its least room, and the rest is shared in proportion.
  const spare = width - least * gaps;
  const xs = new Map<number, number>();
  let x = LEFT;
  sorted.forEach((v, i) => {
    if (i) x += least + (spare * (v - sorted[i - 1])) / whole;
    xs.set(v, x);
  });
  return (v) => xs.get(v)!;
}

const size = (text: string, room = 99) => Math.min(24, Math.max(13, (room * 1.55) / Math.max(1, text.length)));

/** Keeps a label's middle far enough in for all of it to show. */
const inside = (x: number, text: string, at: number) => Math.min(BOARD.w - 4 - at * 0.3 * text.length, Math.max(4 + at * 0.3 * text.length, x));

/** The line with its stops and jumps. Every stop has a tick; only the labelled ones have a number. */
function drawLine(x: (v: number) => number, stops: readonly Stop[], arcs: readonly Arc[]): Scene {
  const shapes: Shape[] = [{ id: 'line', k: 'path', d: `M 12 ${LINE_Y} H 368`, tone: 'line', thick: 5 }];
  const labels: Label[] = [];
  const xs = stops.map((s) => x(s.at));
  stops.forEach((s, i) => {
    const room = Math.min(...xs.filter((_, j) => j !== i).map((o) => Math.abs(o - xs[i])), 99);
    shapes.push({ id: `t${s.at}`, k: 'rect', x: xs[i] - 2.5, y: LINE_Y - 13, w: 5, h: 26, tone: 'line', round: 2 });
    if (s.tone) shapes.push({ id: `m${s.at}`, k: 'rect', x: xs[i] - Math.min(room, 58) / 2 + 2, y: LINE_Y + 20, w: Math.min(room, 58) - 4, h: 38, tone: 'gold', round: 10 });
    const big = size(s.label, room - 4);
    labels.push({ x: inside(xs[i], s.label, big), y: LINE_Y + 39, text: s.label, size: big });
  });
  arcs.forEach((a, i) => {
    const from = x(a.from), to = x(a.to), wide = Math.abs(to - from);
    // Straight back over the jump before it: a lower one, so both are seen.
    const over = i > 0 && arcs[i - 1].from === a.to && arcs[i - 1].to === a.from;
    const high = Math.min(120, 34 + wide * 0.45) * (over ? 0.35 : 1), way = Math.sign(to - from) || 1;
    const tone = a.to > a.from ? 'blue' : 'red';
    shapes.push({ id: `a${i}`, k: 'path', d: `M ${from} ${LINE_Y - 16} Q ${(from + to) / 2} ${LINE_Y - 16 - high * 1.7} ${to} ${LINE_Y - 18}`, tone, thick: 5 });
    shapes.push({ id: `h${i}`, k: 'path', d: `M ${to - way * 13} ${LINE_Y - 27} L ${to} ${LINE_Y - 16} L ${to - way * 1} ${LINE_Y - 34} Z`, tone, fill: true });
    const big = size(a.label, wide + (arcs.length > 6 ? 4 : 14));
    labels.push({ x: inside((from + to) / 2, a.label, big), y: LINE_Y - 32 - high * 0.85, text: a.label, size: big, tone });
  });
  return { ...EMPTY, shapes, labels };
}

interface Jumps {
  kind: string;
  start: Stop;
  /** Each jump: where it lands, what is said, and the jump's own label. */
  jumps: { to: Stop; say: string; label: string }[];
  /** 'land': the last stop is asked. 'far': how far it was. */
  ask: 'land' | 'far';
  intro?: string;
  /** Said as the start is marked. */
  startSay?: string;
  question?: string;
  fix?: string;
}

export function jumpLesson(q: HelpQuestion, j: Jumps): Lesson | null {
  const asked = askedLine(q);
  const x = placer([j.start.at, ...j.jumps.map((s) => s.to.at)]);
  const n = j.jumps.length;
  const upTo = (k: number, hide = j.ask === 'land'): Scene => {
    const stops = [j.start, ...j.jumps.slice(0, k).map((s, i): Stop => (hide && i === n - 1 ? { at: s.to.at, label: '?', tone: 'gold' } : s.to))];
    // Counting back lands on the same place twice only in "jump too far, then back": the later label wins.
    const last = [...new Map(stops.map((s) => [s.at, s])).values()];
    return drawLine(x, last, j.jumps.slice(0, k).map((s, i) => ({ from: i ? j.jumps[i - 1].to.at : j.start.at, to: s.to.at, label: s.label })));
  };
  const heard = (beat: Beat, s: Stop) => (num(s.label) === null ? [] : sayNumber(beat, num(s.label)!));
  const first: Beat = { say: j.startSay ?? 'Start here.', pose: 'point', sum: asked, scene: upTo(0) };
  const beats: Beat[] = [{ say: j.intro ?? "Let's jump along a number line.", pose: 'wave', sum: asked, scene: drawLine(x, [], []) }, first, ...heard(first, j.start)];
  j.jumps.forEach((s, i) => {
    const beat: Beat = { say: s.say, pose: 'point', sum: asked, scene: upTo(i + 1), after: 300 };
    beats.push(beat);
    if (j.ask === 'far' || i < n - 1) beats.push(...heard(beat, s.to));
  });
  beats.push({ say: j.question ?? (j.ask === 'land' ? 'Your turn! Where do we land?' : n > 1 ? 'Your turn! Put the jumps together. How far is it?' : 'Your turn! How far is the jump?'), pose: 'think', sum: asked, scene: upTo(n) });
  const last = beats[beats.length - 1];
  const fix: Beat[] = [{ ...last, say: j.fix ?? (j.ask === 'land' ? 'Look at the last jump. Which way does it go, and how big is it?' : n > 1 ? 'Add the jumps up, one after the other.' : 'Count on from the first number to the last one.'), pose: 'point' }];
  return lesson(j.kind, q, beats, fix, upTo(n, false));
}

// ---------------------------------------------------------------- adding and taking away

const tidy = (n: number) => Math.round(n * 1e6) / 1e6;
const PLACE: [number, string][] = [[1e6, 'millions'], [1e5, 'hundred thousands'], [1e4, 'ten thousands'], [1000, 'thousands'], [100, 'hundreds'], [10, 'tens'], [1, 'ones'], [0.1, 'tenths'], [0.01, 'hundredths'], [0.001, 'thousandths']];

/** 53 as 50 and 3, 0.42 as 4 tenths and 2 hundredths. */
function byPlace(n: number): { by: number; name: string }[] {
  const out: { by: number; name: string }[] = [];
  let left = tidy(Math.abs(n));
  for (const [place, name] of PLACE) {
    const digit = Math.floor(tidy(left / place));
    if (digit > 0 && digit < 10) {
      out.push({ by: tidy(digit * place), name });
      left = tidy(left - digit * place);
    } else if (digit >= 10) {
      out.push({ by: tidy(digit * place), name });
      left = tidy(left - digit * place);
    }
  }
  return out;
}
const stop = (at: number, unit = ''): Stop => ({ at, label: `${show(at)}${unit}` });
const signed = (by: number) => `${by < 0 ? '−' : '+'}${show(Math.abs(by))}`;

/** After the point the names sound alike (tens, tenths), so the place is said too. */
const AFTER_POINT: Record<string, string> = { tenths: 'tenths, the first place after the point', hundredths: 'hundredths, the second place after the point', thousandths: 'thousandths, the third place after the point' };

/** One jump for each place: the hundreds, then the tens, then the ones. */
export function placeJumps(q: HelpQuestion, start: number, move: number, kind: string, startSay?: string): Lesson | null {
  const parts = byPlace(move), way = move < 0 ? -1 : 1;
  if (!parts.length || parts.length > 4) return null;
  let at = start;
  return jumpLesson(q, {
    kind,
    ask: 'land',
    start: stop(start),
    startSay,
    jumps: parts.map((p) => {
      at = tidy(at + way * p.by);
      return { to: stop(at), label: signed(way * p.by), say: `${way > 0 ? 'Jump on' : 'Jump back'} the ${AFTER_POINT[p.name] ?? p.name}.` };
    }),
  });
}

/** From `from` up to `to`, stopping at the tidy numbers on the way; the pupil adds the jumps. */
export function countUp(q: HelpQuestion, from: number, to: number, kind: string, intro?: string): Lesson | null {
  if (!(to > from)) return null;
  const jumps: Jumps['jumps'] = [];
  const names: Record<string, string> = { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand', 1000000: 'million', 1: 'whole number', 0.1: 'tenth' };
  let at = from;
  for (const next of [0.1, 1, 10, 100, 1000, 1e4, 1e5, 1e6]) {
    const up = tidy(Math.ceil(tidy(at / next)) * next);
    // Only stop where there is a jump of some use: not past the end.
    if (up > at && up <= to && names[next]) {
      jumps.push({ to: stop(up), label: signed(tidy(up - at)), say: `Jump to the next ${names[next]}.` });
      at = up;
    }
    if (at === to) break;
  }
  if (at < to) jumps.push({ to: stop(to), label: signed(tidy(to - at)), say: jumps.length ? 'Then jump all the way to the end.' : 'Jump all the way to the end.' });
  if (jumps.length > 4) return null;
  // One jump would print the answer on itself.
  if (jumps.length === 1) jumps[0] = { ...jumps[0], label: '?' };
  return jumpLesson(q, { kind, ask: 'far', start: stop(from), jumps, intro: intro ?? "Let's count up on a number line. We want to know how far it is." });
}

/** Through zero: 5 − 9 is back 5 to zero, then 4 more. */
export function throughZero(q: HelpQuestion, start: number, move: number, kind: string, startSay?: string, label?: string, question?: string): Lesson | null {
  const end = tidy(start + move), way = Math.sign(move);
  if (!move) return null;
  const crosses = start !== 0 && end !== 0 && Math.sign(start) !== Math.sign(end);
  const jumps = crosses
    ? [{ to: stop(0), label: signed(-start), say: 'Jump to zero first.' }, { to: stop(end), label: signed(end), say: 'Then jump the rest of the way.' }]
    : [{ to: stop(end), label: label ?? signed(move), say: way > 0 ? 'Jump up the line.' : 'Jump down the line.' }];
  return jumpLesson(q, { kind, ask: label ? 'far' : 'land', start: stop(start), startSay, jumps, question, ...(label ? { fix: 'Going down the line is a minus number.' } : {}), intro: "Let's use a number line that goes below zero." });
}

/** 3 + 7 + 1: one jump for each number after the first. */
export function chain(q: HelpQuestion, list: readonly number[]): Lesson | null {
  if (list.length < 2 || list.length > 9 || list.some((n) => !(n > 0))) return null;
  // Two that make a ten go first.
  const pair = list.length === 3 ? ([[0, 1], [0, 2], [1, 2]] as const).find(([i, j]) => (list[i] + list[j]) % 10 === 0) : undefined;
  const order = pair ? [list[pair[0]], list[pair[1]], ...list.filter((_, i) => i !== pair[0] && i !== pair[1])] : [...list];
  let at = order[0];
  return jumpLesson(q, { kind: 'chain', ask: 'land', start: stop(at), startSay: pair ? 'Two of them make a tidy ten. Start with those.' : 'Start with the first number.', jumps: order.slice(1).map((n, i) => { at = tidy(at + n); return { to: stop(at), label: signed(n), say: i ? 'Then add the next one.' : 'Add the next number.' }; }), fix: 'Add on the last jump.' });
}

const CELL = 68;
const frameAt = (i: number) => ({ x: 20 + CELL * (i % 5) + CELL / 2, y: (i < 10 ? 8 : 176) + CELL * Math.floor((i % 10) / 5) + CELL / 2 });
const frameBoxes = (frames: number, on: readonly number[] = []): Box[] =>
  range(0, frames - 1).flatMap((f): Box[] => [
    ...range(0, 9).map((i): Box => {
      const { x, y } = frameAt(f * 10 + i);
      return { x: x - CELL / 2, y: y - CELL / 2, w: CELL, h: CELL, kind: on.includes(f * 10 + i) ? 'on' : 'cell' };
    }),
    { x: 20, y: f ? 176 : 8, w: CELL * 5, h: CELL * 2, kind: 'edge' },
  ]);

/** 13 − 5: take the 3 past ten first, then 2 more. */
function takeAway(q: HelpQuestion, a: number, b: number): Lesson | null {
  const asked = askedLine(q), left = a - b, past = a - 10;
  const boxes = frameBoxes(a > 10 ? 2 : 1);
  const dots = (gone: number): Dot[] => range(0, a - 1).map((i) => ({ id: i, ...frameAt(i), r: 26, c: i >= a - gone ? 'off' : 'b' }));
  const scene = (gone: number): Scene => ({ ...EMPTY, boxes, dots: dots(gone) });
  const start: Beat = { say: 'Here is the number we start with.', pose: 'point', sum: asked, scene: scene(0), after: 200 };
  const beats: Beat[] = [{ say: "Let's take away with ten frames.", pose: 'wave', sum: asked, scene: { ...EMPTY, boxes } }, start, ...sayNumber(start, a)];
  if (past > 0 && b > past) {
    const ten: Token[] = [show(a), '−', ['r', show(past)], '−', ['r', show(b - past)]];
    const mid: Beat = { say: 'First take away the ones past ten.', pose: 'point', sum: ten, scene: scene(past), after: 500 };
    beats.push(mid, { ...mid, say: 'Now there are 10.', after: undefined }, { say: 'Then take away the rest.', pose: 'point', sum: ten, scene: scene(b), after: 300 });
  } else beats.push({ say: 'Take them away from the end.', pose: 'point', sum: asked, scene: scene(b), after: 500 });
  beats.push({ say: 'Your turn! How many are left?', pose: 'think', sum: asked, scene: scene(b) });
  const last = beats[beats.length - 1];
  const fix: Beat[] = left > 0 && left <= 12 ? range(1, left).map((n) => ({ ...last, say: `${n}.`, count: true, pose: 'point', scene: { ...last.scene, labels: range(1, n).map((k): Label => ({ ...frameAt(k - 1), text: String(k), on: 'dot' })) } })) : [{ ...last, say: 'Look for a full ten, and some more.', pose: 'point' }];
  return lesson('take-away', q, beats, fix);
}

/** 14 + 5 and 10 + 4: a full ten, some ones, and some more. */
function addTeens(q: HelpQuestion, a: number, b: number): Lesson | null {
  const big = Math.max(a, b), total = a + b, asked = askedLine(q), boxes = frameBoxes(2);
  const dots = (n: number): Dot[] => range(0, n - 1).map((i) => ({ id: i, ...frameAt(i), r: 26, c: i < big ? 'b' : 'r' }));
  const start: Beat = { say: 'Start with the bigger number.', pose: 'point', sum: asked, scene: { ...EMPTY, boxes, dots: dots(big) }, after: 200 };
  const both: Scene = { ...EMPTY, boxes, dots: dots(total) };
  const beats: Beat[] = [
    { say: "Let's work this out with ten frames.", pose: 'wave', sum: asked, scene: { ...EMPTY, boxes } },
    start,
    ...sayNumber(start, big),
    { say: 'Now put in the other number.', pose: 'point', sum: asked, scene: both, after: 300 },
    { say: 'The top frame is full. That is 10.', pose: 'point', sum: asked, scene: both },
    { say: 'Your turn! 10, and how many more? What does that make?', pose: 'think', sum: asked, scene: both },
  ];
  const last = beats[beats.length - 1];
  const fix = range(11, total).map((n): Beat => ({ ...last, say: `${n}.`, count: true, pose: 'point', scene: { ...both, labels: range(11, n).map((k): Label => ({ ...frameAt(k - 1), text: String(k), on: 'dot' })) } }));
  return lesson('teens', q, beats, fix);
}

const whole = (n: number) => Number.isInteger(n);

function sumLesson(q: HelpQuestion): Lesson | null {
  // "6° − 2° = ?°" and "$5 − $2.50 = $ ?" read as plain sums.
  const plain = q.parts.map((p) => p.replace(/[°]/g, '').trim()).filter((p) => p !== '$');
  const s = sum({ parts: plain });
  if (!s || (s.op !== '+' && s.op !== '−')) return null;
  const { a, b, c, op } = s;
  if (c === null) {
    if (a === null || b === null || !b || (!a && b > 0 && op === '+')) return null;
    if (a < 0 || b < 0 || (op === '−' && b > a)) {
      const move = op === '+' ? b : -b;
      const says = b < 0 ? (op === '+' ? 'Start here. Adding a negative number goes down the line.' : 'Start here. Taking away a negative number goes up the line.') : undefined;
      return throughZero(q, a, move, 'negatives', says);
    }
    const small = whole(a) && whole(b) && a <= 20 && b <= 20;
    if (op === '+') {
      const big = Math.max(a, b), less = Math.min(a, b);
      if (small && a + b <= 20 && big >= 10) return addTeens(q, a, b);
      if (whole(less) && whole(big) && less > 20 && [8, 9].includes(less % 10) && less % 100 > 90) {
        const up = Math.ceil(less / 100) * 100;
        return jumpLesson(q, { kind: 'tidy', ask: 'land', start: stop(big), jumps: [{ to: stop(big + up), label: signed(up), say: 'Jump on a tidy number. It is easier.' }, { to: stop(a + b), label: signed(less - up), say: 'That is a little too far. So jump back.' }] });
      }
      // Whole tens to a tidy hundred on the way: 80 + 50 stops at 100.
      return placeJumps(q, big, less, 'add', 'Start with the bigger number.');
    }
    if (a === b) return null;
    if (small) return takeAway(q, a, b);
    if (whole(b) && b > 20 && [8, 9].includes(b % 10) && b % 100 > 90) {
      const up = Math.ceil(b / 100) * 100;
      if (a >= up) return jumpLesson(q, { kind: 'tidy', ask: 'land', start: stop(a), jumps: [{ to: stop(a - up), label: signed(-up), say: 'Jump back a tidy number. It is easier.' }, { to: stop(a - b), label: signed(up - b), say: 'That is a little too far. So jump on again.' }] });
    }
    // Close together, or with a swap to make: counting up is easier than jumping back.
    const parts = byPlace(b);
    if (parts.length > 1 && (b > a / 2 || b % 10 > a % 10) && byPlace(a).length <= 4) return countUp(q, b, a, 'take', 'Taking away can be counting up. How far is it from the small number to the big one?') ?? placeJumps(q, a, -b, 'take');
    return placeJumps(q, a, -b, 'take');
  }
  // A missing number.
  if (op === '+') {
    const known = a ?? b!;
    return c < 0 || known < 0 ? (c === 0 && known < 0 ? jumpLesson(q, { kind: 'negatives', ask: 'far', start: stop(known), jumps: [{ to: stop(0), label: '+?', say: 'Jump up to zero.' }], intro: "Let's use a number line that goes below zero." }) : null) : countUp(q, known, c, 'missing', "Let's find the missing number. How far is it from this number up to the total?");
  }
  if (b === null) return a !== null && c >= 0 ? countUp(q, c, a, 'missing', "Let's find what was taken away. How far apart are the two numbers?") : null;
  return c >= 0 && b > 0 ? placeJumps(q, c, b, 'missing', 'Start with what is left, and put back what was taken away.') : null;
}

// ---------------------------------------------------------------- patterns, before and after

function patternLesson(q: HelpQuestion): Lesson | null {
  const text = q.parts.join(' ').replace(/ goes up by \?$/, '');
  const stepAsked = / goes up by \?$/.test(q.parts.join(' '));
  if (!/^[\d\s.,−\-\u00a0?]+$/.test(text)) return null;
  const cells = text.split(/,\s+|\s+(?=\?)/).map((t) => t.replace(/,$/, '').trim()).filter(Boolean);
  if (cells.length < 3 || cells.length > 7) return null;
  const known = cells.map((c) => (c === '?' ? null : num(c)));
  const gap = cells.indexOf('?');
  if (cells.some((c, i) => c !== '?' && known[i] === null) || cells.filter((c) => c === '?').length !== (stepAsked ? 0 : 1)) return null;
  // The step, from two neighbours that are both there.
  const at = known.findIndex((v, i) => i > 0 && v !== null && known[i - 1] !== null);
  if (at < 0) return null;
  const step = tidy(known[at]! - known[at - 1]!), times = known[at - 1] ? tidy(known[at]! / known[at - 1]!) : 0;
  const same = (f: (v: number) => number) => known.every((v, i) => i === 0 || v === null || known[i - 1] === null || tidy(f(known[i - 1]!)) === v);
  const byStep = same((v) => v + step), byTimes = !byStep && whole(times) && times > 1 && same((v) => v * times);
  if (!byStep && !byTimes) return null;
  const next = (v: number) => tidy(byStep ? v + step : v * times);
  const values = known.map((v, i) => v ?? (i > 0 ? next(known[i - 1]!) : tidy(byStep ? known[1]! - step : known[1]! / times)));
  if (new Set(values).size !== values.length) return null;
  const x = placer(byTimes ? values.map((_, i) => i) : values);
  const pos = (i: number) => (byTimes ? i : values[i]);
  const line = (arcs: number, label: string): Scene => drawLine(x, cells.map((c, i): Stop => ({ at: pos(i), label: c, ...(c === '?' ? { tone: 'gold' as const } : {}) })), range(1, arcs).map((i) => ({ from: pos(i - 1), to: pos(i), label })));
  const jump = byTimes ? `×${times}` : signed(step);
  const asked = askedLine(q);
  const plain: Beat = { say: 'Look at the numbers. What happens from one to the next?', pose: 'think', sum: asked, scene: line(0, '') };
  const shown = stepAsked ? '?' : jump;
  const beats: Beat[] = [
    { say: "Let's find the pattern.", pose: 'wave', sum: asked, scene: line(0, '') },
    plain,
    { say: byTimes ? 'Every time, it is multiplied by the same number.' : 'Every jump is the same size.', pose: 'point', sum: asked, scene: line(cells.length - 1, shown), after: 300 },
    { say: stepAsked ? 'Your turn! How big is each jump?' : gap === cells.length - 1 ? 'Your turn! What number comes next?' : 'Your turn! What number goes in the gap?', pose: 'think', sum: asked, scene: line(cells.length - 1, shown) },
  ];
  return lesson('pattern', q, beats, [{ ...beats[3], say: stepAsked ? 'Count from the first number to the second one.' : gap === 0 ? 'Go back one jump from the next number.' : 'Start at the number before the gap, and make one more jump.', pose: 'point' }]);
}

/** "After 12 comes ?", "The next odd number after 459 is ?" (no), "10 more than 14 = ?", "100 000 less than 822 000 = ?". */
function moreLessLesson(q: HelpQuestion): Lesson | null {
  const text = q.parts.join(' ').replace(/\u00a0/g, ' ');
  const beside = text.match(/^(After|Before) ([\d ]+)(st|nd|rd|th)? comes \?$/);
  if (beside) {
    const n = num(beside[2]), after = beside[1] === 'After';
    if (n === null) return null;
    const label = (v: number) => (beside[3] ? ordinal(v) : show(v));
    const to = after ? n + 1 : n - 1;
    return jumpLesson(q, { kind: 'before-after', ask: 'land', start: { at: n, label: label(n) }, jumps: [{ to: { at: to, label: label(to) }, label: after ? '+1' : '−1', say: after ? 'After means one more. Jump on one.' : 'Before means one less. Jump back one.' }], question: after ? 'Your turn! What number comes next?' : 'Your turn! What number comes just before?' });
  }
  const m = text.match(/^([\d ]+) (more|less) than ([\d ]+) = \?$/);
  if (!m) return null;
  const by = num(m[1]), from = num(m[3]);
  return by && from !== null ? placeJumps(q, from, m[2] === 'more' ? by : -by, 'more-less') : null;
}
function ordinal(n: number): string {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${tail}`;
}

// ---------------------------------------------------------------- rounding

const NEAREST: Record<string, number> = { ten: 10, hundred: 100, thousand: 1000, 'ten thousand': 1e4, 'hundred thousand': 1e5, million: 1e6, 'whole number': 1, tenth: 0.1, hundredth: 0.01, thousandth: 0.001 };

function roundLesson(q: HelpQuestion): Lesson | null {
  const text = `${q.parts.join(' ')}`.replace(/\u00a0/g, ' ');
  let n: number | null = null, to: number | undefined;
  const a = text.match(/^(?:Round )?([\d .]+) to the nearest ([a-z0-9 ]+?) (?:=|is) \?$/), b = text.match(/^Nearest (ten|hundred|thousand) to ([\d ]+) = \?$/);
  const c = text.match(/^([\d.]+) ≈ \?$/), d = text.match(/^\$([\d.]+) ≈ \$ \?$/);
  if (a) [n, to] = [num(a[1]), NEAREST[a[2]] ?? num(a[2]) ?? undefined];
  else if (b) [n, to] = [num(b[2]), NEAREST[b[1]]];
  else if (c && /3 decimal places/.test(q.prompt ?? '')) [n, to] = [num(c[1]), 0.001];
  else if (d) [n, to] = [num(d[1]), /nearest dollar/i.test(q.prompt ?? '') ? 1 : /10c/.test(q.prompt ?? '') ? 0.1 : undefined];
  if (n === null || !to) return null;
  const low = tidy(Math.floor(tidy(n / to)) * to), high = tidy(low + to), mid = tidy(low + to / 2);
  if (n === low) return null;
  const shown = (v: number) => (d ? `$${to! < 1 ? v.toFixed(2) : show(v)}` : show(v));
  const x = (v: number) => LEFT + 14 + ((v - low) / to!) * (RIGHT_X - LEFT - 28);
  const asked = askedLine(q);
  const scene = (half: boolean, mine: boolean): Scene => {
    const base = drawLine(x, [], []);
    const ends: Stop[] = [{ at: low, label: shown(low) }, { at: high, label: shown(high) }];
    const shapes = [...base.shapes!, ...ends.map((s): Shape => ({ id: `t${s.at}`, k: 'rect', x: x(s.at) - 3, y: LINE_Y - 16, w: 6, h: 32, tone: 'line', round: 2 }))];
    // The end labels are kept on the board however long the numbers are.
    const labels: Label[] = ends.map((s) => ({ x: inside(x(s.at), s.label, size(s.label, 100)), y: LINE_Y + 40, text: s.label, size: size(s.label, 100) }));
    if (half) {
      shapes.push({ id: 'half', k: 'rect', x: x(mid) - 2, y: LINE_Y - 24, w: 4, h: 48, tone: 'red', round: 2 });
      labels.push({ x: x(mid), y: LINE_Y + 76, text: 'halfway', size: 18, tone: 'red' });
    }
    if (mine) {
      const at = x(n!);
      shapes.push({ id: 'me', k: 'path', d: `M ${at} ${LINE_Y - 8} l -11 -24 h 22 Z`, tone: 'blue', fill: true });
      labels.push({ x: inside(at, shown(n!), 25), y: LINE_Y - 52, text: shown(n!), size: 25, tone: 'blue' });
    }
    return { ...EMPTY, shapes, labels };
  };
  const beats: Beat[] = [
    { say: "Let's round it on a number line.", pose: 'wave', sum: asked, scene: drawLine(x, [], []) },
    { say: 'Our number is somewhere between these two.', pose: 'point', sum: asked, scene: scene(false, false) },
    { say: 'Here is halfway.', pose: 'point', sum: asked, scene: scene(true, false) },
    { say: 'And here is our number.', pose: 'point', sum: asked, scene: scene(true, true), after: 200 },
    { say: n === mid ? 'Your turn! It is right on halfway, so it goes up. Which one is that?' : 'Your turn! Which end is it closer to?', pose: 'think', sum: asked, scene: scene(true, true) },
  ];
  const made = lesson('rounding', q, beats, [{ ...beats[4], say: n >= mid ? 'It is past halfway or on it, so go up.' : 'It is before halfway, so go down.', pose: 'point' }]);
  if (!made || q.choiceLabels?.length || q.choices?.length) return made;
  // The two ends are the answers to pick from.
  const ends = [low, high].map((v) => (made.answer.includes('.') ? v.toFixed(made.answer.split('.')[1].length) : show(v)));
  return ends.includes(made.answer) ? { ...made, choices: ends } : made;
}

// ---------------------------------------------------------------- any question with a jumps picture (stories, time, places in a line)

/** "7 birds are in the tree. 2 fly away. Then 6 more land there.": steps.ts draws these, with a number at every stop. */
export const TWO_MOVES = /^(\d+) [^.]+\. (\d+) (more )?[^.]+\. Then (\d+) (more )?[^.]+\.$/;

function pictureJumps(q: HelpQuestion): Lesson | null {
  if (TWO_MOVES.test(q.prompt ?? '')) return null;
  const picture = pictureFor(q);
  const made = (picture?.kind === 'jumps' ? picture : undefined) ?? helpCardsFor(q).map((c) => c.material).find((m): m is Extract<Material, { kind: 'jumps' }> => m?.kind === 'jumps');
  if (!made || !made.jumps.length || made.jumps.length > 5) return null;
  const jumps = made.jumps;
  if (jumps.some((j, i) => i > 0 && jumps[i - 1].to !== j.from)) return null;
  const label = (at: number) => made.points.find((p) => p.at === at)?.label ?? '';
  const land = label(jumps[jumps.length - 1].to).includes('?');
  if (!land && !jumps.some((j) => j.label.includes('?'))) return null;
  const answer = askOf(q)?.answer ?? '';
  return jumpLesson(q, {
    kind: 'jumps',
    ask: land ? 'land' : 'far',
    start: { at: jumps[0].from, label: label(jumps[0].from) },
    startSay: 'Start here.',
    intro: q.prompt ? "Let's draw it as jumps on a line." : undefined,
    jumps: jumps.map((j, i) => ({
      to: { at: j.to, label: i === jumps.length - 1 && land ? (num(answer) === null ? '?' : answer) : label(j.to) },
      label: j.label,
      say: j.to > j.from ? (i ? 'Then jump on again.' : 'Jump on.') : i ? 'Then jump back.' : 'Jump back.',
    })),
  });
}

export const LINE_LESSONS: ((q: HelpQuestion) => Lesson | null)[] = [roundLesson, patternLesson, moreLessLesson, sumLesson, pictureJumps];
