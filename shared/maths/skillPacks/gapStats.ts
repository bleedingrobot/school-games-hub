/**
 * The graph and table gap skills (docs/plans/ladder-gaps/PLAN.md, card gapStats). The thing to read is only in the picture,
 * so the numbers live in the figure and the words say what to find. One typed number or one tap of four.
 */
import { int, isInt, type Family, type Made } from '../banded';
import type { Figure } from '../figure';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const TAGS = {
  tally: ['MS.Y1.STA.DK.P2'],
  picture: ['MS.Y1.STA.ID.P1', 'MS.Y1.STA.ID.P2'],
  more: ['MS.Y2.STA.ID.P1', 'MS.Y2.STA.ID.P2'],
  bar: ['MS.Y3.STA.ID.P1', 'MS.Y3.STA.ID.P2'],
  dot: ['MS.Y4.STA.ID.P1', 'MS.Y4.STA.ID.P4'],
  two: ['MS.Y5.STA.ID.P2', 'MS.Y5.STA.ID.P3'],
  table: ['MS.Y5.STA.ID.P1'],
  line: ['MS.Y6.STA.ID.P1', 'MS.Y6.STA.ID.P3'],
};

const typed = (parts: string[], prompt: string, spoken: string, answer: number, figure: Figure, named: Named): Made | null =>
  withMistakes({ parts, prompt, spoken, answer, figure }, named);

function choose(parts: string[], prompt: string, fact: string, figure: Figure, right: string, named: Record<string, string>, slot: number, salt: number): Made | null {
  const made = pick({ parts, spoken: prompt, fact }, right, named, { slot, salt });
  return made && { ...made, prompt, figure };
}

const all = (v: readonly number[], lo: number, hi: number) => v.every((x) => isInt(x, lo, hi));
const differ = (v: readonly number[]) => new Set(v).size === v.length;
/** `n` numbers from lo to hi. */
const many = (r: () => number, n: number, lo: number, hi: number) => Array.from({ length: n }, () => int(r, lo, hi));

// ---------------------------------------------------------------- tally marks

/** Who counted what: the sentence round the blank, and the question. */
const TALLIES: readonly [string, string, string][] = [
  ['Mere saw', 'birds', 'How many birds did Mere see?'],
  ['Ben saw', 'cars', 'How many cars did Ben see?'],
  ['Tui saw', 'fish', 'How many fish did Tui see?'],
  ['Leo kicked', 'goals', 'How many goals did Leo kick?'],
  ['Kiri read', 'books', 'How many books did Kiri read?'],
  ['The class lost', 'teeth', 'How many teeth did the class lose?'],
];

const tallyRead = oneKey('tally:read', 'Reading tally marks (two bundles of five and 3 more: 13)', TAGS.tally, 2,
  (_k, r) => [int(r, 0, TALLIES.length - 1), int(r, 3, 20)],
  (_k, [t, n]) => {
    if (!isInt(t, 0, TALLIES.length - 1) || !isInt(n, 3, 20)) return null;
    const [who, noun, ask] = TALLIES[t];
    const fives = Math.floor(n / 5);
    return typed([who, '?', noun], ask, `Look at the tally marks. ${ask}`, n, { kind: 'tally', n }, {
      'counted a bundle as 4': n - fives,
      'counted a bundle as 6': n + fives,
      'one too many': n + 1,
      'one too few': n - 1,
      'counted a bundle twice': n + 5,
    });
  },
);

const tallyGroup = oneKey('tally:group', 'Counting the bundles of five in a tally', TAGS.tally, 1,
  (_k, r) => [int(r, 10, 29)],
  (_k, [n]) => {
    if (!isInt(n, 10, 29)) return null;
    const fives = Math.floor(n / 5);
    const ask = 'How many bundles of five can you see?';
    return typed(['There are', '?', 'bundles of five'], ask, `Look at the tally marks. ${ask}`, fives, { kind: 'tally', n }, {
      'counted the part bundle too': fives + 1,
      'counted every line': n,
      'counted the lines left over': n % 5,
      'one too few': fives - 1,
      'one too many': fives + 2,
    });
  },
);

// ---------------------------------------------------------------- picture graphs: each face is one child

export const FACE = '🙂';

