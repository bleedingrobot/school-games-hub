#!/usr/bin/env node
/**
 * Builds Monster Skyway (vendor/monster-skyway/, MIT, from github.com/yanivalfasykeelusa/james-monster-skyway) into
 * public/skyway/ (build/, trucks/ and index.html), the page the game opens in a full-window frame. three.js comes from the hub's own
 * node_modules; the trucks and world are built in code and the sounds made in code; trucks/ holds the garage portraits. Run `node scripts/skyway-build.mjs` after
 * changing anything in vendor/monster-skyway/; the test scripts/skyway-build.test.ts fails while public/skyway/build/SOURCE.txt doesn't match
 * the source as it is now.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'vendor/monster-skyway');
export const OUT = join(ROOT, 'public/skyway');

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
  return `Monster Skyway (Monster Skyway contributors):\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nthree.js:\n${readFileSync(join(ROOT, 'node_modules/three/LICENSE'), 'utf8')}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { build } = await import('vite');
  const tmp = join(ROOT, 'public/skyway-tmp');
  rmSync(tmp, { recursive: true, force: true });
  await build({
    configFile: false,
    root: ENGINE,
    base: './',
    publicDir: join(ENGINE, 'public'),
    mode: 'production',
    logLevel: 'warn',
    build: {
      outDir: tmp,
      emptyOutDir: true,
      assetsDir: 'build',
      target: 'es2022',
      reportCompressedSize: false,
      chunkSizeWarningLimit: 4000,
      assetsInlineLimit: 0,
      rollupOptions: {
        output: { entryFileNames: 'build/game.js', chunkFileNames: 'build/[name].js', assetFileNames: 'build/[name][extname]' },
      },
    },
  });
  rmSync(OUT, { recursive: true, force: true });
  renameSync(tmp, OUT);
  mkdirSync(join(OUT, 'build'), { recursive: true });
  writeFileSync(join(OUT, 'build/SOURCE.txt'), sourceList());
  writeFileSync(join(OUT, 'LICENSE.txt'), licence());
  for (const f of readdirSync(join(OUT, 'build'))) console.log(`build/${f}: ${statSync(join(OUT, 'build', f)).size} bytes`);
}
