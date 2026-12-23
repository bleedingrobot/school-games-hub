/**
 * Help me for the graph and table gap skills (skillPacks/gapStats.ts). Each helper matches only its own words and picture,
 * and reads the numbers from the picture as a pupil would. Years 1 to 3 cards are read aloud: words, not signs.
 */
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, steps: string[], show: string[]): HelpCard => ({ kind, title, steps, show });

interface Fig {
  kind?: string;
  type?: string;
  n?: number;
  symbol?: string;
  each?: number;
  step?: number;
  title?: string;
  unit?: string;
  head?: [string, string];
  labels?: string[];
  values?: number[];
  a?: number[];
  b?: number[];
}
const fig = (q: HelpQuestion): Fig => (q.figure && typeof q.figure === 'object' ? (q.figure as Fig) : {});
/** The words after the blank of a "? children ..." line, matched. */
const tail = (q: HelpQuestion, re: RegExp) => (q.parts.length === 2 && q.parts[0] === '?' ? re.exec(q.parts[1]) : null);
const is = (q: HelpQuestion, ...parts: string[]) => q.parts.length === parts.length && parts.every((p, i) => q.parts[i] === p);
const sum = (v: number[]) => v.reduce((a, x) => a + x, 0);
/** "5, 10, 15". */
const counting = (by: number, times: number) => Array.from({ length: times }, (_, i) => by * (i + 1)).join(', ');

// ---------------------------------------------------------------- tally marks

const TALLY_NOUNS = ['birds', 'cars', 'fish', 'goals', 'books', 'teeth'];

const tallyRead: Helper = (q) => {
  const f = fig(q);
  if (f.kind !== 'tally' || q.parts.length !== 3 || q.parts[1] !== '?' || !TALLY_NOUNS.includes(q.parts[2])) return null;
  const n = f.n!;
  const fives = Math.floor(n / 5);
  const rest = n % 5;
  const bundles = `${fives} ${fives === 1 ? 'bundle' : 'bundles'} of five`;
  if (!fives) {
    return card('tally', 'Count the lines', ['Each line stands for one.', 'Touch each line as you count it.', 'How many lines do you count?'], [`${counting(1, n)}.`, answerLine(n)]);
  }
  return card('tally', 'Count in fives first', [
    'A bundle is four lines with one line across. It stands for 5.',
    `There ${fives === 1 ? 'is' : 'are'} ${bundles}${rest ? ` and ${rest} more` : ''}.`,
    rest ? `Count in fives for the ${fives === 1 ? 'bundle' : 'bundles'}, then count on ${rest}. Where do you stop?` : 'Count in fives, once for each bundle. Where do you stop?',
  ], [`In fives: ${counting(5, fives)}.`, ...(rest ? [`Then ${Array.from({ length: rest }, (_, i) => fives * 5 + i + 1).join(', ')}.`] : []), answerLine(n)]);
};

const tallyGroup: Helper = (q) => {
  const f = fig(q);
  if (f.kind !== 'tally' || !is(q, 'There are', '?', 'bundles of five')) return null;
  const n = f.n!;
  const fives = Math.floor(n / 5);
  return card('tally', 'Find the lines that go across', [
    'A bundle of five has four lines and one line across them.',
    'Lines with nothing across them are not a bundle yet.',
    'How many bundles have a line across?',
  ], [`${fives} bundles have a line across${n % 5 ? `, and ${n % 5} ${n % 5 === 1 ? 'line is' : 'lines are'} left over` : ''}.`, answerLine(fives)]);
};

// ---------------------------------------------------------------- picture graphs (a face is a child)

const faces = (q: HelpQuestion) => {
  const f = fig(q);
  return f.kind === 'graph' && f.type === 'pictogram' && f.symbol === '🙂' && f.each === 1 ? f : null;
};
/** Which row a phrase like "chose swimming" or "come by bus" is about. */
const rowOf = (words: string, labels: string[]) => {
  const said = words.toLowerCase().replace('swimming', 'swim').split(' ');
  return labels.findIndex((l) => said.includes(l.toLowerCase()));
};

const pictureCount: Helper = (q) => {
  const f = faces(q);
  const m = tail(q, /^children (.+)$/);
  if (!f || !m) return null;
  const i = rowOf(m[1], f.labels!);
  if (i < 0) return null;
  const n = f.values![i];
  return card('pictogram', 'Count one row', [
    `Find the row that says ${f.labels![i]}.`,
    'Each face is one child.',
    'Touch each face in that row as you count. How many?',
  ], [`${f.labels![i]}: ${counting(1, n)}.`, answerLine(n)]);
};

