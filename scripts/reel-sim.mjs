// Reel Bay's sim: the bot fights fish at every spot and time with the gear levels you give it and prints how many it lands.
// Run from the project folder: node scripts/reel-sim.mjs [--json] [--gentle] [--react 6] [--line 0] [--reel 0] [--rod 0] [--n 40]
// (--line, --reel, --rod are gear levels; --react is how many 1/30 s steps the player takes to react: 0 is perfect, 6 is a fifth of a second.)
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const JSON_OUT = process.argv.includes('--json');
const arg = (name, d) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : d);
const GENTLE = process.argv.includes('--gentle');
const entryFile = join(process.cwd(), `.reel-sim-entry-${process.pid}.ts`);
writeFileSync(entryFile, [
  "export { botFight } from './shared/reel/bot.ts';",
  "export { planTrip } from './shared/reel/bites.ts';",
  "export { SPOTS, TIMES } from './shared/reel/config.ts';",
  "export { emptyGear, fightStats } from './shared/reel/gear.ts';",
  "export { fishCoins } from './shared/reel/fish.ts';",
].join('\n') + '\n');
const dir = mkdtempSync(join(tmpdir(), 'reel-sim-'));
let mod;
try {
  const bundle = await rolldown({ input: entryFile, logLevel: 'silent' });
  await bundle.write({ file: join(dir, 'sim.mjs'), format: 'esm' });
  await bundle.close();
  mod = await import(pathToFileURL(join(dir, 'sim.mjs')).href);
} finally {
  rmSync(entryFile, { force: true });
  rmSync(dir, { recursive: true, force: true });
}

const stats = mod.fightStats({ ...mod.emptyGear(), line: arg('--line', 0), reel: arg('--reel', 0), rod: arg('--rod', 0) });
const react = arg('--react', 6);
const trips = arg('--n', 40);
const rows = [];
for (const spot of mod.SPOTS) {
  for (const time of mod.TIMES) {
    let caught = 0, total = 0, coins = 0, steps = 0, snapped = 0;
    for (let i = 0; i < trips; i++) {
      for (const b of mod.planTrip(`sim-${i}`, spot.id, time, 6, false)) {
        const r = mod.botFight(b, stats, { gentle: GENTLE, safe: false }, react);
        total++; steps += r.steps;
        if (r.outcome === 'caught') { caught++; coins += mod.fishCoins(b.fish, b.grams); } else if (r.outcome === 'snapped') snapped++;
      }
    }
    rows.push({ spot: spot.id, time, catchRate: caught / total, snapRate: snapped / total, coinsPerTrip: Math.round(coins / trips), secondsPerFight: Math.round(steps / total / 30) });
  }
}
if (JSON_OUT) console.log(JSON.stringify({ stats, gentle: GENTLE, react, rows }, null, 1));
else {
  console.log(`line ${stats.lineKg} kg, reel ${stats.reelSpeed}, band ${stats.band.join('-')}, ${GENTLE ? 'gentle' : 'normal'}, reaction ${react} steps`);
  for (const r of rows) console.log(`${r.spot.padEnd(8)} ${r.time.padEnd(8)} caught ${(r.catchRate * 100).toFixed(0).padStart(3)}%  snapped ${(r.snapRate * 100).toFixed(0).padStart(3)}%  ${String(r.coinsPerTrip).padStart(4)} coins/trip  ${r.secondsPerFight}s a fight`);
}
