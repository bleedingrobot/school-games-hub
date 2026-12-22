#!/usr/bin/env node
// Writes cloudflare/duo-rooms/src/games.gen.mjs: every game with a shared/<id>/duo.ts (its rules for a live match), found by
// folder, so a new two-player game edits no list. Not kept in git; wrangler runs it before every build (wrangler.toml).
// --with-example also adds the tests' tug of war (shared/duo/example.ts), for trying the rooms on this computer.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
export const duoGames = () =>
  readdirSync(resolve(root, 'shared'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(resolve(root, 'shared', d.name, 'duo.ts')))
    .map((d) => d.name)
    .sort();

if (process.argv[1] === import.meta.filename) {
  const example = process.argv.includes('--with-example') || process.env.DUO_EXAMPLE === '1';
  const games = duoGames();
  const text = [
    '// Written by scripts/duo-games.mjs. Not kept in git.',
    ...games.map((id, i) => `import g${i} from '../../../shared/${id}/duo.ts';`),
    ...(example ? ["import { tug } from '../../../shared/duo/example.ts';"] : []),
    '',
    'export const GAMES = {',
    ...games.map((id, i) => `  '${id}': g${i},`),
    ...(example ? ['  tug: tug,'] : []),
    '};',
    '',
  ].join('\n');
  const file = resolve(root, 'cloudflare/duo-rooms/src/games.gen.mjs');
  // Only when it changes, so `wrangler dev` doesn't rebuild for ever.
  if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text);
}