const pictureMost: Helper = (q) => {
  const f = faces(q);
  const way = /\b(most|fewest)\b/.exec(q.prompt ?? '')?.[1];
  if (!f || !way || q.parts.length !== 2 || q.parts[1] !== '?' || !q.choiceLabels) return null;
  const best = way === 'most' ? Math.max(...f.values!) : Math.min(...f.values!);
  const right = f.labels![f.values!.indexOf(best)];
  const long = way === 'most' ? 'longest' : 'shortest';
  return card('pictogram', `Find the ${long} row`, [
    `The ${way} children means the ${long} row of faces.`,
    'Count each row to check.',
    `Which row is the ${long}?`,
  ], [`${f.labels!.map((l, i) => `${l} ${f.values![i]}`).join(', ')}.`, `${right} has the ${way}.`, answerLine(right)]);
};

const howMany: Helper = (q) => {
  const f = faces(q);
  const m = tail(q, /^more children (.+) than (.+)$/);
  if (!f || !m) return null;
  const [i, j] = [rowOf(m[1], f.labels!), rowOf(m[2], f.labels!)];
  if (i < 0 || j < 0) return null;
  const [big, small] = [f.values![i], f.values![j]];
  return card('pictogram', 'Match the rows, count the extra', [
    `Look at the ${f.labels![i]} row and the ${f.labels![j]} row.`,
    `${f.labels![i]} has ${big} faces and ${f.labels![j]} has ${small}.`,
    `Start at ${small} and count up to ${big}. How many did you count?`,
  ], [`${big} take away ${small} leaves ${big - small}.`, answerLine(big - small)]);
};

const total: Helper = (q) => {
  const f = faces(q);
  if (!f || !is(q, 'There are', '?', 'children altogether')) return null;
  const [a, b, c] = f.values!;
  return card('pictogram', 'Put the rows together', [
    `The rows have ${a}, ${b} and ${c} faces.`,
    `Put ${a} and ${b} together first. That makes ${a + b}.`,
    `Now count on ${c} more from ${a + b}. Where do you stop?`,
  ], [`${a + b} and ${c} more makes ${a + b + c}.`, answerLine(a + b + c)]);
};

// ---------------------------------------------------------------- a bar graph that goes up in 2s

const bars = (q: HelpQuestion) => {
  const f = fig(q);
  return f.kind === 'graph' && f.type === 'bar' && f.step === 2 && ['Fruit we like', 'Our pets', 'Sports we like', 'How we get to school'].includes(f.title ?? '') ? f : null;
};

const barValue: Helper = (q) => {
  const f = bars(q);
  const m = tail(q, /^children (?:chose|have a|walk to|bike to|come by) (\w+)$/);
  if (!f || !m) return null;
  const said: Record<string, string> = { school: q.parts[1].includes('walk') ? 'walk' : 'bike', swimming: 'swim' };
  const word = said[m[1]] ?? m[1];
  const i = f.labels!.findIndex((l) => [l.toLowerCase(), `${l.toLowerCase()}s`].includes(word));
  if (i < 0) return null;
  const n = f.values![i];
  const odd = n % 2 === 1;
  return card('bar-graph', 'The lines go up in twos', [
    `Find the ${f.labels![i]} bar. Go from its top across to the numbers.`,
    'The numbers go up in twos.',
    odd ? 'The top is half way between two lines. Which number is in the middle?' : 'The top is on a line. Which number is on that line?',
  ], [odd ? `It is half way between ${n - 1} and ${n + 1}.` : `The ${f.labels![i]} bar stops on the line for ${n}.`, answerLine(n)]);
};

const barWhich: Helper = (q) => {
  const f = bars(q);
  const n = Number(/(\d+) children/.exec(q.prompt ?? '')?.[1]);
  if (!f || !n || q.parts.length !== 2 || q.parts[1] !== '?' || !q.choiceLabels || !f.values!.includes(n)) return null;
  const right = f.labels![f.values!.indexOf(n)];
  return card('bar-graph', 'Find the number, then go across', [
    n % 2 ? `${n} is half way between ${n - 1} and ${n + 1} on the side.` : `Find ${n} on the side of the graph.`,
    'Slide your finger across from there.',
    'Which bar stops right at your finger?',
  ], [`The ${right} bar stops at ${n}.`, answerLine(right)]);
};

// ---------------------------------------------------------------- a dot plot