interface Survey {
  labels: [string, string, string, string];
  /** What "children ..." did, for each label. */
  did: [string, string, string, string];
  /** The words after "than". */
  than: [string, string, string, string];
  most: (way: 'most' | 'fewest') => string;
  lead: (way: 'most' | 'fewest') => string;
}

const chose = (kind: string, labels: Survey['labels'], things: Survey['than']): Survey => ({
  labels,
  did: things.map((t) => `chose ${t}`) as Survey['did'],
  than: things,
  most: (way) => `Which ${kind} did the ${way} children choose?`,
  lead: (way) => `The ${way} children chose`,
});

export const SURVEYS: readonly Survey[] = [
  chose('pet', ['Dogs', 'Cats', 'Fish', 'Birds'], ['dogs', 'cats', 'fish', 'birds']),
  chose('fruit', ['Apples', 'Pears', 'Kiwis', 'Plums'], ['apples', 'pears', 'kiwis', 'plums']),
  chose('colour', ['Red', 'Blue', 'Green', 'Pink'], ['red', 'blue', 'green', 'pink']),
  chose('sport', ['Tag', 'Swim', 'Golf', 'Rugby'], ['tag', 'swimming', 'golf', 'rugby']),
  {
    labels: ['Walk', 'Bike', 'Car', 'Bus'],
    did: ['walk to school', 'bike to school', 'come by car', 'come by bus'],
    than: ['walk', 'bike', 'by car', 'by bus'],
    most: (way) => `Which way do the ${way} children get to school?`,
    lead: (way) => `The ${way} children go this way:`,
  },
];

const faces = (labels: string[], values: number[]): Figure => ({ kind: 'graph', type: 'pictogram', labels, values, symbol: FACE, each: 1 });
/** Three of the survey's four rows: all but row `skip`. */
const three = (c: number, skip: number) => [0, 1, 2, 3].filter((i) => i !== skip).map((i) => ({ label: SURVEYS[c].labels[i], did: SURVEYS[c].did[i], than: SURVEYS[c].than[i] }));
const goodSurvey = (c: number, skip: number) => isInt(c, 0, SURVEYS.length - 1) && isInt(skip, 0, 3);
const rollSurvey = (r: () => number) => [int(r, 0, SURVEYS.length - 1), int(r, 0, 3)];

const pictureCount = oneKey('pgraph:count', 'Reading one row of a picture graph', TAGS.picture, 6,
  (_k, r) => [...rollSurvey(r), ...many(r, 3, 1, 6), int(r, 0, 2)],
  (_k, [c, skip, a, b, d, i]) => {
    const values = [a, b, d];
    if (!goodSurvey(c, skip) || !all(values, 1, 6) || !isInt(i, 0, 2) || values[i] < 2 || new Set(values).size < 2) return null;
    const rows = three(c, skip);
    const ask = `How many children ${rows[i].did}?`;
    const n = values[i];
    return typed(['?', `children ${rows[i].did}`], ask, `Look at the picture graph. ${ask}`, n, faces(rows.map((x) => x.label), values), {
      'read another row': values[(i + 1) % 3],
      'read the other row': values[(i + 2) % 3],
      'one too many': n + 1,
      'one too few': n - 1,
      'counted every row': a + b + d,
    });
  },
);

const pictureMost = oneKey('pgraph:most', 'Which row of a picture graph has the most or fewest', TAGS.picture, 8,
  (_k, r) => [int(r, 0, SURVEYS.length - 1), int(r, 0, 1), ...many(r, 4, 1, 6), ...rollPick(r)],
  (_k, [c, least, a, b, d, e, slot, salt]) => {
    const values = [a, b, d, e];
    if (!isInt(c, 0, SURVEYS.length - 1) || !isInt(least, 0, 1) || !all(values, 1, 6) || !differ(values) || !goodPick(slot, salt)) return null;
    const s = SURVEYS[c];
    const way = least ? 'fewest' : 'most';
    const [right, next, third, last] = [0, 1, 2, 3].sort((x, y) => (least ? values[x] - values[y] : values[y] - values[x])).map((i) => s.labels[i]);
    return choose([s.lead(way), '?'], s.most(way), `${right} has the ${way} faces`, faces([...s.labels], values), right,
      { 'picked the next row': next, 'picked a row in the middle': third, 'mixed up most and fewest': last }, slot, salt);
  },
);

