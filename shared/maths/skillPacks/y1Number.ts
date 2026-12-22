/**
 * Year 1 ladder skills: Number (docs/plans/ladder-y1/PLAN.md). Built the way docs/plans/ladder-7-8/BUILD-SPEC.md says.
 * James, 4 Dec 2026: all ten Year 1 skills on the ladder; te reo "with really good help and numbers less than 20", equal
 * groups "with really good help". Five-year-olds: tiny numbers, one step, every question read aloud.
 *
 * Types:
 *   before-after-20     ba1:after  ba1:before  ba1:gap
 *   teens-add           teen1:add  teen1:sub  teen1:zero
 *   count-on-back-100   cnt1:on  cnt1:back  cnt1:next
 *   te-reo-20           reo1:read  reo1:say
 *   equal-groups-20     grp1:groups  grp1:share  grp1:howmany
 */
import { int, isInt, type Family } from '../banded';
import { oneKey, withMistakes } from './generatedKit';
import { goodPick, pick, rollPick } from './pickKit';
import type { Y6Row } from './y6Row';
import { groupsWords, shareWords, storyFor } from '../groupStories';

const plain = (n: number) => String(n);

// ---------------------------------------------------------------- before-after-20: the number before and after

const BA_TAGS = ['MS.Y1.NUM.OP.P3'];

const baFamilies = [
  oneKey('ba1:after', 'The number after (13 → 14)', BA_TAGS, 1, (_k, r) => [int(r, 0, 19)], (_k, [n]) => {
    if (!isInt(n, 0, 19)) return null;
    return withMistakes(
      { parts: ['After', plain(n), 'comes', '?'], prompt: 'What number comes next?', spoken: `What number comes after ${n}?`, answer: n + 1, fact: `After ${n} comes ${n + 1}` },
      { 'said the same number': n, 'gave the number before': n - 1, 'skipped a number': n + 2, 'added ten': n + 10 },
    );
  }),
  oneKey('ba1:before', 'The number before (20 → 19)', BA_TAGS, 1, (_k, r) => [int(r, 1, 20)], (_k, [n]) => {
    if (!isInt(n, 1, 20)) return null;
    return withMistakes(
      { parts: ['Before', plain(n), 'comes', '?'], prompt: 'What number comes just before?', spoken: `What number comes just before ${n}?`, answer: n - 1, fact: `Before ${n} comes ${n - 1}` },
      { 'said the same number': n, 'gave the number after': n + 1, 'skipped a number': n - 2, 'took away ten': n - 10 },
    );
  }),
  oneKey('ba1:gap', 'The missing number in a count (11, 12, ?, 14)', BA_TAGS, 1, (_k, r) => [int(r, 0, 17)], (_k, [a]) => {
    if (!isInt(a, 0, 17)) return null;
    const seq = [a, a + 1, a + 2, a + 3];
    return withMistakes(
      {
        parts: [`${a},`, `${a + 1},`, '?,', plain(a + 3)],
        prompt: 'What number is missing?',
        spoken: `${a}, ${a + 1}, blank, ${a + 3}. What number is missing?`,
        answer: a + 2,
        fact: seq.join(', '),
      },
      { 'said the number before again': a + 1, 'said the number after': a + 3, 'skipped a number': a + 4, 'counted back': a },
    );
  }),
];

// ---------------------------------------------------------------- teens-add: adding and taking away in the teens, and zero

const TEEN_TAGS = ['MS.Y1.NUM.OP.P4'];

