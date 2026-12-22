#!/usr/bin/env node
/**
 * Builds Slime Tamer (src/games/slime/tamer/, MIT, from github.com/ywchen0711/slime-tamer) into public/slime/build/
 * and public/slime/index.html, the page the game opens in a full-window frame. three.js comes from the hub's own
 * node_modules; the music (music/) and the painted places (art/) are our own. Run `node scripts/slime-tamer.mjs` after
 * changing anything in tamer/; the test scripts/slime-tamer.test.ts fails while public/slime/build/SOURCE.txt doesn't match
 * the game source as it is now.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/slime/tamer');
export const OUT = join(ROOT, 'public/slime');

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  }).sort();
}

/** One line per game file (path and sha256), so the test can tell when the build is out of date. */
export function sourceList() {
  return files(ENGINE).filter((p) => !p.endsWith('.md') && !p.endsWith('.json'))
    .map((p) => `${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 16)} ${relative(ENGINE, p)}`).join('\n') + '\n';
}

export function licence() {
  return `Slime Tamer: The Wobble Gates (ywchen0711):\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nthree.js:\n${readFileSync(join(ROOT, 'node_modules/three/LICENSE'), 'utf8')}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { build } = await import('vite');
  const tmp = join(OUT, 'build-tmp');
  rmSync(tmp, { recursive: true, force: true });
  await build({
    configFile: false,
    root: ENGINE,
    base: './',
    publicDir: false,
    mode: 'production',
    logLevel: 'warn',
    build: {
      outDir: tmp,
      emptyOutDir: true,
      assetsDir: 'build',
      target: 'es2022',
      reportCompressedSize: false,
      chunkSizeWarningLimit: 4000,
      modulePreload: false,
      assetsInlineLimit: 0,
      rollupOptions: {
        output: { entryFileNames: 'build/game.js', chunkFileNames: 'build/[name].js', assetFileNames: 'build/[name][extname]' },
      },
    },
  });
  rmSync(join(OUT, 'build'), { recursive: true, force: true });
  renameSync(join(tmp, 'build'), join(OUT, 'build'));
  renameSync(join(tmp, 'index.html'), join(OUT, 'index.html'));
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(join(OUT, 'build'), { recursive: true });
  writeFileSync(join(OUT, 'build/SOURCE.txt'), sourceList());
  writeFileSync(join(OUT, 'LICENSE.txt'), licence());
  for (const f of readdirSync(join(OUT, 'build'))) console.log(`build/${f}: ${statSync(join(OUT, 'build', f)).size} bytes`);
}
