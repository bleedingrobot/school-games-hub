/**
 * Plays Magnet Mates with a helper in both seats, on the real rules (docs/MATES-PLAN.md):
 *   node scripts/mates-sim.mjs            every level: time, falls, and what got it stuck
 *   node scripts/mates-sim.mjs 7 -v       one level, stage by stage
 *   node scripts/mates-sim.mjs rush 5     five Mate Rushes
 *   node scripts/mates-sim.mjs mess       every level with a clumsy pupil: dawdles, falls, and drops out and comes back
 */
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'rolldown';

const dir = mkdtempSync(join(tmpdir(), 'mates-'));
writeFileSync(join(dir, 'in.ts'), `export { default as rules, groundOf } from '${resolve('shared/mates/duo')}'; export { LEVELS } from '${resolve('shared/mates/levels')}';`);
await build({ input: join(dir, 'in.ts'), output: { file: join(dir, 'out.mjs'), format: 'esm' }, logLevel: 'warn' });
const { rules, groundOf, LEVELS } = await import(pathToFileURL(join(dir, 'out.mjs')).href);
const args = process.argv.slice(2);
const both = args.includes('both');
const loud = args.includes('-v');
const watch = args.find((a) => a.startsWith('watch='))?.slice(6).split(',').map(Number); // watch=from,to in seconds
const only = args.find((a) => /^\d+$/.test(a));

const mess = args[0] === 'mess';
function play(lv, seed, most = 600) {
  const s = rules.start({ seed, picks: [{ lv, hat: 0 }, { lv, hat: 0 }], bots: [true, true], setup: null });
  const l = groundOf(lv, seed).l;
  const seen = [0, 0];
  const at = [0, 0];
  const lost = {};
  const floats = [];
  let falls = [0, 0];
  let real = 0;
  while (!rules.over(s) && s.t < most * 1000) {
    rules.tick(s, 50);
    if (mess && !s.q && !s.done) {
      for (const seat of [0, 1]) {
        const p = s.seats[seat];
        if (seat === 1 && !both) continue;
        const r = Math.random();
        if (r < 0.006) p.body.stun = 500 + Math.random() * 3500;
        else if (r < 0.0075) p.body.y = -999;
        else if (r < 0.0085) { rules.computer(s, seat, false); rules.computer(s, seat, true); }
      }
    }
    real += 50;
    if (watch && s.t / 1000 >= watch[0] && s.t / 1000 <= watch[1]) console.log((s.t / 1000).toFixed(2), s.seats.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} v${p.body.vy.toFixed(1)}/${p.body.vz.toFixed(1)} i${p.pilot.i} f${p.f & 127} b${p.box}`).join(' | '), s.dances.join());
    s.seats.forEach((p, i) => {
      if (p.falls > falls[i]) {
        const k = `${p.hub}:${l.stages[p.hub]?.kind}`;
        lost[k] = (lost[k] ?? 0) + 1;
        if (loud) console.log(`   ${(s.t / 1000).toFixed(1)} seat ${i} fell in ${k} at ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} step ${p.lastStep ?? ''}${JSON.stringify(p.pilot && { i: p.pilot.i, ms: p.pilot.ms })} doing ${JSON.stringify(l.stages[p.hub].plan[i][p.pilot.i])}`);
        falls[i] = p.falls;
      }
      if (p.hub > seen[i]) {
        if (p.pilot && p.sp > 1 && Math.abs(p.z - p.at[2]) < 0.01) floats.push(`${seen[i]}:${l.stages[seen[i]].kind}`);
        if (loud) console.log(`   ${(s.t / 1000).toFixed(1)} seat ${i} over ${l.stages[seen[i]].kind} (${((s.t - at[i]) / 1000).toFixed(1)}s)`);
        seen[i] = p.hub;
        at[i] = s.t;
      }
    });
  }
  const stuck = rules.over(s) ? '' : ` STUCK at ${s.seats.map((p) => `${p.hub}:${l.stages[p.hub]?.kind} step ${p.pilot.i} ${JSON.stringify(l.stages[p.hub]?.plan[s.seats.indexOf(p)][p.pilot.i])} @${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`).join(' | ')}`;
  return { s, l, stuck, lost, floats, falls, real };
}

if (mess) {
  for (let lv = 1; lv <= LEVELS.length; lv++) {
    const runs = Array.from({ length: 12 }, (_, i) => play(lv, 1 + i));
    const count = {};
    for (const r of runs) for (const f of r.floats) count[f] = (count[f] ?? 0) + 1;
    console.log(`${lv} ${runs.map((r) => (r.stuck ? 'STUCK' : (r.s.t / 1000).toFixed(0))).join(' ')} floats ${JSON.stringify(count)} ${runs.find((r) => r.stuck)?.stuck ?? ''}`);
  }
} else if (args[0] === 'rush') {
  for (let i = 1; i <= Number(args[1] ?? 5); i++) {
    const r = play(0, i * 977);
    console.log(`rush ${i}: ${Math.min(r.s.seats[0].hub, r.s.seats[1].hub)} stages in ${(r.s.t / 1000).toFixed(0)}s, falls ${JSON.stringify(r.lost)} floats ${r.floats}`);
  }
} else {
  for (let lv = 1; lv <= LEVELS.length; lv++) {
    if (only && Number(only) !== lv) continue;
    const t0 = performance.now();
    const r = play(lv, 1);
    console.log(`${String(lv).padStart(2)} ${r.l.name.padEnd(16)} ${(r.s.t / 1000).toFixed(0).padStart(4)}s  falls ${JSON.stringify(r.lost)}${r.floats.length ? ` FLOATS ${r.floats}` : ''}${r.stuck} bolts ${r.s.coins.join('')} (${(performance.now() - t0).toFixed(0)}ms, ${JSON.stringify(r.s).length} letters)`);
  }
}
