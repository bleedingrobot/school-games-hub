/**
 * Gap skills: shape and position (docs/plans/ladder-gaps/PLAN.md, James 23 Dec 2026). Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says. Every question has a picture (figure.ts, src/maths/GapFigures.tsx).
 *
 * Types:
 *   where-is         whereis:up  whereis:between
 *   compare-length   cmplen:pencil  cmplen:tower
 *   turn-size        turnsz:right  turnsz:left
 *   map-grid         mapgr:what  mapgr:where
 *   area-rect        arearec:find
 *   area-side        arearec:side (slow; Year 5 since 24 Dec 2026, James's pick)
 *   flip-slide-turn  flipst:name  flipst:word
 *   line-pairs       linepr:name  linepr:which
 *   nets             nets:which  nets:faces
 */
import { int, isInt, type Family, type Made } from '../banded';
import { NET_NAMES, type Figure, type NetName } from '../figure';
import { oneKey, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

/** `n` different numbers from 0 to `max - 1`. */
function several(r: () => number, n: number, max: number): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = int(r, 0, max - 1);
    if (!out.includes(v)) out.push(v);
  }
  return out;
}
const different = (ns: readonly number[], max: number) => ns.every((v) => isInt(v, 0, max - 1)) && new Set(ns).size === ns.length;

/** A pick question with its picture and the words above it. */
function shown(made: Made | null, prompt: string, figure: Figure): Made | null {
  return made && { ...made, prompt, figure };
}

/** Four choices that stay in their own order (A to D). `right` is the index of the answer. */
function inOrder(parts: string[], spoken: string, fact: string, labels: string[], right: number, names: [string, string, string]): Made {
  const wrong = labels.filter((_, i) => i !== right);
  return { parts, spoken, fact, answer: right, pick: labels, namedLabels: Object.fromEntries(names.map((n, i) => [n, wrong[i]])) };
}
const LETTERS = ['A', 'B', 'C', 'D'];

// ---------------------------------------------------------------- where-is: above, below, between

const WHERE_TAGS = ['MS.Y1.GEO.PW.P2', 'MS.Y1.GEO.PW.P3'];
const THINGS: readonly [string, string][] = [
  ['🐶', 'dog'], ['🐱', 'cat'], ['🐟', 'fish'], ['🐸', 'frog'], ['🦆', 'duck'], ['📦', 'box'], ['⚽', 'ball'], ['🍎', 'apple'],
  ['🌳', 'tree'], ['🚗', 'car'], ['🎩', 'hat'], ['⭐', 'star'], ['📕', 'book'], ['🍌', 'banana'],
];
const thing = (i: number) => `${THINGS[i][0]} ${THINGS[i][1]}`;

const up = oneKey(
  'whereis:up',
  'Above and below (what is above the box?)',
  WHERE_TAGS,
  7,
  (_k, r) => [...several(r, 4, THINGS.length), int(r, 0, 1), ...rollPick(r)],
  (_k, [a, b, c, d, below, slot, salt]) => {
    if (!different([a, b, c, d], THINGS.length) || !isInt(below, 0, 1) || !goodPick(slot, salt)) return null;
    // Always asked about the middle one, so only one thing is above it and only one below.
    const word = below ? 'below' : 'above';
    const ref = THINGS[b][1];
    const [right, other] = below ? [c, a] : [a, c];
    const ask = `What is ${word} the ${ref}?`;
    return shown(
      pick(
        { parts: [`${below ? 'Below' : 'Above'} the ${ref} is the`, '?'], spoken: ask, fact: `the ${thing(right)} is ${word} the ${ref}` },
        thing(right),
        { [`mixed up above and below`]: thing(other), 'picked the one in the question': thing(b), 'picked one not in the picture': thing(d) },
        { slot, salt },
      ),
      ask,
      { kind: 'places', way: 'up', things: [THINGS[a][0], THINGS[b][0], THINGS[c][0]] },
    );
  },
);

