/**
 * Help me for the shape and position gap skills in skillPacks/gapShape.ts. Each helper matches only its own question (its
 * picture and its exact words) and reads the answer from the picture, as a pupil would.
 */
import type { GapFigure } from '../figure';
import type { Material } from '../pictures/materials';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, steps: string[], show: string[], material?: Material): HelpCard => ({ kind, title, steps, show, ...(material ? { material } : {}) });

type Fig<K extends GapFigure['kind']> = Extract<GapFigure, { kind: K }>;
/** The question's picture when it is this kind. */
function fig<K extends GapFigure['kind']>(q: HelpQuestion, kind: K): Fig<K> | null {
  const f = q.figure as { kind?: string } | undefined;
  return f?.kind === kind ? (f as Fig<K>) : null;
}
const line = (q: HelpQuestion) => q.parts.join(' ');
const wordOf = (q: HelpQuestion, emoji: string) => q.choiceLabels?.find((l) => l.startsWith(`${emoji} `))?.slice(emoji.length + 1);

const whereIs: Helper = (q) => {
  const f = fig(q, 'places');
  if (!f) return null;
  const up = /^What is (above|below) the (\w+)\?$/.exec(q.prompt ?? '');
  if (up && f.way === 'up' && /^(Above|Below) the \w+ is the \?$/.test(line(q))) {
    const [, word, ref] = up;
    const emoji = f.things[word === 'above' ? 0 : 2];
    const found = wordOf(q, emoji);
    if (!found) return null;
    return card('above-below', word === 'above' ? 'Above means higher up' : 'Below means lower down', [
      `Find the ${ref} in the picture. It is in the middle.`,
      word === 'above' ? `Above means higher. Move your finger up from the ${ref}.` : `Below means lower. Move your finger down from the ${ref}.`,
      'What is your finger on now?',
    ], [`The ${found} is ${word} the ${ref}.`, answerLine(`${emoji} ${found}`)]);
  }
  const mid = /^What is between the (\w+) and the (\w+)\?$/.exec(q.prompt ?? '');
  if (mid && f.way === 'across' && line(q) === 'In between them is the ?') {
    const [, a, b] = mid;
    const found = wordOf(q, f.things[1]);
    if (!found) return null;
    return card('between', 'Between means in the middle', [
      `Put one finger on the ${a} and one on the ${b}.`,
      'Between means in the middle of your two fingers.',
      'What is in the middle?',
    ], [`The ${found} is between the ${a} and the ${b}.`, answerLine(`${f.things[1]} ${found}`)]);
  }
  return null;
};

const compareLength: Helper = (q) => {
  const f = fig(q, 'compare');
  const m = /^The (longest|shortest|tallest) (pencil|tower) is \?$/.exec(line(q));
  if (!f || !m || m[2] !== f.thing) return null;
  const [, word, thing] = m;
  const small = word === 'shortest';
  const best = small ? Math.min(...f.sizes) : Math.max(...f.sizes);
  const right = 'ABCD'[f.sizes.indexOf(best)];
  if (thing === 'tower') {
    return card('compare', 'Count the blocks', [
      `Count the blocks in each tower: ${f.sizes.map((s, i) => `${'ABCD'[i]} has ${s}`).join(', ')}.`,
      `The ${word} tower has the ${small ? 'fewest' : 'most'} blocks.`,
      `Which number is the ${small ? 'smallest' : 'biggest'}?`,
    ], [`${best} is the ${small ? 'fewest' : 'most'} blocks. That is tower ${right}.`, answerLine(right)]);
  }
  const order = [...f.sizes.keys()].sort((a, b) => f.sizes[a] - f.sizes[b]).map((i) => 'ABCD'[i]);
  return card('compare', 'Look at the pointy ends', [
    'All the pencils start at the same line.',
    `So look at the pointy ends. The ${word} pencil ${small ? 'stops first' : 'goes the furthest'}.`,
    `Which pencil ${small ? 'stops first' : 'goes the furthest'}?`,
  ], [`From shortest to longest: ${order.join(', ')}.`, answerLine(right)]);
};

