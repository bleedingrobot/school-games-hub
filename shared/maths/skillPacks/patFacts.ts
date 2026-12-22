/**
 * PAT Maths gap skills (patFacts), docs/plans/ladder-pat/PLAN.md. James's picks 5 Dec 2026 NZ. Built the way
 * docs/plans/ladder-7-8/BUILD-SPEC.md says: fluency only, one typed number or one tap of four, easy tidy numbers.
 * These close gaps found in a real PAT Maths test; every question here uses its own numbers and contexts.
 *
 * Types:
 *   groups-sentence   grps:times  grps:add
 *   pattern-steps     pats:next  pats:three  pats:gap
 *   balance-sides     bal4:right  bal4:ten  bal4:undo
 *   multiples         mult4:in  mult4:not
 *   derived-facts     derv:double  derv:more  derv:less
 *   hundred-frame     hfr:block  hfr:tens
 */
import { int, isInt, type Family } from '../banded';
import { oneKey, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';
import { GROUP_STORIES, groupsWords } from '../groupStories';

const pickFrom = <T>(r: () => number, list: readonly T[]): T => list[int(r, 0, list.length - 1)];

// ---------------------------------------------------------------- groups-sentence: which number sentence matches the groups

const GRP_TAGS = ['MS.Y3.NUM.OP.P6'];
/** The times stories are GROUP_STORIES 0-3 (plates of cakes …), the adding ones 4-7 (rows of chairs …). */
const timesStory = (noun: number) => GROUP_STORIES[noun];
const addStory = (noun: number) => GROUP_STORIES[4 + noun];

/** 2 to 5 groups of 2 to 10, never the same number twice (3 × 3 would be a right answer in disguise). */
const goodGroups = (g: number, s: number, noun: number) => isInt(g, 2, 5) && isInt(s, 2, 10) && g !== s && isInt(noun, 0, 3);
const rollGroups = (_k: string, r: () => number) => {
  for (;;) {
    const g = int(r, 2, 5);
    const s = int(r, 2, 10);
    if (g !== s) return [g, s, int(r, 0, 3), ...rollPick(r)];
  }
};
/** Adding sentences stay short enough for one line on a phone: 2 to 4 groups of 2 to 9 (James, 5 Dec 2026). */
const goodAddGroups = (g: number, s: number, noun: number) => isInt(g, 2, 4) && isInt(s, 2, 9) && g !== s && isInt(noun, 0, 3);
const rollAddGroups = (_k: string, r: () => number) => {
  for (;;) {
    const g = int(r, 2, 4);
    const s = int(r, 2, 9);
    if (g !== s) return [g, s, int(r, 0, 3), ...rollPick(r)];
  }
};
/**
 * "5 trays with 4 cookies in each. All the cookies: ?": a story, so the numbers are things (James, 5 Dec 2026: "4 runs of 6
 * what? Questions like this need context").
 */
const storyParts = (words: string, things: string) => [`${words}.`, `All the ${things}:`, '?'];
/** "5 + 5 + 5" is the number 5 written `copies` times. */
const copies = (n: number, count: number) => Array.from({ length: count }, () => String(n)).join(' + ');
/** The value of "3 × 6" or "5 + 5 + 5", for keeping out a wrong choice that really adds up the same. */
function valueOf(label: string): number {
  const times = /^(\d+) × (\d+)$/.exec(label);
  return times ? Number(times[1]) * Number(times[2]) : label.split(' + ').reduce((a, n) => a + Number(n), 0);
}
const onlyDifferent = (total: number, named: Record<string, string>) => Object.fromEntries(Object.entries(named).filter(([, l]) => l.length <= 40 && valueOf(l) !== total));

const grpFamilies = [
  oneKey('grps:times', 'Equal groups as a times sentence (3 plates of 6: 3 × 6)', GRP_TAGS, 5, rollGroups, (_k, [g, s, noun, slot, salt]) => {
    if (!goodGroups(g, s, noun) || !goodPick(slot, salt)) return null;
    const st = timesStory(noun);
    const words = groupsWords(g, s, st);
    const right = `${g} × ${s}`;
    const named = onlyDifferent(g * s, {
      'added the two numbers': `${g} + ${s}`,
      'used the number of groups twice': `${g} × ${g}`,
      'used the size of a group twice': `${s} × ${s}`,
      'added the size of a group to itself': `${s} + ${s}`,
    });
    const made = pick({ parts: storyParts(words, st.things), spoken: `${words}. Which number sentence matches?`, fact: `${words} is ${right}` }, right, named, { slot, salt });
    return made ? { ...made, prompt: 'Which number sentence matches?' } : null;
  }),
  oneKey('grps:add', 'Equal groups as an adding sentence (4 rows of 5: 5 + 5 + 5 + 5)', GRP_TAGS, 5, rollAddGroups, (_k, [g, s, noun, slot, salt]) => {
    if (!goodAddGroups(g, s, noun) || !goodPick(slot, salt)) return null;
    const st = addStory(noun);
    const words = groupsWords(g, s, st);
    const right = copies(s, g);
    const named: Record<string, string> = {
      'added the two numbers': `${g} + ${s}`,
      'used the number of groups as the size': copies(g, g),
    };
    if (g <= 3) named['one group too many'] = copies(s, g + 1);
    if (g >= 3) named['one group too few'] = copies(s, g - 1);
    if (s <= 4) named['used the size of a group as the number of groups'] = copies(s, s);
    const made = pick({ parts: storyParts(words, st.things), spoken: `${words}. Which number sentence matches?`, fact: `${words} is ${right}` }, right, onlyDifferent(g * s, named), { slot, salt });
    return made ? { ...made, prompt: 'Which number sentence matches?' } : null;
  }),
];

// ---------------------------------------------------------------- pattern-steps: number patterns in 3s, 4s and 5s

const PATS_TAGS = ['MS.Y4.ALG.ER.P3'];
const STEPS = [3, 4, 5];
const seqOf = (start: number, step: number, dir: number, count: number) => Array.from({ length: count }, (_, i) => start + (dir === 0 ? i : -i) * step);
const commas = (nums: number[]) => nums.map((n) => `${n},`);
const seqSpoken = (shown: (number | string)[]) => shown.join(', ');

/** Four numbers shown going up (a to 100 at most, five steps in all) or down (never below 0). */
const patOk = (start: number, step: number, dir: number, count: number) => {
  if (!STEPS.includes(step) || !isInt(dir, 0, 1) || !isInt(start, 0, 100)) return false;
  const last = start + (dir === 0 ? 1 : -1) * (count - 1) * step;
  return isInt(last, 0, 100) && (dir === 1 || start >= 1);
};
const rollPat = (count: number, extra: (r: () => number) => number[] = () => []) => (_k: string, r: () => number) => {
  for (;;) {
    const start = int(r, 1, 100);
    const step = pickFrom(r, STEPS);
    const dir = int(r, 0, 1);
    if (patOk(start, step, dir, count)) return [start, step, dir, ...extra(r)];
  }
};

const patFamilies = [
  oneKey('pats:next', 'The next number in a pattern of 3s, 4s or 5s (5, 9, 13, 17, ?)', PATS_TAGS, 3, rollPat(5), (_k, [start, step, dir]) => {
    if (!patOk(start, step, dir, 5)) return null;
    const sign = dir === 0 ? 1 : -1;
    const seq = seqOf(start, step, dir, 5);
    const last = seq[3];
    return withMistakes(
      { parts: [...commas(seq.slice(0, 4)), '?'], prompt: 'What comes next in the pattern?', spoken: `${seqSpoken(seq.slice(0, 4))}. What comes next in the pattern?`, answer: seq[4], fact: seq.join(', ') },
      {
        'repeated the last number': last,
        'counted on by 1': last + sign,
        'jumped one too big': last + sign * (step + 1),
        'jumped one too small': last + sign * (step - 1),
        'went the wrong way': last - sign * step,
        'jumped twice': last + 2 * sign * step,
      },
    );
  }),
  oneKey('pats:three', 'Tap the next three numbers in a pattern (2, 5, 8, 11: 14, 17, 20)', PATS_TAGS, 5, rollPat(7, rollPick), (_k, [start, step, dir, slot, salt]) => {
    if (!patOk(start, step, dir, 7) || !goodPick(slot, salt)) return null;
    const sign = dir === 0 ? 1 : -1;
    const seq = seqOf(start, step, dir, 7);
    const last = seq[3];
    const three = (jump: number, from = last) => [1, 2, 3].map((k) => from + sign * jump * k);
    const label = (nums: number[]) => (nums.some((n) => n < 0 || n > 100) ? null : nums.join(', '));
    const named: Record<string, string> = {};
    const add = (name: string, nums: number[]) => {
      const l = label(nums);
      if (l) named[name] = l;
    };
    add('counted on by 1', three(1));
    add('jumped one too big', three(step + 1));
    add('jumped one too small', three(step - 1));
    add('started with the last number again', [last, last + sign * step, last + 2 * sign * step]);
    add('went the wrong way', three(-step));
    const right = seq.slice(4).join(', ');
    const made = pick(
      { parts: [seq.slice(0, 4).join(', '), 'then', '?'], spoken: `${seqSpoken(seq.slice(0, 4))}. Which are the next three numbers?`, fact: `${seq.slice(0, 4).join(', ')}, then ${right}` },
      right,
      named,
      { slot, salt },
    );
    return made ? { ...made, prompt: 'Tap the next three numbers.' } : null;
  }),
  oneKey(
    'pats:gap',
    'The missing number in a pattern of 3s, 4s or 5s (10, 14, ?, 22)',
    PATS_TAGS,
    4,
    rollPat(4, (r) => [int(r, 1, 2)]),
    (_k, [start, step, dir, gap]) => {
      if (!patOk(start, step, dir, 4) || !isInt(gap, 1, 2)) return null;
      const sign = dir === 0 ? 1 : -1;
      const seq = seqOf(start, step, dir, 4);
      const parts = seq.map((n, i) => (i === gap ? '?,' : i === 3 ? String(n) : `${n},`));
      return withMistakes(
        {
          parts,
          prompt: 'Which number is missing from the pattern?',
          spoken: `${seq.map((n, i) => (i === gap ? 'blank' : String(n))).join(', ')}. Which number is missing from the pattern?`,
          answer: seq[gap],
          fact: seq.join(', '),
        },
        {
          'repeated the number before': seq[gap - 1],
          'gave the number after': seq[gap + 1],
          'counted on by 1': seq[gap - 1] + sign,
          'jumped one too big': seq[gap - 1] + sign * (step + 1),
          'jumped one too small': seq[gap - 1] + sign * (step - 1),
          'gave the jump': step,
        },
      );
    },
  ),
];

// ---------------------------------------------------------------- balance-sides: making both sides equal

const BAL_TAGS = ['MS.Y4.ALG.ER.P1'];
const BALANCE_PROMPT = 'Make both sides equal.';
const goodRight = (a: number, b: number, c: number, flip: number) => isInt(a, 2, 10) && isInt(b, 2, 10) && isInt(c, 2, 9) && c !== a && c !== b && a + b <= 20 && a + b > c && isInt(flip, 0, 1);
const goodTen = (a: number, b: number) => isInt(a, 2, 9) && isInt(b, 2, 9) && isInt(a + b, 11, 19);
const UNDO_TOTALS = [20, 30, 40, 50, 60, 70, 80, 90];
const goodUndo = (a: number, t: number, kind: number) => isInt(a, 2, 9) && UNDO_TOTALS.includes(t) && isInt(kind, 0, 2);

const balFamilies = [
  oneKey(
    'bal4:right',
    'Both sides equal, a missing number on the right (4 + 6 = ? + 3)',
    BAL_TAGS,
    4,
    (_k, r) => {
      for (;;) {
        const p = [int(r, 2, 10), int(r, 2, 10), int(r, 2, 9), int(r, 0, 1)];
        if (goodRight(p[0], p[1], p[2], p[3])) return p;
      }
    },
    (_k, [a, b, c, flip]) => {
      if (!goodRight(a, b, c, flip)) return null;
      const answer = a + b - c;
      return withMistakes(
        {
          parts: flip ? [String(a), '+', String(b), '=', String(c), '+', '?'] : [String(a), '+', String(b), '=', '?', '+', String(c)],
          prompt: BALANCE_PROMPT,
          spoken: flip ? `${a} plus ${b} equals ${c} plus what? Make both sides equal.` : `${a} plus ${b} equals what plus ${c}? Make both sides equal.`,
          answer,
          fact: `${a} + ${b} = ${a + b}, and ${answer} + ${c} = ${a + b}`,
        },
        { 'gave the total of the left side': a + b, 'added the number on the right as well': a + b + c, 'gave the number on the right': c, 'took it from the first number only': a - c, 'one too many': answer + 1, 'one too few': answer - 1 },
      );
    },
  ),
  oneKey('bal4:ten', 'Both sides equal, 10 and a missing number (9 + 5 = 10 + ?)', BAL_TAGS, 2, (_k, r) => {
    for (;;) {
      const a = int(r, 2, 9);
      const b = int(r, 2, 9);
      if (goodTen(a, b)) return [a, b];
    }
  }, (_k, [a, b]) => {
    if (!goodTen(a, b)) return null;
    const answer = a + b - 10;
    return withMistakes(
      { parts: [String(a), '+', String(b), '=', '10', '+', '?'], prompt: BALANCE_PROMPT, spoken: `${a} plus ${b} equals 10 plus what? Make both sides equal.`, answer, fact: `${a} + ${b} = ${a + b}, and 10 + ${answer} = ${a + b}` },
      { 'gave the total of the left side': a + b, 'added the 10 on as well': a + b + 10, 'gave the first number': a, 'gave the second number': b, 'one too many': answer + 1, 'one too few': answer - 1 },
    );
  }),
  oneKey('bal4:undo', 'Which sum finds the missing number (8 + ? = 30: ? = 30 − 8)', BAL_TAGS, 5, (_k, r) => {
    for (;;) {
      const p = [int(r, 2, 9), pickFrom(r, UNDO_TOTALS), int(r, 0, 2), ...rollPick(r)];
      if (goodUndo(p[0], p[1], p[2])) return p;
    }
  }, (_k, [a, t, kind, slot, salt]) => {
    if (!goodUndo(a, t, kind) || !goodPick(slot, salt)) return null;
    const parts = kind === 0 ? [String(a), '+', '?', '=', String(t)] : kind === 1 ? ['?', '+', String(a), '=', String(t)] : ['?', '−', String(a), '=', String(t)];
    const right = kind === 2 ? `? = ${t} + ${a}` : `? = ${t} − ${a}`;
    const said = kind === 0 ? `${a} plus what equals ${t}?` : kind === 1 ? `What plus ${a} equals ${t}?` : `What take away ${a} equals ${t}?`;
    const named: Record<string, string> = {
      [kind === 2 ? 'took away instead of adding' : 'added instead of taking away']: kind === 2 ? `? = ${t} − ${a}` : `? = ${t} + ${a}`,
      'took the big number from the small one': `? = ${a} − ${t}`,
      'divided instead': `? = ${t} ÷ ${a}`,
      'multiplied instead': `? = ${t} × ${a}`,
    };
    const made = pick({ parts, spoken: `${said} Which sum finds the missing number?`, fact: `Undo it: ${right}` }, right, named, { slot, salt });
    return made ? { ...made, prompt: 'Which one finds the missing number?' } : null;
  }),
];

// ---------------------------------------------------------------- multiples: is it in the times table?

const MULT_TAGS = ['MS.Y4.NUM.OP.P2'];
const TABLES = [3, 4, 6, 7, 8, 9];
const goodIn = (n: number, k: number) => TABLES.includes(n) && isInt(k, 2, 10);
const goodNot = (n: number, k: number, d: number) => TABLES.includes(n) && isInt(k, 3, 8) && [-2, -1, 1, 2].includes(d);

const multFamilies = [
  oneKey('mult4:in', 'Which number is in the times table (in the 6 times table: 42)', MULT_TAGS, 4, (_k, r) => [pickFrom(r, TABLES), int(r, 2, 10), ...rollPick(r)], (_k, [n, k, slot, salt]) => {
    if (!goodIn(n, k) || !goodPick(slot, salt)) return null;
    const m = n * k;
    // Every slip sits next to a multiple, one or two away: never a multiple itself (two away is never n for n of 3 or more).
    const near = [m + 1, m - 1, n * (k + 1) - 2, n * (k - 1) + 2, m + 2, m - 2, n * (k + 1) - 1, n * (k - 1) + 1];
    const named = Object.fromEntries(near.filter((v) => v > 0 && v <= n * 10 + 2).map((v) => [`${v} is next to a multiple of ${n}`, String(v)]));
    const made = pick({ parts: [`In the ${n} times table:`, '?'], spoken: `Which number is in the ${n} times table?`, fact: `${m} is in the ${n} times table` }, String(m), named, { slot, salt });
    return made ? { ...made, prompt: `Which is in the ${n} times table?` } : null;
  }),
  oneKey('mult4:not', 'Which number is NOT in the times table (not in the 4 times table: 18)', MULT_TAGS, 5, (_k, r) => [pickFrom(r, TABLES), int(r, 3, 8), pickFrom(r, [-2, -1, 1, 2]), ...rollPick(r)], (_k, [n, k, d, slot, salt]) => {
    if (!goodNot(n, k, d) || !goodPick(slot, salt)) return null;
    const odd = n * k + d;
    const named = Object.fromEntries([n * (k - 1), n * (k + 1), n * k, n * (k + 2), n * (k - 2)].map((v) => [`${v} is in the ${n} times table`, String(v)]));
    const made = pick({ parts: [`Not in the ${n} times table:`, '?'], spoken: `Which number is not in the ${n} times table?`, fact: `${odd} is not in the ${n} times table` }, String(odd), named, { slot, salt });
    return made ? { ...made, prompt: `Which is NOT in the ${n} times table?` } : null;
  }),
];

// ---------------------------------------------------------------- derived-facts: using a fact you know

const DERV_TAGS = ['MS.Y5.NUM.OP.P3'];
const knownFact = (a: number, b: number) => `You know ${a} × ${b} = ${a * b}.`;
const knownSpoken = (a: number, b: number) => `You know ${a} times ${b} equals ${a * b}.`;
const LESS_B = [4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 30, 40, 50];
const goodDouble = (a: number, b: number) => isInt(a, 2, 6) && isInt(b, 3, 12);
const goodMore = (a: number, b: number) => isInt(a, 2, 10) && isInt(b, 3, 11);
const goodLess = (a: number, b: number) => isInt(a, 2, 9) && LESS_B.includes(b);

const dervFamilies = [
  oneKey('derv:double', 'Double a fact you know (3 × 12 = 36, so 6 × 12 = ?)', DERV_TAGS, 2, (_k, r) => [int(r, 2, 6), int(r, 3, 12)], (_k, [a, b]) => {
    if (!goodDouble(a, b)) return null;
    const p = a * b;
    return withMistakes(
      {
        parts: [`${2 * a} × ${b}`, '=', '?'],
        prompt: knownFact(a, b),
        spoken: `${knownSpoken(a, b)} What does ${2 * a} times ${b} equal?`,
        answer: 2 * p,
        fact: `${2 * a} × ${b} = 2 × ${p} = ${2 * p}`,
      },
      { 'gave the fact you know': p, 'doubled both numbers': 4 * p, 'tripled it': 3 * p, 'added the first number': p + a, 'added the other number': p + b, 'doubled but a ten out': 2 * p + 10 },
    );
  }),
  oneKey('derv:more', 'One more group (5 × 8 = 40, so 5 × 9 = ?)', DERV_TAGS, 2, (_k, r) => [int(r, 2, 10), int(r, 3, 11)], (_k, [a, b]) => {
    if (!goodMore(a, b)) return null;
    const p = a * b;
    return withMistakes(
      {
        parts: [`${a} × ${b + 1}`, '=', '?'],
        prompt: knownFact(a, b),
        spoken: `${knownSpoken(a, b)} What does ${a} times ${b + 1} equal?`,
        answer: p + a,
        fact: `${a} × ${b + 1} = ${p} + ${a} = ${p + a}`,
      },
      { 'gave the fact you know': p, 'added 1': p + 1, 'added the other number': p + b, 'added two groups': p + 2 * a, 'took a group away': p - a },
    );
  }),
  oneKey('derv:less', 'One less group (7 × 40 = 280, so 7 × 39 = ?)', DERV_TAGS, 2, (_k, r) => [int(r, 2, 9), pickFrom(r, LESS_B)], (_k, [a, b]) => {
    if (!goodLess(a, b)) return null;
    const p = a * b;
    return withMistakes(
      {
        parts: [`${a} × ${b - 1}`, '=', '?'],
        prompt: knownFact(a, b),
        spoken: `${knownSpoken(a, b)} What does ${a} times ${b - 1} equal?`,
        answer: p - a,
        fact: `${a} × ${b - 1} = ${p} − ${a} = ${p - a}`,
      },
      { 'gave the fact you know': p, 'took away 1': p - 1, 'took away the other number': p - b, 'took away two groups': p - 2 * a, 'added a group': p + a },
    );
  }),
];

// ---------------------------------------------------------------- hundred-frame: how many are covered

const HFR_TAGS = ['MS.Y5.NUM.OP.P2'];
const goodBlock = (a: number, b: number) => isInt(a, 2, 9) && isInt(b, 2, 9);
const goodTens = (n: number) => isInt(n, 1, 9);
const FRAME = 'How many beads are covered?';

const hfrFamilies = [
  oneKey('hfr:block', 'Hundred frame with a block showing (4 by 6 showing: 76 covered)', HFR_TAGS, 2, (_k, r) => [int(r, 2, 9), int(r, 2, 9)], (_k, [a, b]) => {
    if (!goodBlock(a, b)) return null;
    const n = a * b;
    const answer = 100 - n;
    return withMistakes(
      {
        parts: [`100 beads, ${a} by ${b} showing`, '=', '?'],
        prompt: FRAME,
        spoken: `A frame of 100 beads. A ${a} by ${b} block is showing. ${FRAME}`,
        answer,
        fact: `${a} × ${b} = ${n} showing, so 100 − ${n} = ${answer} covered`,
      },
      { 'gave how many are showing': n, 'added the two numbers to take away': 100 - (a + b), 'added instead of taking away': 100 + n, 'a ten out': answer + 10, 'a ten out the other way': answer - 10, 'one out': answer + 1 },
    );
  }),
  oneKey('hfr:tens', 'Hundred frame with tens showing (30 showing: 70 covered)', HFR_TAGS, 1, (_k, r) => [int(r, 1, 9)], (_k, [t]) => {
    if (!goodTens(t)) return null;
    const n = t * 10;
    const answer = 100 - n;
    return withMistakes(
      { parts: [`100 beads, ${n} showing`, '=', '?'], prompt: FRAME, spoken: `A frame of 100 beads. ${n} are showing. ${FRAME}`, answer, fact: `100 − ${n} = ${answer} covered` },
      { 'gave how many are showing': n, 'added instead of taking away': 100 + n, 'a ten out': answer + 10, 'a ten out the other way': answer - 10, 'gave the tens only': 10 - t },
    );
  }),
];

// ---------------------------------------------------------------- the lot

export const PAT_FACTS_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...grpFamilies, ...patFamilies, ...balFamilies, ...multFamilies, ...dervFamilies, ...hfrFamilies].map((f) => [f.keys[0], f]),
);