const between = oneKey(
  'whereis:between',
  'Between (what is between the dog and the fish?)',
  WHERE_TAGS,
  6,
  (_k, r) => [...several(r, 4, THINGS.length), ...rollPick(r)],
  (_k, [a, b, c, d, slot, salt]) => {
    if (!different([a, b, c, d], THINGS.length) || !goodPick(slot, salt)) return null;
    const ask = `What is between the ${THINGS[a][1]} and the ${THINGS[c][1]}?`;
    return shown(
      pick(
        { parts: ['In between them is the', '?'], spoken: ask, fact: `the ${thing(b)} is in between` },
        thing(b),
        { 'picked the first one named': thing(a), 'picked the last one named': thing(c), 'picked one not in the picture': thing(d) },
        { slot, salt },
      ),
      ask,
      { kind: 'places', way: 'across', things: [THINGS[a][0], THINGS[b][0], THINGS[c][0]] },
    );
  },
);

// ---------------------------------------------------------------- compare-length

const COMPARE_TAGS = ['MS.Y1.MEA.ME.P2'];

function compareFamily(thingName: 'pencil' | 'tower'): Family {
  const [big, small] = thingName === 'pencil' ? ['longest', 'shortest'] : ['tallest', 'shortest'];
  return oneKey(
    `cmplen:${thingName}`,
    thingName === 'pencil' ? 'Which pencil is longest or shortest' : 'Which tower is tallest or shortest',
    COMPARE_TAGS,
    5,
    (_k, r) => [int(r, 0, 1), ...several(r, 4, 10).map((v) => v + 1)],
    (_k, [most, ...sizes]) => {
      if (!isInt(most, 0, 1) || sizes.length !== 4 || !sizes.every((s) => isInt(s, 1, 10)) || new Set(sizes).size !== 4) return null;
      const order = [0, 1, 2, 3].sort((x, y) => (most ? sizes[y] - sizes[x] : sizes[x] - sizes[y]));
      // The answer stands out: at least 2 more (or less) than the next one.
      if (Math.abs(sizes[order[0]] - sizes[order[1]]) < 2) return null;
      const word = most ? big : small;
      const ask = `Which ${thingName} is the ${word}?`;
      const made = inOrder(
        [`The ${word} ${thingName} is`, '?'],
        ask,
        `${thingName} ${LETTERS[order[0]]} is the ${word}`,
        LETTERS,
        order[0],
        LETTERS.map((_, i) => i).filter((i) => i !== order[0]).map((i) => (i === order[1] ? 'picked the next one' : i === order[3] ? 'picked the other end' : 'picked one in the middle')) as [string, string, string],
      );
      return shown(made, ask, { kind: 'compare', thing: thingName, sizes });
    },
  );
}

// ---------------------------------------------------------------- turn-size

const TURN_TAGS = ['MS.Y2.MEA.ME.P5'];
export const TURN_NAMES = ['quarter turn', 'half turn', 'three-quarter turn', 'full turn'] as const;

function turnFamily(side: 'right' | 'left'): Family {
  const left = side === 'left';
  return oneKey(
    `turnsz:${side}`,
    `How far an arrow turned to the ${side} (quarter, half, three-quarter, full)`,
    TURN_TAGS,
    4,
    (_k, r) => [int(r, 0, 3), int(r, 1, 4), ...rollPick(r)],
    (_k, [from, turn, slot, salt]) => {
      if (!isInt(from, 0, 3) || !isInt(turn, 1, 4) || !goodPick(slot, salt)) return null;
      const right = TURN_NAMES[turn - 1];
      const wrong = TURN_NAMES.filter((n) => n !== right);
      const ask = `The arrow turned to the ${side}. How far did it turn?`;
      return shown(
        pick({ parts: ['It made a', '?'], spoken: ask, fact: `the arrow made a ${right}` }, right, Object.fromEntries(wrong.map((n) => [`said ${n}`, n])), { slot, salt }),
        ask,
        { kind: 'arrow-turn', from, turn, ...(left ? { left } : {}) },
      );
    },
  );
}

// ---------------------------------------------------------------- map-grid

const MAP_TAGS = ['MS.Y3.GEO.PW.P2', 'MS.Y4.GEO.PW.P1'];
const PLACES: readonly [string, string][] = [
  ['🏠', 'house'], ['🌳', 'tree'], ['🚗', 'car'], ['🐶', 'dog'], ['⛵', 'boat'], ['🚩', 'flag'], ['⚽', 'ball'], ['🦆', 'duck'], ['🏫', 'school'], ['⛺', 'tent'],
];
const SIZE = 4;
const square = (col: number, row: number) => `${LETTERS[col]}${row + 1}`;
const onMap = (col: number, row: number) => col >= 0 && col < SIZE && row >= 0 && row < SIZE;

