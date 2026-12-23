/**
 * Classroom materials in Help me for Years 1-3 (James picked all 14 on 5 Dec 2026 NZ; mock-ups
 * https://claude.ai/artifact/H8gtiDA5CdchSaQM3LpfBt). materialFor() reads what the question shows and returns the
 * material to draw in its Help me card (shared/maths/pictures/materials.ts), with its own card when the material needs
 * its own steps (count the Base 10 blocks, go down a row on the hundreds board). Without a card, the material goes in
 * the first Help me card, whose steps already fit it ("Say the days in order" and the calendar).
 */
import type { Blocks, Material } from '../pictures/materials';
import { num, sum, type Sum } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion } from './types';
import { materialFor456 } from './materials456';
import { materialFor78 } from './materials78';

export interface MaterialHelp {
  material: Material;
  /** Its own card (steps for this material); without one the material joins the first card. */
  card?: HelpCard;
}

const card = (kind: string, title: string, steps: string[], show: string[]): HelpCard => ({ kind, title, steps, show });
const isInt = (n: number | null): n is number => n !== null && Number.isInteger(n);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const digitsOf = (n: number): Blocks => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
const text = (q: HelpQuestion) => [q.prompt ?? '', ...q.parts].join(' ');

/** "4 flats, 4 rods and 9 cubes", the blocks as said. */
function blockWords(b: Blocks): string {
  const bits = [b.h ? plural(b.h, 'flat') : '', b.t ? plural(b.t, 'rod') : '', b.o ? plural(b.o, 'cube') : ''].filter(Boolean);
  return bits.length <= 1 ? bits[0] ?? 'no blocks' : `${bits.slice(0, -1).join(', ')} and ${bits[bits.length - 1]}`;
}

/** Counting the blocks the way a pupil does: hundreds, then on in tens, then in ones ("100, 200, 210, 211"). */
function countAlong(b: Blocks): string {
  const out: number[] = [];
  let v = 0;
  for (let i = 0; i < (b.h ?? 0); i++) out.push((v += 100));
  for (let i = 0; i < (b.t ?? 0); i++) out.push((v += 10));
  for (let i = 0; i < (b.o ?? 0); i++) out.push((v += 1));
  return out.length > 12 ? [...out.slice(0, 3), '…', ...out.slice(-3)].join(', ') : out.join(', ');
}

const blockKey = 'Flats are hundreds, rods are tens and little cubes are ones.';
const blockKeyTens = 'Each rod is 1 ten. Each little cube is 1 one.';

// ---------- Base 10 blocks ----------

const PLACE: Record<string, number> = { hundred: 100, hundreds: 100, ten: 10, tens: 10, one: 1, ones: 1 };
const placeOf = (t: string | undefined) => PLACE[(t ?? '').replace(/,$/, '')] ?? null;

/** "5 tens and 7 ones = ?", "1 hundred, 4 tens and 3 ones = ?", "1 ten = ?": the blocks given, the number asked. */
function readPlaces(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length < 3 || p[p.length - 1] !== '?' || p[p.length - 2] !== '=') return null;
  const b: Blocks = {};
  let total = 0;
  for (let i = 0; i < p.length - 2; i++) {
    if (p[i] === 'and') continue;
    const n = num(p[i]);
    const place = placeOf(p[i + 1]);
    if (!isInt(n) || !place) return null;
    const key = place === 100 ? 'h' : place === 10 ? 't' : 'o';
    b[key] = n;
    total += n * place;
    i++;
  }
  if (!total || total > 999) return null;
  const key = b.h ? blockKey : blockKeyTens;
  return {
    material: { kind: 'blocks', set: b },
    card: card('base-ten', 'Count the blocks', [key, `Here they are: ${blockWords(b)}.`, `Count the big ones first, then count on with the smaller ones. What number is it? ?`], [`${countAlong(b)}.`, answerLine(total)]),
  };
}

