/**
 * PAT Maths gap skills: reading measuring tools and graphs (docs/plans/ladder-pat/PLAN.md, James's picks 5 Dec 2026 NZ).
 * Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says: one typed number or one tap of four, small tidy numbers.
 *
 * Here the reading IS the skill, so the numbers live only in the picture (figure.ts 'scale' and 'graph'); the words say what
 * to do ("How long is the pencil?"). The server still marks from the numbers each question is made from.
 *
 * Types:
 *   scales  scale:ruler0  scale:ruler (slow)  scale:half  scale:jug  scale:jug50
 *   graphs  graph:most  graph:more (slow)  graph:key2 (slow)  graph:table (slow)
 */
import { int, isInt, type Family, type Made } from '../banded';
import type { Figure } from '../figure';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

/** Reading a ruler and a measuring jug: Year 3 metric units, and the Year 5 test items that read a ruler and a jug. */
const SCALE_TAGS = ['MS.Y3.MEA.ME.P1', 'MS.Y5.MEA.ME.P1'];
/** Reading a table, a bar graph and a pictogram: the Year 5 test items that read a table and a bar graph. */
const GRAPH_TAGS = ['MS.Y5.STA.ID.P1', 'MS.Y5.STA.ID.P2', 'MS.Y5.STA.ID.P3'];

/** A typed question: whole (or decimal) answer, wrong choices only from named slips. */
function typed(base: { parts: string[]; spoken: string; answer: number; prompt: string; figure: Figure; input?: 'decimal' }, named: Named): Made | null {
  return withMistakes(base, named);
}

// ---------------------------------------------------------------- scales: rulers and jugs

/** Things that lie on the ruler, and how each is drawn. */
export const RULER_THINGS: readonly [string, 'pencil' | 'bar'][] = [
  ['pencil', 'pencil'],
  ['crayon', 'pencil'],
  ['straw', 'bar'],
  ['ribbon', 'bar'],
  ['stick', 'bar'],
];
const goodThing = (t: number) => isInt(t, 0, RULER_THINGS.length - 1);

function ruler(t: number, from: number, to: number, answer: number, named: Named, decimal = false): Made | null {
  const [name, thing] = RULER_THINGS[t];
  return typed(
    {
      parts: [`The ${name} is`, '?', 'cm long'],
      prompt: `How long is the ${name}?`,
      spoken: `Look at the ruler. How long is the ${name}, in centimetres?`,
      answer,
      figure: { kind: 'scale', tool: 'ruler', from, to, thing },
      ...(decimal ? { input: 'decimal' as const } : {}),
    },
    named,
  );
}

/** A pencil from 0 to 6 on the ruler: 6 cm. */
const ruler0 = oneKey(
  'scale:ruler0',
  'Reading a ruler from 0 (a pencil from 0 to 6 cm)',
  SCALE_TAGS,
  2,
  (_k, r) => [int(r, 0, RULER_THINGS.length - 1), int(r, 3, 14)],
  (_k, [t, len]) => {
    if (!goodThing(t) || !isInt(len, 3, 14)) return null;
    return ruler(t, 0, len, len, {
      'counted the marks, not the spaces': len + 1,
      'started counting at 1': len - 1,
      'counted the half-cm marks': 2 * len,
      'read the ruler from the wrong end': 15 - len,
    });
  },
);

/** A straw from 2 to 7 on the ruler: 5 cm, not 7 (the PAT gap: a ruler not starting at 0). */
const rulerFrom = oneKey(
  'scale:ruler',
  'Reading a ruler that does not start at 0 (a straw from 2 to 7 cm)',
  SCALE_TAGS,
  3,
  (_k, r) => {
    const a = int(r, 1, 6);
    return [int(r, 0, RULER_THINGS.length - 1), a, int(r, 3, Math.min(8, 14 - a))];
  },
  (_k, [t, a, len]) => {
    if (!goodThing(t) || !isInt(a, 1, 6) || !isInt(len, 3, 8) || a + len > 14) return null;
    return ruler(t, a, a + len, len, {
      'read the end mark': a + len,
      'read the start mark': a,
      'added the start and the end': 2 * a + len,
      'counted the marks, not the spaces': len + 1,
    });
  },
);

