#!/usr/bin/env node
/**
 * Plays every Domino Topple level with the game's own physics and no drawing: `node scripts/domino-play.mjs [first] [last]`.
 * For each level: an empty table must not win, the solution must reach the goal and the star, and pretend pupils who draw the
 * same rows with a wobbly finger (`--n=12` of them) should win most of the time.
 */
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const base = '/src/games/domino/table/game/';
const { initPhysics, runToEnd } = await vite.ssrLoadModule(base + 'sim.ts');
const { getLevel, LEVEL_COUNT } = await vite.ssrLoadModule(base + 'levels/index.ts');
const { PLANS } = await vite.ssrLoadModule(base + 'levels/plans.ts');
const { curve } = await vite.ssrLoadModule(base + 'levels/make.ts');
const { editorReducer, initialEditor } = await vite.ssrLoadModule(base + 'editor.ts');
const { validateLayout } = await vite.ssrLoadModule(base + 'placement.ts');
await initPhysics();
const [first = 1, last = first === 1 ? LEVEL_COUNT : first] = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const N = Number(process.argv.find((a) => a.startsWith('--n='))?.slice(4) ?? 12);

/** A repeatable random number, so a bad run can be looked at again. */
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** One pupil's try, through the real editor: starts and stops up to 5 cm off, and the finger wanders up to 2.5 cm on the way. */
function pupil(level, steps, r) {
  let state = initialEditor();
  const act = (a) => { state = editorReducer(level, state, a); };
  for (const s of steps) {
    if ('put' in s) {
      act({ type: 'selectTool', kind: s.put });
      const turn = Math.round((((-s.dir * Math.PI) / 180) - state.toolRotY) / (Math.PI / 12));
      if (turn) act({ type: 'rotate', steps: turn });
      act({ type: 'hover', x: s.x + (r() - 0.5) * 2.4, z: s.z + (r() - 0.5) * 2.4 });
      act({ type: 'placeAtGhost' });
    } else {
      const line = curve(s.path), a = r() * 7, b = r() * 7, big = r() * 2.5;
      const points = line.map(([x, z], i) => [x + Math.sin(i / 9 + a) * big, z + Math.sin(i / 11 + b) * big]);
      const off = () => (r() - 0.5) * 10;
      if (points.length > 2) { points[0] = [line[0][0] + off(), line[0][1] + off()]; points[points.length - 1] = [line.at(-1)[0] + off(), line.at(-1)[1] + off()]; } else { points[0][0] += off(); points[0][1] += off(); points[1][0] += off(); points[1][1] += off(); }
      act({ type: 'selectTool', kind: s.row });
      act({ type: 'placePath', points });
    }
  }
  return state.placed;
}

let bad = 0;
const trace = process.argv.includes('--trace');
for (let n = first; n <= last; n++) {
  const level = getLevel(n), steps = PLANS[Math.floor((n - 1) / 8)].plans[(n - 1) % 8].solve, notes = [];
  if (runToEnd(level, []).outcome === 'success') notes.push('WINS WITH AN EMPTY TABLE');
  const wrong = validateLayout(level, level.solution);
  if (wrong) notes.push(`solution piece ${wrong.id}: ${wrong.problem}`);
  const best = runToEnd(level, level.solution);
  if (best.outcome !== 'success') notes.push(`SOLUTION FAILS, last fell near ${best.stoppedAt?.map(Math.round)}`);
  else if (!best.starCollected) notes.push('SOLUTION MISSES THE STAR');
  let won = 0, star = 0;
  const r = dice(n * 7919 + 13);
  for (let i = 0; i < N; i++) { const placed = pupil(level, steps, r), got = runToEnd(level, placed); if (trace && got.outcome === 'fail') console.log('  stopped near', got.stoppedAt?.map(Math.round).join(), '|', placed.map((p) => `${p.kind[0]}${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.z)}`).join(' ')); if (got.outcome === 'success') won++; if (got.outcome === 'success' && got.starCollected) star++; }
  if (N && won < N * 0.6) notes.push('TOO FIDDLY');
  if (notes.length) bad++;
  console.log(`${String(n).padStart(2)} ${level.name.padEnd(20)} ${best.time.toFixed(1).padStart(5)}s  ${String(level.solution.length).padStart(3)} pieces  toppled ${String(best.toppled).padStart(3)}  pupils ${won}/${N} star ${star}/${N}  ${notes.join('; ')}`);
}
console.log(bad ? `\n${bad} levels to look at` : '\nEvery level can be won');
await vite.close();
process.exit(bad ? 1 : 0);