/** Five things in five squares: params are the five things, then their squares (0 to 15). The first is the one asked about. */
function mapOf(params: readonly number[]) {
  const things = params.slice(0, 5);
  const squares = params.slice(5, 10);
  if (!different(things, PLACES.length) || !different(squares, SIZE * SIZE)) return null;
  const at = squares.map((s) => square(s % SIZE, Math.floor(s / SIZE)));
  const figure: Figure = { kind: 'map', size: SIZE, things: things.map((t, i) => ({ at: at[i], emoji: PLACES[t][0] })).sort((a, b) => a.at.localeCompare(b.at)) };
  return { things, at, col: squares[0] % SIZE, row: Math.floor(squares[0] / SIZE), figure };
}
const rollMap = (r: () => number) => [...several(r, 5, PLACES.length), ...several(r, 5, SIZE * SIZE), ...rollPick(r)];
const place = (i: number) => `${PLACES[i][0]} ${PLACES[i][1]}`;

const mapWhat = oneKey('mapgr:what', 'What is at a square on a map (what is at B2?)', MAP_TAGS, 12, (_k, r) => rollMap(r), (_k, params) => {
  const m = mapOf(params);
  const [slot, salt] = params.slice(10);
  if (!m || !goodPick(slot, salt)) return null;
  const here = m.at[0];
  const ask = `What is at ${here}?`;
  const swapped = onMap(m.row, m.col) ? square(m.row, m.col) : '';
  const named: Record<string, string> = {};
  m.things.slice(1).forEach((t, i) => {
    named[m.at[i + 1] === swapped ? 'swapped the letter and number' : `picked what is at ${m.at[i + 1]}`] = place(t);
  });
  return shown(pick({ parts: [`At ${here} is the`, '?'], spoken: ask, fact: `the ${place(m.things[0])} is at ${here}` }, place(m.things[0]), named, { slot, salt }), ask, m.figure);
});

const mapWhere = oneKey('mapgr:where', 'Where a thing is on a map (where is the house? C1)', MAP_TAGS, 12, (_k, r) => rollMap(r), (_k, params) => {
  const m = mapOf(params);
  const [slot, salt] = params.slice(10);
  if (!m || !goodPick(slot, salt)) return null;
  const { col, row } = m;
  const [emoji, name] = PLACES[m.things[0]];
  const right = m.at[0];
  const named: Record<string, string> = {};
  const slip = (why: string, c: number, r: number) => {
    if (onMap(c, r)) named[why] = square(c, r);
  };
  slip('swapped the letter and number', row, col);
  slip('one square to the right', col + 1, row);
  slip('one square to the left', col - 1, row);
  slip('one square up', col, row + 1);
  slip('one square down', col, row - 1);
  slip('one along and one up', col + 1, row + 1);
  slip('one back and one down', col - 1, row - 1);
  slip('one along and one down', col + 1, row - 1);
  slip('one back and one up', col - 1, row + 1);
  return shown(
    pick({ parts: [`The ${name} is at`, '?'], spoken: `Where is the ${name}?`, fact: `the ${name} is at ${right}` }, right, named, { slot, salt }),
    `Where is the ${emoji} ${name}?`,
    m.figure,
  );
});

// ---------------------------------------------------------------- area-rect

const AREA_TAGS = ['MS.Y4.MEA.ME.P6'];

const areaFind = oneKey(
  'arearec:find',
  'Area of a rectangle from its sides (5 cm by 3 cm: 15 cm²)',
  AREA_TAGS,
  2,
  (_k, r) => {
    const w = int(r, 3, 10);
    return [w, int(r, 2, w - 1)];
  },
  (_k, [w, h]) => {
    if (!isInt(w, 3, 10) || !isInt(h, 2, w - 1)) return null;
    const area = w * h;
    const made = withMistakes(
      { parts: [`A rectangle ${w} cm long`, `and ${h} cm wide`, 'has an area of', '?', 'cm²'], spoken: `A rectangle is ${w} centimetres long and ${h} centimetres wide. What is its area, in square centimetres?`, answer: area },
      { 'found the distance round it': 2 * (w + h), 'added the two sides': w + h, 'one row too many': area + w, 'one row too few': area - w },
    );
    return made && { ...made, prompt: 'What is the area of the rectangle?', figure: { kind: 'rectangle', width: `${w} cm`, height: `${h} cm` } };
  },
);

