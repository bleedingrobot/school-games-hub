// Falcon Flight's sim: the bot flies every wave (starting loadout in Gentle mode, a mid loadout in normal mode, every crate
// answered right and every crate wrong, plus the starting loadout in normal mode), checks the server's replay gets the same
// flight, and prints the result, pop rate, shield, stars and how long it took.
// Run from the project folder: npm run falcon:sim  [-- --json] [-- --wave 3] [-- --quick] [-- --loadout guns=3,special=spread,level=2,shield=2,magnet=2,tail=1]
// (package.json has no falcon:sim line yet: `node scripts/falcon-sim.mjs` works the same.)
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const JSON_OUT = process.argv.includes('--json');
const QUICK = process.argv.includes('--quick');
const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const ONLY = arg('--wave');
const entryFile = join(process.cwd(), `.falcon-sim-entry-${process.pid}.ts`);
writeFileSync(entryFile, [
  "export { botFlight, MID_LOADOUT } from './shared/falcon/bot.ts';",
  "export { WAVES, buildCourse } from './shared/falcon/waves.ts';",
  "export { replayFlight, medalFor, popRate, encodeInputs, decodeInputs, stateKey } from './shared/falcon/engine.ts';",
  "export { START_LOADOUT } from './shared/falcon/gear.ts';",
].join('\n') + '\n');
const dir = mkdtempSync(join(tmpdir(), 'falcon-sim-'));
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

let custom = null;
const spec = arg('--loadout');
if (spec) {
  const kv = Object.fromEntries(spec.split(',').map((p) => p.split('=')));
  custom = { guns: +(kv.guns ?? 1), special: kv.special ?? null, specialLevel: +(kv.level ?? 0), shield: +(kv.shield ?? 1), bombs: +(kv.bombs ?? 0), wingmates: +(kv.wing ?? 0), magnet: +(kv.magnet ?? 0), tail: +(kv.tail ?? 0), paint: null };
}

let bad = 0;
const rows = [];
const plans = [
  ['start gentle right', mod.START_LOADOUT, true, true],
  ['start gentle wrong', mod.START_LOADOUT, true, false],
  ['mid normal right', custom ?? mod.MID_LOADOUT, false, true],
  ['mid normal wrong', custom ?? mod.MID_LOADOUT, false, false],
  ['start normal', mod.START_LOADOUT, false, true],
  // The Far Islands gear: Rocket pods 2, Star magnet 2, Tail gun 2 (must clear and replay the same).
  ['far gear normal', { ...mod.MID_LOADOUT, special: 'rockets', specialLevel: 2, magnet: 2, tail: 2 }, false, true],
];

for (const def of mod.WAVES) {
  if (ONLY && String(def.n) !== ONLY) continue;
  const row = { wave: def.n, name: def.name, runs: [] };
  for (const [label, loadout, gentle, right] of plans) {
    if (QUICK && !label.includes('right')) continue;
    const course = mod.buildCourse(def, gentle);
    const started = Date.now();
    const run = mod.botFlight(course, loadout, { crateRight: right, firstFlight: false });
    const ms = Date.now() - started;
    const masks = mod.decodeInputs(mod.encodeInputs(run.masks));
    const replay = mod.replayFlight(course, loadout, masks, run.crateRight);
    const same = replay.valid && mod.stateKey(replay.state) === mod.stateKey(run.state);
    const s = run.state;
    const result = {
      label, outcome: s.outcome, seconds: +(s.step / 60).toFixed(1), pop: +(mod.popRate(s) * 100).toFixed(0), shield: `${s.shield}/${s.maxShield}`,
      stars: s.starsGot, crates: s.crates.filter(Boolean).length + '/' + s.crates.length, medal: mod.medalFor(s, course), ms, replay: same,
    };
    // The contract: every wave cleared in gentle (start) and normal (mid); waves 1 to 3 cleared with the starting loadout.
    const must = (label !== 'start normal' || def.n <= 3);
    if (must && (s.outcome !== 'cleared' || !same)) {
      bad++;
      result.problem = true;
    }
    row.runs.push(result);
  }
  rows.push(row);
  if (!JSON_OUT) {
    console.log(`${String(def.n).padStart(2)} ${def.name}`);
    for (const r of row.runs) {
      console.log(`     ${r.label.padEnd(20)} ${r.outcome.padEnd(7)} ${String(r.seconds).padStart(6)}s  pop ${String(r.pop).padStart(3)}%  shield ${r.shield.padEnd(8)} stars ${String(r.stars).padStart(4)}  crates ${r.crates}  ${r.medal ?? '-'}  ${r.ms} ms${r.replay ? '' : '  REPLAY DIFFERS'}${r.problem ? '  PROBLEM' : ''}`);
    }
  }
}
if (JSON_OUT) console.log(JSON.stringify(rows, null, 2));
process.exit(bad ? 1 : 0);
