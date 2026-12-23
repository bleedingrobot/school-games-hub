/**
 * Lessons worked one line at a time (order of operations, algebra, powers, factors), and the ones with a picture of their
 * own: averages with number cards, angles, turns and compass points, clocks, balances, story sums and points on a grid.
 */
import { num, show } from '../help/read';
import type { HelpQuestion } from '../help/types';
import { near, slab } from './grid';
import { askOf, box, pen, range, scene, talk, text, type Label, type Lesson, type Scene, type Shape, type Tone } from './kit';
import { chain, countUp, jumpLesson, placeJumps, throughZero, TWO_MOVES } from './line';

const lineOf = (q: HelpQuestion) => q.parts.join(' ').replace(/\u00a0/g, ' ');
type Steps = [say: string, picture: Scene, after?: number][];
const labelsOf = (q: HelpQuestion) => q.choiceLabels ?? q.choices?.map(show);
const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (t: string) => Number([...t].map((c) => (c === '⁻' ? '-' : RAISED.indexOf(c))).join(''));

// ---------------------------------------------------------------- order of operations

/** Works a sum one operation at a time, in the right order: each step says why it comes next. Null for anything it can't read. */
export function inOrder(sum: string): { say: string; line: string }[] | null {
  let t: string[] = sum.match(/\d+(?:\.\d+)?[⁰¹²³⁴⁵⁶⁷⁸⁹]*|[+−×÷()]/g) ?? [];
  if (t.join('') !== sum.replace(/\s/g, '')) return null;
  const line = () => t.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
  const out: { say: string; line: string }[] = [];
  for (let guard = 0; guard < 12; guard++) {
    const raised = t.findIndex((c) => /[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(c));
    if (raised >= 0) {
      const [, base, up] = t[raised].match(/^(\d+)(.+)$/)!;
      t[raised] = show(Number(base) ** power(up));
      out.push({ say: 'Work out the power first.', line: line() });
      continue;
    }
    if (t.length <= 3) return t.length === 3 ? out : null;
    const open = t.lastIndexOf('('), close = open < 0 ? t.length : t.indexOf(')', open);
    const ops = range(open + 1, close - 1).filter((i) => /[+−×÷]/.test(t[i]));
    const strong = ops.find((i) => /[×÷]/.test(t[i])), at = strong ?? ops[0];
    if (at === undefined) return null;
    const a = num(t[at - 1]), b = num(t[at + 1]);
    if (a === null || b === null) return null;
    const v = t[at] === '+' ? a + b : t[at] === '−' ? a - b : t[at] === '×' ? a * b : a / b;
    if (v < 0 || !Number.isInteger(Number(v.toFixed(4)) * 1000)) return null;
    const say = open >= 0 ? 'Do the brackets first.' : strong !== undefined && ops.some((i) => /[+−]/.test(t[i])) ? 'Times and divide come before plus and minus.' : 'Now work from left to right.';
    t = open >= 0 && ops.length === 1 ? [...t.slice(0, open), show(v), ...t.slice(close + 1)] : [...t.slice(0, at - 1), show(v), ...t.slice(at + 2)];
    out.push({ say, line: line() });
  }
  return null;
}
function bedmas(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(.+) = \?$/);
  if (!m || q.choiceLabels || !/[()⁰¹²³⁴⁵⁶⁷⁸⁹]|[+−×÷].*[+−×÷]/.test(m[1]) || /^[\d+ ]+$/.test(m[1])) return null;
  const steps = inOrder(m[1]);
  if (!steps?.length) return null;
  return slab(q, [['Here is the whole sum.', m[1]], ...steps.map((s, i): [string, string] => [s.say, i === steps.length - 1 ? `${s.line} = ?` : s.line])], 'The order matters. Which part comes first?', 'order');
}

// ---------------------------------------------------------------- algebra

const flip: Record<string, string> = { '+': '−', '−': '+', '×': '÷', '÷': '×' };
const UNDO: Record<string, string> = { '+': 'Undo the plus. Take that away from both sides.', '−': 'Undo the minus. Add that to both sides.', '×': 'Undo the times. Divide both sides.', '÷': 'Undo the divide. Multiply both sides.' };
function equation(q: HelpQuestion): Lesson | null {
  const m = q.prompt?.match(/^If (\d*)([a-z])(?: ([+−×÷]) ([\d.]+))? (=|≤|≥|<|>) (−?[\d.]+)$/);
  if (!m) return null;
  const [, k, x, op, c, sign, d] = m, right = num(d)!;
  const rows: [string, string][] = [['Here is the equation.', q.prompt!.replace(/^If /, '')]];
  if (op && c) {
    const by = `${show(right)} ${flip[op]} ${c}`;
    if (!k) rows.push([UNDO[op], `${x} ${sign} ${by}`]);
    else {
      const v = op === '+' ? right - Number(c) : right + Number(c);
      rows.push([UNDO[op], `${k}${x} ${sign} ${show(v)}`], [UNDO['×'], `${x} ${sign} ${show(v)} ÷ ${k}`]);
    }
  } else if (k) rows.push([UNDO['×'], `${x} ${sign} ${show(right)} ÷ ${k}`]);
  else return null;
  return slab(q, rows, 'We want the letter on its own. Whatever we do to one side, we do to the other.', 'equation', 'Your turn! Work out the gold line. What is the letter worth?', 'Read the gold line again, from left to right.');
}
function substitute(q: HelpQuestion): Lesson | null {
  const m = q.prompt?.match(/^When ([a-z]) = (\d+)$/), s = lineOf(q).match(/^(\d+)([a-z]) ([+−]) (\d+) = \?$/);
  const rule = q.prompt?.match(/^Rule: t = (\d+)n ([+−]) (\d+)$/), term = lineOf(q).match(/^(\d+)\w\w term = \?$/);
  const v = m && s ? [s[1], m[2], s[3], s[4]] : rule && term ? [rule[1], term[1], rule[2], rule[3]] : null;
  if (!v) return null;
  const [k, x, op, c] = v;
  return slab(q, [[m ? 'A number next to a letter means times.' : 'The place in the line is n. A number next to n means times.', `${k} × ${x} ${op} ${c}`], ['Times comes first.', `${Number(k) * Number(x)} ${op} ${c} = ?`]], 'Swap the letter for its number.', 'substitute');
}
function likeTerms(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(.+) = \?([a-z])$/);
  if (!m) return null;
  const x = m[2], bits = m[1].split(/ ([+−]) /), each = bits.filter((_, i) => i % 2 === 0).map((t) => (t === x ? 1 : Number(t.match(/^(\d+)[a-z]$/)?.[1] ?? NaN)));
  if (each.some((v) => !Number.isFinite(v)) || each[0] > 14 || each.reduce((a, b) => a + b, 0) > 24) return null;
  const minus = bits[1] === '−';
  if (minus && each.length > 2) return null;
  const tones: Tone[] = ['blue', 'red', 'green'];
  const tiles = minus ? range(0, each[0] - 1).map((i): Tone => (i >= each[0] - each[1] ? 'off' : 'blue')) : each.flatMap((n, i) => range(1, n).map(() => tones[i]));
  const across = Math.max(5, Math.ceil(tiles.length / Math.ceil(tiles.length / 8))), d = Math.min(56, 350 / across), y0 = 160 - (Math.ceil(tiles.length / across) * d) / 2;
  const pic = (n: number, grey = true) => scene(range(0, n - 1).flatMap((i) => { const cx = 190 + ((i % across) - (across - 1) / 2) * d, cy = y0 + (Math.floor(i / across) + 0.5) * d, tone = !grey && tiles[i] === 'off' ? 'blue' : tiles[i]; return [box(`x${i}`, cx - d / 2 + 2, cy - d / 2 + 2, d - 4, d - 4, tone, 8), text(cx, cy, x, d, 26, tone === 'off' ? 'ink' : 'pale')]; }));
  return talk('like-terms', q, [['They all have the same letter, so we can count them together.', scene()], ['Here is the first lot. A letter on its own means one.', pic(each[0], false)], [minus ? 'Take some away. Those ones go grey.' : 'Now put in the rest.', pic(tiles.length)], ['Your turn! How many of the letter are there now?', pic(tiles.length)]], minus ? 'Count the blue ones.' : 'Count every tile.');
}
/** Which rule makes 12, 18, 24, 30? */
function whichRule(q: HelpQuestion): Lesson | null {
  const m = q.prompt?.match(/^Which rule makes ([\d, ]+)\?$/);
  if (!m) return null;
  const v = m[1].split(', ').map(Number), up = v[1] - v[0], add = v[0] - up;
  return slab(q, [['Look at how much it goes up each time.', `${v.slice(0, 4).join(', ')}   (+${up})`], ['That number goes in front of the n.', `${up}n`], ['Try it for the first number, when n is 1.', `${up} × 1 = ${up}, and we need ${v[0]}`]], "Let's find the rule for these numbers.", 'which-rule', add ? 'Your turn! What must be added on? Which rule is it?' : 'Your turn! It already matches. Which rule is it?', add ? 'Find how much more is needed to get to the first number.' : 'Nothing needs to be added on.');
}
/** 9(x + 4) = 9x + ? and 2n + 16 = 2(n + ? ). */
function brackets(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), open = line.match(/^(\d+)\(([a-z]) ([+−]) (\d+)\) = \1\2 \3 \?$/), shut = line.match(/^(\d+)([a-z]) ([+−]) (\d+) = \1\(\2 \3 \? ?\)$/);
  const m = open ?? shut;
  if (!m) return null;
  const [, k, x, op, c] = m, H = 130;
  const pic = (step: number) => scene(box('a', 70, 90, 170, H, 'blue', 4), box('b', 240, 90, 110, H, 'red', 4), text(40, 155, k, 50, 32), text(155, 66, x, 60, 30), text(295, 66, open ? c : '?', 60, 30), text(240, 66, op, 40, 30), step + (shut ? 1 : 0) > 0 && text(155, 155, `${k}${x}`, 160, 38, 'pale'), step + (shut ? 2 : 0) > 1 && text(295, 155, open ? '?' : c, 100, 38, 'pale'));
  return talk('brackets', q, open
    ? [['Think of a box cut into two parts. The number outside is the height.', pic(0)], ['Multiply the first part.', pic(1)], ['Now multiply the second part too.', pic(2)], ['Your turn! How much is the red part?', pic(2)]]
    : [['Think of a box cut into two parts. The number outside is the height.', pic(0)], ['We know how much the red part is, but not how wide it is.', pic(1)], ['Your turn! What times the height makes the red part?', pic(1)]], open ? 'Multiply the number outside by the second number inside.' : 'Divide the red part by the number outside.');
}