const teenFamilies = [
  /** 14 + 3: a teen number and a small number, never past 19. */
  oneKey('teen1:add', 'A teen number add a small number (14 + 3)', TEEN_TAGS, 2, (_k, r) => {
    const t = int(r, 1, 8);
    return [t, int(r, 1, 9 - t)];
  }, (_k, [t, b]) => {
    if (!isInt(t, 1, 8) || !isInt(b, 1, 9 - t)) return null;
    const a = 10 + t;
    return withMistakes(
      { parts: [plain(a), '+', plain(b), '=', '?'], spoken: `${a} plus ${b} equals what?`, answer: a + b },
      { 'took away instead': a - b, 'forgot the ten': t + b, 'counted one too many': a + b + 1, 'counted one too few': a + b - 1, 'added to the tens': a + 10 * b },
    );
  }),
  /** 18 − 5: take from the ones, the ten stays. */
  oneKey('teen1:sub', 'A teen number take away a small number (18 − 5)', TEEN_TAGS, 2, (_k, r) => {
    const t = int(r, 2, 9);
    return [t, int(r, 1, t)];
  }, (_k, [t, b]) => {
    if (!isInt(t, 2, 9) || !isInt(b, 1, t)) return null;
    const a = 10 + t;
    return withMistakes(
      { parts: [plain(a), '−', plain(b), '=', '?'], spoken: `${a} take away ${b} equals what?`, answer: a - b },
      { 'added instead': a + b, 'forgot the ten': t - b, 'took one too many': a - b - 1, 'took one too few': a - b + 1, 'took it from the ten': a - 10 * b },
    );
  }),
  /** 16 + 0, 0 + 7, 12 − 0, 9 − 9: adding or taking 0, and taking a number from itself. */
  oneKey('teen1:zero', 'Adding and taking away 0, and n − n (16 + 0, 9 − 9)', TEEN_TAGS, 2, (_k, r) => [int(r, 2, 19), int(r, 0, 3)], (_k, [n, kind]) => {
    if (!isInt(n, 2, 19) || !isInt(kind, 0, 3)) return null;
    const parts =
      kind === 0 ? [plain(n), '+', '0', '=', '?']
      : kind === 1 ? ['0', '+', plain(n), '=', '?']
      : kind === 2 ? [plain(n), '−', '0', '=', '?']
      : [plain(n), '−', plain(n), '=', '?'];
    const words = `${parts[0]} ${parts[1] === '+' ? 'plus' : 'take away'} ${parts[2]} equals what?`;
    if (kind === 3) {
      return withMistakes({ parts, spoken: words, answer: 0 }, { 'gave the number': n, 'thought it makes 1': 1, 'added instead': 2 * n, 'took one away': n - 1 });
    }
    return withMistakes({ parts, spoken: words, answer: n }, { 'thought 0 makes it 0': 0, 'counted one on': n + 1, 'counted one back': n - 1, 'put a 0 on the end': n * 10 });
  }),
];

// ---------------------------------------------------------------- count-on-back-100: counting on and back in ones

const CNT_TAGS = ['MS.Y1.NUM.NS.P2'];
/** Half the counts cross a ten (47, 48, 49, ?), the part that trips children up. */
const crossing = (r: () => number, lo: number, hi: number) => (int(r, 0, 1) ? int(r, Math.ceil(lo / 10), Math.floor(hi / 10)) * 10 : int(r, lo, hi));

const cntFamilies = [
  /** 47, 48, 49, ? → 50. */
  oneKey('cnt1:on', 'Counting on in ones to 100 (47, 48, 49, ?)', CNT_TAGS, 1, (_k, r) => [crossing(r, 23, 100)], (_k, [ans]) => {
    if (!isInt(ans, 23, 100)) return null;
    const seq = [ans - 3, ans - 2, ans - 1];
    const named: Record<string, number> = { 'said the last number again': ans - 1, 'skipped a number': ans + 1, 'jumped ten': ans - 1 + 10, 'counted back': ans - 2 };
    if (ans % 10 === 0) named['forgot to change the ten'] = ans - 10;
    return withMistakes(
      { parts: [...seq.map((n) => `${n},`), '?'], prompt: 'What comes next?', spoken: `${seq.join(', ')}, what comes next?`, answer: ans, fact: [...seq, ans].join(', ') },
      named,
    );
  }),
  /** 63, 62, 61, ? → 60, and 61, 60, ? → 59. */
  oneKey('cnt1:back', 'Counting back in ones to 100 (63, 62, 61, ?)', CNT_TAGS, 1, (_k, r) => [int(r, 0, 1) ? int(r, 2, 9) * 10 - 1 : crossing(r, 20, 96)], (_k, [ans]) => {
    if (!isInt(ans, 19, 96)) return null;
    const seq = [ans + 3, ans + 2, ans + 1];
    const named: Record<string, number> = { 'said the last number again': ans + 1, 'skipped a number': ans - 1, 'counted up': ans + 2, 'jumped back ten': ans + 1 - 10 };
    if (ans % 10 === 9) named['forgot to change the ten'] = ans + 10;
    return withMistakes(
      { parts: [...seq.map((n) => `${n},`), '?'], prompt: 'Count back. What comes next?', spoken: `Counting back: ${seq.join(', ')}, what comes next?`, answer: ans, fact: [...seq, ans].join(', ') },
      named,
    );
  }),
  /** The number before 40 (39), the number after 79 (80). */
  oneKey('cnt1:next', 'The number before or after, to 100 (before 40)', CNT_TAGS, 2, (_k, r) => {
    const after = int(r, 0, 1);
    return [after ? crossing(r, 21, 99) - 1 : crossing(r, 21, 99), after];
  }, (_k, [n, after]) => {
    if (!isInt(n, 20, 99) || !isInt(after, 0, 1)) return null;
    const ans = after ? n + 1 : n - 1;
    const named: Record<string, number> = after
      ? { 'said the same number': n, 'gave the number before': n - 1, 'skipped a number': n + 2, 'added ten': n + 10 }
      : { 'said the same number': n, 'gave the number after': n + 1, 'skipped a number': n - 2, 'took away ten': n - 10 };
    if (!after && n % 10 === 0) named['kept the ten the same'] = n + 9;
    if (after && n % 10 === 9) named['kept the ten the same'] = n - 9;
    return withMistakes(
      {
        parts: [after ? 'After' : 'Before', plain(n), 'comes', '?'],
        prompt: after ? 'What number comes next?' : 'What number comes just before?',
        spoken: after ? `What number comes after ${n}?` : `What number comes just before ${n}?`,
        answer: ans,
        fact: `${after ? 'After' : 'Before'} ${n} comes ${ans}`,
      },
      named,
    );
  }),
];

