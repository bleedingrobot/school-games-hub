/**
 * Gap skills, measure card: the right answer from what the screen shows, by plain arithmetic (never the generators). The pick
 * types are checked in measure.picks.ts.
 */
const KEYS = /^(dec3|decst|mony6|tritype|inang):/;
const decimals = (text: string) => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const round = (v: number) => Math.round(v * 1000) / 1000;

export function oracle(key: string, parts: string[], prompt: string | undefined, _figure?: unknown): number | null {
  if (!KEYS.test(key) || key === 'mony6:enough' || key === 'tritype:name') return null;
  const p = prompt ?? '';
  if (key === 'dec3:add') return round(Number(parts[0]) + Number(parts[2]));
  if (key === 'dec3:take') return round(Number(parts[0]) - Number(parts[2]));
  const found = decimals(p);
  if (key === 'decst:take') return round(found[0] - found[1]);
  if (key === 'decst:add') return round(found[0] + found[1]);
  if (key === 'decst:times') return round(found[0] * found[1]);
  if (key === 'mony6:total') return round(found[0] * found[1]);
  if (key === 'tritype:sides') {
    if (/scalene/.test(p)) return 0;
    if (/isosceles/.test(p)) return 2;
    return /equilateral/.test(p) ? 3 : NaN;
  }
  if (key === 'inang:tri') return 180 - found[0] - found[1];
  // "Three angles of a 4-sided shape are …": the 4 is not an angle.
  return 360 - found[1] - found[2] - found[3];
}
