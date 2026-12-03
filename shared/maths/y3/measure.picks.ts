/** Year 3 card (fractions, time, measure): the tap questions checked against their choices. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;
const f = (s: string) => {
  const m = /^(\d+)\/(\d+),?$/.exec(s);
  if (!m) throw new Error(`cannot read ${s}`);
  return { n: Number(m[1]), d: Number(m[2]) };
};

const shaded = (not: boolean): Check => (_parts, prompt, right) => {
  const m = /^(\d+) equal parts, (\d+) shaded/.exec(prompt);
  if (!m) throw new Error(`prompt says ${prompt}`);
  const [d, n] = [Number(m[1]), Number(m[2])];
  const r = f(right);
  if (r.d !== d || r.n !== (not ? d - n : n)) throw new Error(`${right} is not the ${not ? 'unshaded' : 'shaded'} part`);
};

const nextFraction: Check = (parts, _prompt, right) => {
  const [a, b, c] = parts.slice(0, 3).map(f);
  const step = b.n - a.n;
  if (Math.abs(step) !== 1 || c.n - b.n !== step || a.d !== c.d) throw new Error('not a count in unit fractions');
  const r = f(right);
  if (r.d !== c.d || r.n !== c.n + step) throw new Error(`${right} does not come next`);
};

const half: Check = (_parts, _prompt, right, wrong) => {
  const v = (s: string) => f(s).n / f(s).d;
  if (v(right) !== 0.5 || wrong.some((w) => v(w) === 0.5)) throw new Error(`${right} should be the only half`);
};

const UNITS: Record<string, string> = { cm: 'length', m: 'length', g: 'mass', kg: 'mass', mL: 'capacity', L: 'capacity' };
const unit = (kind: string): Check => (parts, _prompt, right, wrong) => {
  if (UNITS[right] !== kind) throw new Error(`${right} is not a ${kind} unit`);
  if (wrong.filter((w) => UNITS[w] === kind).length !== 1) throw new Error('should have exactly one other unit of the same kind');
  if (!/^(A|An) /.test(parts[0])) throw new Error(`no thing named: ${parts[0]}`);
};

export const PICK_CHECKS: Record<string, Check> = {
  'fn3:shaded': shaded(false),
  'fn3:unshaded': shaded(true),
  'cf3:on': nextFraction,
  'cf3:back': nextFraction,
  'hw3:half': half,
  'un3:length': unit('length'),
  'un3:mass': unit('mass'),
  'un3:capacity': unit('capacity'),
};
