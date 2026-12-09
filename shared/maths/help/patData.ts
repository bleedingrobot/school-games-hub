/**
 * Help me for the PAT gap skills in skillPacks/patData.ts (docs/plans/ladder-pat/PLAN.md): reading a ruler, a jug, a bar graph,
 * a pictogram and a table. Tried before every other helper, so each one matches only its own question (the exact words and
 * its own kind of picture). The numbers come from the picture, as a pupil reads them.
 */
import type { Material } from '../pictures/materials';
import { show as showNumber } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, steps: string[], show: string[], material?: Material): HelpCard => ({ kind, title, steps, show, ...(material ? { material } : {}) });

type Ruler = { kind: 'scale'; tool: 'ruler'; from: number; to: number };
type Jug = { kind: 'scale'; tool: 'jug'; max: number; step: number; label: number; level: number };
type Graph = { kind: 'graph'; type: 'bar' | 'pictogram' | 'table'; labels: string[]; values: number[]; symbol?: string; each?: number; head?: [string, string] };

const fig = (q: HelpQuestion) => (q.figure && typeof q.figure === 'object' ? (q.figure as { kind?: string; tool?: string; type?: string }) : null);
const ruler = (q: HelpQuestion) => (fig(q)?.kind === 'scale' && fig(q)?.tool === 'ruler' ? (q.figure as Ruler) : null);
const jug = (q: HelpQuestion) => (fig(q)?.kind === 'scale' && fig(q)?.tool === 'jug' ? (q.figure as Jug) : null);
const graph = (q: HelpQuestion) => (fig(q)?.kind === 'graph' ? (q.figure as Graph) : null);

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
/** The graph's label for a word in the question ("Monday" is "Mon" on the graph). */
const labelOf = (word: string, labels: string[]) => labels.find((l) => l === word || DAYS.some((d) => d === word && d.startsWith(l)));

// ---------------------------------------------------------------- a ruler

const readRuler: Helper = (q) => {
  const f = ruler(q);
  const thing = /^The (\w+) is$/.exec(q.parts[0] ?? '')?.[1];
  if (!f || !thing || q.parts[1] !== '?' || q.parts[2] !== 'cm long') return null;
  const { from, to } = f;
  const len = to - from;
  if (!Number.isInteger(to)) {
    const n = Math.floor(to);
    return card('ruler', 'Whole cm, then the half', [
      `The ${thing} starts at 0, so its length is where it ends.`,
      `It ends between ${n} and ${n + 1}, on the small mark in the middle.`,
      'That small mark is half a centimetre, and a half is 0.5.',
      `So it is ${n} and a half cm. How do you write that as a decimal? ?`,
    ], [`It ends half way between ${n} and ${n + 1}.`, `${n} and a half is ${showNumber(to)}.`, answerLine(to)],
    { kind: 'jumps', points: [{ at: 0, label: '0' }, { at: n, label: String(n) }, { at: to, label: '?' }], jumps: [{ from: 0, to: n, label: `${n} cm` }, { from: n, to, label: '½' }] });
  }
  const material: Material = {
    kind: 'jumps',
    points: [{ at: from, label: String(from) }, { at: to, label: from === 0 ? '?' : String(to) }],
    jumps: Array.from({ length: len }, (_, i) => ({ from: from + i, to: from + i + 1, label: '1' })),
  };
  if (from === 0) {
    return card('ruler', 'Count the cm from 0', [
      `The ${thing} starts at 0, so its length is the number where it ends.`,
      'Follow the dashed line down from its end to the ruler.',
      'Which number is right under its end? ?',
    ], [`It starts at 0 and ends at ${to}.`, answerLine(len)], material);
  }
  return card('ruler', 'Count the cm from where it starts', [
    `The ${thing} starts at ${from}, not at 0. Don't just read the end number: the ${thing} doesn't start at 0.`,
    `Count the cm jumps from ${from} to where it ends at ${to}: ${from} to ${from + 1} is one jump.`,
    'How many jumps is that? ?',
  ], [`It goes from ${from} to ${to}.`, `${to} − ${from} = ${len}.`, answerLine(len)], material);
};

// ---------------------------------------------------------------- a jug

const readJug: Helper = (q) => {
  const f = jug(q);
  if (!f || q.parts.join(' ') !== 'The jug has ? mL of water') return null;
  const { step, label, level } = f;
  const below = label * Math.floor(level / label);
  const marks = (level - below) / step;
  const per = label / step;
  const counted = Array.from({ length: marks }, (_, i) => below + (i + 1) * step);
  return card('jug', 'What is each mark worth?', [
    `From 0 to ${label} there are ${per} spaces, so each mark is ${step} mL.`,
    `The water is ${marks} ${marks === 1 ? 'mark' : 'marks'} above ${below}.`,
    `Count on in ${step}s from ${below}, once for each mark: ?`,
  ], [`Each mark is ${step} mL.`, `${below}, ${counted.join(', ')}.`, answerLine(level)],
  { kind: 'jumps', points: [{ at: below, label: String(below) }, { at: level, label: '?' }], jumps: counted.map((v) => ({ from: v - step, to: v, label: `+${step}` })) });
};

