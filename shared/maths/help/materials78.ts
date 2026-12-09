/**
 * Classroom materials in Help me for Years 7-8 (Years 7-8 review, 5 Dec 2026 NZ; docs/plans/years-7-8-review/REVIEW.md).
 * Same rules as the Years 1-6 ones (materials.ts, materials456.ts): drawn inside a Help me card, with the question's own
 * numbers, and the slot asked for shows '?'.
 *
 * M1 zero pairs, M2 squares and cubes, M3 prime sieve, M4 factor rainbow and multiples, M5 tenths bars, M6 percent bar,
 * M7 algebra tiles, M8 bag and dice, M9 number cards and dot plot, M10 zoomed squares, M11 factor tree, M12 zoomed
 * rounding line, M13 clock in parts.
 */
import type { MaterialHelp } from './materials';
import { num } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion } from './types';

const card = (kind: string, title: string, steps: string[], showMe: string[]): HelpCard => ({ kind, title, steps, show: showMe });
const isInt = (n: number | null): n is number => n !== null && Number.isInteger(n);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** "−7" as −7 (the minus sign is U+2212). */
const signed = (t: string | undefined): number | null => (t === undefined ? null : num(t.replace('−', '-')));

// ---------- M1 zero pairs ----------

const counters = (n: number) => plural(Math.abs(n), n < 0 ? 'red' : 'yellow');

/** "−7 + 15 = ?", "5 + −9 = ?", "6 − −1 = ?": yellow + counters and red − counters; a + and a − make 0. */
function zeroPairs(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 5 || p[3] !== '=' || p[4] !== '?') return null;
  const a = signed(p[0]), b = signed(p[2]);
  if (!isInt(a) || !isInt(b)) return null;
  if (p[1] === '+' && Math.sign(a) * Math.sign(b) < 0) {
    const pos = Math.max(a, b), neg = -Math.min(a, b);
    if (pos + neg > 26) return null;
    const pairs = Math.min(pos, neg);
    const left = pos - neg;
    return {
      material: { kind: 'zero', pos, neg, pairs },
      card: card('zero', 'Zero pairs', [`Yellow counters are +1 and red counters are −1. ${p[0]} is ${counters(a)} and ${p[2]} is ${counters(b)}.`, `A yellow and a red make 0. There are ${plural(pairs, 'zero pair')}: take them away.`, `What is left, and is it yellow (+) or red (−)? ?`],
        [`${plural(Math.abs(left), left > 0 ? 'yellow' : 'red')} ${Math.abs(left) === 1 ? 'is' : 'are'} left.`, answerLine(left)]),
    };
  }
  if (p[1] === '+' && a < 0 && b < 0 && -(a + b) <= 20) {
    return {
      material: { kind: 'zero', pos: 0, neg: -(a + b), pairs: 0 },
      card: card('zero', 'Put the reds together', [`Red counters are −1. ${p[0]} is ${counters(a)} and ${p[2]} is ${counters(b)}.`, 'There are no yellows, so nothing makes 0. Put the reds together.', 'How many reds is that? The answer is below 0: ?'],
        [`${-a} + ${-b} = ${-(a + b)} reds.`, answerLine(a + b)]),
    };
  }
  if (p[1] === '−' && b < 0) {
    const take = -b;
    if (a >= 0) {
      if (a + 2 * take > 26) return null;
      return {
        material: { kind: 'zero', pos: a, neg: 0, pairs: 0, added: take },
        card: card('zero', 'Zero pairs', [`Yellow counters are +1 and red counters are −1. ${p[0]} is ${plural(a, 'yellow')}.`, `There are no reds to take away, so add ${plural(take, 'zero pair')} (a yellow and a red make 0, so the number stays ${p[0]}).`, `Now take away ${plural(take, 'red')}. How many yellows are there? ?`],
          [`Taking away ${plural(take, 'red')} leaves ${plural(a + take, 'yellow')}.`, answerLine(a + take)]),
      };
    }
    const neg = -a;
    if (take > neg || neg > 20) return null;
    return {
      material: { kind: 'zero', pos: 0, neg, pairs: 0, crossNeg: take },
      card: card('zero', 'Take away reds', [`Red counters are −1. ${p[0]} is ${plural(neg, 'red')}.`, `Taking away ${p[2]} takes away ${plural(take, 'red')}: cross them out.`, 'How many reds are left? ?'],
        [`${plural(neg - take, 'red')} ${neg - take === 1 ? 'is' : 'are'} left.`, answerLine(-(neg - take))]),
    };
  }
  return null;
}

