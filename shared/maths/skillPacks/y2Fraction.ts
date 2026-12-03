/**
 * Year 2 ladder skills: Fraction card (docs/plans/ladder-y2/PLAN.md, James's picks 4 Dec 2026). Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says. Year 2 children, aged 6-7: halves, thirds and quarters only, one tap or one
 * typed number, nothing to work out at length.
 *
 * Types:
 *   name-fractions         fname2:shape  fname2:left  fname2:word
 *   fraction-compare-small fcmp2:unit  fcmp2:same  fcmp2:half
 *   half-quarter-of        fof2:half  fof2:quarter  fof2:third  fof2:whole
 *   shape-names-y2         shape2:flat  shape2:solid
 *
 * Every "tap" question has exactly four choices (the test's rule), so "which is bigger: ½ or ¼?" is asked as "which is the
 * biggest of these four?" and "½ or 2/4?" as "½ is the same as ?". There is no "a set of counters" type: no figure or picture
 * kind draws a set without the question's own words saying how many are shaded.
 */
import { int, isInt, pickOne, type Family, type Made } from '../banded';
import type { Figure } from '../figure';
import { oneKey, withMistakes, type Named } from './generatedKit';
import { frac, goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';

const NAME_TAGS = ['MS.Y2.NUM.RN.P1', 'MS.Y2.NUM.RN.P2'];
const CMP_TAGS = ['MS.Y2.NUM.RN.P2', 'MS.Y2.NUM.RN.P3'];
const OF_TAGS = ['MS.Y2.NUM.RN.P4', 'MS.Y2.NUM.RN.P5'];
const SHAPE_TAGS = ['MS.Y2.GEO.SH.P1'];

/** A pick question with a prompt and (optionally) a picture. */
function tap(made: Made | null, extra: { prompt?: string; figure?: Figure }): Made | null {
  return made && { ...made, ...extra };
}

// ---------------------------------------------------------------- name-fractions

/** Fractions a Year 2 choice may show: halves, thirds, quarters, and the whole ("2/2") as a slip. */
const SMALL = new Set(['1/2', '1/3', '2/3', '1/4', '2/4', '3/4', '2/2', '3/3', '4/4']);
const BOTTOMS = [2, 3, 4];
const WORD_NAMES: Record<string, string> = {
  '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds', '1/4': 'one quarter', '2/4': 'two quarters', '3/4': 'three quarters',
};

/** The slips behind the wrong choices for "t of n equal parts" (t is the number of parts the answer counts). */
function slips(n: number, t: number): Record<string, string> {
  const named: Record<string, string> = {};
  const add = (reason: string, top: number, bottom: number) => {
    if (top < 1 || bottom < 1) return;
    const label = frac(top, bottom);
    if (SMALL.has(label)) named[reason] = label;
  };
  add('counted the parts that are left over', n - t, n);
  add('forgot how many parts there are to count (just 1 on top)', 1, n);
  add('used the parts counted as the bottom number', 1, t);
  add('compared the parts counted with the parts left over', t, n - t);
  for (const m of BOTTOMS) if (m !== n) add(`thought the whole was cut into ${m} parts, not ${n}`, t, m);
  add('counted one part too many', t + 1, n);
  add('counted one part too few', t - 1, n);
  add('put the number of parts on the top as well', n, n);
  return named;
}

const nameOk = (n: number, t: number, slot: number, salt: number) => BOTTOMS.includes(n) && isInt(t, 1, n - 1) && goodPick(slot, salt);
const rollName = (r: () => number) => {
  const n = pickOne(r, BOTTOMS);
  return [n, int(r, 1, n - 1), ...rollPick(r)];
};

const nameShape = oneKey(
  'fname2:shape',
  'Name the shaded part of a circle (3 of 4 parts: 3/4)',
  NAME_TAGS,
  4,
  (_k, r) => rollName(r),
  (_k, [n, k, slot, salt]) => {
    if (!nameOk(n, k, slot, salt)) return null;
    const right = frac(k, n);
    const made = pick(
      { parts: ['Fraction shaded', '=', '?'], spoken: 'What fraction of the circle is shaded?', fact: `${right} of the circle is shaded` },
      right,
      slips(n, k),
      { slot, salt },
    );
    return tap(made, { prompt: 'What fraction of the circle is shaded?', figure: { kind: 'spinner', parts: n, shaded: k } });
  },
);

const nameLeft = oneKey(
  'fname2:left',
  'Name the part of a circle that is not shaded (1 of 4 shaded: 3/4)',
  NAME_TAGS,
  4,
  (_k, r) => rollName(r),
  (_k, [n, k, slot, salt]) => {
    if (!nameOk(n, k, slot, salt)) return null;
    const right = frac(n - k, n);
    const made = pick(
      { parts: ['Fraction not shaded', '=', '?'], spoken: 'What fraction of the circle is not shaded?', fact: `${right} of the circle is not shaded` },
      right,
      slips(n, n - k),
      { slot, salt },
    );
    return tap(made, { prompt: 'What fraction of the circle is not shaded?', figure: { kind: 'spinner', parts: n, shaded: k } });
  },
);

const nameWord = oneKey(
  'fname2:word',
  'Tap the fraction for its name (three quarters: 3/4)',
  NAME_TAGS,
  4,
  (_k, r) => rollName(r),
  (_k, [n, t, slot, salt]) => {
    if (!nameOk(n, t, slot, salt)) return null;
    const right = frac(t, n);
    const word = WORD_NAMES[right];
    const made = pick({ parts: [word, '=', '?'], spoken: `${word}. Which fraction is it?`, fact: `${word} is ${right}` }, right, slips(n, t), { slot, salt });
    return tap(made, { prompt: 'Which fraction is it?' });
  },
);

// ---------------------------------------------------------------- fraction-compare-small

/** The five fractions asked about, smallest first: [top, bottom]. */
const POOL: [number, number][] = [[1, 4], [1, 3], [1, 2], [2, 3], [3, 4]];
const value = (i: number) => POOL[i][0] / POOL[i][1];

/** The four of the five that are shown, and the slip for each wrong one. */
const unit = oneKey(
  'fcmp2:unit',
  'Biggest or smallest of four fractions (1/2, 1/3, 1/4, 3/4)',
  CMP_TAGS,
  4,
  (_k, r) => {
    for (;;) {
      const params = [int(r, 0, 4), int(r, 0, 1), ...rollPick(r)];
      if (unitOk(params[0], params[1])) return params;
    }
  },
  (_k, [out, small, slot, salt]) => {
    if (!unitOk(out, small) || !goodPick(slot, salt)) return null;
    const shown = [0, 1, 2, 3, 4].filter((i) => i !== out);
    const ranked = [...shown].sort((a, b) => value(a) - value(b));
    const target = small === 1 ? ranked[0] : ranked[3];
    const opposite = small === 1 ? ranked[3] : ranked[0];
    const label = (i: number) => frac(POOL[i][0], POOL[i][1]);
    const word = small === 1 ? 'smallest' : 'biggest';
    const named: Record<string, string> = {};
    for (const i of shown) {
      if (i === target) continue;
      const bigBottom = small === 1 ? POOL[i][1] < POOL[target][1] : POOL[i][1] > POOL[target][1];
      const why =
        i === opposite ? `picked the ${small === 1 ? 'biggest' : 'smallest'} instead (${label(i)})`
        : bigBottom ? `thought a ${small === 1 ? 'smaller' : 'bigger'} bottom number makes the ${word} fraction (${label(i)})`
        : `only looked at the top number of ${label(i)}`;
      named[why] = label(i);
    }
    const made = pick({ parts: [small === 1 ? 'Smallest' : 'Biggest', '=', '?'], spoken: `Which of these fractions is the ${word}?`, fact: `${label(target)} is the ${word}` }, label(target), named, { slot, salt });
    return tap(made, { prompt: `Which fraction is the ${word}?` });
  },
);

/** One of the five is left out; asking for the biggest never has both 2/3 and 3/4 (too close for Year 2). */
function unitOk(out: number, small: number) {
  return isInt(out, 0, 4) && isInt(small, 0, 1) && (small === 1 || out === 3 || out === 4);
}

const SAME: Record<number, { ask: string; right: string; named: Record<string, string> }> = {
  0: {
    ask: '1/2',
    right: '2/4',
    named: { 'matched the top number only': '1/4', 'matched the bottom number only': '3/4', 'matched the 2 on the top': '2/3', 'thought a third is the same as a half': '1/3' },
  },
  1: {
    ask: '2/4',
    right: '1/2',
    named: { 'matched the bottom number only': '3/4', 'matched the top number only': '2/3', 'saw the 4 and took a quarter': '1/4', 'thought a third is the same as a half': '1/3' },
  },
};
const same = oneKey(
  'fcmp2:same',
  'Which fraction is the same as a half (1/2 is the same as 2/4)',
  CMP_TAGS,
  3,
  (_k, r) => [int(r, 0, 1), ...rollPick(r)],
  (_k, [dir, slot, salt]) => {
    if (!isInt(dir, 0, 1) || !goodPick(slot, salt)) return null;
    const { ask, right, named } = SAME[dir];
    const made = pick({ parts: [ask, 'is the same as', '?'], spoken: `${dir === 0 ? '1 half' : '2 quarters'} is the same as which fraction?`, fact: `${ask} is the same as ${right}` }, right, named, { slot, salt });
    return tap(made, { prompt: 'Which fraction is the same?' });
  },
);

const HALF = {
  more: { rights: ['2/3', '3/4'], named: { 'thought a bigger bottom number is more (1/4)': '1/4', 'thought a bigger bottom number is more (1/3)': '1/3', 'a half is the same, not more (2/4)': '2/4' } },
  less: { rights: ['1/3', '1/4'], named: { 'went by the top number (2/3)': '2/3', 'went by the top number (3/4)': '3/4', 'a half is the same, not less (2/4)': '2/4' } },
};
const half = oneKey(
  'fcmp2:half',
  'More or less than a half (3/4 is more than 1/2)',
  CMP_TAGS,
  4,
  (_k, r) => [int(r, 0, 1), int(r, 0, 1), ...rollPick(r)],
  (_k, [less, which, slot, salt]) => {
    if (!isInt(less, 0, 1) || !isInt(which, 0, 1) || !goodPick(slot, salt)) return null;
    const set = less === 1 ? HALF.less : HALF.more;
    const right = set.rights[which];
    const word = less === 1 ? 'less' : 'more';
    const made = pick(
      { parts: [`Which is ${word} than`, '1/2', '?'], spoken: `Which fraction is ${word} than one half?`, fact: `${right} is ${word} than 1/2` },
      right,
      set.named,
      { slot, salt },
    );
    return tap(made, { prompt: `Which fraction is ${word} than a half?` });
  },
);

// ---------------------------------------------------------------- half-quarter-of

const HALF_OF = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
const QUARTER_OF = [4, 8, 12, 16, 20];
const THIRD_OF = [3, 6, 9, 12, 15, 18];

function groupFamily(key: string, label: string, name: string, bottom: number, totals: number[], word: string): Family {
  return oneKey(
    key,
    label,
    OF_TAGS,
    1,
    (_k, r) => [pickOne(r, totals)],
    (_k, [total]) => {
      if (!totals.includes(total)) return null;
      const a = total / bottom;
      const named: Named = {
        'gave the whole group': total,
        'took away the number of groups': total - bottom,
        'one too many': a + 1,
        'one too few': a - 1,
        'times, not share': total * bottom,
      };
      if (bottom === 4) named['found a half, not a quarter'] = total / 2;
      if (bottom === 3) named['found a half, not a third'] = total / 2;
      if (bottom === 2) named['found a quarter, not a half'] = total / 4;
      return withMistakes(
        { parts: [`${name} of ${total}`, '=', '?'], spoken: `${word} of ${total} equals what?`, answer: a, fact: `${name} of ${total} is ${a}` },
        named,
        { ok: (n) => n > 0 },
      );
    },
  );
}

const ofHalf = groupFamily('fof2:half', 'Half of an even number to 20 (half of 12)', 'Half', 2, HALF_OF, 'Half');
const ofQuarter = groupFamily('fof2:quarter', 'A quarter of 4, 8, 12, 16 or 20 (a quarter of 12)', 'A quarter', 4, QUARTER_OF, 'A quarter');
const ofThird = groupFamily('fof2:third', 'A third of 3 to 18 (a third of 9)', 'A third', 3, THIRD_OF, 'A third');

const PART_WORDS: Record<number, string> = { 2: 'half', 3: 'third', 4: 'quarter' };
const wholeOk = (b: number, v: number) => BOTTOMS.includes(b) && isInt(v, 1, 20) && b * v <= 20 && (b !== 3 || b * v <= 18);
const ofWhole = oneKey(
  'fof2:whole',
  'The whole from a half, third or quarter (half is 5, the whole is 10)',
  OF_TAGS,
  2,
  (_k, r) => {
    for (;;) {
      const b = pickOne(r, BOTTOMS);
      const v = int(r, 1, Math.floor(20 / b));
      if (wholeOk(b, v)) return [b, v];
    }
  },
  (_k, [b, v]) => {
    if (!wholeOk(b, v)) return null;
    const w = b * v;
    const word = PART_WORDS[b];
    const a = b === 4 ? 'A quarter' : `A ${word}`;
    return withMistakes(
      { parts: [`${a} is ${v}`, 'so the whole is', '?'], prompt: 'What is the whole?', spoken: `${a} is ${v}. What is the whole?`, answer: w, fact: `${a} is ${v}, so the whole is ${w}` },
      {
        'added the number of parts': v + b,
        'gave the part': v,
        'one group too many': w + v,
        'one group too few': w - v,
        'doubled it': v * 2,
        'one too many': w + 1,
        'one too few': w - 1,
        'used one more part': v * (b + 1),
      },
      { ok: (n) => n > 0 },
    );
  },
);

// ---------------------------------------------------------------- shape-names-y2

type Slip = [string, string];
/** [name, picture, [wrong name, why]...]: the neighbours a 6-year-old mixes it up with. */
const FLAT: { name: string; figure: Figure; slips: Slip[] }[] = [
  { name: 'pentagon', figure: { kind: 'shape', name: 'pentagon' }, slips: [['hexagon', 'counted one side too many'], ['octagon', 'mixed up pentagon with octagon'], ['square', 'thought it had four sides'], ['triangle', 'thought it had three sides']] },
  { name: 'hexagon', figure: { kind: 'shape', name: 'hexagon' }, slips: [['pentagon', 'counted one side too few'], ['octagon', 'counted two sides too many'], ['square', 'thought it had four sides'], ['circle', 'thought it was round']] },
  { name: 'octagon', figure: { kind: 'shape', name: 'octagon' }, slips: [['hexagon', 'counted two sides too few'], ['pentagon', 'mixed up octagon with pentagon'], ['circle', 'thought it was round'], ['square', 'thought it had four sides']] },
  { name: 'oval', figure: { kind: 'shape', name: 'oval' }, slips: [['circle', 'thought it was a circle'], ['semicircle', 'thought it was half a circle'], ['rectangle', 'thought a long shape is a rectangle'], ['square', 'thought it was a square']] },
  { name: 'semicircle', figure: { kind: 'shape', name: 'semicircle' }, slips: [['circle', 'thought it was a whole circle'], ['oval', 'thought a curved shape is an oval'], ['triangle', 'thought a flat bottom with a curve is a triangle'], ['rectangle', 'thought a flat bottom is a rectangle']] },
];
const SOLID: { name: string; figure: Figure; slips: Slip[] }[] = [
  { name: 'cone', figure: { kind: 'solid', name: 'cone' }, slips: [['square-based pyramid', 'thought any pointed top is a pyramid'], ['cylinder', 'thought a round flat face is a cylinder'], ['sphere', 'thought round means sphere'], ['triangle', 'named a flat shape, not a solid']] },
  { name: 'square-based pyramid', figure: { kind: 'solid', name: 'pyramid' }, slips: [['cone', 'thought any pointed top is a cone'], ['cuboid', 'thought a square bottom is a cuboid'], ['cube', 'thought a square bottom is a cube'], ['triangle', 'named a flat shape, not a solid']] },
  { name: 'cylinder', figure: { kind: 'solid', name: 'cylinder' }, slips: [['cone', 'thought a round flat face is a cone'], ['sphere', 'thought round means sphere'], ['cuboid', 'thought a tall shape is a cuboid'], ['circle', 'named a flat shape, not a solid']] },
  { name: 'cuboid', figure: { kind: 'solid', name: 'cuboid' }, slips: [['cube', 'thought a box is a cube'], ['square-based pyramid', 'mixed up cuboid with pyramid'], ['cylinder', 'thought a tall shape is a cylinder'], ['rectangle', 'named a flat shape, not a solid']] },
];

function shapeFamily(key: string, label: string, list: typeof FLAT) {
  return oneKey(
    key,
    label,
    SHAPE_TAGS,
    3,
    (_k, r) => [int(r, 0, list.length - 1), ...rollPick(r)],
    (_k, [i, slot, salt]) => {
      if (!isInt(i, 0, list.length - 1) || !goodPick(slot, salt)) return null;
      const s = list[i];
      const named: Record<string, string> = {};
      for (const [wrong, why] of s.slips) named[why] = wrong;
      const made = pick({ parts: ['This shape is called', '?'], spoken: 'What is this shape called?', fact: `The shape is called ${s.name}` }, s.name, named, { slot, salt });
      return tap(made, { prompt: 'Tap its name.', figure: s.figure });
    },
  );
}
const shapeFlat = shapeFamily('shape2:flat', 'Name a flat shape from its picture (hexagon, oval)', FLAT);
const shapeSolid = shapeFamily('shape2:solid', 'Name a solid shape from its picture (cone, cylinder)', SOLID);

// ---------------------------------------------------------------- the lot

export const Y2_FRACTION_FAMILIES: Record<string, Family> = Object.fromEntries(
  [nameShape, nameLeft, nameWord, unit, same, half, ofHalf, ofQuarter, ofThird, ofWhole, shapeFlat, shapeSolid].map((f) => [f.keys[0], f]),
);

export const Y2_FRACTION_SKILL_KEYS: Record<string, readonly string[]> = {
  'name-fractions': ['fname2:shape', 'fname2:word', 'fname2:left'],
  'fraction-compare-small': ['fcmp2:unit', 'fcmp2:same', 'fcmp2:half'],
  'half-quarter-of': ['fof2:half', 'fof2:quarter', 'fof2:third', 'fof2:whole'],
  'shape-names-y2': ['shape2:flat', 'shape2:solid'],
};

/** None of these is two-step: each is one fact or one tap. */
export const Y2_FRACTION_SLOW_KEYS: string[] = [];

export const Y2_FRACTION_LADDER: Y6Row[] = [
  { id: 'name-fractions', label: 'Halves, thirds and quarters from a picture', tiny: 'Name fractions', stage: 'fractions-decimals-percentages', after: 'time-units-y2', tags: NAME_TAGS, year: 2 },
  { id: 'fraction-compare-small', label: 'Which is bigger: halves, thirds, quarters', tiny: 'Bigger fraction', stage: 'fractions-decimals-percentages', after: 'name-fractions', tags: CMP_TAGS, year: 2 },
  { id: 'half-quarter-of', label: 'A half, third or quarter of a small group', tiny: 'Half or quarter of', stage: 'fractions-decimals-percentages', after: 'fraction-compare-small', tags: OF_TAGS, year: 2 },
  { id: 'shape-names-y2', label: 'Naming shapes', tiny: 'Name shapes', stage: 'measurement-geometry', after: 'half-quarter-of', tags: SHAPE_TAGS, year: 2 },
];
