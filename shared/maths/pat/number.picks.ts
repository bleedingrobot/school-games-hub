/** PAT number card: pick questions checked against their choices with plain arithmetic. */
const nums = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
const ordinalOf = (n: number) => {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10 < 4 ? n % 10 : 0]}`;
};
const placeOf = (label: string) => {
  if (label !== ordinalOf(Number(label.replace(/\D/g, '')))) throw new Error(`${label} has the wrong ending`);
  return Number(label.replace(/\D/g, ''));
};

/** "65 − 40 + 2": a number, then ± number, ± number. */
const value = (text: string) => {
  const m = /^(\d+) ([+−]) (\d+) ([+−]) (\d+)$/.exec(text);
  if (!m) throw new Error(`cannot read ${text}`);
  const s = (op: string, v: number) => (op === '+' ? v : -v);
  return Number(m[1]) + s(m[2], Number(m[3])) + s(m[4], Number(m[5]));
};

export const PICK_CHECKS: Record<string, (parts: string[], prompt: string, right: string, wrong: string[]) => void> = {
  'ord3:list': (_parts, prompt, right, wrong) => {
    if (!prompt.includes('smallest to largest')) throw new Error(`prompt says ${prompt}`);
    const lists = [right, ...wrong].map((l) => l.split(', ').map(Number));
    const sorted = [...lists[0]].sort((a, b) => a - b);
    if (lists[0].some((n, i) => n !== sorted[i])) throw new Error(`${right} is not in order`);
    for (const l of lists.slice(1)) {
      if ([...l].sort((a, b) => a - b).join() !== sorted.join()) throw new Error('lists hold different numbers');
      if (l.every((n, i) => n === sorted[i])) throw new Error('a wrong list is in order');
    }
    if (lists.some((l) => l.some((n) => n < 10 || n > 999))) throw new Error('not 2 or 3 digits');
  },
  'ord3:between': (_parts, prompt, right, wrong) => {
    const [lo, hi] = nums(prompt);
    const inside = (l: string) => Number(l) > lo && Number(l) < hi;
    if (!inside(right)) throw new Error(`${right} is not between ${lo} and ${hi}`);
    if (wrong.some(inside)) throw new Error('a wrong choice is also between');
  },
  'ordb:after': (parts, _prompt, right, wrong) => {
    const n = placeOf(parts[1]);
    if (right !== ordinalOf(n + 1)) throw new Error(`${right} does not come after ${parts[1]}`);
    for (const w of wrong) {
      const d = placeOf(w) - n;
      if (![0, -1, 2, 10].includes(d)) throw new Error(`${w} is not a near slip`);
    }
  },
  'ordb:line': (_parts, prompt, right, wrong) => {
    const [n, k] = nums(prompt);
    const behind = prompt.includes('behind');
    if (!behind && !prompt.includes('in front')) throw new Error('no direction');
    const want = behind ? n + k : n - k;
    if (placeOf(right) !== want) throw new Error(`${right} is not ${want}`);
    for (const w of wrong) {
      placeOf(w);
      if (Number(w.replace(/\D/g, '')) === want) throw new Error('a wrong choice is also right');
    }
  },
  'tidy:which': (parts, _prompt, right, wrong) => {
    const m = /^(\d+) ([+−]) (\d+)$/.exec(parts[0]);
    if (!m) throw new Error(`cannot read ${parts[0]}`);
    const target = Number(m[1]) + (m[2] === '+' ? 1 : -1) * Number(m[3]);
    if (value(right) !== target) throw new Error(`${right} is not ${parts[0]}`);
    if (Number(right.split(' ')[2]) % 10 !== 0) throw new Error('right way does not use a round number');
    for (const w of wrong) if (value(w) === target) throw new Error(`${w} also works`);
  },
};