// ---------- M2 squares and cubes ----------

const SUP: Record<string, 2 | 3> = { '²': 2, '³': 3 };
/** "6² = ?", "7 × 10³ = ?", "6² − 7 = ?": a square of dots, a cube of cubes, or a Base 10 flat or big cube. */
function powers(q: HelpQuestion): MaterialHelp | null {
  const t = q.parts.find((x) => /^\d+[²³]$/.test(x));
  if (!t || q.parts.filter((x) => /[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(x)).length !== 1) return null;
  const base = Number(t.slice(0, -1));
  const exp = SUP[t.slice(-1)];
  if (base === 10) return { material: { kind: 'blocks', set: exp === 2 ? { h: 1 } : { th: 1 } } };
  if (exp === 2 && base >= 2 && base <= 10) return { material: { kind: 'power', base } };
  if (exp === 3 && base >= 2 && base <= 5) return { material: { kind: 'layers', l: base, w: base, h: base } };
  return null;
}

// ---------- M3 prime sieve ----------

/** "Which is prime?": a hundreds board with the multiples of 2, 3, 5 and 7 crossed out, the choices ringed. */
function sieve(q: HelpQuestion): MaterialHelp | null {
  if (!/^(Prime number|Not prime)$/.test(q.parts[0] ?? '')) return null;
  const ring = (q.choiceLabels ?? []).map(Number);
  if (!ring.length || ring.some((n) => !Number.isInteger(n) || n < 2 || n > 100)) return null;
  return { material: { kind: 'sieve', ring } };
}

// ---------- M4 factor rainbow and multiples ----------

function factorsOf(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
  return out;
}

/** "HCF of 24 and 42 = ?": a factor rainbow for each number. "LCM of 3 and 8 = ?": both times tables on two lines. */
function hcfLcm(q: HelpQuestion): MaterialHelp | null {
  const m = /^(HCF|LCM) of (\d+) and (\d+)$/.exec(q.parts[0] ?? '');
  if (!m || q.parts[1] !== '=' || q.parts[2] !== '?') return null;
  const a = Number(m[2]), b = Number(m[3]);
  if (m[1] === 'HCF') {
    if (a > 60 || b > 60 || factorsOf(a).length > 12 || factorsOf(b).length > 12) return null;
    return { material: { kind: 'rainbow', numbers: [a, b] } };
  }
  let lcm = Math.max(a, b);
  while (lcm % a || lcm % b) lcm += Math.max(a, b);
  if (lcm / Math.min(a, b) > 12) return null;
  return {
    material: { kind: 'multiples', a, b, upTo: lcm },
    card: card('multiples', 'Count in both times tables', [`The top line counts in ${a}s and the bottom line counts in ${b}s.`, 'Look along both lines for the first number that is on both.', 'Which number is it? ?'],
      [`${lcm} is the first number in the ${a} times table and the ${b} times table.`, answerLine(lcm)]),
  };
}

// ---------- M5 tenths bars ----------

/** "0.6 × 8 = ?": 8 bars of 10, each with 6 tenths shaded. */
function tenthBars(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '×' || p[3] !== '=' || p[4] !== '?') return null;
  const d = /^0\.(\d)$/.exec(p[0]);
  const n = num(p[2]);
  if (!d || !isInt(n) || n < 2 || n > 9) return null;
  return { material: { kind: 'tenth-bars', groups: n, tenths: Number(d[1]) } };
}

// ---------- M6 percent bar ----------

/** "25% off $120", "50% more than $20": the price as a 100% bar cut into equal pieces. "9 in 10 = ? %": a bar out of 10. */
function percentBar(q: HelpQuestion): MaterialHelp | null {
  const m = /^(\d+)% (off|more than) \$(\d+)$/.exec(q.prompt ?? '');
  if (m) {
    const pct = Number(m[1]);
    if (100 % pct) return null;
    return { material: { kind: 'percent', label: `$${m[3]}`, pieces: 100 / pct, pct, change: m[2] === 'off' ? 'off' : 'more' } };
  }
  const o = /^(\d+) in (\d+)$/.exec(q.parts[0] ?? '');
  if (o && q.parts[3] === '%') {
    const parts = Number(o[2]);
    if (100 % parts || parts > 20) return null;
    return { material: { kind: 'out-of', parts, shaded: Number(o[1]) } };
  }
  return null;
}

// ---------- M7 algebra tiles ----------