const howMany = oneKey('pmore:more', 'How many more on a picture graph (7 and 3: 4 more)', TAGS.more, 7,
  (_k, r) => [...rollSurvey(r), ...many(r, 3, 1, 9), int(r, 0, 2), int(r, 0, 2)],
  (_k, [c, skip, a, b, d, i, j]) => {
    const values = [a, b, d];
    if (!goodSurvey(c, skip) || !all(values, 1, 9) || !isInt(i, 0, 2) || !isInt(j, 0, 2) || values[i] - values[j] < 2) return null;
    const rows = three(c, skip);
    const ask = `How many more children ${rows[i].did} than ${rows[j].than}?`;
    const [big, small] = [values[i], values[j]];
    return typed(['?', `more children ${rows[i].did} than ${rows[j].than}`], ask, ask, big - small, faces(rows.map((x) => x.label), values), {
      'gave the bigger row': big,
      'gave the smaller row': small,
      'added them': big + small,
      'one too many': big - small + 1,
      'one too few': big - small - 1,
    });
  },
);

const total = oneKey('pmore:total', 'How many altogether on a picture graph (3 rows)', TAGS.more, 5,
  (_k, r) => [...rollSurvey(r), ...many(r, 3, 2, 7)],
  (_k, [c, skip, a, b, d]) => {
    const values = [a, b, d];
    const sum = a + b + d;
    if (!goodSurvey(c, skip) || !all(values, 2, 7) || sum > 15) return null;
    const ask = 'How many children are on the graph altogether?';
    return typed(['There are', '?', 'children altogether'], ask, ask, sum, faces(three(c, skip).map((x) => x.label), values), {
      'left out the last row': a + b,
      'left out the first row': b + d,
      'gave the biggest row': Math.max(...values),
      'one too many': sum + 1,
      'one too few': sum - 1,
    });
  },
);

// ---------------------------------------------------------------- bar graphs that go up in 2s

export const BAR_SURVEYS: readonly { title: string; labels: [string, string, string, string]; did: [string, string, string, string]; which: (n: number) => string; lead: (n: number) => string }[] = [
  { title: 'Fruit we like', labels: ['Apple', 'Banana', 'Kiwi', 'Grape'], did: ['chose apples', 'chose bananas', 'chose kiwis', 'chose grapes'], which: (n) => `Which fruit did ${n} children choose?`, lead: (n) => `${n} children chose` },
  { title: 'Our pets', labels: ['Dog', 'Cat', 'Fish', 'Bird'], did: ['have a dog', 'have a cat', 'have a fish', 'have a bird'], which: (n) => `Which pet do ${n} children have?`, lead: (n) => `${n} children have this pet:` },
  { title: 'Sports we like', labels: ['Tag', 'Swim', 'Golf', 'Rugby'], did: ['chose tag', 'chose swimming', 'chose golf', 'chose rugby'], which: (n) => `Which sport did ${n} children choose?`, lead: (n) => `${n} children chose` },
  { title: 'How we get to school', labels: ['Walk', 'Bike', 'Car', 'Bus'], did: ['walk to school', 'bike to school', 'come by car', 'come by bus'], which: (n) => `Which way do ${n} children get to school?`, lead: (n) => `${n} children go this way:` },
];
const bars = (c: number, values: number[]): Figure => ({ kind: 'graph', type: 'bar', labels: [...BAR_SURVEYS[c].labels], values, step: 2, title: BAR_SURVEYS[c].title });

const barValue = oneKey('barread:value', 'Reading a bar graph that goes up in 2s (between 6 and 8 is 7)', TAGS.bar, 6,
  (_k, r) => [int(r, 0, BAR_SURVEYS.length - 1), ...many(r, 4, 2, 15), int(r, 0, 3)],
  (_k, [c, a, b, d, e, i]) => {
    const values = [a, b, d, e];
    if (!isInt(c, 0, BAR_SURVEYS.length - 1) || !all(values, 2, 15) || !differ(values) || !isInt(i, 0, 3)) return null;
    const n = values[i];
    const did = BAR_SURVEYS[c].did[i];
    const ask = `How many children ${did}?`;
    return typed(['?', `children ${did}`], ask, `Look at the bar graph. ${ask}`, n, bars(c, values), {
      'read the line below': n % 2 ? n - 1 : n - 2,
      'read the line above': n % 2 ? n + 1 : n + 2,
      'counted the lines, not 2 each': Math.floor(n / 2),
      'read another bar': values[(i + 1) % 4],
    });
  },
);