// ---------------------------------------------------------------- te-reo-20: numbers in te reo Māori to 20

const REO_TAGS = ['MS.Y1.NUM.NS.P4'];
export const REO_ONES = ['', 'tahi', 'rua', 'toru', 'whā', 'rima', 'ono', 'whitu', 'waru', 'iwa'];
/** 1-20 in te reo: tahi … iwa, tekau, tekau mā tahi … tekau mā iwa, rua tekau. */
export function reo(n: number): string {
  if (n === 20) return 'rua tekau';
  if (n === 10) return 'tekau';
  return n < 10 ? REO_ONES[n] : `tekau mā ${REO_ONES[n - 10]}`;
}

const reoFamilies = [
  /** "tekau mā toru = ?" → 13. */
  oneKey('reo1:read', 'A te reo number as a numeral (tekau mā toru)', REO_TAGS, 1, (_k, r) => [int(r, 0, 2) ? int(r, 11, 20) : int(r, 1, 10)], (_k, [n]) => {
    if (!isInt(n, 1, 20)) return null;
    const named: Record<string, number> = { 'one too many': n + 1, 'one too few': n - 1 };
    if (n > 10 && n < 20) Object.assign(named, { 'forgot the tekau': n - 10, 'read tekau as twenty': n + 10 });
    else if (n === 20) Object.assign(named, { 'read rua tekau as 12': 12, 'read it as 2': 2 });
    else if (n === 10) Object.assign(named, { 'read tekau as 1': 1, 'read tekau as 20': 20 });
    else Object.assign(named, { 'thought it was tekau mā': n + 10, 'mixed it up with the next one': n + 2 });
    return withMistakes(
      { parts: [reo(n), '=', '?'], prompt: 'What number is this in te reo?', spoken: `${reo(n)}. What number is that?`, answer: n, fact: `${reo(n)} is ${n}` },
      named,
    );
  }),
  /** "13 in te reo is ?": tap tekau mā toru. */
  oneKey('reo1:say', 'A number in te reo (13 → tekau mā toru)', REO_TAGS, 3, (_k, r) => [int(r, 0, 2) ? int(r, 11, 19) : int(r, 2, 9), ...rollPick(r)], (_k, [n, slot, salt]) => {
    if (!isInt(n, 2, 19) || n === 10 || !goodPick(slot, salt)) return null;
    const named: Record<string, string> =
      n > 10
        ? { 'forgot the tekau': reo(n - 10), 'one too many': reo(n + 1), 'one too few': reo(n - 1), 'said twenty-something': `rua tekau mā ${REO_ONES[n - 10]}` }
        : { 'one too many': reo(n + 1), 'one too few': reo(n - 1), 'added tekau': reo(n + 10) };
    const made = pick({ parts: [plain(n), 'in te reo is', '?'], spoken: `How do you say ${n} in te reo?`, fact: `${n} in te reo is ${reo(n)}` }, reo(n), named, { slot, salt });
    return made && { ...made, prompt: 'Say it in te reo Māori' };
  }),
];

// ---------------------------------------------------------------- equal-groups-20: equal groups and sharing

const GRP_TAGS = ['MS.Y1.NUM.OP.P8'];
const goodGroups = (g: number, s: number) => isInt(g, 2, 5) && isInt(s, 2, 5) && g * s <= 20;
const rollGroups = (_k: string, r: () => number) => {
  for (;;) {
    const g = int(r, 2, 5), s = int(r, 2, 5);
    if (goodGroups(g, s)) return [g, s];
  }
};