/** "79 = ? tens and 9 ones", "143 = ? hundreds, 4 tens and 3 ones", "10 = ? tens": the number in blocks, one place asked. */
function buildPlaces(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  const n = num(p[0]);
  if (!isInt(n) || p[1] !== '=' || n < 1 || n > 999 || /untie|tie/i.test(q.prompt ?? '')) return null;
  let given = 0;
  let asked: number | null = null;
  for (let i = 2; i < p.length; i++) {
    if (p[i] === 'and') continue;
    const place = placeOf(p[i + 1]);
    if (!place) return null;
    if (p[i] === '?') asked = place;
    else {
      const v = num(p[i]);
      if (!isInt(v)) return null;
      given += v * place;
    }
    i++;
  }
  if (!asked) return null;
  const answer = (n - given) / asked;
  const b = digitsOf(n);
  // Only the usual way of writing it (the number's own digits), so the blocks match the question.
  if (!isInt(answer) || answer !== (asked === 100 ? Math.floor(n / 100) : Math.floor(n / asked) % 10)) return null;
  const name = asked === 100 ? 'flats' : asked === 10 ? 'rods' : 'cubes';
  const what = asked === 100 ? 'hundreds' : asked === 10 ? 'tens' : 'ones';
  return {
    material: { kind: 'blocks', set: b },
    card: card('base-ten', 'Count the blocks', [b.h ? blockKey : blockKeyTens, `Here is ${n} in blocks.`, `Count the ${name}. How many ${what}? ?`], [`${n} is ${blockWords(b)}.`, answerLine(answer)]),
  };
}

/** A place-sized number (7, 40, 300) and its place. */
function onePlace(n: number): number | null {
  if (n >= 1 && n <= 9) return 1;
  if (n >= 10 && n <= 90 && n % 10 === 0) return 10;
  if (n >= 100 && n <= 900 && n % 100 === 0) return 100;
  return null;
}

/** "100 + 10 + 7 = ?", "400 + 40 + 8 = ?": each part is one kind of block. */
function makeFromParts(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (p.length < 5 || p[p.length - 1] !== '?' || p[p.length - 2] !== '=') return null;
  const nums: number[] = [];
  for (let i = 0; i < p.length - 2; i++) {
    if (i % 2 === 1) {
      if (p[i] !== '+') return null;
      continue;
    }
    const n = num(p[i]);
    if (!isInt(n) || !onePlace(n)) return null;
    nums.push(n);
  }
  if (nums.length < 3 && !(nums.length === 2 && nums.some((n) => n === 100))) return null;
  const places = nums.map((n) => onePlace(n));
  if (new Set(places).size !== places.length) return null;
  const total = nums.reduce((a, b) => a + b, 0);
  const b = digitsOf(total);
  return {
    material: { kind: 'blocks', set: b },
    card: card('base-ten', 'Count the blocks', [blockKey, `${nums.join(' + ')} is ${blockWords(b)}.`, `Count the big ones first, then count on with the smaller ones. What number is it? ?`], [`${countAlong(b)}.`, answerLine(total)]),
  };
}

/** "300 + 500", "693 − 200", "41 + 20"-sized sums to 1000 with no carrying or swapping blocks: blocks, more blocks or crossed ones. */
function blockSum(s: Sum): MaterialHelp | null {
  const { a, b, c, op } = s;
  if (op !== '+' && op !== '−') return null;
  // Teen facts keep their ten-frames; the blocks are for sums with tens or hundreds in them.
  const known = [a, b, c].filter((v): v is number => v !== null);
  if (known.some((v) => !Number.isInteger(v) || v < 0 || v > 1000) || Math.max(...known) <= 20) return null;
  if (c === null && a !== null && b !== null) {
    if (op === '+') {
      const A = digitsOf(a), B = digitsOf(b);
      if (a + b > 999 || A.o! + B.o! > 9 || A.t! + B.t! > 9) return null;
      const total = a + b;
      return {
        material: { kind: 'blocks', set: A, add: B },
        card: card('base-ten', 'Put the blocks together', [b >= 100 || a >= 100 ? blockKey : blockKeyTens, `${a} is ${blockWords(A)}. Add ${blockWords(B)} for ${b}.`, `Put the same kinds together and count them all. What number is it? ?`], [`${a} + ${b}: ${countAlong(digitsOf(total))}.`, answerLine(total)]),
      };
    }
    const A = digitsOf(a), B = digitsOf(b);
    if (a === 1000 && b % 100 === 0) {
      return {
        material: { kind: 'blocks', set: { h: 10 }, cross: { h: b / 100 } },
        card: card('base-ten', 'Take away flats', ['1000 is 10 flats of 100.', `Take away ${b}: cross out ${plural(b / 100, 'flat')}.`, `How many flats are left, and what number is that? ?`], [`10 − ${b / 100} = ${10 - b / 100} flats.`, answerLine(a - b)]),
      };
    }
    if (a > 999 || A.o! < B.o! || A.t! < B.t! || A.h! < B.h!) return null;
    return {
      material: { kind: 'blocks', set: A, cross: B },
      card: card('base-ten', 'Take the blocks away', [a >= 100 ? blockKey : blockKeyTens, `${a} is ${blockWords(A)}. Cross out ${blockWords(B)} for ${b}.`, `Count the blocks that are left. What number is it? ?`], [`${a} − ${b}: ${blockWords(digitsOf(a - b))} are left.`, answerLine(a - b)]),
    };
  }
  // "200 + ? = 300", "400 + ? = 1000": empty spaces to fill.
  if (op === '+' && c !== null && (a === null) !== (b === null)) {
    const have = (a ?? b)!;
    const need = c - have;
    const place = c % 100 === 0 && have % 100 === 0 ? 100 : c % 10 === 0 && have % 10 === 0 && c <= 100 ? 10 : null;
    if (!place || need <= 0) return null;
    const key = place === 100 ? 'h' : 't';
    const name = place === 100 ? 'flat' : 'rod';
    return {
      material: { kind: 'blocks', set: { [key]: have / place }, empty: { [key]: need / place } },
      card: card('base-ten', 'Fill the spaces', [`Each ${name} is ${place}. ${have} is ${plural(have / place, name)}.`, `${c} is ${plural(c / place, name)}. The dashed spaces still need filling.`, `How many ${name}s fill the spaces, and what number is that? ?`], [`${c / place} − ${have / place} = ${plural(need / place, name)}.`, answerLine(need)]),
    };
  }
  return null;
}