/** "2a + 3a + 6a = ?a", "5s − s = ?s": a tile for each letter, in groups; the ones taken away crossed out. */
function tiles(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  const last = p[p.length - 1];
  const letter = /^\?([a-z])$/.exec(last ?? '')?.[1];
  if (!letter || p[p.length - 2] !== '=') return null;
  const terms = p.slice(0, -2).flatMap((t) => t.split(' '));
  const groups: number[] = [];
  const minus: number[] = [];
  for (let i = 0; i < terms.length; i += 2) {
    const m = new RegExp(`^(\\d*)${letter}$`).exec(terms[i]);
    if (!m) return null;
    if (i > 0) {
      if (terms[i - 1] === '−') minus.push(groups.length);
      else if (terms[i - 1] !== '+') return null;
    }
    groups.push(m[1] ? Number(m[1]) : 1);
  }
  if (groups.reduce((a, b) => a + b, 0) > 24) return null;
  return { material: { kind: 'tiles', letter, groups, minus } };
}

// ---------- M8 bag and dice ----------

const COLOURS = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'purple', 'orange', 'pink'];
/** "A bag has 2 green and 7 yellow counters": the bag with its counters. "A fair dice is rolled": the six faces. */
function chance(q: HelpQuestion): MaterialHelp | null {
  const b = /A bag has (\d+) (\w+) and (\d+) (\w+) counters/.exec(q.prompt ?? '');
  if (b && COLOURS.includes(b[2]) && COLOURS.includes(b[4]) && Number(b[1]) + Number(b[3]) <= 20) {
    return { material: { kind: 'bag', items: [{ colour: b[2], n: Number(b[1]) }, { colour: b[4], n: Number(b[3]) }] } };
  }
  if (/fair dice/i.test(q.prompt ?? '')) return { material: { kind: 'dice' } };
  return null;
}

// ---------- M9 number cards and dot plot ----------

/** "The numbers 11, 6, 14, 1, 18 · Median = ?": the cards, and a row to put them in order with the middle '?'. Mode: a dot plot. */
function averages(q: HelpQuestion): MaterialHelp | null {
  const m = /^The numbers ([\d, ]+)$/.exec(q.prompt ?? '');
  if (!m) return null;
  const values = m[1].split(',').map((v) => Number(v.trim()));
  if (q.parts[0] === 'Median' && values.length % 2 === 1 && values.length <= 7) {
    const sorted = [...values].sort((x, y) => x - y);
    const mid = sorted[(sorted.length - 1) / 2];
    return {
      material: { kind: 'cards', values },
      card: card('cards', 'Put the cards in order', [`Put the cards ${values.join(', ')} in a row from smallest to biggest.`, `There are ${values.length} cards, so the middle one has ${(values.length - 1) / 2} on each side.`, 'Which card is in the middle? ?'],
        [`In order: ${sorted.join(', ')}. The middle card is ${mid}.`, answerLine(mid)]),
    };
  }
  if (q.parts[0] === 'Mode' && Math.max(...values) - Math.min(...values) <= 20) return { material: { kind: 'dot-plot', values } };
  return null;
}

// ---------- M10 zoomed squares ----------

/** "5 cm² = ? mm²", "5 m² = ? cm²", "3 L = ? cm³": one unit drawn big with the small units inside. */
function zoom(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 4 || p[1] !== '=' || p[2] !== '?') return null;
  const from = (p[0].split(' ')[1] ?? '').trim();
  const pair = `${from}>${p[3]}`;
  if (pair === 'cm²>mm²') return { material: { kind: 'zoom', unit: 'cm2' } };
  if (pair === 'm²>cm²') return { material: { kind: 'zoom', unit: 'm2' } };
  if (pair === 'L>cm³' || pair === 'mL>cm³') return { material: { kind: 'zoom', unit: 'litre' } };
  return null;
}

// ---------- M11 factor tree ----------

/** "Which is 20 as primes?", "100 = 2² × 5ⁿ": a factor tree splitting the number into primes. */
function tree(q: HelpQuestion): MaterialHelp | null {
  const which = /^Which is (\d+) as primes\?$/.exec(q.prompt ?? '');
  const power = /^(\d+) = /.exec(q.prompt ?? '');
  const n = Number(which?.[1] ?? (power && /What is n\?/.test(q.prompt ?? '') ? power[1] : NaN));
  if (!Number.isInteger(n) || n < 4 || n > 200) return null;
  // The card asks for the rest of the tree, so the picture stops where the card does.
  if (which) return { material: { kind: 'tree', n, show: 1 } };
  const base = /= (\d+)([²³⁴⁵])? ×/.exec(q.prompt ?? '');
  const first = base ? Number(base[1]) ** ({ '²': 2, '³': 3, '⁴': 4, '⁵': 5 }[base[2] ?? ''] ?? 1) : NaN;
  if (Number.isInteger(first) && first > 1 && first < n && n % first === 0) return { material: { kind: 'tree', n, first } };
  return { material: { kind: 'tree', n, show: 1 } };
}

