#!/usr/bin/env node
/**
 * Builds Blocky Survivors (src/games/blocky/engine/, MIT, from github.com/dudusotero/blocky-survivors commit 9d71c8b) into
 * public/blocky/build/ and public/blocky/index.html, the page the game opens in a full-window frame. Phaser comes from the
 * hub's own node_modules (a dev dependency: only this build uses it). Run `node scripts/blocky-engine.mjs` after changing
 * anything in engine/; the test scripts/blocky-engine.test.ts fails while public/blocky/build/SOURCE.txt doesn't match the
 * engine as it is now.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/blocky/engine');
export const OUT = join(ROOT, 'public/blocky');
/** The original's version (its package.json), shown small on its title screen. */
const VERSION = '0.29.1';

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  }).sort();
}

/** One line per engine file (path and sha256), so the test can tell when the build is out of date. */
export function sourceList() {
  return files(ENGINE).filter((p) => !p.endsWith('.md'))
    .map((p) => `${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 16)} ${relative(ENGINE, p).split('\\').join('/')}`).join('\n') + '\n';
}

export function licence() {
  return `Blocky Survivors:\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nArt and music: see CREDITS.md in the original (PixelLab art and an ACE-Step theme made for the game, MIT).\n----\nPhaser:\n${readFileSync(join(ROOT, 'node_modules/phaser/LICENSE.md'), 'utf8')}`;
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
    define: { __GAME_VERSION__: JSON.stringify(VERSION) },
    build: {
      outDir: tmp,
      emptyOutDir: true,
      assetsDir: 'build',
      target: 'es2022',
      reportCompressedSize: false,
      chunkSizeWarningLimit: 4000,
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
