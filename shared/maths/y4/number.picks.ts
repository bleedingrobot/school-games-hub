/** Year 4 card (Number): the biggest / smallest picks and checked against the choices. */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));
const sortedDigits = (n: number) => String(n).split('').sort().join('');

const check = (biggest: boolean) => (_parts: string[], prompt: string, right: string, wrong: string[]) => {
  if (!prompt.includes(biggest ? 'biggest' : 'smallest')) throw new Error(`prompt says ${prompt}`);
  const all = [right, ...wrong].map(read);
  const target = biggest ? Math.max(...all) : Math.min(...all);
  if (read(right) !== target) throw new Error(`${right} is not the ${biggest ? 'biggest' : 'smallest'} of ${all.join(', ')}`);
  if (wrong.some((w) => read(w) === target)) throw new Error('a wrong choice is also right');
  if (all.some((v) => v < 1000 || v > 9999)) throw new Error('not 4 digits');
  if (new Set(all.map(sortedDigits)).size !== 1) throw new Error('the four numbers are not made of the same digits');
};

/** "? = 42" with sums as choices: the right one makes the number, every other one doesn't and is off by one lot or by 1 (or by 10 in tens). */
const trueFact = (parts: string[], _prompt: string, right: string, wrong: string[]) => {
  const total = read(parts[2]);
  const value = (label: string) => {
    const m = /^(\d+) ([×+]) (\d+)$/.exec(label);
    if (!m) throw new Error(`cannot read ${label}`);
    return m[2] === '×' ? Number(m[1]) * Number(m[3]) : Number(m[1]) + Number(m[3]);
  };
  if (value(right) !== total) throw new Error(`${right} is not ${total}`);
  for (const w of wrong) {
    const v = value(w);
    if (v === total) throw new Error(`${w} is also ${total}`);
    const [x, y] = w.split(/ [×+] /).map(Number);
    const [rx, ry] = right.split(/ [×+] /).map(Number);
    const step = rx % 10 === 0 && ry % 10 === 0 ? 10 : 1;
    if (!((x === rx && Math.abs(y - ry) === step) || (y === ry && Math.abs(x - rx) === step))) throw new Error(`${w} is not one step from ${right}`);
  }
};

export const PICK_CHECKS: Record<string, (parts: string[], prompt: string, right: string, wrong: string[]) => void> = {
  'big4:biggest': check(true),
  'big4:smallest': check(false),
  'open4:true': trueFact,
};