const barWhich = oneKey('barread:which', 'Which bar shows a number (which fruit did 8 choose?)', TAGS.bar, 8,
  (_k, r) => [int(r, 0, BAR_SURVEYS.length - 1), ...many(r, 4, 2, 15), int(r, 0, 3), ...rollPick(r)],
  (_k, [c, a, b, d, e, i, slot, salt]) => {
    const values = [a, b, d, e];
    if (!isInt(c, 0, BAR_SURVEYS.length - 1) || !all(values, 2, 15) || !differ(values) || !isInt(i, 0, 3) || !goodPick(slot, salt)) return null;
    const s = BAR_SURVEYS[c];
    const n = values[i];
    const right = s.labels[i];
    const [x, y, z] = [0, 1, 2, 3].filter((k) => k !== i).sort((p, q) => Math.abs(values[p] - n) - Math.abs(values[q] - n)).map((k) => s.labels[k]);
    return choose([s.lead(n), '?'], s.which(n), `The ${right} bar stops at ${n}`, bars(c, values), right,
      { 'picked the bar closest to it': x, 'picked another bar': y, 'picked a bar far from it': z }, slot, salt);
  },
);

// ---------------------------------------------------------------- dot plots: one dot for each child

export const DOT_PLOTS: readonly { title: string; from: number; noun: string; one: string; who: 'children' | 'players'; did: string }[] = [
  { title: 'Pets at home', from: 0, noun: 'pets', one: 'pet', who: 'children', did: 'have' },
  { title: 'Books read this week', from: 1, noun: 'books', one: 'book', who: 'children', did: 'read' },
  { title: 'Teeth lost this year', from: 0, noun: 'teeth', one: 'tooth', who: 'children', did: 'lost' },
  { title: 'Goals in the game', from: 0, noun: 'goals', one: 'goal', who: 'players', did: 'scored' },
];
const dots = (c: number, values: number[]): Figure => ({ kind: 'dots', labels: values.map((_, i) => String(DOT_PLOTS[c].from + i)), values, title: DOT_PLOTS[c].title });
const goodDots = (c: number, v: number[]) => isInt(c, 0, DOT_PLOTS.length - 1) && v.length === 5 && all(v, 0, 5) && v.filter((x) => x > 0).length >= 3;
const sumOf = (v: number[]) => v.reduce((a, x) => a + x, 0);
const rollDots = (r: () => number) => [int(r, 0, DOT_PLOTS.length - 1), ...many(r, 5, 0, 5)];

const dotCount = oneKey('dotplot:count', 'Reading one column of a dot plot (how many have 2 pets?)', TAGS.dot, 7,
  (_k, r) => [...rollDots(r), int(r, 0, 4)],
  (_k, [c, a, b, d, e, f, i]) => {
    const v = [a, b, d, e, f];
    if (!goodDots(c, v) || sumOf(v) > 14 || !isInt(i, 0, 4) || v[i] < 2) return null;
    const p = DOT_PLOTS[c];
    const x = p.from + i;
    if (x < 1) return null;
    const did = `${p.did} ${x} ${x === 1 ? p.one : p.noun}`;
    const ask = `How many ${p.who} ${did}?`;
    return typed(['?', `${p.who} ${did}`], ask, ask, v[i], dots(c, v), {
      'gave the number under the dots': x,
      'counted every dot': sumOf(v),
      'read the column before': v[(i + 4) % 5],
      'read the column after': v[(i + 1) % 5],
      'one too many': v[i] + 1,
    });
  },
);

const dotMost = oneKey('dotplot:most', 'The most common number on a dot plot', TAGS.dot, 6,
  (_k, r) => rollDots(r),
  (_k, [c, ...v]) => {
    if (!goodDots(c, v) || sumOf(v) > 14) return null;
    const top = Math.max(...v);
    if (v.filter((x) => x === top).length !== 1) return null;
    const p = DOT_PLOTS[c];
    const x = p.from + v.indexOf(top);
    const second = p.from + v.indexOf(Math.max(...v.filter((n) => n !== top)));
    const ask = `What number of ${p.noun} is the most common?`;
    return typed(['The most common number is', '?'], ask, ask, x, dots(c, v), {
      'counted the dots in the tallest column': top,
      'picked the second tallest column': second,
      'picked the biggest number on the line': p.from + 4,
      'one too many': x + 1,
      'one too few': x - 1,
    });
  },
);

