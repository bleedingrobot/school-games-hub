#!/usr/bin/env node
/**
 * Builds Bite (src/games/bite/tray/, MIT, from github.com/antropos17/kus-io) into public/bite/, the page the game opens in a
 * full-window frame. The game is plain JS in pieces: js/*.js are joined in name order into one script (so a piece can use
 * what an earlier one made) and made small. Run `node scripts/bite-tray.mjs` after changing anything in tray/; the test
 * scripts/bite-tray.test.ts fails while public/bite/build/SOURCE.txt doesn't match the game source as it is now.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/bite/tray');
export const OUT = join(ROOT, 'public/bite');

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
  return `Bite is based on BITE.io (KUS.io) by Antropos7, https://github.com/antropos17/kus-io:\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\n${readFileSync(join(ENGINE, 'fonts/OFL.txt'), 'utf8')}`;
}

/** The whole game as one readable script. */
export function script() {
  const parts = readdirSync(join(ENGINE, 'js')).filter((f) => f.endsWith('.js')).sort();
  return `(() => {\n'use strict';\n${parts.map((f) => readFileSync(join(ENGINE, 'js', f), 'utf8')).join('\n')}\n})();\n`;
}

function css() {
  const face = (name, file, weight) => `@font-face{font-family:'${name}';font-style:normal;font-weight:${weight};font-display:swap;src:url(${file}.woff2) format('woff2')}\n`;
  const worlds = ['choco', 'berry', 'mint', 'gold'].filter((w) => existsSync(join(ENGINE, `art/worlds/${w}-800.webp`)))
    .map((w) => `.w-${w}{background-image:url(${w}.webp)}`).join('\n');
  return face('Nunito', 'nunito', '700 900') + face('Rubik Bubbles', 'rubik-bubbles', '400')
    + readFileSync(join(ENGINE, 'style.css'), 'utf8').replace('/*WORLDS*/', worlds);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { minifySync } = await import('rolldown/utils');
  // RAW=1 leaves the script readable, for finding a bug in the browser.
  const small = process.env.RAW ? { code: script() } : minifySync('game.js', script());
  if (small.errors?.length) {
    console.error(small.errors);
    process.exit(1);
  }
  const build = join(OUT, 'build');
  mkdirSync(build, { recursive: true });
  const keep = /^(game\.(js|css)|SOURCE\.txt|.*\.(woff2|webp))$/;
  for (const f of readdirSync(build)) if (!keep.test(f)) rmSync(join(build, f));
  writeFileSync(join(build, 'game.js'), small.code);
  writeFileSync(join(build, 'game.css'), css());
  for (const f of ['nunito', 'rubik-bubbles']) cpSync(join(ENGINE, `fonts/${f}.woff2`), join(build, `${f}.woff2`));
  for (const w of ['choco', 'berry', 'mint', 'gold']) {
    const p = join(ENGINE, `art/worlds/${w}-800.webp`);
    if (existsSync(p)) cpSync(p, join(build, `${w}.webp`));
  }
  cpSync(join(ENGINE, 'index.html'), join(OUT, 'index.html'));
  writeFileSync(join(build, 'SOURCE.txt'), sourceList());
  writeFileSync(join(OUT, 'LICENSE.txt'), licence());
  for (const f of readdirSync(build)) console.log(`build/${f}: ${statSync(join(build, f)).size} bytes`);
}