/** A crayon from 0 to 6½ on the ruler: 6.5 cm. */
const half = oneKey(
  'scale:half',
  'Reading a ruler to the half cm (a crayon from 0 to 6.5 cm)',
  SCALE_TAGS,
  2,
  (_k, r) => [int(r, 0, RULER_THINGS.length - 1), int(r, 2, 12)],
  (_k, [t, n]) => {
    if (!goodThing(t) || !isInt(n, 2, 12)) return null;
    return ruler(t, 0, n + 0.5, n + 0.5, {
      'left off the half': n,
      'went up to the next cm': n + 1,
      'counted the half-cm marks': 2 * n + 1,
      'read the ruler from the wrong end': 14.5 - n,
    }, true);
  },
);

function jug(max: number, step: number, label: number, level: number, named: Named): Made | null {
  return typed(
    {
      parts: ['The jug has', '?', 'mL of water'],
      prompt: 'How much water is in the jug?',
      spoken: 'Look at the jug. How many millilitres of water are in it?',
      answer: level,
      figure: { kind: 'scale', tool: 'jug', max, step, label, level },
    },
    named,
  );
}

/** A jug marked every 10 mL, numbered every 50 (to 100 or 200), water at 70: 70 mL. */
const jug10 = oneKey(
  'scale:jug',
  'Reading a jug marked every 10 mL (water at 70 mL)',
  SCALE_TAGS,
  2,
  (_k, r) => {
    for (;;) {
      const big = int(r, 0, 1);
      const k = int(r, 6, big ? 19 : 9);
      if (k % 5 !== 0) return [big, k];
    }
  },
  (_k, [big, k]) => {
    if (!isInt(big, 0, 1) || !isInt(k, 6, big ? 19 : 9) || k % 5 === 0) return null;
    const level = 10 * k;
    const below = 50 * Math.floor(k / 5);
    const marks = k % 5;
    return jug(big ? 200 : 100, 10, 50, level, {
      'counted each mark as 1': below + marks,
      'counted each mark as 5': below + 5 * marks,
      'read the number below': below,
      'read the number above': below + 50,
      'counted one mark too many': level + 10,
    });
  },
);

/** A jug marked every 50 mL, numbered every 100 (to 500), water at 350: 350 mL. */
const jug50 = oneKey(
  'scale:jug50',
  'Reading a jug marked every 50 mL (water at 350 mL)',
  SCALE_TAGS,
  1,
  (_k, r) => [int(r, 1, 4)],
  (_k, [k]) => {
    if (!isInt(k, 1, 4)) return null;
    const below = 100 * k;
    return jug(500, 50, 100, below + 50, {
      'counted the mark as 1': below + 1,
      'counted the mark as 10': below + 10,
      'read the number below': below,
      'read the number above': below + 100,
    });
  },
);

// ---------------------------------------------------------------- graphs: bar graphs, pictograms and tables

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const NAMES = ['Kiri', 'Ben', 'Mere', 'Sione', 'Ana', 'Tama'];