const dotTotal = oneKey('dotplot:total', 'How many dots altogether on a dot plot', TAGS.dot, 6,
  (_k, r) => rollDots(r),
  (_k, [c, ...v]) => {
    if (!goodDots(c, v)) return null;
    const n = sumOf(v);
    if (n < 6 || n > 12) return null;
    const p = DOT_PLOTS[c];
    const ask = p.who === 'children' ? 'How many children were asked?' : 'How many players are on the dot plot?';
    const parts = p.who === 'children' ? ['There were', '?', 'children asked'] : ['There are', '?', 'players on the dot plot'];
    return typed(parts, ask, ask, n, dots(c, v), {
      'gave the tallest column': Math.max(...v),
      'added the numbers under the dots': sumOf(v.map((x, i) => (x ? p.from + i : 0))),
      'counted the columns with dots': v.filter((x) => x > 0).length,
      'one too many': n + 1,
      'one too few': n - 1,
    });
  },
);

// ---------------------------------------------------------------- two groups of bars: Year 5 plain, Year 6 striped

export const TWO_SURVEYS: readonly { labels: [string, string, string]; did: [string, string, string] }[] = [
  { labels: ['Tag', 'Ball', 'Rope'], did: ['chose tag', 'chose ball games', 'chose skipping'] },
  { labels: ['Walk', 'Bike', 'Bus'], did: ['walk to school', 'bike to school', 'bus to school'] },
  { labels: ['Dog', 'Cat', 'Fish'], did: ['chose dogs', 'chose cats', 'chose fish'] },
  { labels: ['Netball', 'Hockey', 'Touch'], did: ['chose netball', 'chose hockey', 'chose touch'] },
];
const YEARS: [string, string] = ['Year 5', 'Year 6'];

/** [context, how many labels (2 or 3), three Year 5 numbers, three Year 6 numbers (0 past the last label), group, label]. */
function twoBars(p: readonly number[]) {
  const [c, n, a0, a1, a2, b0, b1, b2, g, i] = p;
  if (!isInt(c, 0, TWO_SURVEYS.length - 1) || !isInt(n, 2, 3) || !isInt(g, 0, 1) || !isInt(i, 0, n - 1)) return null;
  const a = [a0, a1, a2];
  const b = [b0, b1, b2];
  if (![a, b].every((v) => v.every((x, k) => (k < n ? isInt(x, 2, 16) : x === 0)))) return null;
  const figure: Figure = { kind: 'bars2', labels: TWO_SURVEYS[c].labels.slice(0, n), a: a.slice(0, n), b: b.slice(0, n), names: YEARS, step: 2 };
  return { figure, mine: g ? b : a, other: g ? a : b, did: TWO_SURVEYS[c].did[i], g, i, n };
}
const rollTwo = (r: () => number) => {
  const c = int(r, 0, TWO_SURVEYS.length - 1);
  const n = int(r, 2, 3);
  const row = () => Array.from({ length: 3 }, (_, k) => (k < n ? int(r, 2, 16) : 0));
  return [c, n, ...row(), ...row(), int(r, 0, 1), int(r, 0, n - 1)];
};
const LOOK = ['plain', 'striped'];

const twoRead = oneKey('twobar:read', 'Reading one bar of a two-group bar graph', TAGS.two, 10,
  (_k, r) => rollTwo(r),
  (_k, p) => {
    const t = twoBars(p);
    if (!t) return null;
    const v = t.mine[t.i];
    const ask = `How many ${YEARS[t.g]} pupils ${t.did}?`;
    return typed(['?', `${YEARS[t.g]} pupils ${t.did}`], `${ask} Look at the ${LOOK[t.g]} bars.`, `${ask} Look at the ${LOOK[t.g]} bars.`, v, t.figure, {
      'read the other year': t.other[t.i],
      'added both bars': v + t.other[t.i],
      'read the line below': v % 2 ? v - 1 : v - 2,
      'read the line above': v % 2 ? v + 1 : v + 2,
      'read another pair of bars': t.mine[(t.i + 1) % t.n],
    });
  },
);

