/** Year 4 card (Number): the right answer from the screen text alone, with plain arithmetic (not the generators). */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));

export function oracle(key: string, parts: string[], _prompt: string | undefined): number | null {
  if (key === 'zero4:zero' || key === 'zero4:one') return read(parts[0]) * read(parts[2]);
  if (key === 'zero4:divone') return read(parts[0]) / read(parts[2]);
  if (key === 'skip4:up' || key === 'skip4:down') {
    const [a, b, c] = parts.slice(0, 3).map(read);
    if (b - a !== c - b || Math.abs(b - a) % 25 !== 0) throw new Error('not a steady count in 25s or 50s');
    return c + (c - b);
  }
  if (key === 'skip4:gap') {
    const at = parts.findIndex((p) => p.startsWith('?'));
    const nums = parts.map((p) => (p.startsWith('?') ? NaN : read(p)));
    const step = (nums[3] - nums[0]) / 3;
    if (step !== 25 && step !== 50) throw new Error('step is not 25 or 50');
    return nums[0] + at * step;
  }
  if (key === 'dh4:double') return read(parts[1]) * 2;
  if (key === 'dh4:half') return read(parts[2]) / 2;
  if (key === 'pv4:worth') {
    const digits = parts[1].replace(/[^\d]/g, '');
    const d = parts[3];
    const at = digits.indexOf(d);
    if (at < 0 || digits.lastIndexOf(d) !== at) throw new Error(`digit ${d} is not once in ${digits}`);
    return Number(d) * 10 ** (digits.length - 1 - at);
  }
  if (key === 'pv4:make') return parts.filter((p) => /^\d+$/.test(p)).reduce((sum, p) => sum + read(p), 0);
  if (key === 'pv4:split') return read(parts[0]) - read(parts[2]);
  if (key === 'cnt4:more') return read(parts[0]) + read(parts[2]);
  if (key === 'cnt4:less') return read(parts[2]) - read(parts[0]);
  if (key === 'cnt4:next') {
    const [a, b, c] = parts.slice(0, 3).map(read);
    if (b - a !== c - b) throw new Error('not a steady count');
    return c + (c - b);
  }
  if (key === 'open4:add') return parts[0] === '?' ? read(parts[4]) - read(parts[2]) : read(parts[4]) - read(parts[0]);
  if (key === 'open4:sub') return read(parts[0]) - read(parts[4]);
  if (key === 'pat4:double' || key === 'pat4:triple') {
    const nums = parts.slice(0, -1).map(read);
    const ratio = nums[1] / nums[0];
    if (ratio !== (key === 'pat4:double' ? 2 : 3) || nums.some((n, i) => i > 0 && n !== nums[i - 1] * ratio)) throw new Error('not a steady pattern');
    return nums[nums.length - 1] * ratio;
  }
  if (key === 'pat4:down') {
    const [a, b, c] = parts.slice(0, 3).map(read);
    if (a - b !== b - c) throw new Error('not a steady count');
    return c - (b - c);
  }
  return null; // big4: and open4:true are checked against their choices in number.picks.ts
}