// ---------------------------------------------------------------- powers, factors and primes

function powers(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), prompt = q.prompt ?? '';
  let m = line.match(/^(\d+)(?: cubed|([²³⁴⁵⁶⁷⁸⁹]+)) = \?$/);
  if (m && !q.choiceLabels) {
    const base = Number(m[1]), up = m[2] ? power(m[2]) : 3;
    if (base === 10) return slab(q, [['The small number says how many tens to multiply.', range(1, up).map(() => '10').join(' × ')], ['Every ten puts one more zero after the 1.', '1, then the zeros']], 'This is a power of 10.', 'powers', 'Your turn! What number is that?', 'Write a 1, then a zero for every ten.');
    if (up < 3 || up > 9) return null;
    const rows: [string, string][] = [m[2] ? ['The small number says how many to multiply.', range(1, up).map(() => String(base)).join(up > 6 ? '×' : ' × ')] : ['Cubed means multiply three of them.', range(1, up).map(() => String(base)).join(' × ')]];
    if (up <= 4) rows.push(['Do the first two.', `${[base * base, ...range(1, up - 2).map(() => base)].join(' × ')}${up === 3 ? ' = ?' : ''}`]);
    if (up === 4) rows.push(['Then the next one.', `${base ** 3} × ${base} = ?`]);
    if (up > 4) rows.push(['Do most of them first.', `${show(base ** (up - 1))} × ${base} = ?`]);
    return slab(q, rows, 'This is a power. It is not the same as times.', 'powers');
  }
  if ((m = line.match(/^(\d+) × 10([²³⁴⁵⁶]) = \?$/))) return slab(q, [['Work out the power of 10.', `10${m[2]} = ${show(10 ** power(m[2]))}`], ['Then multiply.', `${m[1]} × ${show(10 ** power(m[2]))} = ?`]], 'Do the power before the times.', 'powers');
  if ((m = prompt.match(/^([\d ]+) = 10ⁿ\. What is n\?$/)) || (/power of 10/.test(prompt) && (m = line.match(/^(1[0 ]*) = \?$/)))) return slab(q, [['Count the zeros after the 1.', m![1]], ['There is one ten for every zero.', '10 × 10 × …']], 'A power of 10 is a 1 and some zeros.', 'powers', 'Your turn! How many zeros are there?', 'Point to each zero and count.');
  if ((m = prompt.match(/^(\d+) = (.+) × (\d+)ⁿ\. What is n\?$/))) {
    const first = inOrder(`${m[2]} × 1 × 1`)?.[0]?.line.split(' ')[0] ?? null, v = first && num(first);
    if (!v) return null;
    return slab(q, [['Work out the part we know.', `${m[2]} = ${v}`], ['Divide by it, to see what is left.', `${m[1]} ÷ ${v} = ${Number(m[1]) / v}`], ['How many of the other number do we multiply to make that?', `${m[3]}ⁿ = ${Number(m[1]) / v}`]], "Let's find the missing power.", 'powers', 'Your turn! What is n?', 'Multiply the number by itself until you get there. Count how many you used.');
  }
  if ((m = line.match(/^(\d)(?: × \1)+ = \?$/)) && labelsOf(q)) return slab(q, [['The same number is multiplied again and again.', line.replace(' = ?', '')], ['The big number says what we multiply.', `${m[1]}`], ['The small number says how many there are.', `${m[1]}ⁿ`]], 'There is a short way to write this.', 'powers', 'Your turn! Count them. Which one is the same?', 'Count how many times the number is written.');
  if ((m = line.match(/^10⁻([¹²³⁴⁵]) = \?$/))) { const n = power(m[1]); return slab(q, [['A minus power means divide, not multiply.', `1${' ÷ 10'.repeat(n)}`], ['Each divide moves the 1 one place past the point.', '0.1, 0.01, …']], 'This power has a minus sign.', 'powers', 'Your turn! Where does the 1 end up?', 'The small number says which place after the point the 1 is in.'); }
  if ((m = line.match(/^(0\.0*1) = \?$/)) && labelsOf(q)) return slab(q, [['Count the places after the point.', m[1]], ['Small numbers have a minus power.', '10⁻ⁿ']], 'This is a power of 10 smaller than 1.', 'powers', 'Your turn! Which place is the 1 in? Which power is that?', 'Count the places after the point, up to the 1.');
  if ((m = line.match(/^((?:\d[²³⁴⁵]?)(?: × \d+[²³⁴⁵]?)+) = \?$/)) && /[²³⁴⁵]/.test(m[1])) {
    const parts = m[1].split(' × '), v = parts.map((p) => { const [, b, u] = p.match(/^(\d+)(.*)$/)!; return Number(b) ** (u ? power(u) : 1); });
    return slab(q, [['Work out each power first.', parts.map((p, i) => (/[²³⁴⁵]/.test(p) ? `${p} = ${v[i]}` : '')).filter(Boolean).join(', ')], ['Then multiply.', `${v.join(' × ')} = ?`]], 'Powers come before times.', 'powers');
  }
  if ((m = prompt.match(/^Which is (\d+) as primes\?$/))) return slab(q, [['Primes cannot be broken into smaller factors, like 2, 3, 5 and 7.', '2, 3, 5, 7, 11 …'], ['Every number in the answer must be a prime.', '✓ prime   ✗ not prime'], ['Then multiply them. They must make the number.', `… = ${m[1]}`]], "Let's break the number into primes.", 'powers', 'Your turn! Which one uses only primes and makes the number?', 'Cross off any choice with a number that is not prime. Then multiply.');
  return null;
}
const factorsOf = (n: number) => range(1, n).filter((k) => n % k === 0);
function factors(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), prompt = q.prompt ?? '', labels = labelsOf(q);
  let m = line.match(/^(HCF|LCM) of (\d+) and (\d+) = \?$/);
  if (m) {
    const [a, b] = [Number(m[2]), Number(m[3])], hcf = m[1] === 'HCF', want = askOf(q)?.value;
    if (!want) return null;
    const row = (n: number) => (hcf ? factorsOf(n) : range(1, Math.min(9, Math.max(want / n, 4))).map((k) => k * n));
    // Long lists of multiples start near the end, so both reach the answer.
    const cells = (n: number) => { const r = hcf ? row(n) : range(Math.max(1, want / n - 5), want / n).map((k) => k * n); return r.slice(-9); };
    const both = [a, b].map(cells);
    const pic = (n: number, lit: boolean) => scene(both.slice(0, n).flatMap((list, r) => { const w = Math.min(56, 356 / list.length), y = 100 + r * 130; return [text(190, y - 46, show([a, b][r]), 100, 28, r ? 'red' : 'blue'), ...list.flatMap((v, i) => { const cx = 190 + (i - (list.length - 1) / 2) * w; return [box(`n${r}-${i}`, cx - w / 2 + 2, y - 22, w - 4, 46, lit && both[1 - r].includes(v) ? 'gold' : 'pale', 8), text(cx, y + 1, show(v), w - 8, 22)]; })]; }));
    return talk('factors', q, [[hcf ? 'Factors go into a number exactly. List them for each number.' : 'Multiples are the times table of a number. List some for each number.', scene()], ['Here is the list for the first number.', pic(1, false)], ['Here is the list for the second number.', pic(2, false)], ['The gold ones are in both lists.', pic(2, true)], [hcf ? 'Your turn! Which gold number is the biggest?' : 'Your turn! Which gold number is the smallest?', pic(2, true)]], hcf ? 'Look for the biggest number that is gold in both lists.' : 'Look for the smallest number that is gold in both lists.');
  }
  if (!labels) return null;
  const inTable = line.match(/^(In|Not in) the (\d+) times table: \?$/) ?? (prompt.match(/^Which is (divisible) by (\d+)\?$/) as RegExpMatchArray | null);
  const values = labels.map(num);
  if (inTable && values.every((v) => v !== null)) {
    const n = Number(inTable[2]), not = inTable[1] === 'Not in';
    const pic = (upTo: number) => scene((values as number[]).slice(0, upTo).flatMap((v, i) => { const y = 24 + i * 72, left = v % n; return [box(`r${i}`, 14, y, 352, 60, 'pale', 12), text(74, y + 31, show(v), 100, 32), text(236, y + 31, left ? `${show(v - left)}, and ${left} more` : `${show(v / n)} × ${n}`, 240, 24, left ? 'red' : 'blue')]; }));
    return talk('in-table', q, [["Let's test each number. Does it fit the times table exactly?", pic(0)], ['Test the first one.', pic(1)], ['Now test the others. Red means some are left over.', pic(4)], [not ? 'Your turn! Which one does not fit exactly?' : 'Your turn! Which one fits exactly, with none left over?', pic(4)]], not ? 'Look for the red one.' : 'Look for the blue one.');
  }
  if (/prime/i.test(prompt) && values.every((v) => v !== null)) {
    const not = /NOT/.test(prompt), split = (v: number) => range(2, 11).find((k) => v % k === 0 && v !== k);
    const pic = (upTo: number) => scene((values as number[]).slice(0, upTo).flatMap((v, i) => { const y = 24 + i * 72, k = split(v); return [box(`r${i}`, 14, y, 352, 60, 'pale', 12), text(74, y + 31, show(v), 100, 32), text(236, y + 31, k ? `${k} × ${v / k}` : `only 1 × ${v}`, 240, 26, k ? 'red' : 'blue')]; }));
    return talk('primes', q, [['A prime number has only two factors, 1 and itself.', pic(0)], ['Try to break each number into smaller factors.', pic(1)], ['Do the same for the others. Try 2, 3, 5 and 7.', pic(4)], [not ? 'Your turn! Which one can be broken up?' : 'Your turn! Which one cannot be broken up?', pic(4)]], not ? 'Look for the red one.' : 'Look for the blue one.');
  }
  const pair = line.match(/^Which is a factor pair of (\d+)\?$/), makes = line.match(/^\? = (\d+)$/);
  if (pair || makes) {
    const rows = labels.map((l) => { const m2 = l.match(/^(\d+) (and|×|\+) (\d+)$/); return m2 ? { l: `${m2[1]} ${m2[2] === 'and' ? '×' : m2[2]} ${m2[3]}`, v: m2[2] === '+' ? Number(m2[1]) + Number(m2[3]) : Number(m2[1]) * Number(m2[3]) } : null; });
    if (rows.some((r) => !r)) return null;
    // The last one worked out is left to the pupil only as a check against the number asked for.
    const pic = (upTo: number) => scene(rows.slice(0, upTo).flatMap((r, i) => { const y = 24 + i * 72; return [box(`r${i}`, 14, y, 352, 60, 'pale', 12), text(190, y + 31, `${r!.l} = ${show(r!.v)}`, 330, 30)]; }));
    return talk('test-each', q, [[pair ? 'A factor pair is two numbers that multiply to make it.' : 'Work out each one, to see what it makes.', pic(0)], ['Work out the first one.', pic(1)], ['Now work out the others.', pic(4)], ['Your turn! Which one makes the number we want?', pic(4)]], 'Look for the number in the question at the end of a line.');
  }
  return null;
}