const dots = (q: HelpQuestion) => (fig(q).kind === 'dots' ? fig(q) : null);

const dotCount: Helper = (q) => {
  const f = dots(q);
  const m = tail(q, /^(children|players) (?:have|read|lost|scored) (\d+) (\w+)$/);
  if (!f || !m) return null;
  const i = f.labels!.indexOf(m[2]);
  if (i < 0) return null;
  const n = f.values![i];
  const things = f.title === 'Pets at home' ? 'pets' : f.title === 'Books read this week' ? 'books' : f.title === 'Teeth lost this year' ? 'teeth' : 'goals';
  return card('dot-plot', 'Count one stack of dots', [
    `Find ${m[2]} on the line at the bottom. That is the number of ${things}.`,
    `Each dot above it is one of the ${m[1]}.`,
    'How many dots are stacked there?',
  ], [`Above ${m[2]}: ${counting(1, n)}.`, answerLine(n)]);
};

const dotMost: Helper = (q) => {
  const f = dots(q);
  const m = q.parts[0] === 'The most common number is' ? /^What number of (\w+) is/.exec(q.prompt ?? '') : null;
  if (!f || !m || q.parts[1] !== '?') return null;
  const top = Math.max(...f.values!);
  const x = f.labels![f.values!.indexOf(top)];
  return card('dot-plot', 'Find the tallest stack', [
    'Most common means the one with the most dots.',
    'Find the tallest stack, then look straight down.',
    `Which number of ${m[1]} is under it?`,
  ], [`The tallest stack has ${top} dots, above ${x}.`, answerLine(Number(x))]);
};

const dotTotal: Helper = (q) => {
  const f = dots(q);
  if (!f || !(is(q, 'There were', '?', 'children asked') || is(q, 'There are', '?', 'players on the dot plot'))) return null;
  const stacks = f.values!.filter((v) => v > 0);
  const n = sum(stacks);
  return card('dot-plot', 'Count every dot', [
    `Each dot is one ${q.parts[2].startsWith('children') ? 'child' : 'player'}.`,
    `The stacks have ${stacks.join(', ')} dots.`,
    `Add ${stacks.join(' + ')}. What do you get?`,
  ], [`${stacks.join(' + ')} = ${n}.`, answerLine(n)]);
};

// ---------------------------------------------------------------- two groups of bars

const two = (q: HelpQuestion) => {
  const f = fig(q);
  const words: Record<string, string> = { Tag: 'chose tag', Ball: 'chose ball games', Rope: 'chose skipping', Walk: 'walk to school', Bike: 'bike to school', Bus: 'bus to school', Dog: 'chose dogs', Cat: 'chose cats', Fish: 'chose fish', Netball: 'chose netball', Hockey: 'chose hockey', Touch: 'chose touch' };
  const m = tail(q, /^(more )?Year (5|6) pupils (.+)$/);
  if (f.kind !== 'bars2' || !m) return null;
  const i = f.labels!.findIndex((l) => words[l] === m[3]);
  if (i < 0) return null;
  const five = m[2] === '5';
  return { more: !!m[1], year: m[2], other: five ? '6' : '5', look: five ? 'plain' : 'striped', label: f.labels![i], mine: (five ? f.a! : f.b!)[i], theirs: (five ? f.b! : f.a!)[i] };
};

const twoRead: Helper = (q) => {
  const t = two(q);
  if (!t || t.more) return null;
  return card('bar-graph', 'Pick the right bar', [
    `The key shows Year ${t.year} is the ${t.look} bar.`,
    `Find the ${t.look} bar above ${t.label}.`,
    t.mine % 2 ? 'Its top is half way between two lines. Which number is in the middle?' : 'Go from its top across to the numbers. What number is it?',
  ], [t.mine % 2 ? `It is half way between ${t.mine - 1} and ${t.mine + 1}.` : `The ${t.look} bar above ${t.label} stops at ${t.mine}.`, answerLine(t.mine)]);
};

const twoMore: Helper = (q) => {
  const t = two(q);
  if (!t || !t.more) return null;
  return card('bar-graph', 'Read both bars, then take away', [
    `Look at the two bars above ${t.label}. Year ${t.year} is ${t.look}.`,
    `Year ${t.year} is at ${t.mine} and Year ${t.other} is at ${t.theirs}.`,
    `What is ${t.mine} − ${t.theirs}?`,
  ], [`${t.mine} − ${t.theirs} = ${t.mine - t.theirs}.`, answerLine(t.mine - t.theirs)]);
};

