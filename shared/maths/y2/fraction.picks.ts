/**
 * Year 2 card (Fraction): the tap questions, checked against their four choices by plain arithmetic. A circle question's
 * picture (how many parts, how many shaded) is not passed to these checks, so those only check the choices are small
 * fractions that differ in value; the picture itself is read on the question sheet.
 */
const SMALL = ['1/2', '1/3', '2/3', '1/4', '2/4', '3/4', '2/2', '3/3', '4/4'];
const value = (label: string) => {
  const m = /^(\d+)\/(\d+)$/.exec(label);
  if (!m) throw new Error(`${label} is not a fraction`);
  return Number(m[1]) / Number(m[2]);
};
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const allSmall = (labels: string[]) => {
  for (const l of labels) if (!SMALL.includes(l)) throw new Error(`${l} is not a half, third or quarter`);
  if (new Set(labels.map((l) => Math.round(value(l) * 1e6))).size !== 4) throw new Error(`two choices are equal in ${labels.join(', ')}`);
};

type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

const WORDS: Record<string, string> = {
  'one half': '1/2', 'one third': '1/3', 'two thirds': '2/3', 'one quarter': '1/4', 'two quarters': '2/4', 'three quarters': '3/4',
};

const ranked = (biggest: boolean, parts: string[], prompt: string, right: string, wrong: string[]) => {
  const word = biggest ? 'biggest' : 'smallest';
  if (!prompt.includes(word) || parts[0] !== (biggest ? 'Biggest' : 'Smallest')) throw new Error(`prompt says ${prompt}`);
  const all = [right, ...wrong];
  allSmall(all);
  const values = all.map(value);
  const target = biggest ? Math.max(...values) : Math.min(...values);
  if (!same(value(right), target)) throw new Error(`${right} is not the ${word} of ${all.join(', ')}`);
  if (all.some((l) => /^\d+\/\d+$/.test(l) && value(l) === 1)) throw new Error('a whole is not a choice here');
};

export const PICK_CHECKS: Record<string, Check> = {
  // The circle's picture is not passed in: the choices must be small fractions that differ in value.
  'fname2:shape': (_parts, _prompt, right, wrong) => allSmall([right, ...wrong]),
  'fname2:left': (_parts, _prompt, right, wrong) => allSmall([right, ...wrong]),
  'fname2:word': (parts, _prompt, right, wrong) => {
    allSmall([right, ...wrong]);
    if (WORDS[parts[0]] !== right) throw new Error(`${parts[0]} is not ${right}`);
  },
  'fcmp2:unit': (parts, prompt, right, wrong) => ranked(parts[0] === 'Biggest', parts, prompt, right, wrong),
  'fcmp2:same': (parts, _prompt, right, wrong) => {
    const asked = parts[0];
    if (parts[1] !== 'is the same as' || !same(value(asked), value(right))) throw new Error(`${right} is not the same as ${asked}`);
    if (wrong.some((w) => same(value(w), value(asked)))) throw new Error(`a wrong choice is also the same as ${asked}`);
  },
  'fcmp2:half': (parts, _prompt, right, wrong) => {
    const more = parts[0] === 'Which is more than';
    if (!more && parts[0] !== 'Which is less than') throw new Error(`unknown ${parts[0]}`);
    if (parts[1] !== '1/2') throw new Error('not about a half');
    const ok = (l: string) => (more ? value(l) > 0.5 : value(l) < 0.5);
    if (!ok(right)) throw new Error(`${right} is not ${more ? 'more' : 'less'} than 1/2`);
    if (wrong.some(ok)) throw new Error(`a wrong choice is also ${more ? 'more' : 'less'} than 1/2`);
  },
  'shape2:flat': (_parts, _prompt, right, wrong) => {
    if (!['pentagon', 'hexagon', 'octagon', 'oval', 'semicircle'].includes(right)) throw new Error(`${right} is not a flat shape here`);
    if (wrong.includes(right)) throw new Error('the right name is also wrong');
  },
  'shape2:solid': (_parts, _prompt, right, wrong) => {
    if (!['cone', 'square-based pyramid', 'cylinder', 'cuboid'].includes(right)) throw new Error(`${right} is not a solid here`);
    if (wrong.includes(right)) throw new Error('the right name is also wrong');
  },
};
