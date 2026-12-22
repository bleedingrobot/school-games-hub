#!/usr/bin/env node
/**
 * Rides every Pelico Mania stage with pretend pupils (src/games/pelico/bike/pilot.ts), with the game's own physics and no
 * drawing, to check each one can be finished: `node scripts/pelico-play.mjs` (add a world, 1 to 6, for just that one).
 * `--rush` plays the Fish Rush instead: how far each kind of pupil gets.
 * `--pars` prints the PARS table for tour.ts: a regular pupil's usual time with a fifth more, and how high they fly.
 */
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const { STAGES, WORLDS } = await vite.ssrLoadModule('/src/games/pelico/bike/stages.ts');
const { World, Track, HELMETS } = await vite.ssrLoadModule('/src/games/pelico/bike/phys.ts');
const { Pilot, ride, SKILLS } = await vite.ssrLoadModule('/src/games/pelico/bike/pilot.ts');
const only = Number(process.argv.find((a) => /^[1-6]$/.test(a)) ?? 0), pars = process.argv.includes('--pars');
const N = Number(process.argv.find((a) => a.startsWith('--n='))?.slice(4) ?? 10);
const mid = (a) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : NaN);
if (process.argv.includes('--rush')) {
  const { rushStage } = await vite.ssrLoadModule('/src/games/pelico/bike/stages.ts');
  const { Rush } = await vite.ssrLoadModule('/src/games/pelico/bike/tour.ts');
  for (const [id, skill] of Object.entries(SKILLS)) {
    const far = [], took = [];
    for (let n = 0; n < N; n++) {
      const w = new World(rushStage(n * 77 + 5, n % 6)), r = new Rush(w), p = new Pilot(skill, n + 1);
      w.on = (e) => { if (e.t === 'fish') r.fish(); else if (e.t === 'crash' || e.t === 'lift') r.oops(); };
      do w.step(p.keys(w)); while (!r.tick(1 / 60) && w.time < 600);
      far.push(r.far); took.push(w.time);
    }
    console.log(`${id}: ${mid(far)} m (${Math.min(...far)} to ${Math.max(...far)}), ${mid(took).toFixed(0)} s (longest ${Math.max(...took).toFixed(0)})`);
  }
  await vite.close();
  process.exit(0);
}
const out = [], high = [];
let bad = 0;
for (const s of STAGES) {
  if (only && s.world !== only - 1) continue;
  if (!pars && s.i === STAGES.find((x) => x.world === s.world).i) console.log(`\n${WORLDS[s.world].name}`);
  const track = new Track(s), bits = [`${String(s.i + 1).padStart(2)} ${s.name}`.padEnd(26)];
  for (const [id, skill] of Object.entries(SKILLS)) {
    if (pars && id !== 'regular') continue;
    const times = [], highs = [], missed = s.fish.map(() => 0);
    let won = 0, outs = 0, heads = 0, urchins = 0, lifts = 0;
    for (let n = 0; n < N; n++) {
      const w = new World(s, track, HELMETS);
      w.on = (e) => { if (e.t === 'crash') { if (e.why === 'head') heads++; else urchins++; } };
      ride(w, new Pilot(skill, n * 31 + s.i + 1));
      if (w.status === 'won') { won++; times.push(w.time); } else { if (w.status === 'out') outs++; else w.fish.forEach((f, i) => { if (!f) missed[i]++; }); }
      lifts += w.lifts;
      highs.push(w.best);
    }
    if (pars) { out.push(`${s.i}: ${Math.ceil((mid(times) * 1.2) / 5) * 5}`); high.push(`${s.i}: ${mid(highs).toFixed(1)}`); continue; }
    if (id !== 'first' && won < N * 0.6) bad++;
    bits.push(`${id} ${String(Math.round((won / N) * 100)).padStart(3)}% ${mid(times).toFixed(0).padStart(3)}s out ${outs} head ${(heads / N).toFixed(1)} urchin ${(urchins / N).toFixed(1)} sea ${(lifts / N).toFixed(1)}${missed.some(Boolean) ? ` missed ${missed.map((m, i) => (m ? `#${i}x${m}` : '')).filter(Boolean).join(' ')}` : ''}`.padEnd(48));
  }
  if (!pars) console.log(bits.join(' | '));
}
if (pars) console.log(`${out.join(', ')}\nhighest jumps: ${high.join(', ')}`);
else console.log(bad ? `\n${bad} stage and pupil pairs finish less than 6 times in 10` : '\nEvery stage can be finished');
await vite.close();
process.exit(0);