/** A bar graph: its bars, title, and the words for most/least and "more". */
interface BarContext {
  labels: string[];
  title: string;
  /** The label as said in a sentence (Mon → Monday). */
  say: (label: string) => string;
  most: (least: boolean) => string;
  start: (least: boolean) => string;
  /** "Monday had ? mm more rain than Tuesday": the parts before and after the blank. */
  more: (a: string, b: string) => [string, string];
  moreAsk: (a: string, b: string) => string;
}
export const BAR_CONTEXTS: readonly BarContext[] = [
  {
    labels: ['Mon', 'Tue', 'Wed', 'Thu'],
    title: 'Rain (mm)',
    say: (l) => DAYS.find((d) => d.startsWith(l)) ?? l,
    most: (least) => `Which day had the ${least ? 'least' : 'most'} rain?`,
    start: (least) => `The day with the ${least ? 'least' : 'most'} rain is`,
    more: (a, b) => [`${a} had`, `mm more rain than ${b}`],
    moreAsk: (a, b) => `How much more rain fell on ${a} than on ${b}?`,
  },
  {
    labels: ['Apple', 'Banana', 'Kiwi', 'Grape'],
    title: 'Votes for fruit',
    say: (l) => l,
    most: (least) => `Which fruit got the ${least ? 'fewest' : 'most'} votes?`,
    start: (least) => `The fruit with the ${least ? 'fewest' : 'most'} votes is`,
    more: (a, b) => [`${a} got`, `more votes than ${b}`],
    moreAsk: (a, b) => `How many more votes did ${a} get than ${b}?`,
  },
  {
    labels: ['Ana', 'Ben', 'Mere', 'Tama'],
    title: 'Books read',
    say: (l) => l,
    most: (least) => `Who read the ${least ? 'fewest' : 'most'} books?`,
    start: (least) => `The one who read the ${least ? 'fewest' : 'most'} books is`,
    more: (a, b) => [`${a} read`, `more books than ${b}`],
    moreAsk: (a, b) => `How many more books did ${a} read than ${b}?`,
  },
];

/** A pictogram of children's names: what each picture stands for. */
export const PICTO_CONTEXTS: readonly { symbol: string; noun: string; verb: string; past: string }[] = [
  { symbol: '⭐', noun: 'stars', verb: 'got', past: 'get' },
  { symbol: '🍎', noun: 'apples', verb: 'picked', past: 'pick' },
  { symbol: '⚽', noun: 'goals', verb: 'scored', past: 'score' },
  { symbol: '📚', noun: 'books', verb: 'read', past: 'read' },
];
const PICTO_NAMES = NAMES.slice(0, 4);

/** Bar gridlines: every 1 (bars to 10), every 2 (to 20) or every 5 (to 20). */
const STEPS = [1, 2, 5] as const;
const goodBar = (step: number, v: number) => step === 5 ? isInt(v, 1, 4) : isInt(v, 1, 10);

/** "Which day had the least rain?": tap the label of the shortest (or tallest) of four bars. */
const most = oneKey(
  'graph:most',
  'Reading a bar graph: which is the most or least (which day had the least rain?)',
  GRAPH_TAGS,
  9,
  (_k, r) => {
    for (;;) {
      const s = int(r, 0, 2);
      const hi = STEPS[s] === 5 ? 4 : 10;
      const vs = [int(r, 1, hi), int(r, 1, hi), int(r, 1, hi), int(r, 1, hi)];
      if (new Set(vs).size === 4) return [int(r, 0, BAR_CONTEXTS.length - 1), int(r, 0, 1), s, ...vs, ...rollPick(r)];
    }
  },
  (_k, [c, least, s, a, b, cc, d, slot, salt]) => {
    if (!isInt(c, 0, BAR_CONTEXTS.length - 1) || !isInt(least, 0, 1) || !isInt(s, 0, 2) || !goodPick(slot, salt)) return null;
    const step = STEPS[s];
    const units = [a, b, cc, d];
    if (!units.every((v) => goodBar(step, v)) || new Set(units).size !== 4) return null;
    const ctx = BAR_CONTEXTS[c];
    const values = units.map((v) => v * step);
    // Labels by height, the answer first: shortest up for "least", tallest down for "most".
    const order = [0, 1, 2, 3].sort((x, y) => (least ? values[x] - values[y] : values[y] - values[x]));
    const [right, next, third, last] = order.map((i) => ctx.labels[i]);
    const made = pick(
      { parts: [ctx.start(!!least), '?'], spoken: ctx.most(!!least), fact: `${right} has the ${least ? 'shortest' : 'tallest'} bar` },
      right,
      { [`picked the next ${least ? 'shortest' : 'tallest'} bar`]: next, 'picked a bar in the middle': third, [`mixed up ${least ? 'least and most' : 'most and least'}`]: last },
      { slot, salt },
    );
    return made && { ...made, prompt: ctx.most(!!least), figure: { kind: 'graph', type: 'bar', labels: ctx.labels, values, step, title: ctx.title } };
  },
);

