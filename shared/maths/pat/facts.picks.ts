import { readGroups } from '../groupStories';
/** PAT facts card: the tap questions checked against their choices, by plain arithmetic. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

/** "3 × 6" or "5 + 5 + 5": its value. */
function value(label: string): number {
  const times = /^(\d+) × (\d+)$/.exec(label);
  if (times) return Number(times[1]) * Number(times[2]);
  if (!/^\d+( \+ \d+)+$/.test(label)) throw new Error(`cannot read ${label}`);
  return label.split(' + ').reduce((a, n) => a + Number(n), 0);
}

const groups = (adds: boolean): Check => (parts, prompt, right, wrong) => {
  const grp = readGroups(parts[0]);
  if (!grp || !/number sentence/.test(prompt)) throw new Error(`cannot read ${parts[0]}`);
  const { g, s } = grp;
  if (value(right) !== g * s) throw new Error(`${right} is not ${g} groups of ${s}`);
  const terms = (l: string) => l.split(' + ');
  if (adds && (terms(right).length !== g || terms(right).some((t) => Number(t) !== s))) throw new Error(`${right} is not ${s} added ${g} times`);
  if (!adds && right !== `${g} × ${s}`) throw new Error(`${right} should say the groups, then the size`);
  for (const w of wrong) if (value(w) === g * s) throw new Error(`${w} is also ${g * s}`);
};

const steps = (list: string) => list.split(', ').map(Number);

const three: Check = (parts, _prompt, right, wrong) => {
  const shown = parts[0].split(', ').map(Number);
  const step = shown[1] - shown[0];
  if (![3, 4, 5].includes(Math.abs(step)) || shown.some((n, i) => i && n - shown[i - 1] !== step)) throw new Error('not a steady pattern');
  const want = [1, 2, 3].map((k) => shown[3] + step * k);
  if (steps(right).join() !== want.join()) throw new Error(`${right} is not the next three after ${shown.join(', ')}`);
  for (const w of wrong) if (steps(w).join() === want.join()) throw new Error(`${w} is also right`);
  if ([right, ...wrong].some((l) => steps(l).length !== 3 || steps(l).some((n) => n < 0 || n > 100))) throw new Error('a choice is not three numbers from 0 to 100');
};

const undo: Check = (parts, _prompt, right, wrong) => {
  const nums = parts.filter((p) => /^\d+$/.test(p)).map(Number);
  const [a, t] = parts[0] === '?' || parts[2] === '?' ? (parts[0] === '?' ? [Number(parts[2]), Number(parts[4])] : [Number(parts[0]), Number(parts[4])]) : [NaN, NaN];
  if (nums.length !== 2 || Number.isNaN(a)) throw new Error('cannot read the sum');
  const adds = parts[1] === '+' || parts[3] === '+';
  // The right choice has the missing number's value; every wrong one gives something else.
  const missing = adds ? t - a : t + a;
  const evalLabel = (label: string) => {
    const m = /^\? = (\d+) ([−+÷×]) (\d+)$/.exec(label);
    if (!m) throw new Error(`cannot read ${label}`);
    const [x, y] = [Number(m[1]), Number(m[3])];
    return m[2] === '+' ? x + y : m[2] === '−' ? x - y : m[2] === '×' ? x * y : x / y;
  };
  if (evalLabel(right) !== missing) throw new Error(`${right} does not find ${missing}`);
  for (const w of wrong) if (evalLabel(w) === missing) throw new Error(`${w} is also right`);
};

const table = (inside: boolean): Check => (_parts, prompt, right, wrong) => {
  const m = new RegExp(`^Which is ${inside ? '' : 'NOT '}in the (\\d+) times table\\?$`).exec(prompt);
  if (!m) throw new Error(`cannot read ${prompt}`);
  const n = Number(m[1]);
  const isMultiple = (l: string) => Number(l) % n === 0 && Number(l) <= n * 10;
  if (isMultiple(right) !== inside) throw new Error(`${right} is ${inside ? 'not ' : ''}in the ${n} times table`);
  for (const w of wrong) if (isMultiple(w) === inside) throw new Error(`${w} is also ${inside ? '' : 'not '}in the ${n} times table`);
  if (inside && wrong.some((w) => Number(w) % n === 0)) throw new Error('a wrong choice is a multiple');
  if ([right, ...wrong].some((l) => Number(l) < 1 || Number(l) > n * 10 + 2)) throw new Error('a choice is out of range');
};

export const PICK_CHECKS: Record<string, Check> = {
  'grps:times': groups(false),
  'grps:add': groups(true),
  'pats:three': three,
  'bal4:undo': undo,
  'mult4:in': table(true),
  'mult4:not': table(false),
};
