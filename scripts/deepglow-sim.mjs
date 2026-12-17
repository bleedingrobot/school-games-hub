// Deepglow's sim: the bot plays every floor (the starting camp with each hero in Gentle mode, a mid camp in normal mode with every
// answer right and every answer wrong, and the starting camp in normal mode), checks the server's replay of its encoded inputs gets
// the same run, and prints the result, time, pop rate, health left, gems, potions drunk, medal and how long it took to work out.
// The contract: every floor cleared in Gentle (start camp, each hero) and normal (mid camp); floors 1 to 3 cleared with the
// starting camp in normal mode. Anything else that fails is only shown (later floors are meant to need upgrades in normal mode).
// Run from the project folder: node scripts/deepglow-sim.mjs  [--json] [--floor 3] [--quick] [--hero mage]
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const JSON_OUT = process.argv.includes('--json');
const QUICK = process.argv.includes('--quick');
const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const ONLY = arg('--floor');
const ONLY_HERO = arg('--hero');
const entryFile = join(process.cwd(), `.deepglow-sim-entry-${process.pid}.ts`);
writeFileSync(entryFile, [
  "export { botRun, midLoadout } from './shared/deepglow/bot.ts';",
  "export { FLOORS, buildCourse } from './shared/deepglow/floors.ts';",
  "export { replayRun, medalFor, popRate, encodeInputs, decodeInputs, stateKey } from './shared/deepglow/engine.ts';",
  "export { startLoadout } from './shared/deepglow/camp.ts';",
  "export { HERO_IDS } from './shared/deepglow/heroes.ts';",
  "export { STEPS_PER_SECOND } from './shared/deepglow/config.ts';",
].join('\n') + '\n');
const dir = mkdtempSync(join(tmpdir(), 'deepglow-sim-'));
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

const heroes = ONLY_HERO ? [ONLY_HERO] : mod.HERO_IDS;
// [label, camp, gentle, right, must clear up to floor]
const plans = [
  ...heroes.map((h) => [`start gentle ${h}`, mod.startLoadout(h), true, true, 12]),
  ...heroes.map((h) => [`start gentle wrong ${h}`, mod.startLoadout(h), true, false, 12]),
  ...heroes.map((h) => [`mid normal ${h}`, mod.midLoadout(h), false, true, 12]),
  ...heroes.map((h) => [`mid normal wrong ${h}`, mod.midLoadout(h), false, false, 12]),
  ...heroes.map((h) => [`start normal ${h}`, mod.startLoadout(h), false, true, 3]),
];

let bad = 0;
const rows = [];
for (const def of mod.FLOORS) {
  if (ONLY && String(def.n) !== ONLY) continue;
  const row = { floor: def.n, name: def.name, runs: [] };
  for (const [label, loadout, gentle, right, upTo] of plans) {
    if (QUICK && (label.includes('wrong') || (label.startsWith('start gentle') && !label.endsWith('knight')))) continue;
    const course = mod.buildCourse(def, gentle);
    const seed = `${def.n}000${label.length}`;
    const started = Date.now();
    const run = mod.botRun(course, loadout, { right, seed });
    const ms = Date.now() - started;
    const text = mod.encodeInputs(run.cmds);
    const replay = mod.replayRun(course, loadout, mod.decodeInputs(text) ?? [], run.rights, { seed });
    const same = replay.valid && mod.stateKey(replay.state) === mod.stateKey(run.state);
    const s = run.state;
    const result = {
      label, outcome: s.outcome, seconds: Math.round(s.step / mod.STEPS_PER_SECOND), pop: Math.round(mod.popRate(s) * 100), hp: `${s.hp}/${s.maxHp}`,
      hpShare: Math.round((s.hp / s.maxHp) * 100), gems: s.gems, potions: s.potionsUsed, loot: s.loot.length, medal: mod.medalFor(s, course), chars: text.length, ms, replay: same,
    };
    const must = def.n <= upTo;
    if ((must && s.outcome !== 'cleared') || !same) {
      bad++;
      result.problem = true;
    }
    row.runs.push(result);
  }
  rows.push(row);
  if (!JSON_OUT) {
    console.log(`${String(def.n).padStart(2)} ${def.name}`);
    for (const r of row.runs) {
      console.log(`     ${r.label.padEnd(26)} ${r.outcome.padEnd(8)} ${String(r.seconds).padStart(4)}s  pop ${String(r.pop).padStart(3)}%  health ${r.hp.padEnd(8)} gems ${String(r.gems).padStart(4)}  potions ${r.potions}  loot ${r.loot}  ${(r.medal ?? '-').padEnd(6)} ${r.ms} ms${r.replay ? '' : '  REPLAY DIFFERS'}${r.problem ? '  PROBLEM' : ''}`);
    }
  }
}
if (JSON_OUT) console.log(JSON.stringify({ floors: rows }, null, 2));
else {
  // One line a floor: the start camp in Gentle (every hero), the mid camp in normal.
  console.log('\nfloor  gentle start: time / pop / health left        mid normal: time / pop / health left');
  for (const row of rows) {
    const avg = (runs, key) => (runs.length ? Math.round(runs.reduce((n, r) => n + r[key], 0) / runs.length) : 0);
    const g = row.runs.filter((r) => r.label.startsWith('start gentle ') && !r.label.includes('wrong'));
    const m = row.runs.filter((r) => r.label.startsWith('mid normal '));
    console.log(`${String(row.floor).padStart(5)}  ${String(avg(g, 'seconds')).padStart(4)}s ${String(avg(g, 'pop')).padStart(3)}% ${String(avg(g, 'hpShare')).padStart(3)}%                      ${String(avg(m, 'seconds')).padStart(4)}s ${String(avg(m, 'pop')).padStart(3)}% ${String(avg(m, 'hpShare')).padStart(3)}%`);
  }
}
process.exit(bad ? 1 : 0);