/** "How many more votes did Kiwi get than Apple?" from a pictogram (each picture is 1) or a bar graph. */
const more = oneKey(
  'graph:more',
  'Reading a pictogram or bar graph: how many more (6 stars and 3 stars: 3 more)',
  GRAPH_TAGS,
  9,
  (_k, r) => {
    for (;;) {
      const bar = int(r, 0, 1);
      const s = bar ? int(r, 0, 1) : 0;
      const vs = [int(r, 1, 10), int(r, 1, 10), int(r, 1, 10), int(r, 1, 10)];
      const i = int(r, 0, 3);
      const j = int(r, 0, 3);
      if (vs[i] > vs[j]) return [bar, bar ? int(r, 0, BAR_CONTEXTS.length - 1) : int(r, 0, PICTO_CONTEXTS.length - 1), s, ...vs, i, j];
    }
  },
  (_k, [bar, c, s, a, b, cc, d, i, j]) => {
    if (!isInt(bar, 0, 1) || !isInt(c, 0, (bar ? BAR_CONTEXTS : PICTO_CONTEXTS).length - 1) || !isInt(s, 0, bar ? 1 : 0)) return null;
    const units = [a, b, cc, d];
    if (!units.every((v) => isInt(v, 1, 10)) || !isInt(i, 0, 3) || !isInt(j, 0, 3) || units[i] <= units[j]) return null;
    const step = STEPS[s];
    const values = units.map((v) => v * step);
    const [big, small] = [values[i], values[j]];
    const named: Named = { 'gave the bigger number': big, 'gave the smaller number': small, 'added them': big + small, 'one too many': big - small + 1, 'one too few': big - small - 1 };
    if (bar) {
      const ctx = BAR_CONTEXTS[c];
      const [x, y] = [ctx.say(ctx.labels[i]), ctx.say(ctx.labels[j])];
      const [lead, tail] = ctx.more(x, y);
      return typed({ parts: [lead, '?', tail], prompt: ctx.moreAsk(x, y), spoken: ctx.moreAsk(x, y), answer: big - small, figure: { kind: 'graph', type: 'bar', labels: ctx.labels, values, step, title: ctx.title } }, named);
    }
    const ctx = PICTO_CONTEXTS[c];
    const [x, y] = [PICTO_NAMES[i], PICTO_NAMES[j]];
    const ask = `How many more ${ctx.noun} did ${x} ${ctx.past} than ${y}?`;
    return typed({ parts: [`${x} ${ctx.verb}`, '?', `more ${ctx.noun} than ${y}`], prompt: ask, spoken: ask, answer: big - small, figure: { kind: 'graph', type: 'pictogram', labels: PICTO_NAMES, values, symbol: ctx.symbol, each: 1 } }, named);
  },
);

/** "Each ⭐ = 2. How many stars did Mere get?" Mere has 4 stars in the pictogram: 8. */
const key2 = oneKey(
  'graph:key2',
  'Reading a pictogram where each picture is 2 (4 pictures: 8)',
  GRAPH_TAGS,
  6,
  (_k, r) => [int(r, 0, PICTO_CONTEXTS.length - 1), int(r, 1, 8), int(r, 1, 8), int(r, 1, 8), int(r, 1, 8), int(r, 0, 3)],
  (_k, [c, a, b, cc, d, i]) => {
    if (!isInt(c, 0, PICTO_CONTEXTS.length - 1) || ![a, b, cc, d].every((v) => isInt(v, 1, 8)) || !isInt(i, 0, 3)) return null;
    const pics = [a, b, cc, d][i];
    if (pics < 2) return null;
    const ctx = PICTO_CONTEXTS[c];
    const name = PICTO_NAMES[i];
    const ask = `Each ${ctx.symbol} is 2 ${ctx.noun}. How many ${ctx.noun} did ${name} ${ctx.past}?`;
    return typed(
      {
        parts: [`${name} ${ctx.verb}`, '?', ctx.noun],
        prompt: ask,
        spoken: `Each picture is 2 ${ctx.noun}. How many ${ctx.noun} did ${name} ${ctx.past}?`,
        answer: 2 * pics,
        figure: { kind: 'graph', type: 'pictogram', labels: PICTO_NAMES, values: [a, b, cc, d].map((v) => 2 * v), symbol: ctx.symbol, each: 2 },
      },
      { 'counted the pictures, not 2 each': pics, 'added 2': pics + 2, 'one picture too many': 2 * pics + 2, 'one picture too few': 2 * pics - 2 },
    );
  },
);

