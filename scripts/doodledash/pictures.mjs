// Turns Quick, Draw! drawings (data/<word>.ndjson from fetch.py) into the training pictures, with the game's own
// shared/doodledash/ink.ts `picture`, so Nib learns from exactly what it will see. Usage: node pictures.mjs <folder> [each]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { picture } from '../../shared/doodledash/ink.ts';

const [dir, each = '7000'] = process.argv.slice(2);
const only = process.argv[4]?.split(',').map(Number); // [part, parts]
readdirSync(`${dir}/data`).filter((f) => f.endsWith('.ndjson')).sort().forEach((f, n) => {
  if (only && n % only[1] !== only[0]) return;
  const out = [];
  for (const line of readFileSync(`${dir}/data/${f}`, 'utf8').split('\n')) {
    if (out.length >= Number(each)) break;
    const d = JSON.parse(line);
    if (!d.recognized) continue;
    // Thicker and thinner lines, so any pen works. (Their page is 256 wide, ours 512.)
    const px = picture(d.drawing.map(([xs, ys]) => xs.map((x, i) => [x * 2, ys[i] * 2])), 0.8 + 0.6 * ((out.length * 0.618) % 1));
    if (px) out.push(Buffer.from(Uint8Array.from(px, (v) => Math.round(v * 255))));
  }
  writeFileSync(`${dir}/pix/${f.replace('.ndjson', '.u8')}`, Buffer.concat(out));
});