const grpFamilies = [
  /** "3 plates with 2 cakes in each. Cakes altogether: ?" with the cakes drawn on their plates (a story, James 5 Dec 2026). */
  oneKey('grp1:groups', 'Equal groups (3 plates with 2 cakes in each)', GRP_TAGS, 2, rollGroups, (_k, [g, s]) => {
    if (!goodGroups(g, s)) return null;
    const st = storyFor(g, s);
    const words = groupsWords(g, s, st);
    const things = `${st.things[0].toUpperCase()}${st.things.slice(1)}`;
    return withMistakes(
      { parts: [`${words}.`, `${things} altogether:`, '?'], prompt: 'How many altogether?', spoken: `${words}. How many ${st.things} altogether?`, answer: g * s, fact: `${words} make ${g * s} ${st.things}` },
      { 'added the two numbers': g + s, 'counted one group': s, 'one group too many': (g + 1) * s, 'one group too few': (g - 1) * s },
    );
  }),
  /** "Share 12 cakes between 2 plates. Each plate gets ?": how many each. */
  oneKey('grp1:share', 'Sharing equally (share 12 cakes between 2 plates)', GRP_TAGS, 2, rollGroups, (_k, [g, s]) => {
    if (!goodGroups(g, s)) return null;
    const total = g * s;
    const st = storyFor(g, s);
    const words = shareWords(total, g, st);
    return withMistakes(
      { parts: [`${words}.`, `Each ${st.holder} gets`, '?'], prompt: 'How many does each one get?', spoken: `${words}. How many does each ${st.holder} get?`, answer: s, fact: `${total} ${st.things} shared between ${g} ${st.holders} is ${s} on each` },
      { 'gave how many there are': total, 'took away instead': total - g, 'gave the number to share between': g, 'one too many each': s + 1, 'one too few each': s - 1 },
    );
  }),
  /** "How many 2s in 10?" with twos, fives and tens. */
  oneKey('grp1:howmany', 'How many groups (how many 2s in 10?)', GRP_TAGS, 2, (_k, r) => {
    const step = [2, 5, 10][int(r, 0, 2)];
    return [step, int(r, 2, Math.floor(20 / step))];
  }, (_k, [step, k]) => {
    if (![2, 5, 10].includes(step) || !isInt(k, 2, Math.floor(20 / step))) return null;
    const total = step * k;
    return withMistakes(
      { parts: [`How many ${step}s in ${total}`, '=', '?'], prompt: 'How many groups?', spoken: `How many ${step}s are in ${total}?`, answer: k, fact: `There are ${k} ${step}s in ${total}` },
      { 'gave the total': total, 'gave the group size': step, 'counted one too many': k + 1, 'counted one too few': k - 1, 'took away instead': total - step },
    );
  }),
];

// ---------------------------------------------------------------- exports

export const Y1_NUMBER_FAMILIES: Record<string, Family> = Object.fromEntries(
  [...baFamilies, ...teenFamilies, ...cntFamilies, ...reoFamilies, ...grpFamilies].map((f) => [f.keys[0], f]),
);

export const Y1_NUMBER_SKILL_KEYS: Record<string, readonly string[]> = {
  'before-after-20': ['ba1:after', 'ba1:before', 'ba1:gap'],
  'teens-add': ['teen1:add', 'teen1:sub', 'teen1:zero'],
  'count-on-back-100': ['cnt1:on', 'cnt1:back', 'cnt1:next'],
  'te-reo-20': ['reo1:read', 'reo1:say'],
  'equal-groups-20': ['grp1:groups', 'grp1:share', 'grp1:howmany'],
};

export const Y1_NUMBER_SLOW_KEYS: string[] = [];

export const Y1_NUMBER_LADDER: Y6Row[] = [
  { id: 'before-after-20', label: 'The number before and after (to 20)', tiny: 'Before and after', stage: 'early-facts', after: 'facts-5', tags: BA_TAGS, year: 1 },
  { id: 'teens-add', label: 'Adding and taking away in the teens, and zero', tiny: 'Teens + and −', stage: 'early-facts', after: 'ten-and', tags: TEEN_TAGS, year: 1 },
  { id: 'count-on-back-100', label: 'Counting on and back in ones to 100', tiny: 'Count on to 100', stage: 'early-facts', after: 'teens-add', tags: CNT_TAGS, year: 1 },
  { id: 'te-reo-20', label: 'Numbers in te reo to 20', tiny: 'Te reo numbers', stage: 'early-facts', after: 'count-on-back-100', tags: REO_TAGS, year: 1 },
  { id: 'equal-groups-20', label: 'Equal groups and sharing to 20', tiny: 'Equal groups', stage: 'early-facts', after: 'skip-2', tags: GRP_TAGS, year: 1 },
];