/** A table of five children and a number each. */
export const TABLE_CONTEXTS: readonly { head: [string, string]; noun: string; verb: string }[] = [
  { head: ['Name', 'Goals'], noun: 'goals', verb: 'scored' },
  { head: ['Name', 'Books'], noun: 'books', verb: 'read' },
];
const TABLE_NAMES = ['Ari', 'Bo', 'Kiri', 'Leo', 'Tui'];

/** "How many children scored fewer than 4 goals?" from a table of five names and numbers. */
const table = oneKey(
  'graph:table',
  'Reading a table: how many fewer or more than a number (scored fewer than 4)',
  GRAPH_TAGS,
  8,
  (_k, r) => {
    for (;;) {
      const t = int(r, 2, 7);
      const vs = Array.from({ length: 5 }, () => int(r, 0, 9));
      const fewer = int(r, 0, 1);
      const count = vs.filter((v) => (fewer ? v < t : v > t)).length;
      if (count >= 1 && count <= 4) return [int(r, 0, TABLE_CONTEXTS.length - 1), fewer, t, ...vs];
    }
  },
  (_k, [c, fewer, t, ...vs]) => {
    if (!isInt(c, 0, TABLE_CONTEXTS.length - 1) || !isInt(fewer, 0, 1) || !isInt(t, 2, 7) || vs.length !== 5 || !vs.every((v) => isInt(v, 0, 9))) return null;
    const count = vs.filter((v) => (fewer ? v < t : v > t)).length;
    if (count < 1 || count > 4) return null;
    const ctx = TABLE_CONTEXTS[c];
    const way = fewer ? 'fewer' : 'more';
    const ask = `How many children ${ctx.verb} ${way} than ${t} ${ctx.noun}?`;
    return typed(
      {
        parts: ['?', `children ${ctx.verb} ${way} than ${t} ${ctx.noun}`],
        prompt: ask,
        spoken: ask,
        answer: count,
        figure: { kind: 'graph', type: 'table', head: ctx.head, labels: TABLE_NAMES, values: vs },
      },
      {
        [`counted ${t} too`]: vs.filter((v) => (fewer ? v <= t : v >= t)).length,
        'counted the others': 5 - count,
        'gave the number in the question': t,
        'one too many': count + 1,
        'one too few': count - 1,
      },
    );
  },
);

// ---------------------------------------------------------------- the lot

export const PAT_DATA_FAMILIES: Record<string, Family> = Object.fromEntries([ruler0, rulerFrom, half, jug10, jug50, most, more, key2, table].map((f) => [f.keys[0], f]));

export const PAT_DATA_SKILL_KEYS: Record<string, readonly string[]> = {
  scales: ['scale:ruler0', 'scale:ruler', 'scale:half', 'scale:jug', 'scale:jug50'],
  graphs: ['graph:most', 'graph:more', 'graph:key2', 'graph:table'],
};

/** Two steps: read two marks and take away, read two bars and take away, count in 2s, check every row of a table. */
export const PAT_DATA_SLOW_KEYS: string[] = ['scale:ruler', 'graph:more', 'graph:key2', 'graph:table'];

export const PAT_DATA_LADDER: Y6Row[] = [
  { id: 'scales', label: 'Reading rulers, jugs and scales', tiny: 'Rulers and jugs', stage: 'measurement-geometry', after: 'units-y3', tags: SCALE_TAGS, year: 4 },
  { id: 'graphs', label: 'Reading pictograms, bar graphs and tables', tiny: 'Graphs and tables', stage: 'data-chance', after: 'likely-y4', tags: GRAPH_TAGS, year: 4 },
];