export const PAT_FACTS_SKILL_KEYS: Record<string, readonly string[]> = {
  'groups-sentence': ['grps:times', 'grps:add'],
  'pattern-steps': ['pats:next', 'pats:three', 'pats:gap'],
  'balance-sides': ['bal4:right', 'bal4:ten', 'bal4:undo'],
  multiples: ['mult4:in', 'mult4:not'],
  'derived-facts': ['derv:double', 'derv:more', 'derv:less'],
  'hundred-frame': ['hfr:block', 'hfr:tens'],
};

/** Two-step types: 12 s to count as quick. */
export const PAT_FACTS_SLOW_KEYS: string[] = ['derv:less', 'hfr:block'];

export const PAT_FACTS_LADDER: Y6Row[] = [
  { id: 'groups-sentence', label: 'Which number sentence matches the groups', tiny: 'Groups to a sum', stage: 'times-tables', after: 'tables-5', tags: GRP_TAGS, year: 3 },
  { id: 'pattern-steps', label: 'Number patterns in 3s, 4s and 5s', tiny: 'Patterns in 3s to 5s', stage: 'algebra', after: 'pattern-y3', tags: PATS_TAGS, year: 4 },
  { id: 'balance-sides', label: 'Making both sides equal', tiny: 'Both sides equal', stage: 'algebra', after: 'open-sentences', tags: BAL_TAGS, year: 4 },
  { id: 'multiples', label: 'Is it in the times table?', tiny: 'In the times table?', stage: 'times-tables', after: 'tables-9', tags: MULT_TAGS, year: 4 },
  { id: 'derived-facts', label: 'Using a fact you know', tiny: 'Use a fact you know', stage: 'times-tables', after: 'tables-12', tags: DERV_TAGS, year: 5 },
  { id: 'hundred-frame', label: 'Hundred frame: how many are covered', tiny: 'Hundred frame', stage: 'times-tables', after: 'tables-11', tags: HFR_TAGS, year: 5 },
];