/** 35 ? 7 × 4, and True or false? 3 + 9 = 7 + 5. */
function signLesson(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), tf = line.match(/^True or false\? (.+) = (.+)$/), which = /sign makes it true/i.test(q.prompt ?? '') ? line.match(/^(.+) \? (.+)$/) : null;
  const m = tf ?? which;
  if (!m) return null;
  const worth = (t: string) => { const v = t.match(/^([\d.]+)(?: ([+−×÷-]) ([\d.]+))?$/); if (!v) return null; const a = Number(v[1]), b = Number(v[3]); return !v[2] ? a : Number((v[2] === '+' ? a + b : v[2] === '×' ? a * b : v[2] === '÷' ? a / b : a - b).toFixed(4)); };
  const a = worth(m[1]), b = worth(m[2]);
  if (a === null || b === null) return null;
  const side = (x: number, t: string, v: number, on: boolean, tone: Tone) => [box(`s${x}`, x - 78, 50, 156, 70, 'pale', 12), text(x, 86, t, 140, 32), on && [pen(`a${x}`, `M ${x} 128 V 162 M ${x - 10} 152 L ${x} 163 L ${x + 10} 152`, 'ink', 4), box(`v${x}`, x - 60, 172, 120, 78, tone, 12), text(x, 212, show(v), 108, 40, 'pale')]].flat().filter(Boolean) as (Shape | Label)[];
  const pic = (n: number) => scene(side(90, m[1], a, n > 0, 'blue'), side(290, m[2], b, n > 1, 'red'), text(190, 86, '?', 30, 36));
  return talk('sign', q, [['Work out each side on its own.', pic(0)], ['Here is the left side.', pic(1)], ['And here is the right side.', pic(2)], [tf ? 'Your turn! Are the two sides the same? True or false?' : 'Your turn! Which sign goes in the middle?', pic(2)]], tf ? 'Equals means both sides are worth the same.' : 'The wide side of the sign goes next to the bigger number.');
}
/** 9 + 6 = ? + 7 and the see-saws. */
function balance(q: HelpQuestion): Lesson | null {
  const line = lineOf(q).replace(/^Level see-saw: /, '').replace(/ - /g, ' − ');
  const less = line.match(/^(\d+) = (\d+) − \?$/);
  if (less) {
    const [left, from] = less.slice(1).map(Number);
    const pic = (n: number) => scene(pen('beam', 'M 30 200 H 350', 'line', 8), { id: 'foot', k: 'path', d: 'M 190 204 L 150 268 H 230 Z', tone: 'ink', fill: true }, box('l', 40, 128, 130, 66, 'blue', 10), text(105, 162, show(left), 120, 34, 'pale'), box('r', 210, 128, 65, 66, 'red', 10), text(242, 162, show(from), 60, 32, 'pale'), box('q', 279, 128, 61, 66, 'gold', 10), text(310, 162, '− ?', 54, 30), n > 1 && text(190, 60, `${show(from)} − ? = ${show(left)}`, 330, 38));
    return talk('balance', q, [['It is level, so both sides are worth the same.', pic(0)], ['Here is the side we know.', pic(1)], ['The other side must make the same number.', pic(2)], ['Your turn! How many must be taken away?', pic(2)]], 'Count up from the blue number to the red one.');
  }
  const m = line.match(/^(\d+)(?: ([+−]) (\d+))? = (?:(\d+) \+ \?|\? \+ (\d+))$/);
  if (!m || (!m[2] && Number(m[1]) > 30)) return null;
  const a = Number(m[1]), c = Number(m[3] ?? 0), left = m[2] === '−' ? a - c : a + c, k = Number(m[4] ?? m[5]);
  const pic = (n: number) => scene(pen('beam', 'M 30 200 H 350', 'line', 8), { id: 'foot', k: 'path', d: 'M 190 204 L 150 268 H 230 Z', tone: 'ink', fill: true }, box('l', 40, 128, 130, 66, 'blue', 10), text(105, 162, n > 0 || !m[2] ? show(left) : `${m[1]} ${m[2]} ${m[3]}`, 120, 34, 'pale'), box('r', 210, 128, 65, 66, 'red', 10), text(242, 162, show(k), 60, 32, 'pale'), box('q', 279, 128, 61, 66, 'gold', 10), text(310, 162, '?', 50, 36), n > 1 && text(190, 60, `${show(k)} + ? = ${show(left)}`, 330, 38));
  return talk('balance', q, [['It is level, so both sides are worth the same.', pic(0)], [m[2] ? 'Work out the side we know.' : 'Here is the side we know.', pic(1)], ['The other side must make the same number.', pic(2)], ['Your turn! What is in the gold box?', pic(2)]], 'Count up from the red number to the blue one.');
}

// ---------------------------------------------------------------- averages

function averages(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), what = line.match(/^(Mode|Median|Range|Mean) = \?$/)?.[1], m = q.prompt?.match(/^The numbers ([\d, ]+)$/);
  if (!what || !m) return meanBack(q);
  const v = m[1].split(', ').map(Number), sorted = [...v].sort((a, b) => a - b), n = v.length;
  if (n > 8) return null;
  const w = Math.min(70, 356 / n), at = (i: number) => 190 + (i - (n - 1) / 2) * w;
  // Every card keeps its number, so sorting slides them along.
  const order = v.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x || a.i - b.i).map((c) => c.i);
  const pic = (lined: boolean, tone: (rank: number, value: number) => Tone = () => 'pale', words?: string) => scene(v.flatMap((x, i) => { const rank = order.indexOf(i), cx = at(lined ? rank : i), t = tone(rank, x); return [box(`k${i}`, cx - w / 2 + 3, 86, w - 6, 80, t, 10), { ...text(cx, 127, show(x), w - 12, 32, t === 'blue' || t === 'red' ? 'pale' : 'ink'), slide: `v${i}` }]; }), words ? text(190, 226, words, 360, 32) : undefined);
  const line1: Steps = [['Here are the numbers.', pic(false)]];
  const sort: [string, Scene] = ['Put them in order, smallest first.', pic(true)];
  if (what === 'Mode') { const best = Math.max(...v.map((x) => v.filter((y) => y === x).length)); const lit = pic(true, (_, x) => (v.filter((y) => y === x).length === best ? 'gold' : 'pale')); return talk('average', q, [...line1, sort, ['The mode is the one there is most of.', lit], ['Your turn! Which number is it?', lit]], 'Look for the number that comes up most often.'); }
  if (what === 'Range') { const lit = pic(true, (r) => (r === 0 ? 'blue' : r === n - 1 ? 'red' : 'off'), `${show(sorted[n - 1])} − ${show(sorted[0])} = ?`); return talk('average', q, [...line1, sort, ['The range is how far it is from the smallest to the biggest.', lit], ['Your turn! What is the range?', lit]], 'Take the smallest away from the biggest.'); }
  if (what === 'Median') { const lit = pic(true, (r) => (r === (n - 1) / 2 || (n % 2 === 0 && (r === n / 2 || r === n / 2 - 1)) ? 'gold' : 'off')); return talk('average', q, [...line1, sort, ['Cross off one from each end, until you get to the middle.', lit], [n % 2 ? 'Your turn! Which number is in the middle?' : 'Your turn! Two are in the middle. What is halfway between them?', lit]], 'The median is the middle one, when they are in order.'); }
  const total = v.reduce((a, b) => a + b, 0), added = pic(false, () => 'pale', `${v.join(' + ')} = ${show(total)}`), shared = pic(false, () => 'pale', `${show(total)} ÷ ${n} = ?`);
  return talk('average', q, [...line1, ['The mean shares everything out fairly. First add them all up.', added], ['Then divide by how many numbers there are.', shared], ['Your turn! What is the mean?', shared]], 'Divide the total by how many numbers there are.');
}
function meanBack(q: HelpQuestion): Lesson | null {
  const all = q.prompt?.match(/^(\d+) numbers have a mean of (\d+)\.$/), one = q.prompt?.match(/^Three numbers have a mean of (\d+)\. Two of them are (\d+) and (\d+)\.$/);
  if (all) return slab(q, [['The mean is what each number would be if they were all the same.', range(1, Number(all[1])).map(() => all[2]).join(' + ')], ['So multiply the mean by how many numbers there are.', `${all[1]} × ${all[2]} = ?`]], 'Work backwards from the mean.', 'mean-back');
  if (!one) return null;
  const [k, a, b] = one.slice(1).map(Number);
  return slab(q, [['Multiply the mean by how many numbers there are. That is the total.', `3 × ${k} = ${3 * k}`], ['Add up the two we know.', `${a} + ${b} = ${a + b}`], ['The missing one is whatever is left.', `${3 * k} − ${a + b} = ?`]], 'Work backwards from the mean.', 'mean-back');
}