// ---------------------------------------------------------------- a table with groups

const bands = (q: HelpQuestion) => {
  const f = fig(q);
  return f.kind === 'graph' && f.type === 'table' && f.labels?.[0] === '0 to 9' ? f : null;
};

const groupCount: Helper = (q) => {
  const f = bands(q);
  const m = tail(q, /^(?:plants are|children read|children take) (\d+ to \d+) /);
  if (!f || !m) return null;
  const i = f.labels!.indexOf(m[1]);
  if (i < 0) return null;
  return card('table', 'Find the row, then go across', [
    `Go down the ${f.head![0]} column to the row ${m[1]}.`,
    `Slide across to the ${f.head![1]} column.`,
    'What number is in that box?',
  ], [`The ${m[1]} row says ${f.values![i]}.`, answerLine(f.values![i])]);
};

const groupRow: Helper = (q) => {
  const f = bands(q);
  const x = Number(/(?:is|read|takes) (\d+) /.exec(q.prompt ?? '')?.[1]);
  if (!f || !x || !/goes in the row$/.test(q.parts[0] ?? '') || q.parts[1] !== '?') return null;
  const tens = Math.floor(x / 10);
  const right = f.labels![tens];
  return card('table', 'Which group holds the number?', [
    'Each row holds all the numbers from its first one to its last one.',
    tens ? `${x} has ${tens} in the tens place.` : `${x} is less than 10.`,
    `Which row has ${x} between its two numbers?`,
  ], [`${x} is in the group ${right}.`, answerLine(right)]);
};

// ---------------------------------------------------------------- a line graph

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const line = (q: HelpQuestion) => (fig(q).kind === 'linegraph' ? fig(q) : null);
/** The times or days the question names, in order, with each one's value. */
const spots = (q: HelpQuestion, f: Fig) =>
  ((q.prompt ?? '').match(/\d+ (?:[ap]m|noon)|\w+day\b/g) ?? []).map((said) => ({ said, value: f.values![f.labels!.indexOf(DAYS.includes(said) ? said.slice(0, 3) : said)] }));

const lineRead: Helper = (q) => {
  const f = line(q);
  if (!f || !(is(q, 'The temperature was', '?', '°C') || is(q, 'The plant was', '?', 'cm tall'))) return null;
  const [s] = spots(q, f);
  if (!s || s.value === undefined) return null;
  return card('line-graph', 'Go up, then across', [
    `Find ${s.said} along the bottom.`,
    'Go straight up to the dot.',
    'Go straight across to the side. What number is there?',
  ], [`The dot for ${s.said} is level with ${s.value}.`, answerLine(s.value)]);
};

const lineWhen: Helper = (q) => {
  const f = line(q);
  const way = /^It was (hottest|coldest) at$/.exec(q.parts[0] ?? '')?.[1];
  if (!f || !way || q.parts[1] !== '?' || !q.choiceLabels) return null;
  const best = way === 'hottest' ? Math.max(...f.values!) : Math.min(...f.values!);
  const right = f.labels![f.values!.indexOf(best)];
  const high = way === 'hottest' ? 'highest' : 'lowest';
  return card('line-graph', `Find the ${high} dot`, [
    `The ${way} time has the ${high} dot.`,
    `Find the ${high} dot, then look straight down.`,
    'What time is under it?',
  ], [`The ${high} dot is ${best} °C.`, answerLine(right)]);
};

/** "At 2 pm", "On Monday". */
const at = (said: string) => (DAYS.includes(said) ? 'On' : 'At');

const lineChange: Helper = (q) => {
  const f = line(q);
  if (!f || !(is(q, 'It went up', '?', 'degrees') || is(q, 'The plant grew', '?', 'cm'))) return null;
  const [a, b] = spots(q, f);
  if (!a || !b || a.value === undefined || b.value === undefined) return null;
  return card('line-graph', 'Read both dots, then take away', [
    `${at(a.said)} ${a.said} the graph shows ${a.value}.`,
    `${at(b.said)} ${b.said} it shows ${b.value}.`,
    `What is ${b.value} − ${a.value}?`,
  ], [`${b.value} − ${a.value} = ${b.value - a.value}.`, answerLine(b.value - a.value)]);
};

export const GAP_STATS_HELPERS: Helper[] = [tallyRead, tallyGroup, pictureCount, pictureMost, howMany, total, barValue, barWhich, dotCount, dotMost, dotTotal, twoRead, twoMore, groupCount, groupRow, lineRead, lineWhen, lineChange];
