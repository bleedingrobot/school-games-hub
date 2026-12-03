/** Year 3 card (Number): the tap questions checked against their choices. */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));
type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

const biggest = (big: boolean): Check => (_parts, prompt, right, wrong) => {
  if (!prompt.includes(big ? 'biggest' : 'smallest')) throw new Error(`prompt says ${prompt}`);
  const all = [right, ...wrong].map(read);
  const target = big ? Math.max(...all) : Math.min(...all);
  if (read(right) !== target || wrong.some((w) => read(w) === target)) throw new Error(`${right} is not the only ${big ? 'biggest' : 'smallest'}`);
  if (all.some((v) => v < 100 || v > 999)) throw new Error('not 3 digits');
};

/** "313 < 330": exactly one of the four is true. */
const truth = (s: string) => {
  const m = /^(\d+) ([<>=]) (\d+)$/.exec(s);
  if (!m) throw new Error(`cannot read ${s}`);
  const [a, b] = [Number(m[1]), Number(m[3])];
  return m[2] === '<' ? a < b : m[2] === '>' ? a > b : a === b;
};
const oneTrue: Check = (_parts, _prompt, right, wrong) => {
  if (!truth(right) || wrong.some(truth)) throw new Error(`${right} should be the only true one`);
};

const parity = (even: boolean): Check => (_parts, prompt, right, wrong) => {
  if (!prompt.includes(even ? 'even' : 'odd')) throw new Error(`prompt says ${prompt}`);
  if ((read(right) % 2 === 0) !== even || wrong.some((w) => (read(w) % 2 === 0) === even)) throw new Error(`${right} is not the only ${even ? 'even' : 'odd'} one`);
};

/** "? = 12" with sums as choices: only the right one makes the number. */
const sumTrue: Check = (parts, _prompt, right, wrong) => {
  const total = read(parts[2]);
  const value = (label: string) => {
    const m = /^(\d+) ([×+]) (\d+)$/.exec(label);
    if (!m) throw new Error(`cannot read ${label}`);
    return m[2] === '×' ? Number(m[1]) * Number(m[3]) : Number(m[1]) + Number(m[3]);
  };
  if (value(right) !== total || wrong.some((w) => value(w) === total)) throw new Error(`${right} should be the only one making ${total}`);
};

/** "198 + 403 is about ?": round each number to the unit the prompt names. */
const estimate: Check = (parts, prompt, right) => {
  const unit = prompt.includes('100') ? 100 : 10;
  const a = Math.round(read(parts[0]) / unit) * unit, b = Math.round(read(parts[2]) / unit) * unit;
  const want = parts[1] === '+' ? a + b : a - b;
  if (read(right) !== want) throw new Error(`${right} is not ${want}`);
};

export const PICK_CHECKS: Record<string, Check> = {
  'cmp3:biggest': biggest(true),
  'cmp3:smallest': biggest(false),
  'cmp3:true': oneTrue,
  'oe3:even': parity(true),
  'oe3:odd': parity(false),
  'miss3:true': sumTrue,
  'est3:add': estimate,
  'est3:take': estimate,
};
