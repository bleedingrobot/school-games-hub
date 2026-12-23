/**
 * Every picture in the site stays small enough for a Chromebook on school wifi (shared code item 7, Dec 2026).
 * The biggest today are Maths Monsters' wide maps (~330 KB), so the limit is 400 KB. A bigger "-hd" copy is allowed
 * only in Star Trader's Forge, where src/games/trader/forge/art.ts picks it on the 'incredible' level alone, and only
 * next to a small copy of the same picture, which every other device loads.
 * Too big? Shrink it (cwebp -q 80 -resize, or a smaller size from ComfyUI), don't raise the limit.
 */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const MAX_KB = 400;
const HD_ALLOWED = 'src/games/trader/forge/art/paint/';

function pictures(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pictures(p, out);
    else if (/\.(webp|png|jpe?g|gif|avif)$/i.test(name)) out.push(p);
  }
  return out;
}

it('every picture is under 400 KB, and big -hd copies are only in the Forge, each with a small copy', () => {
  const problems: string[] = [];
  for (const path of [...pictures(join(ROOT, 'src')), ...pictures(join(ROOT, 'shared')), ...pictures(join(ROOT, 'public'))]) {
    const file = relative(ROOT, path).split('\\').join('/');
    const kb = Math.round(statSync(path).size / 1024);
    if (statSync(path).size === 0) problems.push(`${file}: is an empty file`);
    if (/-hd\.webp$/.test(file)) {
      if (!file.startsWith(HD_ALLOWED)) problems.push(`${file}: -hd copies are only for the Forge's 'incredible' level`);
      else if (!existsSync(path.replace(/-hd\.webp$/, '.webp'))) problems.push(`${file}: needs a small copy without -hd`);
    } else if (kb > MAX_KB) problems.push(`${file}: ${kb} KB (limit ${MAX_KB} KB)`);
  }
  expect(problems).toEqual([]);
});