/** "7 × 10 = ?", "10 × 4 = ?": rods of ten. */
function timesTen(s: Sum): MaterialHelp | null {
  if (s.op !== '×' || s.c !== null || s.a === null || s.b === null) return null;
  const n = s.a === 10 ? s.b : s.b === 10 ? s.a : null;
  if (!isInt(n) || n < 1 || n > 10) return null;
  return {
    material: { kind: 'blocks', set: { t: n } },
    card: card('base-ten', 'Count the rods', [`Each rod is 1 ten. Here ${n === 1 ? 'is 1 rod' : `are ${n} rods`}.`, n === 1 ? 'Count the rod in tens: 10.' : 'Count them in tens: 10, 20, 30 …', `${plural(n, 'ten')} is ?`], [`${Array.from({ length: n }, (_, i) => (i + 1) * 10).join(', ')}.`, answerLine(n * 10)]),
  };
}

// ---------- bundles of sticks ----------

function sticks(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  if (/^Tie the sticks/i.test(q.prompt ?? '')) {
    const n = num(p[0]);
    const loose = num(p[6]);
    if (!isInt(n) || !isInt(loose) || (n - loose) % 10 !== 0) return null;
    return { material: { kind: 'sticks', bundles: (n - loose) / 10, loose } };
  }
  if (/^Untie one ten/i.test(q.prompt ?? '')) {
    const n = num(p[0]);
    if (!isInt(n) || n < 10) return null;
    return { material: { kind: 'sticks', bundles: Math.floor(n / 10), loose: n % 10, untie: true } };
  }
  return null;
}

// ---------- hundreds board ----------

/** The board's window for these numbers: 0-99 or rows of ten from 1, 11 … (at most 10 rows). */
function window(nums: number[]): { first: number; rows: number } | null {
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  if (lo < 0 || hi > 1000) return null;
  const first = lo === 0 ? 0 : Math.floor((lo - 1) / 10) * 10 + 1;
  if (first === 0 && hi > 99) return null;
  const rows = Math.floor((hi - first) / 10) + 1;
  if (rows > 10) return null;
  // A full 1-100 board when the numbers are in it, like the one on the classroom wall.
  if (first >= 1 && hi <= 100) return { first: 1, rows: 10 };
  return { first, rows: Math.max(rows, 3) };
}

