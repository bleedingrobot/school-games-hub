// Falcon Flight's sim: the bot flies every wave (starting loadout in Gentle mode, a mid loadout in normal mode, every crate
// answered right and every crate wrong, plus the starting loadout in normal mode), checks the server's replay gets the same
// flight, and prints the result, pop rate, shield, stars and how long it took.
// Then the modes (shared/falcon/modes.ts): Boss Rush with a mid and a Far Islands loadout (must finish, crates right or wrong) and
// Endless Skies on a few seeds (must last at least ENDLESS_MUST seconds), each replayed from its encoded inputs.
// Run from the project folder: npm run falcon:sim  [-- --json] [-- --wave 3] [-- --quick] [-- --loadout guns=3,special=spread,level=2,shield=2,magnet=2,tail=1]
//   [-- --modes] (the modes only) [-- --no-modes]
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
  "export { buildRushCourse, buildEndlessCourse } from './shared/falcon/modes.ts';",
  "export { MODE_MAX_STEPS } from './shared/falcon/config.ts';",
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

const MODES_ONLY = process.argv.includes('--modes');
for (const def of mod.WAVES) {
  if (MODES_ONLY || (ONLY && String(def.n) !== ONLY)) continue;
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
// The modes.
const ENDLESS_MUST = 180;
const FAR = { ...mod.MID_LOADOUT, special: 'rockets', specialLevel: 2, magnet: 2, tail: 2, paint: null };
const modeRows = [];
if (!ONLY && !process.argv.includes('--no-modes')) {
  const runs = [
    ['rush mid right', () => mod.buildRushCourse(false, true), custom ?? mod.MID_LOADOUT, true],
    ['rush mid wrong', () => mod.buildRushCourse(false, true), custom ?? mod.MID_LOADOUT, false],
    ['rush far right', () => mod.buildRushCourse(false, true), FAR, true],
    ['rush far maths off', () => mod.buildRushCourse(false, false), FAR, true],
    ['rush start gentle', () => mod.buildRushCourse(true, true), mod.START_LOADOUT, true],
    ...['123456789012', '998877665544', '424242424242'].flatMap((seed) => [
      [`endless ${seed} mid`, () => mod.buildEndlessCourse(seed, false, true), custom ?? mod.MID_LOADOUT, true],
      [`endless ${seed} far`, () => mod.buildEndlessCourse(seed, false, true), FAR, false],
    ]),
  ];
  for (const [label, make, loadout, right] of runs) {
    if (QUICK && !label.includes('right') && !label.includes('mid')) continue;
    const course = make();
    const started = Date.now();
    const run = mod.botFlight(course, loadout, { crateRight: right });
    const ms = Date.now() - started;
    const text = mod.encodeInputs(run.masks);
    const replay = mod.replayFlight(course, loadout, mod.decodeInputs(text, mod.MODE_MAX_STEPS) ?? [], run.crateRight);
    const same = replay.valid && mod.stateKey(replay.state) === mod.stateKey(run.state);
    const s = run.state;
    const rush = course.mode === 'rush';
    const result = {
      label, outcome: s.outcome === 'cleared' ? 'finished' : s.outcome, seconds: +(s.step / 60).toFixed(1), bosses: s.rushDown, checkpoints: s.gates,
      shield: `${s.shield}/${s.maxShield}`, hits: s.hits, stars: s.starsGot, crates: s.crates.filter(Boolean).length + '/' + s.crates.length, chars: text.length, ms, replay: same,
    };
    // Boss Rush must be finished with a mid or Far Islands loadout (gentle with the starting loadout is only shown);
    // Endless Skies must last several minutes.
    const must = rush ? label.includes('gentle') || s.outcome === 'cleared' : s.step / 60 >= ENDLESS_MUST;
    if (!must || !same) {
      bad++;
      result.problem = true;
    }
    modeRows.push(result);
    if (!JSON_OUT) {
      console.log(`${label.padEnd(26)} ${result.outcome.padEnd(8)} ${String(result.seconds).padStart(6)}s  bosses ${s.rushDown}  checkpoints ${s.gates}  shield ${result.shield.padEnd(8)} hits ${String(s.hits).padStart(3)}  stars ${String(s.starsGot).padStart(5)}  crates ${result.crates}  ${text.length} chars  ${ms} ms${same ? '' : '  REPLAY DIFFERS'}${result.problem ? '  PROBLEM' : ''}`);
    }
  }
}
if (JSON_OUT) console.log(JSON.stringify({ waves: rows, modes: modeRows }, null, 2));
process.exit(bad ? 1 : 0);