// ---------------------------------------------------------------- angles and turns

const pie = (id: string, from: number, sweep: number, tone: Tone, r = 118, cx = 190, cy = 160): Shape => {
  const at = (deg: number) => `${(cx + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(cy - r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  // A whole turn is two halves, because an arc back to its own start draws nothing.
  return { id, k: 'path', tone, fill: true, thick: 3, d: sweep >= 360 ? `M ${at(from)} A ${r} ${r} 0 1 1 ${at(from + 180)} A ${r} ${r} 0 1 1 ${at(from)} Z` : `M ${cx} ${cy} L ${at(from)} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${at(from + sweep)} Z` };
};
const spot = (deg: number, r: number, t: string, tone?: Tone, cx = 190, cy = 160) => text(cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180), t, 90, 24, tone);

function angleSum(q: HelpQuestion): Lesson | null {
  const f = q.figure as { kind?: string; angles?: string[]; next?: boolean } | undefined, line = lineOf(q), prompt = q.prompt ?? '';
  const known: number[] = [], sum = line.match(/^((?:\d+° \+ )+)\?° = (180|360)°$/);
  let whole = 0;
  if (sum) { known.push(...sum[1].match(/\d+/g)!.map(Number)); whole = Number(sum[2]); }
  else if (/next to (\d+)° on a straight line/.test(prompt)) { known.push(Number(prompt.match(/next to (\d+)°/)![1])); whole = 180; }
  else if (/Two (?:straight )?lines cross/.test(prompt)) {
    const a = Number(prompt.match(/(?:One angle is|vertically opposite) (\d+)°/)?.[1] ?? 0);
    if (!a) return null;
    const cross = (lit: boolean, label: string) => scene(pen('l1', 'M 40 160 H 340', 'line', 5), { id: 'l2', k: 'path', d: `M ${(190 - 150 * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(160 + 130 * Math.sin((a * Math.PI) / 180)).toFixed(1)} L ${(190 + 150 * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(160 - 130 * Math.sin((a * Math.PI) / 180)).toFixed(1)}`, tone: 'line', thick: 5 }, pie('a', 90 - a, a, 'blue', 62), lit && (/^Opposite/.test(line) ? pie('b', 270 - a, a, 'gold', 62) : pie('b', 270, 180 - a, 'gold', 62)), spot(90 - a / 2, 92, `${a}°`, 'blue'), lit && (/^Opposite/.test(line) ? spot(270 - a / 2, 92, label) : spot(270 + (180 - a) / 2, 92, label)));
    if (/^Opposite/.test(line)) return talk('crossing', q, [['Here are the two lines, and the angle we know.', cross(false, '?')], ['The gold angle is straight across from it.', cross(true, '?')], ['Angles straight across from each other are the same size.', cross(true, '?')], ['Your turn! How big is the gold angle?', cross(true, '?')]], 'It is the same as the blue one.');
    return talk('crossing', q, [['Here are the two lines, and the angle we know.', cross(false, '?')], ['The gold angle is right next to it.', cross(true, '?')], ['Together they make a straight line. That is 180 degrees.', cross(true, '?')], ['Your turn! How big is the gold angle?', cross(true, '?')]], 'Take the blue angle away from 180.');
  } else {
    const three = prompt.match(/^A triangle has angles of (\d+)° and (\d+)°/), four = prompt.match(/^Three angles of a 4-sided shape are (\d+)°, (\d+)° and (\d+)°/);
    if (!three && !four) return null;
    known.push(...(three ?? four)!.slice(1).map(Number));
    whole = three ? 180 : 360;
  }
  const used = known.reduce((a, b) => a + b, 0), left = whole - used;
  if (left <= 0 || !known.length) return null;
  const kind = f?.kind, start = whole === 180 ? -90 : 0, tones: Tone[] = ['blue', 'red', 'green'];
  const fan = (n: number, gold: boolean) => { let at = start; return scene(pie('w', start, whole, 'pale'), known.slice(0, n).flatMap((k, i) => { const p = [pie(`k${i}`, at, k, tones[i % 3]), spot(at + k / 2, k < 26 ? 140 : 78, `${k}°`, k < 26 ? 'ink' : 'pale')]; at += k; return p; }), gold && [pie('q', start + used, left, 'gold'), spot(start + used + left / 2, left < 26 ? 140 : 78, '?')], whole === 180 && text(190, 196, '180°', 120, 28), whole === 360 && text(190, 302, '360°', 120, 26)); };
  const say = whole === 180 ? (kind === 'triangle' || /triangle/i.test(prompt) ? 'The three angles of a triangle fit together to make a straight line. That is 180 degrees.' : 'Angles on a straight line make 180 degrees.') : /4-sided/.test(prompt) ? 'The four angles of a 4-sided shape fit together to make a whole turn. That is 360 degrees.' : 'Angles all the way round a point make 360 degrees.';
  return talk('angles', q, [[say, fan(0, false)], [known.length === 1 ? 'Put in the angle we know.' : 'Put in the angles we know.', fan(known.length, false)], ['The gold part is what is left.', fan(known.length, true)], ['Your turn! How big is the gold angle?', fan(known.length, true)]], whole === 180 ? 'Add up the angles you know. Then take that away from 180.' : 'Add up the angles you know. Then take that away from 360.');
}
function polygonAngles(q: HelpQuestion): Lesson | null {
  const n = Number(q.prompt?.match(/\((\d+) sides\)/)?.[1] ?? 0), line = lineOf(q);
  if (!n || n > 12) return null;
  if (/^Exterior angle/.test(line)) {
    const each = 360 / n;
    const pic = (k: number) => scene(range(0, n - 1).map((i) => pie(`p${i}`, i * each, each, i < k ? (i ? 'blue' : 'gold') : 'pale')), text(190, 304, `360° ÷ ${n} = ?`, 340, 30));
    return talk('polygon', q, [['Walk around the shape. At every corner you turn a little.', pic(0)], ['By the end you have turned all the way round. That is 360 degrees.', pic(n)], ['Every turn is the same. So divide 360 by the number of corners.', pic(n)], ['Your turn! How big is one turn?', pic(n)]], 'Divide 360 by the number of sides.');
  }
  if (!/^Angle sum/.test(line)) return null;
  const P = range(0, n - 1).map((i) => [190 + 118 * Math.sin((2 * Math.PI * i) / n), 142 - 118 * Math.cos((2 * Math.PI * i) / n)].map((v) => v.toFixed(1)).join(' '));
  const shape: Shape = { id: 'p', k: 'path', d: `M ${P.join(' L ')} Z`, tone: 'pale', fill: true };
  const cut = (k: number, words = false) => scene(shape, range(2, 1 + k).map((i): Shape => ({ id: `t${i}`, k: 'path', d: `M ${P[0]} L ${P[i - 1]} L ${P[i]} Z`, tone: i % 2 ? 'blue' : 'green', fill: true })), words && text(190, 296, `${n - 2} × 180 = ?`, 340, 32));
  return talk('polygon', q, [['Here is the shape.', cut(0)], ['Cut it into triangles, all from one corner.', cut(n - 2)], ['Each triangle has 180 degrees inside it.', cut(n - 2, true)], ['Your turn! How many degrees is that altogether?', cut(n - 2, true)]], 'There are always two fewer triangles than sides. Multiply that by 180.');
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const NAMES: Record<string, string> = { north: 'N', east: 'E', south: 'S', west: 'W', '⬆️': 'N', '➡️': 'E', '⬇️': 'S', '⬅️': 'W' };
function turns(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), all = `${q.prompt ?? ''} ${line}`;
  const rose = (from: number, sweep: number, end: boolean) => scene({ id: 'c', k: 'circle', x: 190, y: 160, r: 118, tone: 'pale' }, sweep !== 0 && pie('s', sweep > 0 ? from : from + sweep, Math.abs(sweep), 'gold'), !/^Arrow/.test(line) && ['N', 'E', 'S', 'W'].map((p, i) => spot(i * 90, 140, p)), arrow('from', from, end ? 'off' : 'blue'), end && arrow('to', from + sweep, 'blue'));
  const deg = line.match(/^A (quarter|half|whole|three-quarter) turn is \?°$/) ?? line.match(/^(90|180|270|360)° is a \? turn$/);
  if (deg) {
    const s = ({ quarter: 90, half: 180, 'three-quarter': 270, whole: 360 } as Record<string, number>)[deg[1]] ?? Number(deg[1]);
    const back = /°$/.test(line.split(' ')[0]);
    const quarters = s / 90, pic = (k: number) => scene({ id: 'c', k: 'circle', x: 190, y: 160, r: 118, tone: 'pale' }, range(0, k - 1).flatMap((i) => [pie(`p${i}`, i * 90, 90, 'gold'), spot(i * 90 + 45, 72, '90°')]));
    return talk('turn-degrees', q, [['A square corner is a quarter turn. That is 90 degrees.', pic(1)], [back ? 'Keep turning until we have that many degrees.' : quarters === 1 ? 'A quarter turn is just one of them.' : 'Keep turning, one quarter at a time.', pic(quarters)], [back ? 'Your turn! How much of a whole turn is that?' : 'Your turn! How many degrees is that altogether?', pic(quarters)]], back ? 'Count the quarters. Four quarters is a whole turn.' : 'Add 90 for every quarter.');
  }
  const between = line.match(/^([NESW]{1,2}) to ([NESW]{1,2}) = \?°$/), north = line.match(/^([NESW]{1,2}) is \?° from N$/);
  if (between || north) {
    const a = between ? POINTS.indexOf(between[1]) : 0, b = POINTS.indexOf(between ? between[2] : north![1]), k = (b - a + 8) % 8;
    if (a < 0 || b < 0 || !k) return null;
    const step = (n: number) => scene({ id: 'c', k: 'circle', x: 190, y: 160, r: 118, tone: 'pale' }, range(0, n - 1).flatMap((i) => [pie(`p${i}`, (a + i) * 45, 45, i % 2 ? 'green' : 'gold'), spot((a + i) * 45 + 22.5, 84, '45°')]), POINTS.map((p, i) => spot(i * 45, 140, p)));
    return talk('compass', q, [['Here is the compass. Start at the first point.', step(0)], ['Each step to the next point is 45 degrees.', step(1)], ['Keep going clockwise until we get there.', step(k)], ['Your turn! How many degrees is that altogether?', step(k)]], 'Two steps make 90. Count the steps, then add them up.');
  }
  const face = all.match(/[Yy]ou face (north|east|south|west)/)?.[1] ?? line.match(/^Arrow (⬆️|➡️|⬇️|⬅️)/)?.[1];
  const turn = all.replace('3 quarter turns', 'three-quarter turn').match(/(three-quarter|quarter|half) turn (anticlockwise|clockwise)/) ?? all.match(/Turn (left|right)/);
  if (!face || !turn) return null;
  const size = turn.length > 2 ? { quarter: 90, half: 180, 'three-quarter': 270 }[turn[1] as 'quarter'] : 90, left = /anti|left/.test(turn[turn.length > 2 ? 2 : 1]);
  const from = ['N', 'E', 'S', 'W'].indexOf(NAMES[face]) * 90, sweep = left ? -size : size;
  return talk('turn', q, [['Here is the way you are facing.', rose(from, 0, false)], [left ? 'Anticlockwise, or left, goes the other way to a clock.' : 'Clockwise, or right, goes the same way as a clock.', rose(from, 0, false)], [size === 90 ? 'A quarter turn is one square corner.' : size === 180 ? 'A half turn is two square corners. You end up facing back the way you came.' : 'A three-quarter turn is three square corners.', rose(from, sweep, true)], ['Your turn! Which way does the blue arrow point now?', rose(from, sweep, true)]], 'Follow the gold part from the grey arrow to the blue one.');
}
function arrow(id: string, deg: number, tone: Tone, len = 96, cx = 190, cy = 160, thick = 9): Shape {
  const at = (a: number, r: number) => `${(cx + r * Math.sin((a * Math.PI) / 180)).toFixed(1)} ${(cy - r * Math.cos((a * Math.PI) / 180)).toFixed(1)}`;
  return { id, k: 'path', d: `M ${cx} ${cy} L ${at(deg, len)} M ${at(deg - 14, len - 26)} L ${at(deg, len)} L ${at(deg + 14, len - 26)}`, tone, thick };
}

// ---------------------------------------------------------------- clocks and calendars

function clock(q: HelpQuestion): Lesson | null {
  const f = q.figure as { kind?: string; hour?: number; minute?: number } | undefined, line = lineOf(q);
  if (f?.kind !== 'clock' || f.hour === undefined || f.minute === undefined) return null;
  const { hour, minute } = f, later = line.match(/^1 hour (after|before) /), hourAt = (hour % 12) * 30 + minute / 2;
  const cx = 190, cy = 160, at = (deg: number, r: number) => `${(cx + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(cy - r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  const face = (what: { short?: Tone; long?: Tone; fives?: number; turn?: number }) => scene({ id: 'c', k: 'circle', x: cx, y: cy, r: 128, tone: 'pale' }, range(1, 12).map((h) => spot(h * 30, 104, String(h), h * 5 <= (what.fives ?? 0) ? 'red' : undefined)), range(1, Math.floor((what.fives ?? 0) / 5)).map((h) => ({ ...spot(h * 30, 148, String(h * 5), 'red'), size: 17 })), what.turn ? pie('g', what.turn > 0 ? hourAt : hourAt - 30, 30, 'gold', 60) : undefined, { id: 'long', k: 'path', d: `M ${cx} ${cy} L ${at(minute * 6, 88)}`, tone: what.long ?? 'red', thick: 7 }, { id: 'short', k: 'path', d: `M ${cx} ${cy} L ${at(hourAt + (what.turn ? what.turn * 30 : 0), 54)}`, tone: what.short ?? 'blue', thick: 11 }, { id: 'm', k: 'circle', x: cx, y: cy, r: 8, tone: 'ink' });
  const intro: [string, Scene] = ['The short hand shows the hour. The long hand shows the minutes.', face({})];
  if (later) { const way = later[1] === 'after' ? 1 : -1; return talk('clock', q, [intro, ['In one hour, the short hand moves one number.', face({})], [way > 0 ? 'After means it moves on.' : 'Before means it moves back.', face({ turn: way })], ['Your turn! What time is it now?', face({ turn: way })]], 'Read the number that the short blue hand points to.'); }
  if (minute === 0) return talk('clock', q, [intro, ["The long hand is on the 12. That means o'clock.", face({ short: 'off' })], ['Now look at the short blue hand.', face({ long: 'off' })], ['Your turn! What time is it?', face({})]], "Read the number that the short hand points to, then say o'clock.");
  const steps: Steps = [intro, ['Look at the short blue hand. It has gone past the hour, but not reached the next one.', face({ long: 'off' })]];
  if (/half|quarter/.test(labelsOf(q)?.join() ?? '')) steps.push([minute === 30 ? 'The long hand is on the 6. It has gone half way round.' : minute === 15 ? 'The long hand is on the 3. It has gone a quarter of the way round.' : minute === 45 ? 'The long hand is on the 9. It has a quarter of the way to go.' : 'Count in fives around the clock to the long hand.', face({ short: 'off' })]);
  else steps.push(...(minute >= 5 ? ([['Count in fives around the clock to the long hand.', face({ short: 'off', fives: Math.floor(minute / 5) * 5 })]] as Steps) : []), ...(minute % 5 ? ([[minute < 5 ? 'The long hand is just past the 12. Count the small marks, one at a time.' : 'Then count on the small marks, one at a time.', face({ short: 'off', fives: Math.floor(minute / 5) * 5 })]] as Steps) : []));
  steps.push(['Your turn! Put the two together. What time is it?', face({ fives: minute % 5 === 0 && minute > 30 ? minute : undefined })]);
  return talk('clock', q, steps, 'Say the hour that the short hand has gone past. Then say the minutes.');
}
function timeWords(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), day = line.match(/^(\d\d):(\d\d) = \?$/), twelve = line.match(/^(\d+):(\d\d) (am|pm) = \?$/);
  if (day) { const h = Number(day[1]); return slab(q, h > 12 ? [['Is the hour more than 12? Then it is after midday.', `${day[1]}:${day[2]}`], ['Take 12 away from the hour.', `${h} − 12 = ?`]] : h === 12 ? [['It is 12, so it is midday. The hour stays the same.', line.replace('?', '? pm')]] : [['The hour is less than 12. So it is the morning.', `${day[1]}:${day[2]}`], ['The numbers stay the same.', h ? `${h}:${day[2]} ?` : `12:${day[2]} ?`]], 'The 24-hour clock keeps counting after 12.', 'day-clock', 'Your turn! Which time is it?', 'After midday, take 12 away from the hour. The minutes never change.'); }
  if (twelve) { const h = Number(twelve[1]), pm = twelve[3] === 'pm'; return slab(q, pm && h !== 12 ? [['It is after midday. So add 12 to the hour.', `${h} + 12 = ?`], ['The minutes stay the same.', `? : ${twelve[2]}`]] : [['The hour does not need 12 added.', `${h}:${twelve[2]}`], ['It needs two digits for the hour.', `? : ${twelve[2]}`]], 'The 24-hour clock keeps counting after 12.', 'day-clock', 'Your turn! Which time is it?', 'After midday, add 12 to the hour. The minutes never change.'); }
  const words = line.match(/^(?:(Quarter|Half)|(\d+)) (past|to) (\d+) is (?:(\d+): )?\?$/i);
  if (!words) return null;
  const n = words[1] ? (/half/i.test(words[1]) ? 30 : 15) : Number(words[2]), to = /to/i.test(words[3]), h = Number(words[4]);
  const deg = to ? 360 - n * 6 : 0;
  const pic = (step: number) => scene({ id: 'c', k: 'circle', x: 190, y: 150, r: 118, tone: 'pale' }, step > 0 && pie('p', deg, n * 6, 'gold', 118, 190, 150), step > 1 && to && pie('r', 0, 360 - n * 6, 'blue', 118, 190, 150), [12, 3, 6, 9].map((k) => spot(k * 30, 98, String(k), step > 1 && to && k !== 12 ? 'pale' : undefined, 190, 150)), step > 0 && text(190, 296, to ? `60 − ${n} = ?` : `${n} minutes past ${h}`, 340, 30));
  return talk('time-words', q, [['A whole hour is 60 minutes, all the way round.', pic(0)], [to ? 'To means the gold part is still left before the hour.' : 'Past means the gold part has gone by since the hour.', pic(1)], [to ? 'So the blue part has gone by. It is still the hour before.' : 'The hour is the one we have gone past.', pic(2)], [words[5] ? 'Your turn! How many minutes go after the dots?' : 'Your turn! Which time is it?', pic(2)]], to ? 'Take the minutes away from 60, and use the hour before.' : 'Use the hour, then the minutes past it.');
}
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function calendar(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/The (\d+)(?:st|nd|rd|th) is a (\w+) The (\d+)(?:st|nd|rd|th) is a \?$/);
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[3]), first = DAYS.indexOf(m[2]);
  if (first < 0 || b <= a || b - a > 27) return null;
  // Dates in weekly rows, with the day we know at the top left.
  const rows = Math.ceil((b - a + 1) / 7), w = 50, H = Math.min(56, 230 / rows);
  const pic = (lit: number, ask: boolean) => scene(range(0, 6).map((c) => text(40 + c * w, 34, DAYS[(first + c) % 7].slice(0, 3), 46, 18)), range(0, Math.min(lit, b - a)).flatMap((i) => { const x = 40 + (i % 7) * w, y = 80 + Math.floor(i / 7) * H; return [box(`d${i}`, x - 22, y - H / 2 + 2, 44, H - 4, i === b - a && ask ? 'gold' : i % 7 === 0 ? 'blue' : 'pale', 8), text(x, y, String(a + i), 40, 22, i % 7 === 0 && !(i === b - a && ask) ? 'pale' : 'ink')]; }));
  return talk('calendar', q, [['Start on the day we know.', pic(0, false)], ['Fill in one week. Seven days later is the same day again.', pic(7, false)], ['Keep going to the day we want.', pic(b - a, true)], ['Your turn! Look up the column. What day is the gold one?', pic(b - a, true)]], 'The names of the days are at the top of the columns.');
}

// ---------------------------------------------------------------- stories, money and rates

const numbersIn = (t: string) => (t.replace(/−/g, '-').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
function story(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), v = askOf(q)?.value ?? null;
  // 3 + 7 + 1, $4 + $3 + $8, 8 coins of 10c.
  const plus = line.replace(/\$ ?/g, '').match(/^(\d+(?: \+ \d+){2,}) = \?$/);
  if (plus) return chain(q, plus[1].split(' + ').map(Number));
  if (q.choiceLabels || v === null || q.figure) return null;
  const coins = line.match(/^(\d+) coins of \$?(\d+)c? make/);
  if (coins) return chain(q, range(1, Number(coins[1])).map(() => Number(coins[2])));
  const p = q.prompt ?? '', n = numbersIn(p);
  if (!/[.?]$/.test(p) || p.split(' ').length < 5) return null;
  if (n.length === 3 && close(n[0] + n[1] + n[2], v)) return chain(q, n);
  // 6 on the pond, 4 fly away, 4 more come.
  const moves = TWO_MOVES.exec(p);
  if (moves) return comeAndGo(q, moves, v);
  if (n.length !== 2) return null;
  const [a, b] = n;
  // 6 bottles of 1.2 L make 7.2 L, and so does 6 + 1.2: the words say which sum it is, not only the answer.
  const groups = /\b(each|every|per|costs?|hours?)\b/i.test(p);
  if (!groups && close(a + b, v)) return placeJumps(q, Math.max(a, b), Math.min(a, b), 'story', 'Read the story. Are things being put together? Start with the bigger number.');
  if (!groups && close(Math.abs(a - b), v)) return placeJumps(q, Math.max(a, b), -Math.min(a, b), 'story', 'Read the story. Is something being taken away? Start with the bigger number.');
  if (!groups) return null;
  if (close(a * b, v)) {
    // The amount for one has a dollar sign, a unit or a point; the other number counts them.
    const amount = (k: number) => !Number.isInteger(k) || p.includes(`$${k} `) || new RegExp(`\\b${k} ?(km|kg|g|mL|L|cm|m)\\b`).test(p);
    const [one, many] = amount(b) ? [b, a] : [a, b];
    return slab(q, [['Here is how much for one.', show(one)], ['Multiply by how many there are.', `${show(many)} × ${show(one)} = ?`]], 'Read the story. How much is it for one?', 'story');
  }
  for (const [x, y] of [[a, b], [b, a]]) if (y && close(x / y, v)) return slab(q, [['Here is the whole amount.', show(x)], ['Divide, to find how much it is for one.', `${show(x)} ÷ ${show(y)} = ?`]], 'Read the story. We want to know how much it is for one.', 'story');
  return null;
}
function buying(q: HelpQuestion): Lesson | null {
  const m = q.prompt?.match(/^Each ([\w ]+?) costs \$([\d.]+)\. How much do (\d+) /), can = q.prompt?.match(/^You have \$(\d+)\. Each [\w ]+? costs \$([\d.]+)\. Can you buy (\d+)/);
  const cash = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
  if (m) {
    const [dollars, cents = '0'] = m[2].split('.'), k = Number(m[3]), c = Number(cents.padEnd(2, '0')) / 100;
    return slab(q, c ? [['Do the dollars first.', `${k} × $${dollars} = ${cash(k * Number(dollars))}`], ['Then do the cents.', `${k} × ${Math.round(c * 100)}c = ${cash(Number((k * c).toFixed(2)))}`], ['Add them together.', `${cash(k * Number(dollars))} + ${cash(Number((k * c).toFixed(2)))} = ?`]] : [['Multiply the price by how many.', `${k} × $${dollars} = ?`]], 'Break the price into dollars and cents.', 'money');
  }
  if (!can) return null;
  const have = Number(can[1]), cost = Number((Number(can[2]) * Number(can[3])).toFixed(2));
  return slab(q, [['Work out how much they cost altogether.', `${can[3]} × $${can[2]} = ${cash(cost)}`], ['How much money do you have?', `$${have}`], ['Take the smaller amount away from the bigger one.', have >= cost ? `$${have} − ${cash(cost)} = ?` : `${cash(cost)} − $${have} = ?`]], 'First find the cost. Then see if you have enough.', 'money', 'Your turn! Is it enough? How much is left, or how much more do you need?', 'If the cost is more than you have, you are short.');
}
/** Some go and some come: a jump for each. */
function comeAndGo(q: HelpQuestion, m: RegExpMatchArray, end: number): Lesson | null {
  const start = Number(m[1]), first = Number(m[2]) * (m[3] ? 1 : -1), then = Number(m[4]) * (m[5] ? 1 : -1), mid = start + first;
  if (mid + then !== end) return null;
  const jump = (to: number, by: number, i: number) => ({ to: { at: to, label: show(to) }, label: `${by < 0 ? '−' : '+'}${Math.abs(by)}`, say: by > 0 ? (i ? 'Then jump on again.' : 'Jump on.') : i ? 'Then jump back.' : 'Jump back.' });
  return jumpLesson(q, { kind: 'story', ask: 'land', start: { at: start, label: show(start) }, startSay: 'Start here.', intro: "Let's draw it as jumps on a line.", jumps: [jump(mid, first, 0), jump(end, then, 1)] });
}
/** The digit in the ones place when the ones make 12, and the swap in 52 − 48. */
function columns(q: HelpQuestion): Lesson | null {
  const add = q.prompt?.match(/^In (\d+) \+ (\d+), the ones make (\d+)\.$/), take = q.prompt?.match(/^In (\d+) − (\d+), you swap a ten for 10 ones\.$/);
  if (add && /ones place/.test(lineOf(q))) { const n = Number(add[3]); return slab(q, [['Here is what the ones make.', `${Number(add[1]) % 10} + ${Number(add[2]) % 10} = ${n}`], ['Ten of them make a new ten. That moves to the tens.', `${n} = 1 ten + ?`]], 'Start with the ones column.', 'columns', 'Your turn! Which digit stays in the ones place?', 'Take 10 away from the ones.'); }
  if (take) { const o = Number(take[1]) % 10; return slab(q, [['Here are the ones we start with.', `${o} ones`], ['Swap one ten for 10 ones, and put them in.', `10 + ${o} = ?`]], 'There are not enough ones to take away from.', 'columns', 'Your turn! How many ones are there now?', 'Add 10 to the ones you had.'); }
  const labels = labelsOf(q);
  if (/Which one needs a swap/.test(q.prompt ?? '') && labels?.every((l) => /^\d+ − \d+$/.test(l))) {
    const ones = labels.map((l) => l.split(' − ').map((t) => Number(t) % 10));
    const pic = (n: number) => scene(labels.slice(0, n).flatMap((l, i) => { const y = 24 + i * 72; return [box(`r${i}`, 14, y, 352, 60, 'pale', 12), text(94, y + 31, l, 150, 28), text(268, y + 31, `ones: ${ones[i][0]} − ${ones[i][1]}`, 180, 26, 'blue')]; }));
    return talk('columns', q, [['Only look at the ones.', pic(0)], ['Here are the ones for each sum.', pic(4)], ['Your turn! Which one does not have enough ones to take away?', pic(4)]], 'Look for a top digit that is smaller than the bottom one.');
  }
  return null;
}

// ---------------------------------------------------------------- points on a grid

function gridPoint(q: HelpQuestion): Lesson | null {
  const f = q.figure as { kind?: string; size?: number; points?: { x: number; y: number; label?: string }[] } | undefined, line = lineOf(q), all = `${q.prompt ?? ''} ${line}`;
  if (f?.kind !== 'grid' || !f.points?.length) return null;
  const four = /quadrant/i.test(JSON.stringify(f)) || f.points.some((p) => p.x < 0 || p.y < 0) || /−/.test(all), top = four ? 5 : (f.size ?? 10), low = four ? -5 : 0;
  if (f.points.some((p) => Math.abs(p.x) > top || Math.abs(p.y) > top)) return null;
  const S = 272 / (top - low), X = (x: number) => 62 + (x - low) * S, Y = (y: number) => 290 - (y - low) * S;
  const grid = [...range(low, top).flatMap((k) => [pen(`v${k}`, `M ${X(k)} ${Y(low)} V ${Y(top)}`, k === 0 ? 'ink' : 'off', k === 0 ? 4 : 1.5), pen(`h${k}`, `M ${X(low)} ${Y(k)} H ${X(top)}`, k === 0 ? 'ink' : 'off', k === 0 ? 4 : 1.5)]), ...range(low, top).filter((k) => k !== 0).flatMap((k) => [text(X(k), Y(low) + 14, show(k), 28, 15), text(X(low) - 16, Y(k), show(k), 28, 15)])];
  const walk = (x: number, y: number, n: number) => [n > 0 && x !== 0 && pen('wx', `M ${X(0)} ${Y(0)} H ${X(x)}`, 'blue', 7), n > 1 && y !== 0 && pen('wy', `M ${X(x)} ${Y(0)} V ${Y(y)}`, 'red', 7)].filter(Boolean) as Shape[];
  const dot = (p: { x: number; y: number; label?: string }, i: number, tone: Tone = 'ink') => [{ id: `p${i}`, k: 'circle' as const, x: X(p.x), y: Y(p.y), r: 9, tone }, ...(p.label ? [text(X(p.x) + 17, Math.max(16, Y(p.y) - 14), p.label, 30, 22)] : [])];
  const which = line.match(/^\((−?\d+), (−?\d+)\) is point \?$/);
  if (which) {
    const [x, y] = [num(which[1])!, num(which[2])!], pic = (n: number) => scene(grid, walk(x, y, n), f.points!.flatMap((p, i) => dot(p, i)));
    return talk('grid', q, [['Start where the two dark lines cross.', pic(0)], ['The first number says how far across. Minus means left.', pic(1)], ['The second number says how far up. Minus means down.', pic(2)], ['Your turn! Which point is there?', pic(2)]], 'Follow the blue line across, then the red line up or down.');
  }
  const move = line.match(/^Start at \((\d+), (\d+)\)\. Move (\d+) (right|left|up|down)\. Now at/);
  if (move) {
    const [x, y, k] = move.slice(1, 4).map(Number), way = move[4], to = { x: x + (way === 'right' ? k : way === 'left' ? -k : 0), y: y + (way === 'up' ? k : way === 'down' ? -k : 0) }, across = way === 'left' || way === 'right';
    if (to.x > top || to.y > top || to.x < low || to.y < low) return null;
    const pic = (n: number) => scene(grid, dot({ x, y }, 0, n ? 'off' : 'ink'), n > 0 && [pen('mv', `M ${X(x)} ${Y(y)} L ${X(to.x)} ${Y(to.y)}`, 'gold', 8), ...dot(to, 1, 'blue')]);
    return talk('grid', q, [['Here is where we start.', pic(0)], [across ? 'Going left or right changes the first number.' : 'Going up or down changes the second number.', pic(0)], ['Move along the grid.', pic(1)], ['Your turn! Where is the blue dot now?', pic(1)]], across ? 'Count along from the first number.' : 'Count along from the second number.');
  }
  const ask = all.match(/What is the (x|y) (?:value|number) of (?:the point|point (\w))/);
  if (!ask) return null;
  const p = ask[2] ? f.points.find((o) => o.label === ask[2]) ?? (f.points.length === 1 ? f.points[0] : undefined) : f.points[0];
  if (!p) return null;
  const pic = (n: number) => scene(grid, walk(p.x, p.y, n), f.points!.flatMap((o, i) => dot(o, i)));
  return talk('grid', q, [['Start where the two dark lines cross.', pic(0)], ['Walk across first. That is the x number.', pic(1)], ['Then walk up or down to the point. That is the y number.', pic(2)], [ask[1] === 'x' ? 'Your turn! How far across did we walk?' : 'Your turn! How far up or down did we walk?', pic(2)]], ask[1] === 'x' ? 'Look at the numbers along the bottom line, at the end of the blue walk.' : 'Look at the numbers up the side, level with the point.');
}

/** 1 cm² = ? mm²: each side is cut up, so the squares multiply. */
function squareUnits(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), m = line.match(/^(\d+) (cm|m)² = \? (mm|cm)²$/);
  if (m) { const k = m[2] === 'cm' ? 10 : 100; return slab(q, [['Each side is cut into smaller parts.', `1 ${m[2]} = ${k} ${m[3]}`], ['A square has two sides, so multiply twice.', `${k} × ${k} = ${show(k * k)}`], ['Then multiply by how many squares there are.', `${m[1]} × ${show(k * k)} = ?`]], 'Picture one square, cut into tiny squares.', 'square-units'); }
  return null;
}
/** 58% × 60 = 60% × ? */
function swap(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(\d+)% × (\d+) = (\d+)% × \?$/);
  return m && m[2] === m[3] ? slab(q, [['Percent means divide by 100. It does not matter which number we divide.', `${m[1]} × ${m[2]} ÷ 100`], ['So the two numbers can swap places.', `${m[2]} × ? ÷ 100`]], 'Look at the numbers on both sides.', 'swap', 'Your turn! Which number is missing on the other side?', 'The same two numbers must be on both sides.') : null;
}
/** 11 + ? = 0. */
function opposite(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(\d+) \+ \? = 0$/);
  return m ? throughZero(q, Number(m[1]), -Number(m[1]), 'opposite', 'Start here. How do we get back to zero?', '?', 'Your turn! Which way did we go, and how far?') : null;
}
/** "How many more children chose birds than cats?" with a graph: two bars side by side. */
function howManyMore(q: HelpQuestion): Lesson | null {
  const f = q.figure as { kind?: string; labels?: string[]; values?: number[] } | undefined, m = (q.prompt ?? '').match(/^How (?:many|much) more .*?\b(?:chose|read|come by|have|did \w+ \w+)?\b/);
  if (!m || f?.kind !== 'graph' || !f.labels || !f.values) return null;
  const said = q.prompt!.toLowerCase(), v = askOf(q)?.value;
  const used = f.labels.map((l, i) => ({ l, v: f.values![i], at: said.indexOf(l.toLowerCase()) })).filter((x) => x.at >= 0);
  if (used.length !== 2 || v === null || Math.abs(used[0].v - used[1].v) !== v) return null;
  return countUp(q, Math.min(used[0].v, used[1].v), Math.max(used[0].v, used[1].v), 'how-many-more', 'Read the two numbers from the graph. How far apart are they?');
}