// ---------------------------------------------------------------- a bar graph: most or least

const mostOrLeast: Helper = (q) => {
  const f = graph(q);
  const m = /\b(most|least|fewest)\b/.exec(q.prompt ?? '');
  if (!f || f.type !== 'bar' || !m || q.parts.length !== 2 || q.parts[1] !== '?' || !q.choiceLabels) return null;
  const least = m[1] !== 'most';
  const best = least ? Math.min(...f.values) : Math.max(...f.values);
  const right = f.labels[f.values.indexOf(best)];
  return card('bar-graph', least ? 'Find the shortest bar' : 'Find the tallest bar', [
    `The ${least ? 'least' : 'most'} is the ${least ? 'shortest' : 'tallest'} bar.`,
    'Run your finger from the top of each bar across to the numbers to check.',
    `Which one has the ${least ? 'shortest' : 'tallest'} bar? ?`,
  ], [f.labels.map((l, i) => `${l} ${f.values[i]}`).join(', ') + '.', `${right} has the ${least ? 'shortest' : 'tallest'} bar.`, answerLine(right)]);
};

// ---------------------------------------------------------------- how many more (pictogram or bar graph)

const howManyMore: Helper = (q) => {
  const f = graph(q);
  const a = /^(\w+) (?:had|got|read|picked|scored)$/.exec(q.parts[0] ?? '');
  const b = / than (\w+)$/.exec(q.parts[2] ?? '');
  if (!f || (f.type !== 'bar' && f.type !== 'pictogram') || (f.each ?? 1) !== 1 || !a || !b || q.parts[1] !== '?' || !/^(mm )?more /.test(q.parts[2])) return null;
  const [la, lb] = [labelOf(a[1], f.labels), labelOf(b[1], f.labels)];
  if (la === undefined || lb === undefined) return null;
  const [va, vb] = [f.values[f.labels.indexOf(la)], f.values[f.labels.indexOf(lb)]];
  const read = f.type === 'pictogram' ? `Count the pictures in each row: ${la} first, then ${lb}.` : `Read the top of the ${la} bar and the ${lb} bar on the numbers.`;
  return card(f.type === 'pictogram' ? 'pictogram' : 'bar-graph', 'Read both, then take away', [
    read,
    'To find how many more, take the smaller number away from the bigger one.',
    `${la}'s number − ${lb}'s number = ?`,
  ], [`${la} has ${va} and ${lb} has ${vb}.`, `${va} − ${vb} = ${va - vb}.`, answerLine(va - vb)]);
};

// ---------------------------------------------------------------- a pictogram where each picture is 2

const eachIsTwo: Helper = (q) => {
  const f = graph(q);
  const a = /^(\w+) \w+$/.exec(q.parts[0] ?? '');
  if (!f || f.type !== 'pictogram' || f.each !== 2 || !a || q.parts.length !== 3 || q.parts[1] !== '?') return null;
  const l = labelOf(a[1], f.labels);
  if (l === undefined) return null;
  const total = f.values[f.labels.indexOf(l)];
  const pics = total / 2;
  const noun = q.parts[2];
  return card('pictogram', 'Look at the key first', [
    `The key says each ${f.symbol ?? 'picture'} is 2 ${noun}, not 1.`,
    `${l} has ${pics} pictures. Count in 2s, once for each picture.`,
    'Say 2, 4 … touching one picture each time. Where do you stop? ?',
  ], [`${pics} pictures, 2 each.`, `${Array.from({ length: pics }, (_, i) => 2 * (i + 1)).join(', ')}.`, answerLine(total)]);
};

// ---------------------------------------------------------------- a table: how many fewer or more than

const tableCount: Helper = (q) => {
  const f = graph(q);
  const m = /^children (\w+) (fewer|more) than (\d+) (\w+)$/.exec(q.parts[1] ?? '');
  if (!f || f.type !== 'table' || !m || q.parts[0] !== '?' || q.parts.length !== 2) return null;
  const fewer = m[2] === 'fewer';
  const t = Number(m[3]);
  const hits = f.labels.filter((_, i) => (fewer ? f.values[i] < t : f.values[i] > t));
  const col = f.head?.[1] ?? m[4];
  return card('table', 'Tick each one that fits', [
    `Go down the ${col} column, one row at a time.`,
    `Tick each number ${fewer ? 'less' : 'more'} than ${t}. ${t} itself does not count.`,
    'How many ticks? ?',
  ], [hits.length ? `${fewer ? 'Fewer' : 'More'} than ${t}: ${hits.map((h) => `${h} (${f.values[f.labels.indexOf(h)]})`).join(', ')}.` : `Nobody has ${fewer ? 'fewer' : 'more'} than ${t}.`, answerLine(hits.length)]);
};

export const PAT_DATA_HELPERS: Helper[] = [readRuler, readJug, mostOrLeast, howManyMore, eachIsTwo, tableCount];
