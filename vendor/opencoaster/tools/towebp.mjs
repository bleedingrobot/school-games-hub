// Thrill Park: turns the packed colour atlas pages (PNG) into WebP and points the manifest at them. Height pages stay lossless
// WebP as OpenCoaster writes them. Every page stays under the site's 400 KB picture limit (scripts/picture-sizes.test.ts): a
// busy page is made again at a lower quality until it fits. Usage, from the OpenCoaster folder: node towebp.mjs <folder>
import { createRequire } from 'node:module';
import { readdir, readFile, writeFile, unlink, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const sharp = createRequire(resolve('package.json'))('sharp');
const dir = process.argv[2];
const LIMIT = 390 * 1024;
const files = (await readdir(`${dir}/atlas`)).filter((f) => f.endsWith('.png'));
let before = 0;
let after = 0;
let next = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (next < files.length) {
    const path = `${dir}/atlas/${files[next++]}`;
    before += (await stat(path)).size;
    const out = `${path.slice(0, -4)}.webp`;
    for (const [quality, alphaQuality] of [[72, 95], [62, 90], [55, 70], [50, 50], [40, 40], [32, 30]]) {
      await sharp(path).webp({ quality, alphaQuality, effort: 5, smartSubsample: true }).toFile(out);
      if ((await stat(out)).size <= LIMIT) break;
    }
    const size = (await stat(out)).size;
    if (size > LIMIT) throw new Error(`${out} is still ${Math.round(size / 1024)} KB`);
    after += size;
    await unlink(path);
  }
}));
const manifest = JSON.parse(await readFile(`${dir}/manifest.json`, 'utf8'));
for (const page of manifest.pages) page.file = page.file.replace(/\.png$/, '.webp');
await writeFile(`${dir}/manifest.json`, JSON.stringify(manifest));
console.log(`${files.length} pages: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
