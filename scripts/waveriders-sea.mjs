#!/usr/bin/env node
/**
 * Builds Wave Riders (src/games/waveriders/sea/, MIT, from github.com/developmentation/wave-riders) into public/waveriders/build/
 * and public/waveriders/index.html, the page the game opens in a full-window frame. three.js comes from the hub's own
 * node_modules; the music and sounds are made in code (js/game/Audio.js). Run `node scripts/waveriders-sea.mjs` after
 * changing anything in sea/; the test scripts/waveriders-sea.test.ts fails while public/waveriders/build/SOURCE.txt doesn't match
 * the game source as it is now.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync, renameSync, mkdirSync, cpSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/waveriders/sea');
export const OUT = join(ROOT, 'public/waveriders');

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  }).sort();
}

/** One line per game file (path and sha256), so the test can tell when the build is out of date. */
export function sourceList() {
  return files(ENGINE).filter((p) => !p.endsWith('.md'))
    .map((p) => `${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 16)} ${relative(ENGINE, p)}`).join('\n') + '\n';
}

export function licence() {
  return `Wave Riders (Davi, github.com/developmentation/wave-riders):\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nBoat models: ${readFileSync(join(ENGINE, 'models/LICENSE.txt'), 'utf8')}\n----\nFonts: Titan One, copyright 2011 Rodrigo Fuenzalida, and Baloo 2, ${readFileSync(join(ENGINE, 'fonts/OFL.txt'), 'utf8')}\n----\nthree.js:\n${readFileSync(join(ROOT, 'node_modules/three/LICENSE'), 'utf8')}`;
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
  // The boats are fetched by name when they're needed, so they keep their folder.
  rmSync(join(OUT, 'models'), { recursive: true, force: true });
  cpSync(join(ENGINE, 'models'), join(OUT, 'models'), { recursive: true, filter: (f) => !f.endsWith('.txt') });
  mkdirSync(join(OUT, 'build'), { recursive: true });
  writeFileSync(join(OUT, 'build/SOURCE.txt'), sourceList());
  writeFileSync(join(OUT, 'LICENSE.txt'), licence());
  for (const f of readdirSync(join(OUT, 'build'))) console.log(`build/${f}: ${statSync(join(OUT, 'build', f)).size} bytes`);
}