// ---------- M12 zoomed rounding line ----------

/** "2.1765 ≈ ?" to 3 decimal places: the line from 2.176 to 2.177 in ten thousandths, with halfway. */
function zoomLine(q: HelpQuestion): MaterialHelp | null {
  if (!/3 decimal places/.test(q.prompt ?? '') || q.parts[1] !== '≈') return null;
  const t = q.parts[0];
  if (!/^\d+\.\d{4}$/.test(t)) return null;
  const n = Number(t);
  const lo = Math.floor(n * 1000) / 1000;
  const f = (v: number) => v.toFixed(3);
  return {
    material: {
      kind: 'picture',
      picture: { kind: 'number-line', from: 0, to: 10, step: 1, labels: [], marks: [{ at: Number(t.slice(-1)), label: t }], words: [{ at: 0, label: f(lo) }, { at: 5, label: 'halfway' }, { at: 10, label: f(lo + 0.001) }] },
    },
  };
}

// ---------- M13 clock in parts ----------

/** "1/6 h = ? min": the clock with that part of an hour shaded. */
function clockPart(q: HelpQuestion): MaterialHelp | null {
  const m = /^(\d+)\/(\d+) h$/.exec(q.parts[0] ?? '');
  if (!m || q.parts[3] !== 'min') return null;
  const minutes = (60 * Number(m[1])) / Number(m[2]);
  return Number.isInteger(minutes) && minutes < 60 ? { material: { kind: 'clock-ring', sweep: minutes } } : null;
}

// ---------- M14 a part of a part ----------

const gcdOf = (a: number, b: number): number => (b === 0 ? a : gcdOf(b, a % b));

/** "3/4 × 1/4 = ?": the first fraction as a bar, every part cut smaller, and the second fraction taken from each part. */
function partOfPart(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length !== 5 || p[1] !== '×' || p[3] !== '=' || p[4] !== '?') return null;
  const a = /^(\d+)\/(\d+)$/.exec(p[0]), b = /^(\d+)\/(\d+)$/.exec(p[2]);
  if (!a || !b) return null;
  const [n1, d1, n2, d2] = [Number(a[1]), Number(a[2]), Number(b[1]), Number(b[2])];
  if (n1 < 1 || n2 < 1 || n1 >= d1 || n2 >= d2 || d1 * d2 > 36) return null;
  const top = n1 * n2, bottom = d1 * d2, g = gcdOf(top, bottom);
  const simple = g > 1 ? ` That simplifies to ${top / g}/${bottom / g}.` : '';
  return {
    material: { kind: 'picture', picture: { kind: 'bars', bars: [{ parts: d1, shaded: n1, label: p[0] }, { parts: bottom, shaded: n1 * d2, group: d2, label: '' }] } },
    card: card('fraction-times', 'Part of a part', [
      `The top bar shows ${p[0]}. On the bottom bar, every part is cut into ${d2} smaller pieces (the thick lines are the old parts).`,
      `How many small pieces make the whole bar now? ${d1} × ${d2} = ?`,
      `Take ${n2} of the ${d2} small pieces from each shaded part. How many small pieces did you take? ${n1} × ${n2} = ?`,
    ], [`${d1} × ${d2} = ${bottom} small pieces in the whole bar.`, `${n1} × ${n2} = ${top} small pieces taken, so ${top}/${bottom}.${simple}`, answerLine(`${top / g}/${bottom / g}`)]),
  };
}

/** The Years 7-8 material for a question, most specific first. Null when none fits. */
export function materialFor78(q: HelpQuestion): MaterialHelp | null {
  for (const rule of [zeroPairs, powers, sieve, hcfLcm, tenthBars, percentBar, tiles, chance, averages, zoom, tree, zoomLine, clockPart, partOfPart]) {
    try {
      const made = rule(q);
      if (made) return made;
    } catch {
      // A rule that can't read this question isn't the one for it.
    }
  }
  return null;
}
