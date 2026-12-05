/** PAT facts card: the right answer from the screen text alone, with plain arithmetic (not the generators). */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  if (key === 'pats:next') {
    const [a, b, c, d] = parts.slice(0, 4).map(read);
    if (b - a !== c - b || c - b !== d - c || ![3, 4, 5].includes(Math.abs(b - a))) throw new Error('not a steady pattern in 3s, 4s or 5s');
    return d + (d - c);
  }
  if (key === 'pats:gap') {
    const at = parts.findIndex((p) => p.startsWith('?'));
    const nums = parts.map((p) => (p.startsWith('?') ? NaN : read(p)));
    // The jump from two neighbouring numbers that are both shown; the two either side of the gap are two jumps apart.
    const jump = at === 1 ? nums[3] - nums[2] : nums[1] - nums[0];
    if (at !== 1 && at !== 2) throw new Error('the gap is not in the middle');
    if (![3, 4, 5].includes(Math.abs(jump))) throw new Error('jump is not 3, 4 or 5');
    if (at === 1 ? nums[2] - nums[0] !== 2 * jump : nums[3] - nums[1] !== 2 * jump) throw new Error('not a steady pattern');
    return at === 1 ? nums[0] + jump : nums[1] + jump;
  }
  if (key === 'bal4:right') return read(parts[0]) + read(parts[2]) - (parts[4] === '?' ? read(parts[6]) : read(parts[4]));
  if (key === 'bal4:ten') return read(parts[0]) + read(parts[2]) - read(parts[4]);
  if (key === 'derv:double' || key === 'derv:more' || key === 'derv:less') {
    const known = /^You know (\d+) × (\d+) = (\d+)\.$/.exec(prompt ?? '');
    const ask = /^(\d+) × (\d+)$/.exec(parts[0]);
    if (!known || !ask) throw new Error('cannot read the fact');
    const [ka, kb, kp] = known.slice(1).map(Number);
    const [aa, ab] = ask.slice(1).map(Number);
    if (ka * kb !== kp) throw new Error('the known fact is wrong');
    if (key === 'derv:double') {
      if (ab !== kb || aa !== 2 * ka) throw new Error('not a double');
      return kp * 2;
    }
    if (aa !== ka) throw new Error('first number changed');
    if (key === 'derv:more') {
      if (ab !== kb + 1) throw new Error('not one more group');
      return kp + ka;
    }
    if (ab !== kb - 1) throw new Error('not one less group');
    return kp - ka;
  }
  if (key === 'hfr:block') {
    const m = /^100 beads, (\d+) by (\d+) showing$/.exec(parts[0]);
    if (!m) throw new Error('cannot read the block');
    return 100 - Number(m[1]) * Number(m[2]);
  }
  if (key === 'hfr:tens') {
    const m = /^100 beads, (\d+) showing$/.exec(parts[0]);
    if (!m) throw new Error('cannot read the beads showing');
    return 100 - Number(m[1]);
  }
  return null; // grps:, pats:three, bal4:undo and mult4: are checked against their choices in facts.picks.ts
}