/** Adding, taking away or timesing by nought, one or itself. */
function zeros(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^(\d+) ([+−-]) (\d+) = \?$/);
  if (!m || q.choiceLabels) return null;
  const a = Number(m[1]), b = Number(m[3]), big = Math.max(a, b);
  if ((a && b && !(m[2] !== '+' && a === b)) || !big || big > 20) return null;
  const plus = m[2] === '+', gone = !plus && b > 0, w = Math.min(56, 340 / Math.min(big, 10));
  const pic = (off: boolean) => scene(range(0, big - 1).map((i): Shape => ({ id: `z${i}`, k: 'circle', x: 190 + ((i % 10) - (Math.min(big, 10) - 1) / 2) * w, y: 130 + Math.floor(i / 10) * 60, r: Math.min(24, w / 2 - 3), tone: off ? 'off' : 'blue' })));
  return talk('zeros', q, [['Here is what we have.', pic(false)], [gone ? 'Take them all away. They go grey.' : plus ? 'Adding zero means putting in nothing. Nothing changes.' : 'Taking away zero means taking nothing. Nothing changes.', pic(gone)], [gone ? 'Your turn! How many are left?' : 'Your turn! How many are there now?', pic(gone)]], gone ? 'There are none left.' : 'Count the dots.');
}
/** 7.7 × ? = 770 and ? ÷ 10 = 3.4. */
function whichTen(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), m = line.match(/^([\d.]+) ([×÷]) \? = ([\d. ]+)$/), n = line.match(/^\? ([×÷]) (10+) = ([\d.]+)$/);
  if (m && num(m[3])) {
    const a = Number(m[1]), b = num(m[3])!, r = Math.round(m[2] === '×' ? b / a : a / b);
    if (![10, 100, 1000].includes(r)) return null;
    const up = m[2] === '×', rows: [string, string][] = [];
    for (let k = 10, v = a; k <= r; k *= 10) { const next = Number((up ? v * 10 : v / 10).toFixed(6)); rows.push([rows.length ? 'Not there yet. Do it again.' : up ? 'Try multiplying by 10.' : 'Try dividing by 10.', `${show(v)} ${m[2]} 10 = ${show(next)}`]); v = next; }
    return slab(q, rows, up ? 'Each ten makes the number ten times bigger.' : 'Each divide makes the number ten times smaller.', 'which-ten', 'Your turn! How many tens did we use? What number is that?', 'One ten is 10. Two tens multiplied make 100. Three make 1000.');
  }
  if (!n) return null;
  return slab(q, [['Here is the sum.', line], ['Undo it by doing the opposite.', `${n[3]} ${flip[n[1]]} ${n[2]} = ?`]], 'Work backwards to find the start number.', 'which-ten');
}
/** Tidy numbers: which way works for 61 + 79? */
function tidyWay(q: HelpQuestion): Lesson | null {
  const m = q.prompt?.match(/^Which way works for (\d+) ([+−]) (\d+)\?$/), right = askOf(q)?.answer;
  if (!m || !right) return null;
  const b = Number(m[3]), t = Math.round(b / 10) * 10, d = t - b;
  if (d <= 0) return null;
  const plus = m[2] === '+';
  return slab(q, [['The second number is close to a tidy number.', `${b} → ${t}`], [plus ? 'Add the tidy number first.' : 'Take away the tidy number first.', `${m[1]} ${m[2]} ${t}`], [plus ? 'We added too many. So take the extra back off.' : 'We took away too many. So put the extra back.', `${plus ? '−' : '+'} ${d}`]], 'Tidy numbers end in zero. They are easy to use.', 'tidy-way', 'Your turn! Which way says that?', 'Read the gold line with the line above it.');
}
/** Which three numbers come next? */
function nextThree(q: HelpQuestion): Lesson | null {
  const m = lineOf(q).match(/^([\d, ]+) then \?$/), v = m?.[1].split(',').map(Number);
  if (!v || v.length < 3 || !q.choiceLabels) return null;
  const d = v[1] - v[0];
  if (v.some((x, i) => i > 0 && x - v[i - 1] !== d)) return null;
  const shown = v.slice(-3), w = 116;
  const pic = (n: number) => scene(shown.flatMap((x, i) => [box(`n${i}`, 22 + i * w, 130, 100, 70, 'blue', 12), text(72 + i * w, 166, show(x), 92, 36, 'pale')]), range(0, Math.min(n, 2) - 1).flatMap((i) => [pen(`j${i}`, `M ${72 + i * w} 122 Q ${72 + (i + 0.5) * w} 70 ${72 + (i + 1) * w} 122`, 'red', 5), text(72 + (i + 0.5) * w, 70, `${d > 0 ? '+' : '−'}${Math.abs(d)}`, 90, 28, 'red')]), n > 2 && text(190, 250, `${show(v[v.length - 1])} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ?`, 340, 36));
  return talk('next-three', q, [['Look at the last few numbers.', pic(0)], ['How much does it change each time?', pic(1)], ['Check the next jump. It is the same.', pic(2)], ['So keep doing the same to the last number.', pic(3)], ['Your turn! Which three numbers come next?', pic(3)]], 'Work out the first new number. Then find the choice that starts with it.');
}
/** Which is bigger, 0.42 or 0.4? */
function biggerDecimal(q: HelpQuestion): Lesson | null {
  const l = q.choiceLabels ?? q.choices?.map(String);
  if (!/^Which is (bigger|smaller)\?$/.test(lineOf(q)) || l?.length !== 2 || !l.every((t) => /^\d+\.\d+$/.test(t))) return null;
  const long = Math.max(...l.map((t) => t.split('.')[1].length)), full = l.map((t) => t.padEnd(t.split('.')[0].length + 1 + long, '0'));
  return slab(q, [['Here is the first number.', full[0]], ['Here is the second number.', full[1]]], 'Give both numbers the same number of places. A zero on the end changes nothing.', 'bigger-decimal', /bigger/.test(lineOf(q)) ? 'Your turn! Which one is bigger?' : 'Your turn! Which one is smaller?', 'Look at the numbers from the left, one place at a time.');
}
/** Chance of not winning, cube roots, next square, isosceles base angles, a square's side from its perimeter. */
function rest(q: HelpQuestion): Lesson | null {
  const line = lineOf(q), p = q.prompt ?? '';
  let m = p.match(/^The chance of [a-z ]+? is (0\.\d+)$/);
  if (m && /^Chance of not? /.test(line)) return slab(q, [['It happens, or it does not. All the chance together makes 1.', `${m[1]} + ? = 1`], ['Take away the chance that it happens.', `1 − ${m[1]} = ?`]], 'Something is certain when the chance is 1.', 'not-chance');
  if ((m = line.match(/^Cube root of (\d+) = \?$/))) return slab(q, [['Try 2.', '2 × 2 × 2 = 8'], ['Try the next numbers, until you get there.', `? × ? × ? = ${m[1]}`]], 'We want a number that is multiplied three times to make this.', 'cube-root', 'Your turn! Which number works?', 'Multiply the number by itself, then by itself again.');
  if ((m = line.match(/^The next square number after (\d+) = \?$/))) { const r = Math.floor(Math.sqrt(Number(m[1]))); return slab(q, [['This square number is not past it yet.', `${r} × ${r} = ${r * r}`], ['So try the next one.', `${r + 1} × ${r + 1} = ?`]], 'A square number is a number times itself.', 'next-square'); }
  if ((m = p.match(/^An isosceles triangle: the top angle is (\d+)° and the two base angles are equal$/))) return slab(q, [['A triangle has 180 degrees. Take away the top angle.', `180 − ${m[1]} = ${180 - Number(m[1])}`], ['The other two are the same size. So share it in two.', `${180 - Number(m[1])} ÷ 2 = ?`]], 'Two of the angles are the same size.', 'isosceles');
  if ((m = p.match(/^A square with a perimeter of (\d+) cm$/)) && /^Side/.test(line)) return slab(q, [['The perimeter is all the way around. A square has 4 sides the same.', `4 × ? = ${m[1]}`], ['So divide by 4.', `${m[1]} ÷ 4 = ?`]], 'We want just one side.', 'square-side');
  if ((m = p.match(/^A cube with (\d+) cm sides$/)) && /^Volume/.test(line)) { const s = Number(m[1]); return slab(q, [['Find how many small cubes are in one layer.', `${s} × ${s} = ${s * s}`], ['Then multiply by how many layers there are.', `${s * s} × ${s} = ?`]], 'Every side of a cube is the same length.', 'cube'); }
  if ((m = line.match(/^(Double|Half of) (\d+(?:\.\d+)?) = \?$/))) {
    const v = Number(m[2]), point = !Number.isInteger(v), tens = point ? Math.floor(v) : Math.floor(v / 10) * 10, left = Number((v - tens).toFixed(2)), twice = m[1] === 'Double', op = twice ? '× 2' : '÷ 2', k = twice ? 2 : 0.5;
    // 30, 150 and 0.4: one easy fact, then the zeros or the point.
    if (!tens || !left) {
      let d = v, by = 0;
      while (!Number.isInteger(Number(d.toFixed(6)))) { d *= 10; by--; }
      d = Math.round(d);
      while (by >= 0 && d % 10 === 0 && (twice || (d / 10) % 2 === 0)) { d /= 10; by++; }
      return !by || !Number.isInteger(d * k) ? null : near(q, twice ? `2 × ${d} = ${d * 2}` : `${d} ÷ 2 = ${d / 2}`, by > 0 ? `× ${show(10 ** by)}` : `÷ ${show(10 ** -by)}`, by > 0);
    }
    return slab(q, [[point ? 'Do the whole number first.' : 'Do the tens first.', `${show(tens)} ${op} = ${show(tens * k)}`], [point ? 'Now do the part after the point.' : 'Now do the ones.', `${show(left)} ${op} = ${show(Number((left * k).toFixed(3)))}`], ['Put them together.', `${show(tens * k)} + ${show(Number((left * k).toFixed(3)))} = ?`]], twice ? 'Double means two lots. Break the number into two easy parts.' : 'Half means share it in two. Break the number into two easy parts.', 'double-parts');
  }
  if ((m = line.match(/^(\d+) in (\d+) = \? %$/))) return slab(q, [['Percent means out of 100. Share 100 to find one part.', `100 ÷ ${m[2]} = ${100 / Number(m[2])}`], ['Then multiply by how many parts we have.', `${m[1]} × ${100 / Number(m[2])} = ?`]], 'Turn the chance into a percent.', 'in-percent');
  if ((m = line.match(/^(\d+) and \? are a factor pair of (\d+)$/))) return slab(q, [['A factor pair is two numbers that multiply to make it.', `${m[1]} × ? = ${m[2]}`], ['So divide to find the other one.', `${m[2]} ÷ ${m[1]} = ?`]], 'Find the partner.', 'factor-partner');
  if ((m = line.match(/^(\d+) m³ = \? L$/))) return slab(q, [['This is one to remember.', '1 m³ = 1000 L'], ['Multiply by how many there are.', `${m[1]} × 1000 = ?`]], 'Picture a big cube, one metre each way.', 'litre-cubes');
  if ((m = line.match(/^(\d+) (mL|L) = \? cm³$/))) return slab(q, m[2] === 'mL' ? [['One millilitre fits exactly in one small cube.', '1 mL = 1 cm³'], ['So the numbers are the same.', `${m[1]} mL = ? cm³`]] : [['One litre is 1000 small cubes.', '1 L = 1000 cm³'], ['Multiply by how many litres there are.', `${m[1]} × 1000 = ?`]], 'Picture a small cube, one centimetre each way.', 'litre-cubes');
  if ((m = p.match(/^\w+ is (\d+)(?:st|nd|rd|th) in the line\. \w+ is (\d+) places? (behind|in front)\.$/))) return slab(q, [[m[3] === 'behind' ? 'Behind means further from the front. The number gets bigger.' : 'In front means closer to the front. The number gets smaller.', `${m[1]} ${m[3] === 'behind' ? '+' : '−'} ${m[2]} = ?`]], 'The first in the line is at the front.', 'in-line');
  return null;
}

export const STEP_LESSONS: ((q: HelpQuestion) => Lesson | null)[] = [zeros, opposite, whichTen, tidyWay, nextThree, biggerDecimal, rest, equation, substitute, likeTerms, whichRule, brackets, powers, factors, bedmas, signLesson, balance, averages, angleSum, polygonAngles, turns, clock, timeWords, calendar, gridPoint, squareUnits, swap, buying, columns, howManyMore, story];