/** Ten more and ten less (14 + 10, 10 less than 47, 41 + 20, 19 − 1 bundle of ten). */
function tenMore(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  let start: number | null = null;
  let change: number | null = null;
  const m = /^(\d+) (more|less) than (\d+) = \?$/.exec(p.join(' '));
  const b = /^(\d+) ([+−]) 1 bundle of ten = \?$/.exec(p.join(' '));
  if (m) {
    start = Number(m[3]);
    change = (m[2] === 'more' ? 1 : -1) * Number(m[1]);
  } else if (b) {
    start = Number(b[1]);
    change = b[2] === '+' ? 10 : -10;
  } else {
    const s = sum(q);
    if (!s || s.c !== null || s.a === null || s.b === null || (s.op !== '+' && s.op !== '−')) return null;
    if (s.b % 10 === 0 && s.b <= 90 && s.b > 0 && (s.op === '+' ? s.a + s.b : s.a) <= 100) {
      start = s.a;
      change = s.op === '+' ? s.b : -s.b;
    } else if (s.op === '+' && s.a === 10) {
      start = s.b;
      change = 10;
    } else return null;
  }
  if (change === null || start === null || change % 10 !== 0 || change === 0) return null;
  const end = start + change;
  // "14 + 1 bundle of ten": a rod is a bundle of ten, so show the number as blocks first (the board comes after).
  if (b && change > 0 && start >= 1 && end <= 99) {
    const A = digitsOf(start), up = true;
    return {
      material: up ? { kind: 'blocks', set: A, add: { t: 1 } } : { kind: 'blocks', set: A, cross: { t: 1 } },
      card: card('base-ten', up ? 'Add a bundle of ten' : 'Take a bundle of ten away',
        [blockKeyTens, `${start} is ${blockWords(A)}. A bundle of ten is 1 rod.`, `${up ? 'Add 1 more rod' : 'Take 1 rod away'}. The cubes stay the same. What number is it now? ?`],
        [`${start} ${up ? '+' : '−'} 10: ${blockWords(digitsOf(end))}.`, answerLine(end)]),
    };
  }
  // Teen facts ("5 + 10", "11 − 10") keep their ten-frames.
  if (!m && !b && Math.max(start, end) <= 20) return null;
  // 100 more than 147, 10 less than 891: Base 10 blocks.
  if (start > 100 || end > 100 || Math.abs(change) >= 100) return blockSum({ a: start, b: Math.abs(change), c: null, op: change > 0 ? '+' : '−' });
  if (start < 1 || end < 1 || start > 100 || end > 100) return null;
  const rows = Math.abs(change) / 10;
  const down = change > 0;
  const path = Array.from({ length: rows + 1 }, (_, i) => start! + (down ? 10 : -10) * i);
  return {
    material: { kind: 'board', first: 1, rows: 10, marks: [start], ask: end, arrow: { from: start, to: end, label: `${down ? '+' : '−'}${Math.abs(change)}` } },
    card: card(
      'hundreds-board',
      `Go ${down ? 'down' : 'up'} the hundreds board`,
      [`Find ${start} on the hundreds board.`, `Each row ${down ? 'down' : 'up'} is 10 ${down ? 'more' : 'less'}. Go ${down ? 'down' : 'up'} ${plural(rows, 'row')}, in the same column.`, `What number is hiding in the ? square?`],
      [`${path.join(' → ')}.`, answerLine(end)],
    ),
  };
}

/** "Before 60 comes ?", "After 76 comes ?": the number coloured on the board, '?' on the square next to it. */
function neighbour(q: HelpQuestion): MaterialHelp | null {
  const m = /^(Before|After) (\d+) comes \?$/.exec(q.parts.join(' '));
  if (!m) return null;
  const n = Number(m[2]);
  const ask = m[1] === 'After' ? n + 1 : n - 1;
  if (n < 21 || ask > 100) return null;
  const win = window([n, ask]);
  return win ? { material: { kind: 'board', first: win.first, rows: win.rows, marks: [n], ask } } : null;
}

