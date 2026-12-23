/** Year 6 number gap card: every pick type's right choice is right and every wrong one wrong, by plain arithmetic. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

const n = (t: string) => Number(t.replace(/[\s,]/g, ''));

function only(right: string, wrong: string[], holds: (label: string) => boolean) {
  if (!holds(right)) throw new Error(`${right} is not right`);
  const also = wrong.filter(holds);
  if (also.length) throw new Error(`also right: ${also.join(', ')}`);
}

const worth: Check = (parts, _prompt, right, wrong) => {
  const text = String(n(parts[1]));
  const at = text.indexOf(parts[3]);
  if (at < 0 || text.indexOf(parts[3], at + 1) >= 0) throw new Error('the digit is not there once');
  const value = Number(parts[3]) * 10 ** (text.length - 1 - at);
  only(right, wrong, (l) => n(l) === value);
};

const build: Check = (parts, _prompt, right, wrong) => only(right, wrong, (l) => n(l) === n(parts[0]) + n(parts[2]) + n(parts[4]));

const size = (biggest: boolean): Check => (_parts, prompt, right, wrong) => {
  if (!prompt.includes(biggest ? 'biggest' : 'smallest')) throw new Error(`prompt says ${prompt}`);
  const best = (biggest ? Math.max : Math.min)(...[right, ...wrong].map(n));
  only(right, wrong, (l) => n(l) === best);
};

const truth: Check = (_parts, _prompt, right, wrong) =>
  only(right, wrong, (l) => {
    const m = /^(.+) ([<>]) (.+)$/.exec(l);
    if (!m) throw new Error(`can't read ${l}`);
    return m[2] === '>' ? n(m[1]) > n(m[3]) : n(m[1]) < n(m[3]);
  });

const swap: Check = (_parts, _prompt, right, wrong) =>
  only(right, wrong, (l) => {
    const [a, b] = l.split(' − ').map(Number);
    return a % 10 < b % 10;
  });

export const PICK_CHECKS: Record<string, Check> = {
  'pvany:worth': worth,
  'pvany:build': build,
  'cmpany:biggest': size(true),
  'cmpany:smallest': size(false),
  'cmpany:true': truth,
  'colstep:which': swap,
};
