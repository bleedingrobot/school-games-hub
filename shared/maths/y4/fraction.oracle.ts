/** Year 4 card (Fraction): the right answer from the screen text alone, with plain arithmetic (not the generators). */
const dollar = (text: string) => Number(text.replace('$', ''));
const topOf = (text: string) => Number(/(\d+)\/\d+$/.exec(text)![1]);
const bottomOf = (text: string) => Number(/\/(\d+)$/.exec(text)![1]);

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  if (key === 'fa4:add') return topOf(parts[0]) + topOf(parts[2]);
  if (key === 'fa4:past') return topOf(parts[0]) + topOf(parts[2]) - bottomOf(parts[0]);
  if (key === 'fa4:take') return topOf(parts[0]) - topOf(parts[2]);
  if (key === 'cash4:total') return dollar(parts[0]) + dollar(parts[2]) + dollar(parts[4]);
  if (key === 'cash4:times') {
    const [, n, item, price] = /^(\d+) (.+?) at \$(\d+) each/.exec(prompt ?? '')!;
    if (!item || Number(n) !== Number(parts[0]) || Number(price) !== dollar(parts[2])) throw new Error(`prompt ${prompt} does not match ${parts.join(' ')}`);
    return Number(parts[0]) * dollar(parts[2]);
  }
  if (key === 'cash4:change') return dollar(parts[0]) - dollar(parts[2]);
  if (key === 'cash4:coins') {
    const coin = Number(parts[2].replace('c', ''));
    if (!prompt!.includes(`${coin}c coins make ${parts[4]}?`)) throw new Error(`prompt ${prompt} does not match ${parts.join(' ')}`);
    return (dollar(parts[4]) * 100) / coin;
  }
  return null; // tc4:* and fc4:* are picks, checked against their four choices in fraction.picks.ts
}