const areaSide = oneKey(
  'arearec:side',
  'A side of a rectangle from its area (15 cm², one side 5 cm)',
  AREA_TAGS,
  2,
  (_k, r) => [int(r, 2, 10), int(r, 2, 10)],
  (_k, [a, b]) => {
    if (!isInt(a, 2, 10) || !isInt(b, 2, 10) || a === b) return null;
    const area = a * b;
    const made = withMistakes(
      { parts: [`The area is ${area} cm².`, `One side is ${a} cm.`, 'The other side is', '?', 'cm'], spoken: `A rectangle has an area of ${area} square centimetres. One side is ${a} centimetres. How long is the other side?`, answer: b },
      { 'took the side from the area': area - a, 'used the distance round': (area - 2 * a) / 2, 'one too many': b + 1, 'one too few': b - 1, 'gave the side you have': a },
    );
    return made && { ...made, prompt: 'How long is the other side?', figure: { kind: 'rectangle', width: `${a} cm`, height: '?', inside: `${area} cm²` } };
  },
);

// ---------------------------------------------------------------- flip-slide-turn

const MOVE_TAGS = ['MS.Y4.GEO.SR.P2', 'MS.Y5.GEO.SR.P2'];
export const MOVES = ['flip', 'slide', 'turn'] as const;
const MOVE_LABELS = ['flip (reflection)', 'slide (translation)', 'turn (rotation)'];
const MOVE_WORDS = ['reflection', 'translation', 'rotation'];

function moveFamily(word: boolean): Family {
  return oneKey(
    word ? 'flipst:word' : 'flipst:name',
    word ? 'The maths word for a flip, slide or turn (a flip is a reflection)' : 'Flip, slide or turn: how did the shape move?',
    MOVE_TAGS,
    4,
    (_k, r) => [int(r, 0, 2), int(r, 0, 3), ...rollPick(r)],
    (_k, [move, look, slot, salt]) => {
      if (!isInt(move, 0, 2) || !isInt(look, 0, 3) || !goodPick(slot, salt)) return null;
      const labels = word ? MOVE_WORDS : MOVE_LABELS;
      const right = labels[move];
      const named: Record<string, string> = {};
      labels.forEach((l, i) => {
        if (i !== move) named[`mixed it up with a ${MOVES[i]}`] = l;
      });
      named['thought it changed size'] = word ? 'enlargement' : 'it got bigger';
      const ask = word ? `What is the maths word for this ${MOVES[move]}?` : 'How did the shape move?';
      return shown(
        pick(
          { parts: [word ? `The maths word for a ${MOVES[move]} is` : 'How the shape moved:', '?'], spoken: ask, fact: word ? `a ${MOVES[move]} is a ${right}` : `it was a ${right}` },
          right,
          named,
          { slot, salt },
        ),
        ask,
        { kind: 'moved', move: MOVES[move], look },
      );
    },
  );
}

// ---------------------------------------------------------------- line-pairs

const LINE_TAGS = ['MS.Y5.GEO.SH.P2'];
const PAIR_TYPES = ['parallel', 'perpendicular'] as const;
/** Never near flat or upright, so "horizontal" and "vertical" are never also right. */
const SLANTS = [-70, -55, -40, -25, 25, 40, 55, 70];
const BOX_TILTS = [-60, -45, -30, -15, 0, 15, 30, 45, 60];

const lineName = oneKey(
  'linepr:name',
  'Name a pair of lines: parallel or perpendicular',
  LINE_TAGS,
  4,
  (_k, r) => [int(r, 0, 1), int(r, 0, SLANTS.length - 1), ...rollPick(r)],
  (_k, [t, s, slot, salt]) => {
    if (!isInt(t, 0, 1) || !isInt(s, 0, SLANTS.length - 1) || !goodPick(slot, salt)) return null;
    const right = PAIR_TYPES[t];
    const ask = 'Which word fits these two lines?';
    return shown(
      pick(
        { parts: ['These two lines are', '?'], spoken: ask, fact: `the lines are ${right}` },
        right,
        { 'mixed up parallel and perpendicular': PAIR_TYPES[1 - t], 'thought they were flat': 'horizontal', 'thought they were upright': 'vertical' },
        { slot, salt },
      ),
      ask,
      { kind: 'line-pairs', pairs: [{ type: right, tilt: SLANTS[s] }] },
    );
  },
);

