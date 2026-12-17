#!/usr/bin/env node
/**
 * Builds Cinderwatch's 3D battle (src/games/cinderwatch/engine/, MIT, from github.com/kevintngo/cinderwatch) into
 * public/cinderwatch/, the page the game opens in a full-window frame. A port of the original tools/build.py: the src/*.js
 * files are joined in name order inside one function, and three.js r170 (engine/vendor/, MIT) is wrapped as a plain script
 * that sets `THREE`. Run `node scripts/cinderwatch-engine.mjs` after changing anything in engine/; the test
 * scripts/cinderwatch-engine.test.ts fails while public/cinderwatch/ is out of date.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENGINE = join(ROOT, 'src/games/cinderwatch/engine');
export const OUT = join(ROOT, 'public/cinderwatch');

const NOTICE = '/* Cinderwatch, Copyright (c) 2026 kevintngo, MIT License (see LICENSE.txt). Changed for School Games Hub. */\n';

function threeClassic() {
  const src = readFileSync(join(ENGINE, 'vendor/three.module.min.js'), 'utf8');
  const i = src.lastIndexOf('export{');
  const j = src.lastIndexOf('}');
  const body = src.slice(0, i);
  const pairs = src.slice(i + 7, j).split(',').map((s) => s.trim()).filter(Boolean).map((item) => {
    const [local, pub] = item.includes(' as ') ? item.split(' as ').map((s) => s.trim()) : [item, item];
    return `${pub}:${local}`;
  });
  return `/* three.js r170, Copyright 2010-2024 three.js authors, MIT License (see LICENSE.txt). */\nvar THREE=(function(){${body}\nreturn {${pairs.join(',')}};})();\n`;
}

function game() {
  const dir = join(ENGINE, 'src');
  const parts = readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => readFileSync(join(dir, f), 'utf8'));
  return `${NOTICE}(function(){\n'use strict';\n${parts.join('\n')}\n})();\n`;
}

function page() {
  const shell = readFileSync(join(ENGINE, 'src/shell.html'), 'utf8');
  return shell
    .replace('<script>/*__THREE__*/</script>', '<script src="three.js"></script>')
    .replace('<script>/*__GAME__*/</script>', '<script src="game.js"></script>')
    .replace('<head>', '<head>\n<!-- Cinderwatch by kevintngo (MIT), changed for School Games Hub. See LICENSE.txt. -->');
}

function licence() {
  return `${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nthree.js:\n${readFileSync(join(ENGINE, 'vendor/LICENSE-three.txt'), 'utf8')}`;
}

/** Every file of public/cinderwatch/ as it should be. */
export function engineFiles() {
  return { 'index.html': page(), 'three.js': threeClassic(), 'game.js': game(), 'LICENSE.txt': licence() };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(OUT, { recursive: true });
  for (const [name, text] of Object.entries(engineFiles())) {
    if (text.includes('</script') && name.endsWith('.js')) throw new Error(`${name} has a closing script tag`);
    writeFileSync(join(OUT, name), text);
    console.log(`${name}: ${text.length} bytes`);
  }
}