/** A counting pattern on the board ("40, 50, 60, ?", "1, ?, 21, 31", "15, 12, 9, ?"): the numbers coloured, '?' in its square. */
function pattern(q: HelpQuestion): MaterialHelp | null {
  const items = q.parts.map((t) => t.replace(/,$/, ''));
  if (items.length < 3 || items.filter((t) => t === '?').length !== 1) return null;
  const vals = items.map((t) => (t === '?' ? null : num(t)));
  if (vals.some((v, i) => (v === null ? items[i] !== '?' : !Number.isInteger(v)))) return null;
  const at = vals.indexOf(null);
  const known = vals.map((v, i) => ({ v, i })).filter((x): x is { v: number; i: number } => x.v !== null);
  const step = (known[1].v - known[0].v) / (known[1].i - known[0].i);
  if (!isInt(step) || step === 0 || Math.abs(step) > 10 || !known.every((x) => x.v === known[0].v + step * (x.i - known[0].i))) return null;
  const ask = known[0].v + step * (at - known[0].i);
  const all = [...known.map((x) => x.v), ask];
  const win = window(all);
  if (!win || ask < 0) return null;
  const size = Math.abs(step);
  const how =
    size === 10 ? `Each jump of 10 is one row ${step > 0 ? 'down' : 'up'}, in the same column.` : size === 1 ? `Each jump of 1 is the next square ${step > 0 ? 'along' : 'back'}.` : `Each jump of ${size} moves ${size} squares ${step > 0 ? 'along' : 'back'}.`;
  const from = at > 0 ? vals[at - 1]! : vals[at + 1]!;
  const sign = at > 0 ? (step > 0 ? '+' : '−') : step > 0 ? '−' : '+';
  return {
    material: { kind: 'board', first: win.first, rows: win.rows, marks: known.map((x) => x.v), ask },
    card: card('hundreds-board', Math.max(...all) > 100 ? 'See it on the number board' : 'See it on the hundreds board', ['The numbers are coloured on the board.', how, `Count ${size === 1 ? 'one square' : `${size} squares`} from ${from}. What number is hiding in the ? square?`], [`${from} ${sign} ${size} = ${ask}.`, answerLine(ask)]),
  };
}

// ---------- place value house ----------

function house(q: HelpQuestion): MaterialHelp | null {
  const all = text(q);
  const w = /^In (\d{2,3}), the (\d) is worth \?$/.exec(q.parts.join(' '));
  if (w) {
    const col = w[1].indexOf(w[2]);
    if (col < 0 || w[1].lastIndexOf(w[2]) !== col) return null;
    return { material: { kind: 'house', rows: [w[1]], mark: col + (3 - w[1].length) } };
  }
  const split = /^(\d{3}) = (\d00) \+ \?$/.exec(q.parts.join(' '));
  if (split) return { material: { kind: 'house', rows: [split[1]], mark: 0 } };
  if (/\b(biggest|smallest)\b/i.test(all) && q.choiceLabels?.every((l) => /^\d{1,3}$/.test(l))) return { material: { kind: 'house', rows: [...q.choiceLabels] } };
  return null;
}

// ---------- number line with jumps ----------

const UP = /\b(more|finds?|gets?|buys?|gives? (?:him|her|them)|hop on|swim in|come|comes|join|joins|on|in|picks?|grows?|adds?)\b/i;
const DOWN = /\b(away|gives? away|eats?|loses?|off|spends?|sells?|out|fly away|hop off|leave|leaves|uses?|breaks?|pops?)\b/i;

function jumps(q: HelpQuestion): MaterialHelp | null {
  const s = sum(q);
  if (s && s.op === '−') {
    if (s.a === null && s.b !== null && s.c !== null && s.c + s.b <= 100) {
      return { material: { kind: 'jumps', points: [{ at: s.c, label: String(s.c) }, { at: s.c + s.b, label: '?' }], jumps: [{ from: s.c, to: s.c + s.b, label: `+${s.b}` }] } };
    }
    if (s.b === null && s.a !== null && s.c !== null && s.a > s.c && s.a <= 100) {
      return { material: { kind: 'jumps', points: [{ at: s.c, label: String(s.c) }, { at: s.a, label: String(s.a) }], jumps: [{ from: s.a, to: s.c, label: '−?' }] } };
    }
    return null;
  }
  // A short story: "Liam has 55 stamps. He gives away 20." / "11 frogs are on the log. 4 hop away. Then 5 more hop on."
  if (!q.prompt || !q.parts.includes('?') || s) return null;
  const sentences = q.prompt.replace(/\.\s+/g, '.\n').split('\n').filter(Boolean);
  if (sentences.length < 2 || sentences.length > 3) return null;
  const n0 = /(\d+)/.exec(sentences[0]);
  if (!n0) return null;
  let at = Number(n0[1]);
  const points = [{ at, label: String(at) }];
  const js: { from: number; to: number; label: string }[] = [];
  for (const line of sentences.slice(1)) {
    const m = /(\d+)/.exec(line);
    if (!m) return null;
    const n = Number(m[1]);
    const down = DOWN.test(line);
    const up = !down && UP.test(line);
    if (!down && !up) return null;
    const to = at + (down ? -n : n);
    if (to < 0) return null;
    js.push({ from: at, to, label: `${down ? '−' : '+'}${n}` });
    at = to;
    points.push({ at, label: '' });
  }
  points[points.length - 1].label = '?';
  if (Math.max(...points.map((p) => p.at)) > 200) return null;
  return { material: { kind: 'jumps', points, jumps: js } };
}