const lineWhich = oneKey(
  'linepr:which',
  'Which pair of lines is parallel (or perpendicular)',
  LINE_TAGS,
  7,
  (_k, r) => [int(r, 0, 1), int(r, 0, 3), int(r, 0, 2), ...[0, 1, 2, 3].map(() => int(r, 0, BOX_TILTS.length - 1))],
  (_k, [t, at, spot, ...tilts]) => {
    if (!isInt(t, 0, 1) || !isInt(at, 0, 3) || !isInt(spot, 0, 2) || tilts.length !== 4 || !tilts.every((v) => isInt(v, 0, BOX_TILTS.length - 1))) return null;
    const want = PAIR_TYPES[t];
    // Of the three other boxes, one holds the other kind and two hold lines that are neither.
    const rest: ('parallel' | 'perpendicular' | 'neither')[] = ['neither', 'neither', 'neither'];
    rest[spot] = PAIR_TYPES[1 - t];
    const types = [...rest.slice(0, at), want, ...rest.slice(at)];
    const ask = `Which box has ${want} lines?`;
    const others = types.filter((_, i) => i !== at);
    let odd = 0;
    const names = others.map((o) => (o === 'neither' ? `picked lines that are neither (${++odd})` : `picked the ${o} lines`)) as [string, string, string];
    return shown(
      inOrder(['It is box', '?'], ask, `box ${LETTERS[at]} has ${want} lines`, LETTERS, at, names),
      ask,
      { kind: 'line-pairs', pairs: types.map((type, i) => ({ type, tilt: BOX_TILTS[tilts[i]] })) },
    );
  },
);

// ---------------------------------------------------------------- nets

const NET_TAGS = ['MS.Y5.GEO.SR.P1'];
const SOLID_LABELS: Record<NetName, string> = { cube: 'cube', cuboid: 'cuboid', 'triangular-prism': 'triangular prism', 'square-pyramid': 'square pyramid', cylinder: 'cylinder' };
const FLAT: Record<NetName, number> = { cube: 6, cuboid: 6, 'triangular-prism': 5, 'square-pyramid': 5, cylinder: 3 };
const WHICH_WAYS: readonly [string, string][] = [
  ['Which shape does this fold into?', 'It folds into a'],
  ['What solid can you make with this net?', 'This net makes a'],
  ['Fold up this net. What do you get?', 'You get a'],
];
const FACE_WAYS = ['How many flat shapes make this net?', 'Count the flat shapes in this net.', 'This net folds up. How many flat pieces?'];

const netWhich = oneKey(
  'nets:which',
  'What a net folds into (cube, cuboid, prism, pyramid, cylinder)',
  NET_TAGS,
  4,
  (_k, r) => [int(r, 0, NET_NAMES.length - 1), int(r, 0, WHICH_WAYS.length - 1), ...rollPick(r)],
  (_k, [i, way, slot, salt]) => {
    if (!isInt(i, 0, NET_NAMES.length - 1) || !isInt(way, 0, WHICH_WAYS.length - 1) || !goodPick(slot, salt)) return null;
    const solid = NET_NAMES[i];
    const right = SOLID_LABELS[solid];
    const named: Record<string, string> = {};
    for (const other of NET_NAMES) {
      // A cube is a kind of cuboid, so "cuboid" is never offered as a wrong answer for it.
      if (other !== solid && !(solid === 'cube' && other === 'cuboid')) named[`picked ${SOLID_LABELS[other]}`] = SOLID_LABELS[other];
    }
    const [ask, lead] = WHICH_WAYS[way];
    return shown(pick({ parts: [lead, '?'], spoken: ask, fact: `the net folds into a ${right}` }, right, named, { slot, salt }), ask, { kind: 'net', solid });
  },
);