const CLOCK = ['12', '3', '6', '9'];
const turnSize: Helper = (q) => {
  const f = fig(q, 'arrow-turn');
  const m = /^The arrow turned to the (right|left)\. How far did it turn\?$/.exec(q.prompt ?? '');
  if (!f || !m || line(q) !== 'It made a ?') return null;
  const left = m[1] === 'left';
  const name = ['quarter turn', 'half turn', 'three-quarter turn', 'full turn'][f.turn - 1];
  const at = (k: number) => CLOCK[(((f.from + (left ? -k : k)) % 4) + 4) % 4];
  const passed = Array.from({ length: f.turn }, (_, i) => at(i + 1));
  return card('arrow-turn', 'Count the quarter turns', [
    `On a clock, the arrow starts at ${at(0)} and ends at ${at(f.turn)}.`,
    f.turn === 4 ? 'It ends where it started, but it did turn. It went all the way round.' : `Go round to the ${m[1]}, ${left ? 'the other way to' : 'the same way as'} clock hands.`,
    'Each step is a quarter turn. How many steps did it take?',
  ], [`It goes to ${passed.join(', then ')}: ${f.turn} ${f.turn === 1 ? 'step' : 'steps'}.`, answerLine(name)],
  { kind: 'turn', points: CLOCK, start: f.from, steps: left ? -f.turn : f.turn });
};

const mapGrid: Helper = (q) => {
  const f = fig(q, 'map');
  if (!f) return null;
  const what = /^What is at ([A-D])([1-4])\?$/.exec(q.prompt ?? '');
  if (what && /^At [A-D][1-4] is the \?$/.test(line(q))) {
    const [, letter, number] = what;
    const there = f.things.find((t) => t.at === letter + number);
    const found = there && wordOf(q, there.emoji);
    if (!there || !found) return null;
    return card('map', 'Letter first, then number', [
      `Find ${letter} along the bottom of the map.`,
      `Go up from ${letter} until you are level with ${number} on the side.`,
      'What is in that square?',
    ], [`The ${found} is in square ${letter}${number}.`, answerLine(`${there.emoji} ${found}`)]);
  }
  const where = /^Where is the (\S+) (\w+)\?$/.exec(q.prompt ?? '');
  if (where && /^The \w+ is at \?$/.test(line(q))) {
    const [, emoji, name] = where;
    const there = f.things.find((t) => t.emoji === emoji);
    if (!there) return null;
    return card('map', 'Letter first, then number', [
      `Find the ${name}. Go straight down from it to read the letter.`,
      'Then go straight across to the side to read the number.',
      'Say the letter first, then the number. What do you get?',
    ], [`Down from the ${name} is ${there.at[0]}. Across is ${there.at[1]}.`, answerLine(there.at)]);
  }
  return null;
};

const rectangle: Helper = (q) => {
  const f = q.figure as { kind?: string } | undefined;
  if (f?.kind !== 'rectangle') return null;
  const find = /^A rectangle (\d+) cm long and (\d+) cm wide has an area of \? cm²$/.exec(line(q));
  if (find) {
    const [w, h] = [Number(find[1]), Number(find[2])];
    return card('area', 'Count rows of squares', [
      'Area is how many 1 cm squares fit inside.',
      `${h} rows of squares fit, with ${w} squares in each row.`,
      `${h} × ${w} = ?`,
    ], [`${h} × ${w} = ${w * h}.`, answerLine(w * h)]);
  }
  const side = /^The area is (\d+) cm²\. One side is (\d+) cm\. The other side is \? cm$/.exec(line(q));
  if (side) {
    const [area, a] = [Number(side[1]), Number(side[2])];
    return card('area', 'Use your times tables', [
      'The area is one side times the other side.',
      `So ${a} times the other side makes ${area}.`,
      `What number times ${a} is ${area}?`,
    ], [`${a} × ${area / a} = ${area}.`, answerLine(area / a)]);
  }
  return null;
};

