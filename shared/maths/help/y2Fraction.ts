/**
 * Help me for the Year 2 Fraction card (docs/plans/ladder-y2/PLAN.md). Every helper here matches only its own Year 2 question
 * (exact parts and prompt), because these run before every other helper and must never catch an older fraction question
 * ("1/3 of 15 = ?", "fc4:" comparisons). Cards are picture-first, 2-4 short steps, and the last step is a question.
 */
import { show as showNumber } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
/** The card with its "Show me": the working finished, ending on the answer line. */
const withShow = (c: HelpCard, ...lines: string[]): HelpCard => ({ ...c, show: lines });
/** "3/4" as a number, or null. */
const valueOf = (label: string): number | null => {
  const m = /^(\d+)\/(\d+)$/.exec(label);
  return m && Number(m[2]) > 0 ? Number(m[1]) / Number(m[2]) : null;
};
const NAMES: Record<number, string> = { 2: 'halves', 3: 'thirds', 4: 'quarters' };
const POOL = new Set(['1/4', '1/3', '1/2', '2/3', '3/4']);
const figureOf = (q: HelpQuestion) => (q.figure && typeof q.figure === 'object' ? (q.figure as { kind?: string; name?: string; parts?: number; shaded?: number }) : null);
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

// ---------------------------------------------------------------- name a fraction from a circle or a name

const circleFraction: Helper = (q) => {
  const p = q.parts;
  const shaded = same(p, ['Fraction shaded', '=', '?']);
  const left = same(p, ['Fraction not shaded', '=', '?']);
  if (!shaded && !left) return null;
  const f = figureOf(q);
  const n = f?.kind === 'spinner' ? f.parts : undefined;
  const bottom = n ? `The circle is cut into ${n} equal parts: that is the bottom number (${NAMES[n] ?? `${n} parts`}).` : 'Count all the equal parts in the whole circle: that is the bottom number.';
  const made = card('name-fractions', shaded ? 'Count the parts, then the shaded parts' : 'Count the parts, then the parts that are not shaded', bottom,
    shaded ? 'Now count only the shaded parts: that is the top number.' : 'Now count only the parts that are NOT shaded: that is the top number.',
    shaded ? 'How many parts are shaded? ?' : 'How many parts are not shaded? ?');
  if (!f || typeof f.parts !== 'number' || typeof f.shaded !== 'number') return made;
  const top = shaded ? f.shaded : f.parts - f.shaded;
  return withShow(made, `The circle has ${f.parts} equal parts, so the bottom is ${f.parts}.`, `${top} ${top === 1 ? 'part is' : 'parts are'} ${shaded ? 'shaded' : 'not shaded'}, so the top is ${top}.`, answerLine(`${top}/${f.parts}`));
};

const WORD = /^(one|two|three) (half|halves|third|thirds|quarter|quarters)$/;
const wordFraction: Helper = (q) => {
  const p = q.parts;
  const m = WORD.exec(p[0] ?? '');
  if (!m || p.length !== 3 || p[1] !== '=' || p[2] !== '?' || q.prompt !== 'Which fraction is it?') return null;
  const kind = m[2].replace(/s$/, '').replace('halve', 'half');
  const bottom = kind === 'half' ? 2 : kind === 'third' ? 3 : 4;
  const top = m[1] === 'one' ? 1 : m[1] === 'two' ? 2 : 3;
  return withShow(card('name-fractions', 'The bottom says the kind, the top says how many',
    `${m[2][0].toUpperCase()}${m[2].slice(1)}: the whole is cut into ${bottom} equal parts. That is the bottom number.`,
    `The first word (${m[1]}) says how many of those parts you take. That is the top number.`,
    'Which fraction has that top number over that bottom number? ?'), `${m[2][0].toUpperCase()}${m[2].slice(1)} means ${bottom} equal parts, so the bottom is ${bottom}.`, `"${m[1][0].toUpperCase()}${m[1].slice(1)}" is ${top}, so the top is ${top}.`, answerLine(`${top}/${bottom}`));
};

// ---------------------------------------------------------------- which is bigger

const choicesOf = (q: HelpQuestion): string[] | null => (q.choiceLabels ? [...q.choiceLabels] : null);

const biggestOrSmallest: Helper = (q) => {
  const p = q.parts;
  const ch = choicesOf(q);
  if (!ch || ch.length !== 4 || !ch.every((c) => POOL.has(c)) || p.length !== 3 || p[1] !== '=' || p[2] !== '?') return null;
  const big = p[0] === 'Biggest';
  if (!big && p[0] !== 'Smallest') return null;
  if (q.prompt !== `Which fraction is the ${big ? 'biggest' : 'smallest'}?`) return null;
  const values = ch.map((c) => valueOf(c) as number);
  const best = ch[values.indexOf(big ? Math.max(...values) : Math.min(...values))];
  return withShow(card('fraction-compare-small', 'Look at the bars: more pieces, smaller pieces',
    'Look at the bars: they are all the same size, one for each fraction. A bar cut into 2 and another cut into 4: the bar cut into 4 has smaller pieces.',
    'The bottom number says how many pieces the bar is cut into. The top number says how many pieces you take.',
    `Which fraction covers the ${big ? 'most' : 'least'} of its bar? ?`), `${best} covers the ${big ? 'most' : 'least'} of its bar.`, answerLine(best));
};

