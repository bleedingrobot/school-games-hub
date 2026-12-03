/** Year 1 Number card: the right answer from the screen text alone, with plain arithmetic (not the generators). */
const REO: Record<string, number> = { tahi: 1, rua: 2, toru: 3, whā: 4, rima: 5, ono: 6, whitu: 7, waru: 8, iwa: 9 };
const n = (t: string) => Number(t.replace(/,$/, ''));

/** "tekau mā toru" → 13, "rua tekau" → 20, "tekau" → 10, "whā" → 4. */
export function reoValue(words: string): number {
  const w = words.split(' ');
  if (w.length === 1) return w[0] === 'tekau' ? 10 : REO[w[0]];
  if (w.length === 2 && w[1] === 'tekau') return REO[w[0]] * 10;
  if (w.length === 3 && w[0] === 'tekau' && w[1] === 'mā') return 10 + REO[w[2]];
  if (w.length === 4 && w[1] === 'tekau' && w[2] === 'mā') return REO[w[0]] * 10 + REO[w[3]];
  return NaN;
}

export function oracle(key: string, parts: string[], _prompt: string | undefined): number | null {
  if (key === 'ba1:after' || (key === 'cnt1:next' && parts[0] === 'After')) return n(parts[1]) + 1;
  if (key === 'ba1:before' || (key === 'cnt1:next' && parts[0] === 'Before')) return n(parts[1]) - 1;
  if (key === 'ba1:gap') return n(parts[1]) + 1;
  if (key === 'cnt1:on') return n(parts[2]) + 1;
  if (key === 'cnt1:back') return n(parts[2]) - 1;
  if (key.startsWith('teen1:')) return parts[1] === '+' ? n(parts[0]) + n(parts[2]) : n(parts[0]) - n(parts[2]);
  if (key === 'reo1:read') return reoValue(parts[0]);
  if (key === 'grp1:groups') {
    const [, g, s] = /^(\d+) groups of (\d+)$/.exec(parts[0])!.map(Number);
    return g * s;
  }
  if (key === 'grp1:share') {
    const [, t, g] = /^Share (\d+) between (\d+)$/.exec(parts[0])!.map(Number);
    return t / g;
  }
  if (key === 'grp1:howmany') {
    const [, s, t] = /^How many (\d+)s in (\d+)$/.exec(parts[0])!.map(Number);
    return t / s;
  }
  return null; // reo1:say is checked in number.picks.ts
}