// ---------- estimating on a number line ----------

/** "107 + 904 is about ?" (round each to the nearest 100): both numbers on a line marked in hundreds (or tens). */
function estimate(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  const near = /nearest (10|100)\b/.exec(q.prompt ?? '');
  if (!near || p.length !== 5 || p[3] !== 'is about' || !/^[+−]$/.test(p[1])) return null;
  const a = num(p[0]);
  const b = num(p[2]);
  const step = Number(near[1]);
  if (!isInt(a) || !isInt(b)) return null;
  const to = Math.ceil(Math.max(a, b) / step) * step;
  if (to / step > 12) return null;
  const labels = Array.from({ length: to / step + 1 }, (_, i) => i * step);
  return { material: { kind: 'picture', picture: { kind: 'number-line', from: 0, to, step, labels, marks: [{ at: a, label: String(a) }, { at: b, label: String(b) }] } } };
}

// ---------- bead string ----------

function beads(q: HelpQuestion): MaterialHelp | null {
  const p = q.parts;
  const ba = /^(After|Before) (\d+) comes \?$/.exec(p.join(' '));
  if (ba) {
    const n = Number(ba[2]);
    // "After 0" has nothing slid across yet: the first bead is the one ringed.
    if ((n < 1 && ba[1] === 'Before') || n > 19) return null;
    return { material: { kind: 'beads', groups: n ? [n] : [], next: ba[1] === 'After' ? 'on' : 'back' } };
  }
  // "9 + 1 + 5 = ?": three numbers, slid across one group at a time, the pair that makes ten first.
  if (p.length === 7 && p[1] === '+' && p[3] === '+' && p[5] === '=' && p[6] === '?') {
    const ns = [p[0], p[2], p[4]].map(num);
    if (!ns.every(isInt)) return null;
    const [a, b, c] = ns as number[];
    if (a + b + c > 20) return null;
    const groups = a + b === 10 ? [a, b, c] : a + c === 10 ? [a, c, b] : b + c === 10 ? [b, c, a] : [a, b, c];
    return { material: { kind: 'beads', groups } };
  }
  return null;
}

// ---------- pairs of counters ----------

function pairs(q: HelpQuestion): MaterialHelp | null {
  if (!/\b(odd|even)\b/i.test(text(q)) || !q.choiceLabels?.length || !q.choiceLabels.every((l) => /^\d{1,4}$/.test(l))) return null;
  return { material: { kind: 'pairs', items: q.choiceLabels.map((l) => ({ label: l, n: Number(l) % 10 })) } };
}

// ---------- fraction wall ----------

const fracOf = (t: string | undefined) => {
  const m = /^(\d+)\/(\d+)$/.exec((t ?? '').replace('½', '1/2'));
  return m && Number(m[2]) > 0 && Number(m[2]) <= 20 ? { n: Number(m[1]), d: Number(m[2]) } : null;
};
const WORD_N: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 };
const WORD_D: Record<string, number> = { half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4 };

function wall(q: HelpQuestion): MaterialHelp | null {
  const labels = q.choiceLabels ?? [];
  const fr = labels.map(fracOf);
  if (!labels.length || fr.some((f) => !f)) return null;
  const strips = (fs: string[]) => fs.map((l) => ({ ...fracOf(l)!, label: l }));
  const lead = q.parts[0];
  // "three quarters = ?": the words as a strip.
  const w = /^(one|two|three|four) (half|halves|third|thirds|quarter|quarters)$/.exec(lead ?? '');
  if (w) return { material: { kind: 'wall', strips: [{ n: WORD_N[w[1]], d: WORD_D[w[2]], label: lead }] } };
  const given = fracOf(lead) ?? fracOf(q.parts[1]);
  const seen = new Set<string>();
  const uniq = (ls: readonly string[]) => ls.filter((l) => (seen.has(l) ? false : (seen.add(l), true)));
  if (given && (/is the same as|less than|more than/.test(text(q)) || (q.parts.length === 3 && q.parts[1] === '='))) return { material: { kind: 'wall', strips: strips(uniq([`${given.n}/${given.d}`, ...labels])) } };
  if (/\b(smallest|biggest|largest)\b/i.test(text(q))) return { material: { kind: 'wall', strips: strips(uniq(labels)) } };
  return null;
}

