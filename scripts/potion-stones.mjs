// Potion Shop moonstone balance (James, 6 Dec 2026 NZ: "afford everything by shop level 20").
// Prints, for each shop number, the fewest moonstones a pupil can have then (each new shop at least doubles them, the
// first gives 10) and how many of the moonstone things (decorations, shop fronts, spell levels) that buys, cheapest first.
//   node scripts/potion-stones.mjs
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../shared/potion/config.ts', import.meta.url), 'utf8');
const block = (name) => src.slice(src.indexOf(`export const ${name}`), src.indexOf('];', src.indexOf(`export const ${name}`)));
const prices = [
  ...[...block('DECOR').matchAll(/cost: ([\d_]+)/g)].map((m) => Number(m[1].replace(/_/g, ''))),
  ...[...block('FRONTS').matchAll(/cost: ([\d_]+)/g)].map((m) => Number(m[1].replace(/_/g, ''))).filter((n) => n > 0),
  ...[...block('SHOP_SPELLS').matchAll(/costs: \[([\d, ]+)\]/g)].flatMap((m) => m[1].split(',').map(Number)),
].sort((a, b) => a - b);
const total = prices.reduce((a, b) => a + b, 0);
console.log(`${prices.length} things, ${total.toLocaleString('en-NZ')} moonstones in all`);
let spent = 0;
let bought = 0;
for (let shop = 1; shop <= 20; shop++) {
  const stones = 10 * 2 ** (shop - 1);
  while (bought < prices.length && spent + prices[bought] <= stones) spent += prices[bought++];
  console.log(`shop ${String(shop).padStart(2)}: at least ${stones.toLocaleString('en-NZ').padStart(9)} moonstones, ${bought} of ${prices.length} things`);
}