const sameAsHalf: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== 'is the same as' || p[2] !== '?' || q.prompt !== 'Which fraction is the same?') return null;
  if (p[0] === '1/2') {
    return withShow(card('fraction-compare-small', 'Cut each piece again',
      'Look at the bar cut into 2 equal pieces with 1 piece shaded.',
      'Now cut every piece in 2 again. The shaded part is still the same amount of the bar, it is just cut up.',
      'How many pieces does the bar have now, and how many are shaded? ?'), 'Cut each piece in 2: 2 pieces become 4 pieces, and 1 shaded becomes 2 shaded.', 'So 1/2 is the same as 2/4.', answerLine('2/4'));
  }
  if (p[0] === '2/4') {
    return withShow(card('fraction-compare-small', 'Join the pieces back up',
      'Look at the bar cut into 4 equal pieces with 2 pieces shaded.',
      'Join the pieces back together in pairs. Each pair is one bigger piece.',
      'How many pieces does the bar have now, and how many are shaded? ?'), 'Join the pieces in pairs: 4 pieces become 2 pieces, and 2 shaded become 1 shaded.', 'So 2/4 is the same as 1/2.', answerLine('1/2'));
  }
  return null;
};

const moreLessHalf: Helper = (q) => {
  const p = q.parts;
  const more = p[0] === 'Which is more than';
  if ((!more && p[0] !== 'Which is less than') || p.length !== 3 || p[1] !== '1/2' || p[2] !== '?') return null;
  if (q.prompt !== `Which fraction is ${more ? 'more' : 'less'} than a half?`) return null;
  const made = card('fraction-compare-small', 'Look at the bar cut in half',
    'Look at the bar cut into 2 equal pieces. A half is 1 piece: half the bar.',
    'Look at a bar for each choice. A bar cut into 4 pieces needs 2 pieces to make half the bar. A bar cut into 3 needs a bit more than 1.',
    `Which choice covers ${more ? 'more' : 'less'} than half its bar? ?`);
  const fits = (q.choiceLabels ?? []).filter((c) => {
    const v = valueOf(c);
    return v !== null && (more ? v > 0.5 : v < 0.5);
  });
  if (fits.length !== 1) return made;
  const [top, bottom] = fits[0].split('/').map(Number);
  if (bottom % 2 === 1) {
    // No decimals for Year 2: "half of 3 is 1.5" becomes pieces of the bar.
    const under = (bottom - 1) / 2;
    return withShow(made, `A bar cut into ${bottom}: half the bar is ${under} ${under === 1 ? 'piece' : 'pieces'} and a bit.`,
      `${top} ${top === 1 ? 'piece is' : 'pieces are'} ${more ? 'more' : 'less'} than that, so ${fits[0]} is ${more ? 'more' : 'less'} than a half.`, answerLine(fits[0]));
  }
  return withShow(made, `Half of ${bottom} is ${showNumber(bottom / 2)}.`, `${top} is ${more ? 'more' : 'less'} than ${showNumber(bottom / 2)}, so ${fits[0]} is ${more ? 'more' : 'less'} than a half.`, answerLine(fits[0]));
};

// ---------------------------------------------------------------- a half, third or quarter of a group

const GROUPS: Record<string, { n: number }> = { Half: { n: 2 }, 'A third': { n: 3 }, 'A quarter': { n: 4 } };

const shareGroup: Helper = (q) => {
  const p = q.parts;
  const m = /^(Half|A third|A quarter) of (\d+)$/.exec(p[0] ?? '');
  if (!m || p.length !== 3 || p[1] !== '=' || p[2] !== '?') return null;
  const g = GROUPS[m[1]];
  const total = m[2];
  const share = `Picture ${total} counters. Share them into ${g.n} equal groups: one for you, one for me${g.n === 3 ? ', one for a friend' : g.n === 4 ? ', and one each for two friends' : ''}.`;
  const each = Number(total) / g.n;
  if (g.n === 2) {
    return withShow(card('half-quarter-of', 'Share into 2 equal groups', share,
      `Think of a double: what number added to itself makes ${total}? Both groups are that size.`,
      'How many counters are in one group? ?'), `${each} + ${each} = ${total}.`, `Each group has ${each}.`, answerLine(each));
  }
  if (g.n === 4) {
    const half = Number(total) / 2;
    return withShow(card('half-quarter-of', 'Share into 4 equal groups', share,
      `A quarter is half of a half. Halve ${total} first, then halve that again.`,
      'How many counters are in one group? ?'), `Half of ${total} is ${showNumber(half)}.`, `Half of ${showNumber(half)} is ${showNumber(each)}.`, answerLine(each));
  }
  return withShow(card('half-quarter-of', 'Share into 3 equal groups', share,
    `Deal them out one at a time, round the 3 groups, until none are left.`,
    'How many counters are in one group? ?'), `3 groups of ${each} make ${total}.`, `Each group has ${each}.`, answerLine(each));
};

