// Thrill Park: shrinks OpenCoaster's 2x sprites to 1x (pixelScale 2 -> 1) before they are packed, so the art is about a
// quarter of the size and iPads hold a quarter of the pictures in memory. Colour is resized smoothly; height maps (.depth.png)
// keep their exact values (nearest pixel). Usage, from the OpenCoaster folder:
//   node half.mjs public/sprites <out folder>
import { createRequire } from 'node:module';
import { readdir, readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { join, dirname, relative, resolve } from 'node:path';

const sharp = createRequire(resolve('package.json'))('sharp');
const [src, dst] = process.argv.slice(2);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (relative(src, path) !== 'atlas') out.push(...(await walk(path)));
    } else out.push(path);
  }
  return out;
}

const files = await walk(src);
const jsons = new Set(files.filter((f) => f.endsWith('.json')));
const queue = files.filter((f) => f.endsWith('.png') && !f.endsWith('.depth.png'));
let halved = 0;
let copied = 0;
let odd = 0;

const padded = async (path, padW, padH) => {
  let image = sharp(path).ensureAlpha();
  if (padW || padH) image = image.extend({ right: padW, bottom: padH, background: { r: 0, g: 0, b: 0, alpha: 0 } });
  return image.png().toBuffer();
};

async function one(png) {
  const out = join(dst, relative(src, png));
  await mkdir(dirname(out), { recursive: true });
  const jsonPath = `${png.slice(0, -4)}.json`;
  const depth = `${png.slice(0, -4)}.depth.png`;
  const meta = jsons.has(jsonPath) ? JSON.parse(await readFile(jsonPath, 'utf8')) : null;
  if (!meta || meta.pixelScale !== 2) {
    await copyFile(png, out);
    if (meta) await copyFile(jsonPath, join(dst, relative(src, jsonPath)));
    await copyFile(depth, join(dst, relative(src, depth))).catch(() => undefined);
    copied++;
    return;
  }
  const info = await sharp(png).metadata();
  const W = Math.ceil(info.width / 2);
  const H = Math.ceil(info.height / 2);
  const half = (v) => Math.floor(v / 2);
  meta.frames = meta.frames.map((f) => {
    if ((f.x | f.y | f.width | f.height) & 1) odd++;
    const x = half(f.x);
    const y = half(f.y);
    return { x, y, width: Math.min(W, Math.ceil((f.x + f.width) / 2)) - x, height: Math.min(H, Math.ceil((f.y + f.height) / 2)) - y };
  });
  meta.anchor = { x: meta.anchor.x / 2, y: meta.anchor.y / 2 };
  delete meta.pixelScale;
  const padW = W * 2 - info.width;
  const padH = H * 2 - info.height;
  await sharp(await padded(png, padW, padH)).resize(W, H, { kernel: 'lanczos3' }).png({ compressionLevel: 6 }).toFile(out);
  const hasDepth = await sharp(depth).metadata().then(() => true, () => false);
  if (hasDepth) {
    await sharp(await padded(depth, padW, padH)).resize(W, H, { kernel: 'nearest' }).png({ compressionLevel: 6 }).toFile(join(dst, relative(src, depth)));
  }
  await writeFile(join(dst, relative(src, jsonPath)), JSON.stringify(meta));
  halved++;
}

let next = 0;
await Promise.all(Array.from({ length: 16 }, async () => {
  while (next < queue.length) await one(queue[next++]);
}));
console.log({ halved, copied, odd });
if (odd > 0) throw new Error('Some frames were at odd pixels: the 1x art would be off by half a pixel.');
