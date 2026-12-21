#!/usr/bin/env node
/**
 * Copies Parkour Universe (src/games/parkour/course/, MIT, from github.com/IsaacOlmstead/Parkour-Universe) into
 * public/parkour/, the page the game opens in a full-window frame. The game is one plain HTML page; three.js r146 and
 * cannon.js 0.6.2 (both MIT) are bundled in course/vendor/ instead of loaded from unpkg, and the paintings are in
 * course/art/. Run `node scripts/parkour-course.mjs` after changing anything in course/; the test
 * scripts/parkour-course.test.ts fails while public/parkour/SOURCE.txt doesn't match the course as it is now.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ENGINE = join(ROOT, 'src/games/parkour/course');
export const OUT = join(ROOT, 'public/parkour');

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  }).sort();
}

/** The files that are served (everything but notes and licences, which go into LICENSE.txt). */
const served = () => files(ENGINE).filter((p) => !p.endsWith('.md') && !/LICENSE/.test(p));

/** One line per game file (path and sha256), so the test can tell when the copy is out of date. */
export function sourceList() {
  return files(ENGINE).filter((p) => !p.endsWith('.md'))
    .map((p) => `${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 16)} ${relative(ENGINE, p).split(sep).join('/')}`).join('\n') + '\n';
}

export function licence() {
  return `Parkour Universe (Isaac Olmstead):\n${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nthree.js r146:\n${readFileSync(join(ENGINE, 'vendor/three-LICENSE'), 'utf8')}\n----\ncannon.js 0.6.2:\n${readFileSync(join(ENGINE, 'vendor/cannon-LICENSE'), 'utf8')}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  rmSync(OUT, { recursive: true, force: true });
  for (const p of served()) {
    const to = join(OUT, relative(ENGINE, p));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(p, to);
  }
  writeFileSync(join(OUT, 'SOURCE.txt'), sourceList());
  writeFileSync(join(OUT, 'LICENSE.txt'), licence());
  for (const p of files(OUT)) console.log(`${relative(OUT, p)}: ${statSync(p).size} bytes`);
}