const wholeFromPart: Helper = (q) => {
  const p = q.parts;
  const m = /^A (half|third|quarter) is (\d+)$/.exec(p[0] ?? '');
  if (!m || p.length !== 3 || p[1] !== 'so the whole is' || p[2] !== '?' || q.prompt !== 'What is the whole?') return null;
  const n = m[1] === 'half' ? 2 : m[1] === 'third' ? 3 : 4;
  return withShow(card('half-quarter-of', 'The whole is all the equal groups',
    `Picture the whole split into ${n} equal groups. One group is ${m[2]} counters.`,
    n === 2 ? 'The whole is both groups together.' : `The whole is all ${n} groups together.`,
    `How many counters in ${n} groups? ${n} × ${m[2]} = ?`), `The whole is ${n} groups of ${m[2]}.`, `${n} × ${m[2]} = ${n * Number(m[2])}.`, answerLine(n * Number(m[2])));
};

// ---------------------------------------------------------------- name a shape

/** One short line about each shape, for "Show me". */
const SHAPE_SAY: Record<string, string> = {
  pentagon: 'It has 5 straight sides. Penta means 5.',
  hexagon: 'It has 6 straight sides. Hex means 6.',
  octagon: 'It has 8 straight sides. Octa means 8.',
  oval: 'It is round but stretched out, like an egg.',
  semicircle: 'It is a circle cut in half.',
  cone: 'It has a round flat face and one point.',
  pyramid: 'It has a square bottom and triangle sides.',
  cylinder: 'It has a round flat face at each end, like a can.',
  cuboid: 'It is a box with flat rectangle faces.',
};

const FLAT_HELP: Record<string, [string, string, string]> = {
  pentagon: ['Count the straight sides. Touch each one as you count.', 'Remember: penta means 5, hex means 6, octa means 8.', 'How many sides does it have, and which name goes with that number? ?'],
  hexagon: ['Count the straight sides. Touch each one as you count.', 'Remember: penta means 5, hex means 6, octa means 8.', 'How many sides does it have, and which name goes with that number? ?'],
  octagon: ['Count the straight sides. Touch each one as you count.', 'Remember: penta means 5, hex means 6, octa means 8.', 'How many sides does it have, and which name goes with that number? ?'],
  oval: ['This shape has no straight sides and no corners.', 'It is round, but not the same all the way across: it is stretched out, like an egg.', 'Is it a perfect circle, or a stretched one? ?'],
  semicircle: ['This shape has one straight side and one curved side.', 'Picture a circle cut straight across the middle.', 'What do we call a circle cut in half? ?'],
};
const SOLID_HELP: Record<string, [string, string, string]> = {
  cone: ['Look at the bottom: it is one round flat face.', 'The top comes to a point.', 'Which solid has a round flat face and one point? ?'],
  pyramid: ['The bottom is a square. The sides are triangles.', 'All the triangles meet at one point at the top.', 'Which solid has a square bottom and triangle sides? ?'],
  cylinder: ['It has a round flat face at each end, joined by a curved side.', 'It rolls, like a can. It has no point.', 'Which solid is like a can? ?'],
  cuboid: ['It has flat faces with straight edges and square corners, like a box.', 'The faces are rectangles. A cube is a box with all faces the same size squares.', 'Are all the faces squares, or are some longer? ?'],
};

const GENERIC: [string, string, string] = ['Look at the picture. Is it flat, or a solid you could hold?', 'Count the sides or faces, and look for round parts and points.', 'Which name goes with the shape you can see? ?'];

const shapeName: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 2 || p[0] !== 'This shape is called' || p[1] !== '?' || q.prompt !== 'Tap its name.') return null;
  const f = figureOf(q);
  const steps = (f?.kind === 'shape' ? FLAT_HELP[f.name ?? ''] : f?.kind === 'solid' ? SOLID_HELP[f.name ?? ''] : undefined) ?? GENERIC;
  const made = card('shape-names-y2', f?.kind === 'shape' ? 'Look at its sides and corners' : f?.kind === 'solid' ? 'Look at its faces and corners' : 'Look at its sides, faces and corners', ...steps);
  const name = f?.name;
  const label = (q.choiceLabels ?? []).find((l) => l === name || l.endsWith(` ${name}`));
  if (!name || !label) return made;
  return withShow(made, SHAPE_SAY[name] ?? `Look at its sides and faces.`, `It is ${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label}.`, answerLine(label));
};

export const Y2_FRACTION_HELPERS: Helper[] = [circleFraction, wordFraction, biggestOrSmallest, sameAsHalf, moreLessHalf, shareGroup, wholeFromPart, shapeName];
