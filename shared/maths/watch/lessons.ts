/**
 * "Watch it with Pip" (James, 24 Dec 2026): a short animated, spoken lesson inside Help me, worked with the question's own
 * numbers. Pip the gull teaches, Bella's voice reads whole recorded sentences (public/voice/watch-it), dots move on a
 * board, and the pupil does the last step. Read from what the question shows, like the help cards (../help/types.ts).
 *
 * A lesson is a list of beats. Each beat has one spoken line and the WHOLE picture as it stands at that beat, so Back and
 * Next always land on the right picture; the player (src/maths/watch/WatchIt.tsx) moves the dots between two pictures.
 *
 * This file has the first facts and the times tables. The rest of the ladder is in a file for each kind of picture (line.ts
 * ...), each with a list of functions that read a question and return its lesson, or null. Adding a skill: write one, put
 * its sentences in said.ts, then record them (see voiceLines.test.ts beside the player). help.test.ts checks every ladder
 * question's lesson. Plan and what has no lesson: docs/plans/watch-it/PLAN.md.
 */
import { num, sum } from '../help/read';
import type { HelpQuestion } from '../help/types';
import { AGAIN, BOARD, counting, EMPTY, near, range, SAID_TO, TOGETHER, type Beat, type Box, type Dot, type DotColour, type Label, type Lesson, type Scene, type Token } from './kit';
import { GRID_LESSONS } from './grid';
import { STEP_LESSONS } from './steps';
import { LINE_LESSONS } from './line';
import { BAR_LESSONS } from './bars';
import { BLOCK_LESSONS } from './blocks';
import { SAID } from './said';

export * from './kit';

// ---------------------------------------------------------------- ten frames

const CELL = 68;
const FRAME_X = 20;
const FRAME_Y = [8, 176];
const cell = (frame: number, i: number) => ({ x: FRAME_X + CELL * (i % 5) + CELL / 2, y: FRAME_Y[frame] + CELL * Math.floor(i / 5) + CELL / 2 });

function frame(f: number, full = false, on: readonly number[] = []): Box[] {
  const squares = range(0, 9).map((i): Box => {
    const { x, y } = cell(f, i);
    return { x: x - CELL / 2, y: y - CELL / 2, w: CELL, h: CELL, kind: full ? 'full' : on.includes(i) ? 'on' : 'cell' };
  });
  return [...squares, { x: FRAME_X, y: FRAME_Y[f], w: CELL * 5, h: CELL * 2, kind: full ? 'edge-full' : 'edge' }];
}
const inFrame = (id: number, f: number, i: number, c: DotColour): Dot => ({ id, ...cell(f, i), r: 26, c });
const onCell = (f: number, i: number, text: string, on: 'dot' | 'board'): Label => ({ ...cell(f, i), text, on });