const MOVE = {
  flip: { label: 'flip (reflection)', word: 'reflection', saw: 'It is a mirror picture of the first shape.' },
  slide: { label: 'slide (translation)', word: 'translation', saw: 'It faces the same way. It only moved along.' },
  turn: { label: 'turn (rotation)', word: 'rotation', saw: 'It was spun round. It is not a mirror picture.' },
};
const moved: Helper = (q) => {
  const f = fig(q, 'moved');
  if (!f) return null;
  if (q.prompt === 'How did the shape move?' && line(q) === 'How the shape moved: ?') {
    return card('moves', 'Check which way it faces', [
      'A slide moves it along. It still faces the same way.',
      'A turn spins it round. A flip makes a mirror picture of it.',
      'Look at the corners and the dot. Which one happened here?',
    ], [MOVE[f.move].saw, answerLine(MOVE[f.move].label)]);
  }
  if (/^The maths word for a (flip|slide|turn) is \?$/.test(line(q))) {
    return card('moves', 'The three maths words', [
      'Reflect is what a mirror does. Rotate means spin round.',
      'Translate means move along without spinning.',
      `Which of those is the same as a ${f.move}?`,
    ], [`A ${f.move} is a ${MOVE[f.move].word}.`, answerLine(MOVE[f.move].word)]);
  }
  return null;
};

const MEANS = {
  parallel: 'Parallel lines stay the same distance apart and never meet.',
  perpendicular: 'Perpendicular lines meet at a square corner.',
};
const linePairs: Helper = (q) => {
  const f = fig(q, 'line-pairs');
  if (!f) return null;
  if (line(q) === 'These two lines are ?' && f.pairs.length === 1 && f.pairs[0].type !== 'neither') {
    const type = f.pairs[0].type;
    return card('lines', 'Do they meet?', [
      MEANS.parallel,
      `${MEANS.perpendicular} Horizontal is flat and vertical is upright.`,
      'Do your two lines cross at a square corner, or never meet?',
    ], [type === 'parallel' ? 'They slope, never meet and stay the same distance apart.' : 'They slope and meet at a square corner.', answerLine(type)]);
  }
  const m = line(q) === 'It is box ?' ? /^Which box has (parallel|perpendicular) lines\?$/.exec(q.prompt ?? '') : null;
  if (m && f.pairs.length === 4) {
    const want = m[1] as 'parallel' | 'perpendicular';
    const right = 'ABCD'[f.pairs.findIndex((p) => p.type === want)];
    return card('lines', 'Check each box', [
      MEANS[want],
      'Check boxes A, B, C and D one at a time.',
      want === 'parallel' ? 'In which box would the lines never meet?' : 'A little square drawn in the corner is the sign for a square corner. Which box shows a square corner?',
    ], [`Box ${right} has ${want} lines.`, answerLine(right)]);
  }
  return null;
};

/** The flat shapes in each drawn net, and how to add them up. */
const NET = {
  cube: { name: 'cube', made: '6 squares', sum: '4 in the row, 1 above and 1 below: 4 + 1 + 1', n: 6 },
  cuboid: { name: 'cuboid', made: '4 rectangles and 2 squares', sum: '4 in the row, 1 above and 1 below: 4 + 1 + 1', n: 6 },
  'triangular-prism': { name: 'triangular prism', made: '3 rectangles and 2 triangles', sum: '3 rectangles and 2 triangles: 3 + 2', n: 5 },
  'square-pyramid': { name: 'square pyramid', made: '1 square and 4 triangles', sum: '1 square and 4 triangles: 1 + 4', n: 5 },
  cylinder: { name: 'cylinder', made: '1 rectangle and 2 circles', sum: '1 rectangle and 2 circles: 1 + 2', n: 3 },
};
const nets: Helper = (q) => {
  const f = fig(q, 'net');
  if (!f) return null;
  const { name, made, sum, n } = NET[f.solid];
  if (line(q) === 'The net is made of ? flat shapes') {
    return card('nets', 'Count every shape once', [
      'Touch each shape in the picture as you count it.',
      `${sum} = ?`,
    ], [`${sum.split(': ')[1]} = ${n}.`, answerLine(n)]);
  }
  if (/^(It folds into a|This net makes a|You get a) \?$/.test(line(q))) {
    return card('nets', 'Look at the flat shapes', [
      `This net has ${made}.`,
      'A prism has the same shape at both ends. A pyramid comes to a point.',
      `Which solid can you build from ${made}?`,
    ], [`${made} fold up into a ${name}.`, answerLine(name)]);
  }
  return null;
};

export const GAP_SHAPE_HELPERS: Helper[] = [whereIs, compareLength, turnSize, mapGrid, rectangle, moved, linePairs, nets];
