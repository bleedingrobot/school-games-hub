#!/usr/bin/env node
/**
 * Builds Barrelwing (src/games/barrelwing/engine/, MIT, from github.com/lukifer23/Barrelwing-The-Great-Sky-Heist commit 61728d5) into
 * public/barrelwing/ (build/, assets/ and index.html), the page the game opens in a full-window frame. Phaser comes from the
 * hub's own node_modules (a dev dependency: only this build uses it). Run `node scripts/barrelwing-engine.mjs` after changing
 * anything in engine/; the test scripts/barrelwing-engine.test.ts fails while public/barrelwing/build/SOURCE.txt doesn't match the
 * engine as it is now.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync, renameSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/barrelwing/engine');
export const OUT = join(ROOT, 'public/barrelwing');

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

const read = (...p) => readFileSync(join(...p), 'utf8');
export function licence() {
  const parts = files(join(ENGINE, 'licenses')).map((p) => `${relative(join(ENGINE, 'licenses'), p)}:\n${read(p)}`);
  return ['Barrelwing:\n' + read(ENGINE, 'LICENSE'), ...parts, 'Grandstander (font):\n' + read(ENGINE, 'fonts/OFL.txt'),
    'Phaser:\n' + read(ROOT, 'node_modules/phaser/LICENSE.md')].join('\n----\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { build } = await import('vite');
  const tmp = join(OUT, 'build-tmp');
  rmSync(tmp, { recursive: true, force: true });
  await build({
    configFile: false,
    root: ENGINE,
    base: './',
    publicDir: 'public',
    mode: 'production',
    logLevel: 'warn',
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
  for (const dir of ['build', 'assets']) {
    rmSync(join(OUT, dir), { recursive: true, force: true });
    renameSync(join(tmp, dir), join(OUT, dir));
  }
  renameSync(join(tmp, 'index.html'), join(OUT, 'index.html'));
  rmSync(tmp, { recursive: true, force: true });
  writeFileSync(join(OUT, 'build/SOURCE.txt'), sourceList());
  writeFileSync(join(OUT, 'LICENSE.txt'), licence());
  for (const f of readdirSync(join(OUT, 'build'))) console.log(`build/${f}: ${statSync(join(OUT, 'build', f)).size} bytes`);
}