const twoMore = oneKey('twobar:more', 'How many more in one group than the other (two-group bar graph)', TAGS.two, 10,
  (_k, r) => rollTwo(r),
  (_k, p) => {
    const t = twoBars(p);
    if (!t) return null;
    const [big, small] = [t.mine[t.i], t.other[t.i]];
    if (big - small < 2) return null;
    const ask = `How many more ${YEARS[t.g]} than ${YEARS[1 - t.g]} pupils ${t.did}?`;
    const full = `${ask} ${YEARS[t.g]} is the ${LOOK[t.g]} bars.`;
    return typed(['?', `more ${YEARS[t.g]} pupils ${t.did}`], full, full, big - small, t.figure, {
      'gave the bigger bar': big,
      'gave the smaller bar': small,
      'added them': big + small,
      'counted the lines, not 2 each': Math.floor((big - small) / 2),
      'one too many': big - small + 1,
    });
  },
);

// ---------------------------------------------------------------- tables with groups

export const BANDS: [string, string, string, string] = ['0 to 9', '10 to 19', '20 to 29', '30 to 39'];
export const BAND_TABLES: readonly { head: [string, string]; count: (band: string) => [string, string]; one: (x: number) => [string, string] }[] = [
  { head: ['Height cm', 'Plants'], count: (b) => [`How many plants are ${b} cm tall?`, `plants are ${b} cm tall`], one: (x) => [`A plant is ${x} cm tall. Which row does it go in?`, 'The plant goes in the row'] },
  { head: ['Books', 'Children'], count: (b) => [`How many children read ${b} books?`, `children read ${b} books`], one: (x) => [`Mere read ${x} books. Which row does Mere go in?`, 'Mere goes in the row'] },
  { head: ['Minutes', 'Children'], count: (b) => [`How many children take ${b} minutes to get to school?`, `children take ${b} minutes`], one: (x) => [`Ben takes ${x} minutes to get to school. Which row does Ben go in?`, 'Ben goes in the row'] },
];
const table = (c: number, values: number[]): Figure => ({ kind: 'graph', type: 'table', head: BAND_TABLES[c].head, labels: [...BANDS], values });
const goodTable = (c: number, v: number[]) => isInt(c, 0, BAND_TABLES.length - 1) && v.length === 4 && all(v, 2, 12) && differ(v);
const rollTable = (r: () => number) => [int(r, 0, BAND_TABLES.length - 1), ...many(r, 4, 2, 12)];

const groupCount = oneKey('grptab:count', 'Reading a row of a table with groups (10 to 19)', TAGS.table, 6,
  (_k, r) => [...rollTable(r), int(r, 0, 3)],
  (_k, [c, a, b, d, e, i]) => {
    const v = [a, b, d, e];
    if (!goodTable(c, v) || !isInt(i, 0, 3)) return null;
    const [ask, tail] = BAND_TABLES[c].count(BANDS[i]);
    return typed(['?', tail], ask, ask, v[i], table(c, v), {
      'read the row above': v[(i + 3) % 4],
      'read the row below': v[(i + 1) % 4],
      'added two rows': v[i] + v[(i + 1) % 4],
      'added every row': sumOf(v),
    });
  },
);

const groupRow = oneKey('grptab:row', 'Which group a number goes in (23 goes in 20 to 29)', TAGS.table, 8,
  (_k, r) => [...rollTable(r).slice(0, 1), int(r, 2, 39), ...many(r, 4, 2, 12), ...rollPick(r)],
  (_k, [c, x, a, b, d, e, slot, salt]) => {
    const v = [a, b, d, e];
    if (!goodTable(c, v) || !isInt(x, 2, 39) || !goodPick(slot, salt)) return null;
    const right = BANDS[Math.floor(x / 10)];
    const [ask, lead] = BAND_TABLES[c].one(x);
    const others = BANDS.filter((band) => band !== right);
    return choose([lead, '?'], ask, `${x} is in the ${right} row`, table(c, v), right,
      Object.fromEntries(others.map((band) => [`picked the ${band} row`, band])), slot, salt);
  },
);