// ---------- teaching clock ----------

function clockRing(q: HelpQuestion): MaterialHelp | null {
  const past = /^(Half|Quarter) past (\d{1,2})$/.exec(q.parts[0] ?? '');
  if (past && q.parts.includes('?')) return { material: { kind: 'clock-ring', time: { hour: Number(past[2]), minute: past[1] === 'Half' ? 30 : 15 } } };
  const SPAN: Record<string, number> = { '1 hour': 60, 'an hour': 60, 'half an hour': 30, 'a quarter of an hour': 15 };
  const has = /^(1 hour|half an hour|a quarter of an hour) has \? minutes$/.exec(q.parts.join(' ')) ?? /^Minutes in (an hour|half an hour|a quarter of an hour) = \?$/.exec(q.parts.join(' '));
  if (has) return { material: { kind: 'clock-ring', sweep: SPAN[has[1]] } };
  return null;
}

// ---------- class calendar ----------

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function calendar(q: HelpQuestion): MaterialHelp | null {
  const all = q.parts.join(' ');
  const day = /\b(after|before)\s+(\w+day)\b/i.exec(all) ?? null;
  const today = /Today is (\w+day)\. (Tomorrow is|Yesterday was)/.exec(all);
  if (day || today) {
    const name = day ? day[2] : today![1];
    const i = DAYS.indexOf(name);
    if (i < 0) return null;
    const on = day ? day[1].toLowerCase() === 'after' : today![2].startsWith('Tomorrow');
    return { material: { kind: 'calendar', cells: DAYS, from: i, steps: on ? 1 : -1 } };
  }
  const month = /The month (after|before) (\w+)/.exec(all);
  if (month) {
    const i = MONTHS.indexOf(month[2]);
    if (i < 0) return null;
    return { material: { kind: 'calendar', cells: MONTHS, from: i, steps: month[1] === 'after' ? 1 : -1, noArrow: true } };
  }
  const nth = /The (\d+)(?:st|nd|rd|th) month/.exec(all);
  if (nth) {
    const n = Number(nth[1]);
    if (n < 1 || n > 12) return null;
    return { material: { kind: 'calendar', cells: MONTHS, from: 0, steps: n - 1, noArrow: true } };
  }
  const season = /^(\w+) is in$/.exec(q.parts[0] ?? '');
  if (season && /season/i.test(q.prompt ?? '')) {
    const i = MONTHS.indexOf(season[1]);
    if (i < 0) return null;
    return { material: { kind: 'calendar', cells: MONTHS, from: i, seasons: true } };
  }
  if (/^Days in a week = \?$/i.test(all) || /^Days in a week$/i.test(q.parts.slice(0, 3).join(' '))) return { material: { kind: 'calendar', cells: DAYS, from: -1 } };
  return null;
}

// ---------- measuring tools ----------

function measure(q: HelpQuestion): MaterialHelp | null {
  if (!/which unit fits/i.test(q.prompt ?? '') || !q.choiceLabels) return null;
  const lead = q.parts[0] ?? '';
  const tool = /\bweighs?\b/i.test(lead) ? 'scales' : /\bholds?\b/i.test(lead) ? 'jug' : /\bis about\b/i.test(lead) ? 'ruler' : null;
  return tool ? { material: { kind: 'measure', tool } } : null;
}

/** The material for a question, most specific first. Null when none fits. */
export function materialFor(q: HelpQuestion): MaterialHelp | null {
  if (q.figure) return materialFor456(q, true);
  const s = sum(q);
  const rules: (() => MaterialHelp | null)[] = [
    () => sticks(q),
    () => readPlaces(q),
    () => buildPlaces(q),
    () => makeFromParts(q),
    () => tenMore(q),
    () => (s ? timesTen(s) : null),
    () => (s ? blockSum(s) : null),
    () => pattern(q),
    () => neighbour(q),
    () => house(q),
    () => jumps(q),
    () => estimate(q),
    () => beads(q),
    () => pairs(q),
    () => wall(q),
    () => clockRing(q),
    () => calendar(q),
    () => measure(q),
    () => materialFor456(q),
    () => materialFor78(q),
  ];
  for (const rule of rules) {
    try {
      const made = rule();
      if (made) return made;
    } catch {
      // A rule that can't read this question isn't the one for it.
    }
  }
  return null;
}
