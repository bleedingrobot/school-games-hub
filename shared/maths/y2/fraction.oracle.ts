/** Year 2 card (Fraction): the right answer from the screen text alone, with plain arithmetic (not the generators). */
const DIVIDERS: Record<string, number> = { half: 2, third: 3, quarter: 4 };

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  if (key === 'fof2:half' || key === 'fof2:quarter' || key === 'fof2:third') {
    const m = /^(Half|A quarter|A third) of (\d+)$/.exec(parts[0]);
    if (!m || parts[1] !== '=' || parts[2] !== '?') throw new Error(`not a share question: ${parts.join(' ')}`);
    const by = m[1] === 'Half' ? 2 : m[1] === 'A third' ? 3 : 4;
    if (key !== `fof2:${m[1] === 'Half' ? 'half' : m[1] === 'A third' ? 'third' : 'quarter'}`) throw new Error(`${key} shows ${parts[0]}`);
    return Number(m[2]) / by;
  }
  if (key === 'fof2:whole') {
    const m = /^A (half|third|quarter) is (\d+)$/.exec(parts[0]);
    if (!m || parts[1] !== 'so the whole is' || parts[2] !== '?' || prompt !== 'What is the whole?') throw new Error(`not a whole question: ${parts.join(' ')}`);
    return DIVIDERS[m[1]] * Number(m[2]);
  }
  return null; // fname2:*, fcmp2:* and shape2:* are picks, checked against their four choices in fraction.picks.ts
}