// ---------------------------------------------------------------- line graphs

export const DAY_TIMES = ['8 am', '10 am', '12 pm', '2 pm', '4 pm'];
export const WHEN_TIMES = ['9 am', '11 am', '1 pm', '3 pm'];
export const PLANT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

/** Temperatures go up to one warmest time and then down; a plant only grows. Heights are in gridlines (0 to 6). */
const peaked = (k: readonly number[]) => {
  const p = k.indexOf(Math.max(...k));
  return p > 0 && k.every((v, i) => i === 0 || (i <= p ? v > k[i - 1] : v < k[i - 1]));
};
const grows = (k: readonly number[]) => k.every((v, i) => i === 0 || v > k[i - 1]);

/** [0 temperature or 1 plant, bottom of the graph, five heights in gridlines]. */
function lineFigure(c: number, from: number, k: number[]): Extract<Figure, { kind: 'linegraph' }> | null {
  if (!isInt(c, 0, 1) || k.length !== 5 || !all(k, 0, 6) || !(c ? from === 0 && grows(k) : isInt(from, 6, 12) && from % 2 === 0 && peaked(k))) return null;
  return { kind: 'linegraph', labels: c ? PLANT_DAYS : DAY_TIMES, values: k.map((v) => from + 2 * v), from, step: 2, unit: c ? 'cm' : '°C', title: c ? 'Height of a bean plant' : 'Temperature today' };
}
const rollLine = (r: () => number) => {
  const c = int(r, 0, 1);
  for (;;) {
    const k = many(r, 5, 0, 6);
    if (c) k.sort((x, y) => x - y);
    if (c ? grows(k) : peaked(k)) return [c, c ? 0 : 2 * int(r, 3, 6), ...k];
  }
};

const lineRead = oneKey('linegr:read', 'Reading a value from a line graph', TAGS.line, 8,
  (_k, r) => [...rollLine(r), int(r, 0, 4)],
  (_k, [c, from, a, b, d, e, f, i]) => {
    const figure = lineFigure(c, from, [a, b, d, e, f]);
    if (!figure || !isInt(i, 0, 4)) return null;
    const v = figure.values[i];
    const ask = c ? `How tall was the plant on ${DAY_NAMES[i]}?` : `What was the temperature at ${DAY_TIMES[i]}?`;
    return typed(c ? ['The plant was', '?', 'cm tall'] : ['The temperature was', '?', '°C'], ask, ask, v, figure, {
      'read the point before': figure.values[(i + 4) % 5],
      'read the point after': figure.values[(i + 1) % 5],
      'read one line too low': v - 2,
      'read one line too high': v + 2,
    });
  },
);

/** [hottest or coldest, bottom, four heights in gridlines, slot, salt]. */
const lineWhen = oneKey('linegr:when', 'When a line graph is highest or lowest', TAGS.line, 8,
  (_k, r) => [int(r, 0, 1), 2 * int(r, 3, 6), ...many(r, 4, 0, 6), ...rollPick(r)],
  (_k, [cold, from, a, b, d, e, slot, salt]) => {
    const k = [a, b, d, e];
    if (!isInt(cold, 0, 1) || !isInt(from, 6, 12) || from % 2 !== 0 || !all(k, 0, 6) || !differ(k) || !peaked(k) || !goodPick(slot, salt)) return null;
    const order = [0, 1, 2, 3].sort((x, y) => (cold ? k[x] - k[y] : k[y] - k[x]));
    const [right, next, third, last] = order.map((i) => WHEN_TIMES[i]);
    const way = cold ? 'coldest' : 'hottest';
    const figure: Figure = { kind: 'linegraph', labels: WHEN_TIMES, values: k.map((v) => from + 2 * v), from, step: 2, unit: '°C', title: 'Temperature today' };
    return choose([`It was ${way} at`, '?'], `When was it ${way}?`, `It was ${way} at ${right}`, figure, right,
      { [`picked the next ${way}`]: next, 'picked a time in the middle': third, 'mixed up hottest and coldest': last }, slot, salt);
  },
);

