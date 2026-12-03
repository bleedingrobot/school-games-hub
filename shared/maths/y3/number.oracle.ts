/** Year 3 card (Number): the right answer from the screen text alone, with plain arithmetic (not the generators). */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));

/** "a, b, c, ?": the next number after a steady count. */
const next = (parts: string[]) => {
  const [a, b, c] = parts.slice(0, 3).map(read);
  if (b - a !== c - b) throw new Error('not a steady count');
  return c + (c - b);
};

export function oracle(key: string, parts: string[], _prompt: string | undefined): number | null {
  if (key === 'pv3:worth') {
    const digits = parts[1].replace(/[^\d]/g, '');
    const at = digits.indexOf(parts[3]);
    if (at < 0 || digits.lastIndexOf(parts[3]) !== at) throw new Error(`digit ${parts[3]} is not once in ${digits}`);
    return Number(parts[3]) * 10 ** (digits.length - 1 - at);
  }
  if (key === 'pv3:make') return parts.filter((p) => /^\d+$/.test(p)).reduce((sum, p) => sum + read(p), 0);
  if (key === 'pv3:split') return read(parts[0]) - read(parts[2]);
  if (key === 'cnt3:more') return read(parts[0]) + read(parts[2]);
  if (key === 'cnt3:less') return read(parts[2]) - read(parts[0]);
  if (key === 'oe3:next') return read(parts[5]) + 2;
  if (key === 'fh3:add' || key === 'fh3:cross' || key === 'as3:ones' || key === 'as3:two') return read(parts[0]) + read(parts[2]);
  if (key === 'fh3:take') return read(parts[0]) - read(parts[2]);
  if (key === 'as3:tens' || key === 'as3:hundreds') return parts[1] === '+' ? read(parts[0]) + read(parts[2]) : read(parts[0]) - read(parts[2]);
  if (key === 'fh3:missing') return read(parts[4]) - read(parts[0]);
  if (key === 'miss3:add') return read(parts[4]) - read(parts[parts[0] === '?' ? 2 : 0]);
  if (key === 'miss3:take') return parts[0] === '?' ? read(parts[2]) + read(parts[4]) : read(parts[0]) - read(parts[4]);
  if (key === 'miss3:times') return read(parts[4]) / read(parts[parts[0] === '?' ? 2 : 0]);
  if (key === 'cnt3:next' || key === 'back3:twos' || key === 'back3:threes' || key === 'pat3:up' || key === 'pat3:down') return next(parts);
  if (key === 'pat3:gap') {
    const at = parts.findIndex((p) => p.startsWith('?'));
    const nums = parts.map((p) => (p.startsWith('?') ? NaN : read(p)));
    return nums[0] + (at * (nums[3] - nums[0])) / 3;
  }
  if (key === 'est3:add' || key === 'est3:take') return null; // checked against the choices in number.picks.ts
  return null; // cmp3:, oe3:even/odd, miss3:true are checked in number.picks.ts
}