const netFaces = oneKey(
  'nets:faces',
  'How many flat shapes make a net',
  NET_TAGS,
  2,
  (_k, r) => [int(r, 0, NET_NAMES.length - 1), int(r, 0, FACE_WAYS.length - 1)],
  (_k, [i, way]) => {
    if (!isInt(i, 0, NET_NAMES.length - 1) || !isInt(way, 0, FACE_WAYS.length - 1)) return null;
    const solid = NET_NAMES[i];
    const n = FLAT[solid];
    const made = withMistakes(
      { parts: ['The net is made of', '?', 'flat shapes'], spoken: FACE_WAYS[way], answer: n },
      { 'missed one': n - 1, 'counted one twice': n + 1, 'left out the two ends': n - 2, 'counted two twice': n + 2 },
    );
    return made && { ...made, prompt: FACE_WAYS[way], figure: { kind: 'net', solid } };
  },
);

export const GAP_SHAPE_FAMILIES: Record<string, Family> = Object.fromEntries(
  [up, between, compareFamily('pencil'), compareFamily('tower'), turnFamily('right'), turnFamily('left'), mapWhat, mapWhere, areaFind, areaSide, moveFamily(false), moveFamily(true), lineName, lineWhich, netWhich, netFaces].map((f) => [f.keys[0], f]),
);

export const GAP_SHAPE_SKILL_KEYS: Record<string, readonly string[]> = {
  'where-is': ['whereis:up', 'whereis:between'],
  'compare-length': ['cmplen:pencil', 'cmplen:tower'],
  'turn-size': ['turnsz:right', 'turnsz:left'],
  'map-grid': ['mapgr:what', 'mapgr:where'],
  'area-rect': ['arearec:find'],
  'area-side': ['arearec:side'],
  'flip-slide-turn': ['flipst:name', 'flipst:word'],
  'line-pairs': ['linepr:name', 'linepr:which'],
  'nets': ['nets:which', 'nets:faces'],
};

export const GAP_SHAPE_SLOW_KEYS: readonly string[] = ['arearec:side'];

export const GAP_SHAPE_LADDER: readonly Y6Row[] = [
  { id: 'where-is', label: 'Above, below and between', tiny: 'Above and below', stage: 'measurement-geometry', after: 'shapes-2d-3d', tags: ['MS.Y1.GEO.PW.P2', 'MS.Y1.GEO.PW.P3'], year: 1 },
  { id: 'compare-length', label: 'Longer, shorter, taller', tiny: 'Longer, shorter', stage: 'measurement-geometry', after: 'where-is', tags: ['MS.Y1.MEA.ME.P2'], year: 1 },
  { id: 'turn-size', label: 'Half and quarter turns', tiny: 'Half, quarter turns', stage: 'measurement-geometry', after: 'picture-more', tags: ['MS.Y2.MEA.ME.P5'], year: 2 },
  { id: 'map-grid', label: 'Finding places on a map', tiny: 'Places on a map', stage: 'measurement-geometry', after: 'turns-lr', tags: ['MS.Y3.GEO.PW.P2', 'MS.Y4.GEO.PW.P1'], year: 3 },
  { id: 'area-rect', label: 'Area of a rectangle', tiny: 'Area of a rectangle', stage: 'measurement-geometry', after: 'symmetry', tags: ['MS.Y4.MEA.ME.P6'], year: 4 },
  { id: 'flip-slide-turn', label: 'Flip, slide or turn?', tiny: 'Flip, slide or turn', stage: 'measurement-geometry', after: 'area-rect', tags: ['MS.Y4.GEO.SR.P2', 'MS.Y5.GEO.SR.P2'], year: 4 },
  { id: 'area-side', label: 'Missing side of a rectangle', tiny: 'Missing side', stage: 'measurement-geometry', after: 'perimeter', tags: ['MS.Y4.MEA.ME.P6'], year: 5 },
  { id: 'line-pairs', label: 'Parallel and perpendicular lines', tiny: 'Pairs of lines', stage: 'measurement-geometry', after: 'compass-4', tags: ['MS.Y5.GEO.SH.P2'], year: 5 },
  { id: 'nets', label: 'What does this fold into?', tiny: 'Nets', stage: 'measurement-geometry', after: 'line-pairs', tags: ['MS.Y5.GEO.SR.P1'], year: 5 },
];
