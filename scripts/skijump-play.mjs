#!/usr/bin/env node
/**
 * Plays every Extreme Ski Jumping hill with pretend pupils (src/games/skijump/hill/pilots.ts), with the game's own physics and no
 * drawing, to check each hill can be beaten: `node scripts/skijump-play.mjs`. After changing the physics or a hill's line,
 * `--tune` prints the `lift` for each hill in tour.ts that puts a regular pupil's usual jump just about on the line.
 */
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const { HILLS, PLACES } = await vite.ssrLoadModule('/src/games/skijump/hill/tour.ts');
const { fly, PILOTS } = await vite.ssrLoadModule('/src/games/skijump/hill/pilots.ts');
const { playGo } = await vite.ssrLoadModule('/src/games/skijump/hill/go.ts');
/** `node scripts/skijump-play.mjs 3` plays only the third place's hills (so the five places can run side by side). */
const place = Number(process.argv.find((a) => /^[1-5]$/.test(a)) ?? 0);
const mine = HILLS.filter((h) => !place || h.place === place - 1);
const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

if (process.argv.includes('--tune')) {
  // A little past the line on the first hills, a little short of it on the last: three jumps, and the best one counts.
  for (const h of mine) {
    const want = h.line * (1.09 - 0.09 * (h.i / 19));
    let lo = 0.6, hi = 1.8;
    for (let k = 0; k < 9; k++) {
      const lift = (lo + hi) / 2;
      const m = median(Array.from({ length: 9 }, (_, i) => fly({ ...h, lift }, PILOTS.regular, i + 1).metres));
      if (m < want) lo = lift; else hi = lift;
    }
    console.log(h.name.padEnd(18), h.line, ((lo + hi) / 2).toFixed(3));
  }
} else {
  const N = 12;
  for (const h of mine) {
    if (h.i % 4 === 0) console.log(`\n${PLACES[h.place].name}`);
    const bits = [h.name.padEnd(18)];
    for (const [name, pilot] of Object.entries(PILOTS)) {
      // Goes until the line is passed, with the wind helping more after each miss, as in the game.
      let first = 0, goals = 0, goes = 0, perfect = 0, secs = 0, metres = [];
      for (let n = 0; n < N; n++) {
        let misses = 0;
        for (; misses < 12; misses++) {
          const g = playGo(h, (seed, help) => fly(h, pilot, seed, help), n * 100 + misses * 10 + 1, misses);
          if (misses === 0) { first += g.passed ? 1 : 0; goals += g.goal ? 1 : 0; metres.push(...g.jumps.map((j) => j.metres)); perfect += g.jumps.filter((j) => j.outcome === 'perfect').length; secs += g.jumps.reduce((a, j) => a + j.seconds, 0); }
          if (g.passed) break;
        }
        goes += misses + 1;
      }
      bits.push(`${name}: ${Math.round((first / N) * 100)}% (${(goes / N).toFixed(1)} goes, goal ${Math.round((goals / N) * 100)}%, ${Math.round((median(metres) / h.line) * 100)}% of the line, ${Math.round(secs / N)}s)`);
    }
    console.log(bits.join('  '));
  }
}
await vite.close();
process.exit(0);