/** 8 + 5: fill the ten from the smaller number, then 10 and the rest. */
function makeTen(a: number, b: number): Lesson {
  const big = Math.max(a, b), small = Math.min(a, b), fill = 10 - big, rest = small - fill, total = a + b;
  const token = (n: number): Token => [n === big ? 'b' : 'r', String(n)];
  const asked: Token[] = [token(a), '+', token(b), '=', '?'];
  const ten: Token[] = [['t', '10'], '+', ['r', String(rest)]];
  const blues = range(0, big - 1).map((i) => inFrame(i, 0, i, 'b'));
  const reds = range(0, small - 1).map((i) => inFrame(100 + i, 1, i, 'r'));
  // The last ones move up, so what is left stays in a neat row.
  const moved = range(0, small - 1).map((i) => (i < rest ? inFrame(100 + i, 1, i, 'r') : inFrame(100 + i, 0, big + i - rest, 'r')));
  const spaces = range(big, 9);
  const open = [...frame(0), ...frame(1)];
  const made: Scene = { dots: [...blues, ...moved], boxes: [...frame(0, true), ...frame(1)], labels: [] };
  const look: Beat = { say: 'How many spaces are empty? Count them with me.', pose: 'think', sum: asked, scene: { dots: [...blues, ...reds], boxes: open, labels: [] } };
  const nearly: Beat = { say: "Nearly! Let's count on from 10.", pose: 'point', sum: [...ten, '=', '?'], scene: made };
  const counted = counting(nearly, range(11, total), (n, i) => onCell(1, i, String(n), 'dot'));
  return {
    kind: 'make-ten',
    beats: [
      { say: "Let's work this out by making a ten.", pose: 'wave', sum: asked, scene: { ...EMPTY, boxes: open } },
      { say: `Start with the bigger number. Here is ${big} on a ten frame.`, pose: 'point', sum: asked, scene: { dots: blues, boxes: open, labels: [] }, after: 1500 },
      { say: `And here is the other ${small}.`, pose: 'point', sum: asked, scene: { dots: [...blues, ...reds], boxes: open, labels: [] }, after: 300 },
      look,
      ...counting(look, range(1, fill), (n, i) => onCell(0, big + i, String(n), 'board'), (i) => [...frame(0, false, spaces.slice(0, i + 1)), ...frame(1)]),
      { ...look, say: `${fill} more will fill the ten.`, scene: { ...look.scene, boxes: [...frame(0, false, spaces), ...frame(1)] } },
      { say: `${small} is ${fill} and ${rest}. So move ${fill} up.`, pose: 'point', sum: [['b', String(big)], '+', ['r', String(fill)], '+', ['r', String(rest)]], scene: { dots: [...blues, ...moved], boxes: open, labels: [] }, after: 1900 },
      { say: `The ten is full! ${big} and ${fill} make 10.`, pose: 'cheer', sum: ten, scene: made },
      { say: rest === 1 ? 'There is 1 more left over.' : `There are ${rest} more left over.`, pose: 'point', sum: [...ten, '=', '?'], scene: made },
      { say: `Your turn! What is 10 and ${rest} more?`, pose: 'think', sum: [...ten, '=', '?'], scene: made },
    ],
    choices: near(total),
    answer: String(total),
    nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right: [
      { say: `Yes! 10 and ${rest} more is ${total}.`, pose: 'cheer', sum: [...ten, '=', ['t', String(total)]], scene: made },
      { say: `So ${a} plus ${b} is ${total}. Ka pai!`, pose: 'cheer', sum: [token(a), '+', token(b), '=', ['t', String(total)]], scene: made },
    ],
  };
}

