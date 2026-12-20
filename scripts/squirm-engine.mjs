#!/usr/bin/env node
/**
 * Builds Squirm's garden (src/games/squirm/engine/, MIT, from github.com/farzinmirzaie/squirm) into public/squirm/, the page
 * the game opens in a full-window frame. A port of the original tools/build.js: logic.js, levels.js and the game files are
 * joined in the order below inside one function, which starts once the hub has sent the pupil's save (engine/src/hub/host.js),
 * and three.js r128 (engine/vendor/, MIT; the original pins it, later versions change the look) is copied as it is.
 * Run `node scripts/squirm-engine.mjs` after changing anything in engine/; scripts/squirm-engine.test.ts fails while
 * public/squirm/ is out of date.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENGINE = join(ROOT, 'src/games/squirm/engine');
export const OUT = join(ROOT, 'public/squirm');

const NOTICE = '/* Squirm, Copyright (c) 2026 Farzin Mirzaie, MIT License (see LICENSE.txt). Changed for School Games Hub. */\n';

/** The game's files (paths in engine/src/), in the original's tools/game-files.js order; they share one scope. */
export const GAME_FILES = [
  'logic.js', 'levels.js',
  'game/core/base.js', 'game/core/three.js', 'game/audio/sfx.js', 'game/audio/music.js', 'game/core/state.js',
  'game/models/garden.js', 'game/models/visitors.js', 'game/models/board.js', 'game/models/snails.js', 'game/models/beetles.js',
  'game/models/pollen-soil.js', 'game/models/digmole.js', 'game/models/weather.js', 'game/models/worm-head.js',
  'game/models/worm-skin.js', 'game/rewards/wardrobe.js', 'game/models/extras.js', 'game/models/hats.js',
  'game/rewards/colours.js', 'game/models/worm-body.js', 'game/play/worm-life.js', 'game/core/tweens.js', 'game/play/moves.js',
  'game/play/photo.js', 'game/play/hints.js', 'game/ui/feedback.js', 'game/play/resume.js', 'game/ui/stickers.js',
  'game/play/hud.js', 'game/ui/dialogs.js', 'game/endless/generator.js', 'game/endless/daily.js', 'game/ui/layers.js',
  'game/home/tabs.js', 'game/home/wardrobe.js', 'game/ui/finale.js', 'game/ui/settings.js', 'game/rewards/badges.js',
  'game/home/worm.js', 'game/play/intro.js', 'game/play/levels.js', 'game/play/camera.js', 'game/play/input.js',
  'game/core/loop.js',
  // Games Hub: the maths moments and stubs for what was taken out (anonymous stats, offline, reminders, the race, news)
  'hub/hub.js',
  'game/core/boot.js',
];

const src = (f) => readFileSync(join(ENGINE, 'src', f), 'utf8');
const stripExports = (s) => s.replace(/if\(typeof module!=='undefined'\)[^\n]*\n?/, '');

function game() {
  const parts = GAME_FILES.map((f) => stripExports(src(f)));
  return `${NOTICE}(function(){\n${src('hub/host.js')}\nHUB.ready(function(){\n${parts.join('')}\n});\n})();\n`;
}

function page() {
  return src('shell.html')
    .replace('__BUILD__', 'Games Hub')
    .replace('<head>', '<head>\n<!-- Squirm by Farzin Mirzaie (MIT), changed for School Games Hub. See LICENSE.txt. -->');
}

function licence() {
  return `${readFileSync(join(ENGINE, 'LICENSE'), 'utf8')}\n----\nthree.js r128:\n${readFileSync(join(ENGINE, 'vendor/LICENSE-three.txt'), 'utf8')}`;
}

/** Every file of public/squirm/ as it should be. */
export function engineFiles() {
  return { 'index.html': page(), 'three.js': readFileSync(join(ENGINE, 'vendor/three.min.js'), 'utf8'), 'game.js': game(), 'LICENSE.txt': licence() };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(OUT, { recursive: true });
  for (const [name, text] of Object.entries(engineFiles())) {
    if (name === 'game.js') new Function(text); // syntax check
    if (text.includes('</script') && name.endsWith('.js')) throw new Error(`${name} has a closing script tag`);
    writeFileSync(join(OUT, name), text);
    console.log(`${name}: ${text.length} bytes`);
  }
}
