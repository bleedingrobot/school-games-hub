#!/usr/bin/env node
/**
 * Pretend pupils play every storm of Tornado Simulator with the game's own rules and no screen (src/games/tornado/storm/sim/), so a change to a
 * place, a goal or the wind can't quietly make a storm too hard.
 *
 *   node scripts/tornado-play.mjs [from] [to] [--big] [--tries=3]      storms are numbered 1 to 24
 *
 * Four pupils: `little` wanders, forgets the Surge and gets no maths right; `steady` follows the arrow roughly and uses the
 * Surge late; `keen` also gets the maths right; `ace` steers well with some upgrades. It ends with an error if steady can't pass a
 * storm within three goes, or little within six.
 */
import { build } from 'vite';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = mkdtempSync(join(tmpdir(), 'tornado-play-'));
await build({
  configFile: false, root: ROOT, publicDir: false, logLevel: 'error',
  build: { outDir: out, ssr: join(ROOT, 'src/games/tornado/storm/sim/headless.ts'), target: 'node22', minify: false, rollupOptions: { output: { entryFileNames: 'sim.mjs' } } },
  ssr: { noExternal: true },
});
const { STORMS, goalText, playStorm, playBig, PUPILS } = await import(pathToFileURL(join(out, 'sim.mjs')).href);
rmSync(out, { recursive: true, force: true });

const args = process.argv.slice(2);
if (!args.some((a) => a === '--big' || a === '--one' || /^\d+$/.test(a))) {
  // The whole season, on four cores.
  const runs = [[1, 9], [10, 15], [16, 20], [21, 24]].map(([a, b]) => new Promise((done) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), String(a), String(b), ...args]);
    let text = '';
    p.stdout.on('data', (d) => (text += d));
    p.stderr.on('data', (d) => (text += d));
    p.on('close', (code) => done({ text, code }));
  }));
  let failed = 0;
  for (const r of runs) { const { text, code } = await r; console.log(text.trimEnd()); if (code) failed = 1; }
  process.exit(failed);
}
const nums = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const [from = 1, to = nums[0] ?? 24] = nums;
const tries = Number(process.argv.find((a) => a.startsWith('--tries='))?.slice(8) ?? 3);
let bad = 0;
if (process.argv.includes('--big')) {
  for (const p of Object.keys(PUPILS)) {
    const r = playBig(p, 1);
    console.log(`Big Storm  ${p.padEnd(7)} ${String(r.points).padStart(8)} points  ${r.stars} stars  EF${r.ef}  EF5 at ${r.fast ? `${Math.round(r.fast)}s` : '-'}  ${r.things} things`);
  }
  process.exit(0);
}
for (const s of STORMS.slice(from - 1, to)) {
  console.log(`${s.i + 1}. ${s.name} (${s.place}): ${goalText(s.goal)} / ${goalText(s.bonus)}, ${s.time}s`);
  for (const p of Object.keys(PUPILS)) {
    const goes = [];
    for (let seed = 1; seed <= tries; seed++) {
      let losses = 0, r;
      const max = p === 'little' ? 6 : 3;
      for (; losses < max; losses++) {
        r = playStorm(p, s.i, seed * 10 + losses, losses);
        if (r.main) break;
      }
      if (!r.main) { bad++; goes.push(`FAIL ${r.have}/${r.need} EF${r.ef}`); } else goes.push(`go ${losses + 1} at ${Math.round(r.at)}s${r.bonus ? ' +bonus' : ''} EF${r.ef}`);
    }
    console.log(`   ${p.padEnd(7)} ${goes.join('  |  ')}`);
  }
}
if (bad) { console.error(`\n${bad} too hard`); process.exit(1); }
