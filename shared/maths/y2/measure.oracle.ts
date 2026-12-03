/** Year 2 Measure card: the right answer from the screen text alone, with plain arithmetic (not the generators). */
const dollars = (text: string) => Number(text.replace('$', ''));
/** A coin or note as cents: "20c" is 20, "$2" is 200. */
const cents = (text: string) => (text.startsWith('$') ? 100 * dollars(text) : Number(text.replace('c', '')));

const HAS: Record<string, number> = { '1 year': 12, '1 hour': 60, '1 day': 24, 'half an hour': 30 };

export function oracle(key: string, parts: string[], _prompt: string | undefined): number | null {
  if (key === 'coin2:same') {
    const m = /^(\d+) coins of (\S+)$/.exec(parts[0])!;
    const each = cents(m[2]);
    // The unit is in the parts: cents after the blank, dollars before it.
    if (parts[3] === 'c') return (Number(m[1]) * each);
    return (Number(m[1]) * each) / 100;
  }
  if (key === 'note2:add') {
    let total = 0;
    parts.forEach((p, i) => {
      if (i % 2 === 0 && i < parts.length - 3) total += dollars(p);
    });
    return total;
  }
  if (key === 'coin2:in-dollar') {
    const coin = /^coins of (\S+)$/.exec(parts[3])![1];
    return (100 * dollars(parts[0])) / cents(coin);
  }
  if (key === 'clk2:say') {
    const m = /^(Half past|Quarter past) (\d+)$/.exec(parts[0])!;
    if (parts[2] !== `${m[2]}:`) throw new Error(`${parts.join(' ')}: wrong hour`);
    return m[1] === 'Half past' ? 30 : 15;
  }
  if (key === 'tim2:fact') {
    const a = HAS[parts[0]];
    if (parts[3] !== { 12: 'months', 60: 'minutes', 24: 'hours', 30: 'minutes' }[a]) throw new Error(`${parts.join(' ')}: wrong unit`);
    return a;
  }
  return null; // coin2:most, clk2:read, mon2:* and tim2:longer are checked in measure.picks.ts
}
