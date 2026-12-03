/** Year 4 card (Fraction): the biggest / smallest picks, checked against their four choices by plain arithmetic. */
const value = (label: string) => {
  const f = /^(\d+)\/(\d+)$/.exec(label);
  if (f) return Number(f[1]) / Number(f[2]);
  if (/^0\.\d$/.test(label)) return Number(label);
  throw new Error(`${label} is not a tenth or a fraction`);
};

const check = (biggest: boolean, shape: (labels: string[]) => void) => (_parts: string[], prompt: string, right: string, wrong: string[]) => {
  const word = biggest ? 'biggest' : 'smallest';
  if (!prompt.includes(word)) throw new Error(`prompt says ${prompt}`);
  const all = [right, ...wrong];
  shape(all);
  const values = all.map(value);
  const target = biggest ? Math.max(...values) : Math.min(...values);
  if (Math.abs(value(right) - target) > 1e-9) throw new Error(`${right} is not the ${word} of ${all.join(', ')}`);
  if (new Set(values.map((v) => Math.round(v * 1e6))).size !== 4) throw new Error(`two choices are equal in ${all.join(', ')}`);
  if (wrong.some((w) => Math.abs(value(w) - target) < 1e-9)) throw new Error('a wrong choice is also right');
};

const tenths = (labels: string[]) => {
  if (!labels.every((l) => /^0\.[1-9]$/.test(l) || /^[1-9]\/10$/.test(l))) throw new Error(`not all tenths: ${labels.join(', ')}`);
  if (!labels.some((l) => l.includes('.')) || !labels.some((l) => l.includes('/'))) throw new Error(`should mix decimals and fractions: ${labels.join(', ')}`);
};
const sameBottom = (labels: string[]) => {
  if (new Set(labels.map((l) => l.split('/')[1])).size !== 1) throw new Error(`bottoms differ: ${labels.join(', ')}`);
};
const sameTop = (labels: string[]) => {
  if (!labels.every((l) => l.startsWith('1/'))) throw new Error(`top is not 1: ${labels.join(', ')}`);
};

export const PICK_CHECKS: Record<string, (parts: string[], prompt: string, right: string, wrong: string[]) => void> = {
  'tc4:biggest': check(true, tenths),
  'tc4:smallest': check(false, tenths),
  'fc4:bottom': check(true, sameBottom),
  'fc4:bottom-small': check(false, sameBottom),
  'fc4:top': check(true, sameTop),
  'fc4:top-small': check(false, sameTop),
};
