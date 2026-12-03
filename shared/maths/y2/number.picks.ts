/** Year 2 card (Number): tap questions checked against their choices, with plain arithmetic. */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));

const extreme = (biggest: boolean) => (_parts: string[], prompt: string, right: string, wrong: string[]) => {
  if (!prompt.includes(biggest ? 'biggest' : 'smallest')) throw new Error(`prompt says ${prompt}`);
  const all = [right, ...wrong].map(read);
  const target = biggest ? Math.max(...all) : Math.min(...all);
  if (read(right) !== target) throw new Error(`${right} is not the ${biggest ? 'biggest' : 'smallest'} of ${all.join(', ')}`);
  if (wrong.some((w) => read(w) === target)) throw new Error('a wrong choice is also right');
  if (all.some((v) => v < 1 || v > 120)) throw new Error('past 120');
};

const holds = (label: string) => {
  const m = /^(\d+) ([<>=]) (\d+)$/.exec(label);
  if (!m) throw new Error(`cannot read ${label}`);
  const [x, y] = [Number(m[1]), Number(m[3])];
  return m[2] === '>' ? x > y : m[2] === '<' ? x < y : x === y;
};

const truefalse = (_parts: string[], _prompt: string, right: string, wrong: string[]) => {
  if (!holds(right)) throw new Error(`${right} is not true`);
  for (const w of wrong) if (holds(w)) throw new Error(`${w} is also true`);
};

const parity = (odd: boolean) => (_parts: string[], prompt: string, right: string, wrong: string[]) => {
  if (!prompt.includes(odd ? 'odd' : 'even')) throw new Error(`prompt says ${prompt}`);
  const isOdd = (s: string) => read(s) % 2 === 1;
  if (isOdd(right) !== odd) throw new Error(`${right} is not ${odd ? 'odd' : 'even'}`);
  for (const w of wrong) if (isOdd(w) === odd) throw new Error(`${w} is also ${odd ? 'odd' : 'even'}`);
  if ([right, ...wrong].some((s) => read(s) < 10 || read(s) > 120)) throw new Error('not 10 to 120');
};

/** The pattern shown: the shortest part that repeats, and the item `k` along from the end. */
function shownPattern(parts: string[]) {
  const shown = parts.filter((p) => p !== '?' && p !== '□');
  const boxes = parts.filter((p) => p === '□').length;
  let m = 1;
  while (!shown.every((t, i) => t === shown[i % m])) m++;
  if (shown.length < 2 * m) throw new Error('the part does not repeat twice');
  return { shown, unit: shown.slice(0, m), k: boxes + 1 };
}

const nextItem = (parts: string[], _prompt: string, right: string, wrong: string[]) => {
  const { shown, unit, k } = shownPattern(parts);
  const expected = unit[(shown.length - 1 + k) % unit.length];
  if (unit.length < 2 || unit.length > 4) throw new Error('the part is not 2 to 4 long');
  if (right !== expected) throw new Error(`${right} is not ${k} after the end (${expected})`);
  if (wrong.includes(expected)) throw new Error('a wrong choice is also right');
  if (k > 3) throw new Error('too far on');
};

const whichPart = (parts: string[], _prompt: string, right: string, wrong: string[]) => {
  const { shown, unit } = shownPattern(parts);
  if (right !== unit.join(' ')) throw new Error(`${right} is not the part that repeats (${unit.join(' ')})`);
  for (const w of wrong) {
    const c = w.split(' ');
    if (shown.every((t, i) => t === c[i % c.length])) throw new Error(`${w} also repeats`);
  }
};

export const PICK_CHECKS: Record<string, (parts: string[], prompt: string, right: string, wrong: string[]) => void> = {
  'cmp2:biggest': extreme(true),
  'cmp2:smallest': extreme(false),
  'cmp2:truefalse': truefalse,
  'odd2:which': parity(true),
  'odd2:tap-even': parity(false),
  'rep2:next': nextItem,
  'rep2:ahead': nextItem,
  'rep2:unit': whichPart,
};