/** 5 + 3: start at the bigger number and count on. The pupil says the last number. */
function countOn(a: number, b: number): Lesson {
  const big = Math.max(a, b), small = Math.min(a, b), total = a + b;
  const token = (n: number): Token => [n === big ? 'b' : 'r', String(n)];
  const asked: Token[] = [token(a), '+', token(b), '=', '?'];
  const boxes = frame(0);
  const blues = range(0, big - 1).map((i) => inFrame(i, 0, i, 'b'));
  const all = [...blues, ...range(big, total - 1).map((i) => inFrame(i, 0, i, 'r'))];
  const both: Scene = { dots: all, boxes, labels: [onCell(0, big - 1, String(big), 'dot')] };
  const ready: Beat = { say: `Say ${big}, then count on with me.`, pose: 'point', sum: asked, scene: both };
  const counted = counting(ready, range(big + 1, total - 1), (n) => onCell(0, n - 1, String(n), 'dot'));
  const last = counted.length ? counted[counted.length - 1].scene : both;
  const nearly: Beat = { say: TOGETHER, pose: 'point', sum: asked, scene: { dots: all, boxes, labels: [] } };
  const every = counting(nearly, range(1, total), (n) => onCell(0, n - 1, String(n), 'dot'));
  return {
    kind: 'count-on',
    beats: [
      { say: "Let's work this out by counting on.", pose: 'wave', sum: asked, scene: { ...EMPTY, boxes } },
      { say: `Start with the bigger number. Here is ${big} on a ten frame.`, pose: 'point', sum: asked, scene: { dots: blues, boxes, labels: [] }, after: 1500 },
      { say: `And here is the other ${small}.`, pose: 'point', sum: asked, scene: { dots: all, boxes, labels: [] }, after: 300 },
      ...(counted.length ? [ready, ...counted] : []),
      { say: counted.length ? 'Your turn! What number comes next?' : `Your turn! What is 1 more than ${big}?`, pose: 'think', sum: asked, scene: last },
    ],
    choices: near(total),
    answer: String(total),
    nearly: [nearly, ...every, { ...every[every.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right: [{ say: `Yes! ${a} plus ${b} is ${total}. Ka pai!`, pose: 'cheer', sum: [token(a), '+', token(b), '=', ['t', String(total)]], scene: { dots: all, boxes, labels: [] } }],
  };
}

/** 7 + ? = 10: the empty spaces on the ten frame. */
function pairsToTen(known: number, knownFirst: boolean): Lesson {
  const missing = 10 - known;
  const line = (gap: Token): Token[] => (knownFirst ? [['b', String(known)], '+', gap, '=', '10'] : [gap, '+', ['b', String(known)], '=', '10']);
  const dots = range(0, known - 1).map((i) => inFrame(i, 0, i, 'b'));
  const spaces = range(known, 9);
  const plain: Scene = { dots, boxes: frame(0), labels: [] };
  const lit: Scene = { ...plain, boxes: frame(0, false, spaces) };
  const nearly: Beat = { say: TOGETHER, pose: 'point', sum: line('?'), scene: plain };
  const counted = counting(nearly, range(1, missing), (n, i) => onCell(0, known + i, String(n), 'board'), (i) => frame(0, false, spaces.slice(0, i + 1)));
  return {
    kind: 'pairs-10',
    beats: [
      { say: "Let's work this out with a ten frame. It holds 10.", pose: 'wave', sum: line('?'), scene: { ...EMPTY, boxes: frame(0) } },
      { say: `Here is ${known} on the ten frame.`, pose: 'point', sum: line('?'), scene: plain, after: 500 },
      { say: 'The empty spaces show how many more we need.', pose: 'point', sum: line('?'), scene: lit },
      { say: 'Your turn! How many spaces are empty?', pose: 'think', sum: line('?'), scene: lit },
    ],
    choices: near(missing),
    answer: String(missing),
    nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right: [{ say: `Yes! ${known} and ${missing} make 10. Ka pai!`, pose: 'cheer', sum: line(['t', String(missing)]), scene: { dots: [...dots, ...spaces.map((i) => inFrame(i, 0, i, 'r'))], boxes: frame(0, true), labels: [] } }],
  };
}

// ---------------------------------------------------------------- doubles and halves

/** Two rows, a little gap after five, so 7 is seen as 5 and 2. */
const inRow = (id: number, row: number, i: number, c: DotColour, top = 96): Dot => ({ id, x: 24 + i * 35 + (i > 4 ? 16 : 0), y: top + row * 60, r: 15, c });

function doubles(n: number, asked: Token[]): Lesson {
  const total = 2 * n, rest = n - 5;
  const top = range(0, n - 1).map((i) => inRow(i, 0, i, 'b'));
  const both: Scene = { dots: [...top, ...range(0, n - 1).map((i) => inRow(100 + i, 1, i, 'r'))], boxes: [], labels: [] };
  const fives: Box = { x: 3, y: 70, w: 182, h: 112, kind: 'ring' };
  const others: Box = { x: 193, y: 70, w: rest * 35 + 8, h: 112, kind: 'ring' };
  const under = (box: Box, text: string): Label => ({ x: box.x + box.w / 2, y: 212, text, on: 'board' });
  const done = [...asked.slice(0, -1), ['t', String(total)] as Token];
  const start: Beat[] = [
    { say: "Let's work this out with 2 rows the same.", pose: 'wave', sum: asked, scene: EMPTY },
    { say: `Here is ${n}.`, pose: 'point', sum: asked, scene: { ...EMPTY, dots: top }, after: 200 },
    { say: `And here is ${n} again.`, pose: 'point', sum: asked, scene: both, after: 200 },
  ];
  const right: Beat[] = [{ say: `Yes! Double ${n} is ${total}. Ka pai!`, pose: 'cheer', sum: done, scene: both }];
  if (n <= 5) {
    const nearly: Beat = { say: "Nearly! Let's count them in twos.", pose: 'point', sum: asked, scene: both };
    const counted = counting(nearly, range(1, n).map((i) => i * 2), (v, i) => ({ x: inRow(0, 0, i, 'b').x, y: 212, text: String(v), on: 'board' }));
    return {
      kind: 'doubles',
      beats: [...start, { say: 'Your turn! How many are there altogether?', pose: 'think', sum: asked, scene: both }],
      choices: near(total),
      answer: String(total),
      nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
      right,
    };
  }
  const tens: Scene = { ...both, boxes: [fives], labels: [under(fives, '10')] };
  const split: Scene = { ...both, boxes: [fives, others], labels: [under(fives, '10'), under(others, String(2 * rest))] };
  const parts: Token[] = [['t', '10'], '+', ['r', String(2 * rest)], '=', '?'];
  const nearly: Beat = { say: "Nearly! Let's count on from 10.", pose: 'point', sum: parts, scene: split };
  const counted = counting(nearly, range(11, total), (v, i) => ({ ...inRow(0, i % 2, 5 + Math.floor(i / 2), 'b'), text: String(v), on: 'dot' }));
  return {
    kind: 'doubles',
    beats: [
      ...start,
      { say: '5 and 5 make 10.', pose: 'point', sum: asked, scene: tens },
      { say: `${rest} and ${rest} make ${2 * rest}.`, pose: 'point', sum: parts, scene: split },
      { say: `Your turn! What is 10 and ${2 * rest} more?`, pose: 'think', sum: parts, scene: split },
    ],
    choices: near(total),
    answer: String(total),
    nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right,
  };
}

function halves(n: number, asked: Token[]): Lesson {
  const half = n / 2;
  const heap = range(0, n - 1).map((i) => inRow(i, Math.floor(i / 10) * 0.62, i % 10, 'b', 30));
  const shared = range(0, n - 1).map((i) => inRow(i, i % 2, Math.floor(i / 2), i % 2 ? 'r' : 'b', 172));
  const rows: Box[] = [0, 1].map((r) => ({ x: 3, y: 150 + r * 60, w: 374, h: 46, kind: 'ring' }));
  const after: Scene = { dots: shared, boxes: rows, labels: [] };
  const nearly: Beat = { say: "Nearly! Let's count 1 row together.", pose: 'point', sum: asked, scene: after };
  const counted = counting(nearly, range(1, half), (v, i) => ({ ...inRow(0, 0, i, 'b', 172), text: String(v), on: 'dot' }));
  return {
    kind: 'halves',
    beats: [
      { say: "Let's work this out by sharing. Half means 2 equal parts.", pose: 'wave', sum: asked, scene: { ...EMPTY, boxes: rows } },
      { say: `Here are ${n}.`, pose: 'point', sum: asked, scene: { dots: heap, boxes: rows, labels: [] }, after: 200 },
      { say: 'Share them into 2 rows. One here, and one there, until they are all gone.', pose: 'point', sum: asked, scene: after, after: 900 },
      { say: 'Your turn! How many are in 1 row?', pose: 'think', sum: asked, scene: after },
    ],
    choices: near(half),
    answer: String(half),
    nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right: [{ say: `Yes! Half of ${n} is ${half}. Ka pai!`, pose: 'cheer', sum: [...asked.slice(0, -1), ['t', String(half)]], scene: after }],
  };
}

// ---------------------------------------------------------------- rows of dots: times and divide

/** Rows of `across` dots with a gap after row `split`, sized to hold `most` rows. */
function rowsOf(across: number, most: number, split: number) {
  const GAP = 12;
  const d = Math.min(300 / across, (BOARD.h - 8 - GAP) / most, 46);
  const left = (BOARD.w - 60 - d * across) / 2;
  const y = (row: number) => 4 + d * (row + 0.5) + (row >= split ? GAP : 0);
  return {
    dots: (from: number, to: number, c: DotColour): Dot[] => range(from, to).flatMap((row) => range(0, across - 1).map((i) => ({ id: row * 20 + i, x: left + d * (i + 0.5), y: y(row), r: d * 0.4, c }))),
    /** A label at the end of the rows, level with their middle. */
    label: (from: number, to: number, text: string): Label => ({ x: left + d * across + 32, y: (y(from) + y(to)) / 2, text, on: 'board' }),
  };
}

/** The easiest number to break up comes first: tens, fives and doubles, then nine as ten take one. */
const SPLIT_ORDER = [10, 5, 2, 9, 11, 12, 4, 3, 6, 7, 8];
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

function times(a: number, b: number): Lesson {
  const rows = SPLIT_ORDER.find((n) => n === a || n === b)!;
  const across = rows === a ? b : a;
  const total = a * b;
  const asked: Token[] = [String(a), '×', String(b), '=', '?'];
  const want = `We want ${rows} rows of ${across}.`;
  const right = (scene: Scene): Beat[] => [{ say: `Yes! ${a} times ${b} is ${total}. Ka pai!`, pose: 'cheer', sum: [...asked.slice(0, -1), ['t', String(total)]], scene }];
  const intro = (scene: Scene): Beat[] => [
    { say: "Let's work this out with rows of dots.", pose: 'wave', sum: asked, scene: EMPTY },
    { say: want, pose: 'point', sum: asked, scene, after: 300 },
  ];
  /** The lessons with one last small sum: the wrong-tap help finishes it. */
  const simple = (beats: Beat[], ask: string, sumLine: Token[], fix: string, scene: Scene): Lesson => {
    const nearly: Beat = { say: `Nearly! ${fix} is ${total}.`, pose: 'point', sum: sumLine, scene };
    return { kind: 'times', beats: [...beats, { say: `Your turn! What is ${ask}?`, pose: 'think', sum: sumLine, scene }], choices: near(total, across), answer: String(total), nearly: [nearly, { ...nearly, say: AGAIN, pose: 'think' }], right: right(scene) };
  };
  if (rows === 2) {
    const g = rowsOf(across, 4, 1);
    const scene: Scene = { ...EMPTY, dots: [...g.dots(0, 0, 'b'), ...g.dots(1, 1, 'r')] };
    return simple([...intro(scene), { say: `That is ${across}, and ${across} again.`, pose: 'point', sum: [['b', String(across)], '+', ['r', String(across)], '=', '?'], scene }], `double ${across}`, [['b', String(across)], '+', ['r', String(across)], '=', '?'], `Double ${across}`, scene);
  }
  if (rows === 10) {
    const g = rowsOf(across, 10, 10);
    const scene: Scene = { ...EMPTY, dots: g.dots(0, 9, 'b') };
    return simple([...intro(scene), { say: `Look down the columns. Each one is a ten. That makes ${across} tens.`, pose: 'point', sum: asked, scene }], `${across} tens`, asked, `${across} tens`, scene);
  }
  const tenRows = 10 * across;
  if (rows === 5 || rows === 9) {
    const g = rowsOf(across, 10, rows);
    const own = g.dots(0, rows - 1, 'b');
    const ten: Scene = { ...EMPTY, dots: [...own, ...g.dots(rows, 9, 'r')], labels: [g.label(0, 9, String(tenRows))] };
    const off: Scene = { ...ten, dots: [...own, ...g.dots(rows, 9, 'off')] };
    const nine = rows === 9;
    const line: Token[] = nine ? [String(tenRows), '−', ['r', String(across)], '=', '?'] : ['half', 'of', String(tenRows), '=', '?'];
    return simple(
      [
        ...intro({ ...EMPTY, dots: own }),
        { say: `10 rows of ${across} is ${tenRows}.`, pose: 'point', sum: asked, scene: ten, after: 200 },
        { say: nine ? `That is 1 row too many. So take away ${across}.` : 'We only want 5 rows. That is half.', pose: 'point', sum: line, scene: off, after: 900 },
      ],
      nine ? `${tenRows} take away ${across}` : `half of ${tenRows}`,
      line,
      nine ? `${tenRows} take away ${across}` : `Half of ${tenRows}`,
      off,
    );
  }
  // 11 and 12 are ten rows and some more; 6, 7 and 8 are five rows and some more; 3 and 4 are two rows and some more.
  const first = rows > 10 ? 10 : rows > 5 ? 5 : 2;
  const more = rows - first;
  const g = rowsOf(across, Math.max(rows, 4), first);
  const top = g.dots(0, first - 1, 'b'), rest = g.dots(first, rows - 1, 'r');
  const one = g.label(0, first - 1, String(first * across)), two = g.label(first, rows - 1, String(more * across));
  const scene: Scene = { ...EMPTY, dots: [...top, ...rest], labels: [one, two] };
  const line: Token[] = [['b', String(first * across)], '+', ['r', String(more * across)], '=', '?'];
  const nearly: Beat = { say: "Nearly! Let's count on 1 row at a time.", pose: 'point', sum: line, scene: { ...scene, labels: [one] } };
  const counted = counting(nearly, range(first + 1, rows).map((r) => r * across), (v, i) => g.label(first + i, first + i, String(v)));
  return {
    kind: 'times',
    beats: [
      ...intro({ ...scene, labels: [] }),
      { say: `${first} rows of ${across} is ${first * across}.`, pose: 'point', sum: [['b', String(first * across)], '+', '…'], scene: { ...scene, labels: [one] } },
      { say: `${plural(more, 'more row')} of ${across} is ${more * across}.`, pose: 'point', sum: line, scene },
      { say: `Your turn! What is ${first * across} and ${more * across} more?`, pose: 'think', sum: line, scene },
    ],
    choices: near(total, across),
    answer: String(total),
    nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right: right(scene),
  };
}

/** 28 ÷ 4: build rows of 4 until there are 28; the pupil says how many rows. */
function division(total: number, across: number): Lesson {
  const rows = total / across;
  const asked: Token[] = [String(total), '÷', String(across), '=', '?'];
  const first = rows > 10 ? 10 : rows > 5 ? 5 : 0;
  const g = rowsOf(across, Math.max(rows, 4), first || 99);
  const all: Scene = { ...EMPTY, dots: [...g.dots(0, first - 1, 'b'), ...g.dots(first, rows - 1, first ? 'r' : 'b')] };
  const start: Beat[] = [
    { say: "Let's work this out with rows of dots.", pose: 'wave', sum: asked, scene: EMPTY },
    { say: `How many rows of ${across} make ${total}?`, pose: 'think', sum: asked, scene: EMPTY },
  ];
  let build: Beat[];
  let last: Scene;
  if (first) {
    const one = g.label(0, first - 1, String(first * across)), two = g.label(first, rows - 1, String((rows - first) * across));
    last = { ...all, labels: [one, two] };
    build = [
      { say: `${first} rows of ${across} is ${first * across}.`, pose: 'point', sum: asked, scene: { ...EMPTY, dots: g.dots(0, first - 1, 'b'), labels: [one] }, after: 200 },
      { say: `${(rows - first) * across} more makes ${total}. That is ${plural(rows - first, 'more row')}.`, pose: 'point', sum: asked, scene: last, after: 400 },
    ];
  } else {
    const upTo = (r: number): Scene => ({ ...EMPTY, dots: g.dots(0, r, 'b'), labels: range(0, r).map((i) => g.label(i, i, String((i + 1) * across))) });
    last = upTo(rows - 1);
    build = [
      { say: "Let's add 1 row at a time.", pose: 'point', sum: asked, scene: EMPTY },
      ...range(0, rows - 1).map((r): Beat => ({ say: `${(r + 1) * across}.`, count: true, pose: 'point', sum: asked, scene: upTo(r) })),
    ];
  }
  const nearly: Beat = { say: "Nearly! Let's count the rows together.", pose: 'point', sum: asked, scene: all };
  const counted = counting(nearly, range(1, rows), (n, i) => g.label(i, i, String(n)));
  return {
    kind: 'division',
    beats: [...start, ...build, { say: `Your turn! How many rows of ${across} is that?`, pose: 'think', sum: asked, scene: last }],
    choices: near(rows),
    answer: String(rows),
    nearly: [nearly, ...counted, { ...counted[counted.length - 1], count: undefined, say: AGAIN, pose: 'think' }],
    right: [{ say: `Yes! ${total} divided by ${across} is ${rows}. Ka pai!`, pose: 'cheer', sum: [...asked.slice(0, -1), ['t', String(rows)]], scene: all }],
  };
}

// ---------------------------------------------------------------- which lesson

/** The rest of the ladder, a file for each kind of picture. */
const MORE = [...LINE_LESSONS, ...BLOCK_LESSONS, ...BAR_LESSONS, ...GRID_LESSONS, ...STEP_LESSONS];

const whole = (n: number | null, from: number, to: number): n is number => n !== null && Number.isInteger(n) && n >= from && n <= to;

/** The lesson for a question, or null when there isn't one (no Watch it button then). */
export function lessonFor(q: HelpQuestion): Lesson | null {
  const own = factLesson(q);
  if (own) return own;
  for (const make of MORE) {
    try {
      const made = make(q);
      if (made) return made;
    } catch {
      // A lesson that can't read this question just isn't the one for it.
    }
  }
  return null;
}

/** The first facts and the times tables: every sentence recorded with its own numbers. */
function factLesson(q: HelpQuestion): Lesson | null {
  if (q.figure || q.choiceLabels?.length) return null;
  const p = q.parts;
  if (p.length === 4 && p[0] === 'Double' && p[2] === '=' && p[3] === '?') {
    const n = num(p[1]);
    return whole(n, 1, 10) ? doubles(n, [...p]) : null;
  }
  if (p.length === 5 && p[0] === 'Half' && p[1] === 'of' && p[3] === '=' && p[4] === '?') {
    const n = num(p[2]);
    return whole(n, 2, 20) && n % 2 === 0 ? halves(n, [...p]) : null;
  }
  const s = sum(q);
  if (!s) return null;
  const { a, b, c } = s;
  if (s.op === '+' && c === null && whole(a, 1, 10) && whole(b, 1, 10)) {
    if (a === b) return doubles(a, [...p]);
    if (Math.max(a, b) === 10) return null;
    return a + b > 10 ? makeTen(a, b) : countOn(a, b);
  }
  if (s.op === '+' && c === 10) {
    const known = a ?? b;
    return whole(known, 1, 9) ? pairsToTen(known, a !== null) : null;
  }
  if (s.op === '×' && c === null && whole(a, 2, 12) && whole(b, 2, 12)) return times(a, b);
  if (s.op === '÷' && c === null && whole(a, 4, 144) && whole(b, 2, 12) && whole(a / b, 2, 12)) return division(a, b);
  return null;
}

/** Every question with a lesson, for the voice lines and the tests. */
export function watchQuestions(): string[][] {
  const out: string[][] = [];
  for (const a of range(1, 10)) {
    out.push(['Double', String(a), '=', '?'], ['Half', 'of', String(a * 2), '=', '?']);
    for (const b of range(1, 10)) if (a === b || Math.max(a, b) < 10) out.push([String(a), '+', String(b), '=', '?']);
    if (a < 10) out.push([String(a), '+', '?', '=', '10'], ['?', '+', String(a), '=', '10']);
  }
  for (const a of range(2, 12)) for (const b of range(2, 12)) out.push([String(a), '×', String(b), '=', '?'], [String(a * b), '÷', String(b), '=', '?']);
  return out;
}

export const HELLO = "Hi, I'm Pip!";

/** Every line Bella says, each once. */
export function allVoiceLines(): string[] {
  const lines = new Set<string>([HELLO, ...SAID, ...range(0, SAID_TO).map((n) => `${n}.`)]);
  for (const parts of watchQuestions()) {
    const lesson = lessonFor({ parts })!;
    for (const beat of [...lesson.beats, ...lesson.nearly, ...lesson.right]) lines.add(beat.say);
  }
  return [...lines];
}