const lineChange = oneKey('linegr:change', 'How much a line graph went up between two times', TAGS.line, 9,
  (_k, r) => {
    const i = int(r, 0, 3);
    return [...rollLine(r), i, int(r, i + 1, 4)];
  },
  (_k, [c, from, a, b, d, e, f, i, j]) => {
    const figure = lineFigure(c, from, [a, b, d, e, f]);
    if (!figure || !isInt(i, 0, 3) || !isInt(j, i + 1, 4)) return null;
    // Going up all the way from i to j, so "how much did it go up" is true.
    if (!grows(figure.values.slice(i, j + 1))) return null;
    const [x, y] = [figure.values[i], figure.values[j]];
    const ask = c ? `How much did the plant grow from ${DAY_NAMES[i]} to ${DAY_NAMES[j]}?` : `How much did it go up from ${DAY_TIMES[i]} to ${DAY_TIMES[j]}?`;
    return typed(c ? ['The plant grew', '?', 'cm'] : ['It went up', '?', 'degrees'], ask, ask, y - x, figure, {
      'gave the end number': y,
      'gave the start number': x,
      'added them': x + y,
      'counted the lines, not 2 each': (y - x) / 2,
      'one line too many': y - x + 2,
    });
  },
);

// ---------------------------------------------------------------- the lot

const FAMILIES = [tallyRead, tallyGroup, pictureCount, pictureMost, howMany, total, barValue, barWhich, dotCount, dotMost, dotTotal, twoRead, twoMore, groupCount, groupRow, lineRead, lineWhen, lineChange];

export const GAP_STATS_FAMILIES: Record<string, Family> = Object.fromEntries(FAMILIES.map((f) => [f.keys[0], f]));

export const GAP_STATS_SKILL_KEYS: Record<string, readonly string[]> = {
  'tally-y1': ['tally:read', 'tally:group'],
  'picture-graph': ['pgraph:count', 'pgraph:most'],
  'picture-more': ['pmore:more', 'pmore:total'],
  'bar-read': ['barread:value', 'barread:which'],
  'dot-plot': ['dotplot:count', 'dotplot:most', 'dotplot:total'],
  'two-bars': ['twobar:read', 'twobar:more'],
  'group-table': ['grptab:count', 'grptab:row'],
  'line-graph': ['linegr:read', 'linegr:when', 'linegr:change'],
};

export const GAP_STATS_SLOW_KEYS: readonly string[] = ['pmore:total', 'twobar:more', 'linegr:change'];

export const GAP_STATS_LADDER: readonly Y6Row[] = [
  { id: 'tally-y1', label: 'Tally marks', tiny: 'Tally marks', stage: 'data-chance', after: 'oclock', tags: ['MS.Y1.STA.DK.P2'], year: 1 },
  { id: 'picture-graph', label: 'Picture graphs', tiny: 'Picture graphs', stage: 'data-chance', after: 'tally-y1', tags: ['MS.Y1.STA.ID.P1', 'MS.Y1.STA.ID.P2'], year: 1 },
  { id: 'picture-more', label: 'How many more on a graph?', tiny: 'How many more?', stage: 'data-chance', after: 'shape-names-y2', tags: ['MS.Y2.STA.ID.P1', 'MS.Y2.STA.ID.P2'], year: 2 },
  { id: 'bar-read', label: 'Reading a bar graph', tiny: 'Bar graphs', stage: 'data-chance', after: 'time-past-to', tags: ['MS.Y3.STA.ID.P1', 'MS.Y3.STA.ID.P2'], year: 3 },
  { id: 'dot-plot', label: 'Dot plots', tiny: 'Dot plots', stage: 'data-chance', after: 'graphs', tags: ['MS.Y4.STA.ID.P1', 'MS.Y4.STA.ID.P4'], year: 4 },
  { id: 'two-bars', label: 'Bar graphs with two groups', tiny: 'Two-group bars', stage: 'data-chance', after: 'nets', tags: ['MS.Y5.STA.ID.P2', 'MS.Y5.STA.ID.P3'], year: 5 },
  { id: 'group-table', label: 'Tables with groups', tiny: 'Grouped tables', stage: 'data-chance', after: 'chance-words', tags: ['MS.Y5.STA.ID.P1'], year: 5 },
  { id: 'line-graph', label: 'Line graphs', tiny: 'Line graphs', stage: 'data-chance', after: 'mean-range-y6', tags: ['MS.Y6.STA.ID.P1', 'MS.Y6.STA.ID.P3'] },
];
