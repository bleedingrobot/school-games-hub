#!/usr/bin/env node
/**
 * Builds Tornado Simulator (src/games/tornado/storm/, MIT, from github.com/oryn-dev/babylonjs-tornado-simulator) into public/tornado/build/
 * and public/tornado/index.html, the page the game opens in a full-window frame. Babylon.js comes from the hub's own
 * node_modules; the sounds, music, textures and font are in public/tornado/assets/ (storm/ASSETS.txt). Run `node scripts/tornado-storm.mjs` after
 * changing anything in storm/; the test scripts/tornado-storm.test.ts fails while public/tornado/build/SOURCE.txt doesn't match
 * the game source as it is now.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/tornado/storm');
export const OUT = join(ROOT, 'public/tornado');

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
  return `Tornado Simulator: Storm County (oryn-dev):\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nAssets:\n${readFileSync(join(ENGINE, 'ASSETS.txt'), 'utf8')}\n----\nFonts, ${readFileSync(join(ENGINE, 'OFL.txt'), 'utf8')}\n----\nBabylon.js:\n${readFileSync(join(ROOT, 'node_modules/@babylonjs/core/license.md'), 'utf8')}`;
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
    // WebGL only: Babylon's WebGPU shaders are never asked for, so they stay out of the build.
    plugins: [{ name: 'no-wgsl', enforce: 'pre', load: (id) => (/\/ShadersWGSL\//.test(id) ? 'export {}' : null) },
      // Babylon's own online helpers (never used here) lose their addresses, so nothing can be fetched from outside the hub.
      { name: 'nothing-online', renderChunk: (code) => code.replace(/https:\/\/(unpkg\.com|(cdn|assets|snippet)\.babylonjs\.com)/g, '.') }],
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
        output: { entryFileNames: 'build/game.js', codeSplitting: false, chunkFileNames: 'build/[name].js', assetFileNames: 'build/[name][extname]' },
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
  for (const f of readdirSync(join(OUT, 'build'))) if (!f.endsWith('.js') || f === 'game.js') console.log(`build/${f}: ${statSync(join(OUT, 'build', f)).size} bytes`);
}
