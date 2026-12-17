// Bolt Brawlers' sim: the bot (shared/brawl/bot.ts) fights every rival with the starting loadout in Gentle and normal mode and
// with everything bought in normal mode, every Super answered right and every one wrong, over a few seeds; checks the server's
// replay gets the same fight, and prints who won, rounds, power left, hits, best combo, Supers, bolts and how long it took.
// The contract's must-wins (docs/plans/brawl/CONTRACT.md "Bot") are marked; any one lost makes the script exit 1.
// Run from the project folder: node scripts/brawl-sim.mjs  [--seeds 5] [--rival 3] [--react 10] [--json]
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const JSON_OUT = process.argv.includes('--json');
const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const ONLY = arg('--rival');
const SEEDS = Number(arg('--seeds') ?? 3);
// --react 10: the bot notices attacks 10 steps late, like a slower pupil (the must-wins aren't checked then).
const REACT = Number(arg('--react') ?? 0);
const entryFile = join(process.cwd(), `.brawl-sim-entry-${process.pid}.ts`);
writeFileSync(entryFile, [
  "export { botFight } from './shared/brawl/bot.ts';",
  "export { RIVALS } from './shared/brawl/rivals.ts';",
  "export { replayFight, medalFor, encodeInputs, decodeInputs, stateKey } from './shared/brawl/engine.ts';",
  "export { START_LOADOUT, FULL_LOADOUT } from './shared/brawl/garage.ts';",
].join('\n') + '\n');
const dir = mkdtempSync(join(tmpdir(), 'brawl-sim-'));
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

// [label, loadout, gentle, must win up to rival n]
const plans = [
  ['start gentle', mod.START_LOADOUT, true, 12],
  ['start normal', mod.START_LOADOUT, false, 4],
  ['full normal', mod.FULL_LOADOUT, false, 12],
];
let bad = 0;
const rows = [];
const t0 = performance.now();
for (const rival of mod.RIVALS) {
  if (ONLY && String(rival.n) !== ONLY) continue;
  for (const [label, loadout, gentle, mustUpTo] of plans) {
    for (const right of [true, false]) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const t = performance.now();
        const run = mod.botFight(rival.n, loadout, { gentle, superRight: right, seed, react: REACT });
        const ms = performance.now() - t;
        const s = run.state;
        const replay = mod.replayFight(rival.n, loadout, mod.decodeInputs(mod.encodeInputs(run.masks)), run.superRight, { gentle, seed });
        const same = replay.valid && mod.stateKey(replay.state) === mod.stateKey(s);
        const must = REACT === 0 && rival.n <= mustUpTo;
        const fail = !same || (must && s.outcome !== 'won');
        if (fail) bad++;
        rows.push({
          rival: `${rival.n} ${rival.name}`, plan: label, supers: right ? 'right' : 'wrong', seed, outcome: s.outcome, rounds: `${s.roundsWon}-${s.roundsLost}`,
          hp: s.hpLeftPct, hits: s.hitsLanded, combo: s.bestCombo, supersLanded: s.supersLanded, asked: s.superAsks, bolts: s.boltsGot,
          medal: mod.medalFor(s), secs: Math.round(s.step / 60), ms: Math.round(ms), replay: same ? 'same' : 'DIFFERENT', must: must ? (fail ? 'FAIL' : 'ok') : '',
        });
      }
    }
  }
}
if (JSON_OUT) console.log(JSON.stringify(rows, null, 1));
else {
  for (const r of rows) {
    console.log([r.rival.padEnd(17), r.plan.padEnd(13), r.supers.padEnd(5), `s${r.seed}`, r.outcome.padEnd(4), r.rounds, `hp ${String(r.hp).padStart(3)}%`,
      `hits ${String(r.hits).padStart(3)}`, `combo ${r.combo}`, `sup ${r.supersLanded}/${r.asked}`, `bolts ${String(r.bolts).padStart(4)}`, String(r.medal ?? '-').padEnd(6),
      `${String(r.secs).padStart(3)}s`, `${r.ms}ms`, r.replay, r.must].join('  '));
  }
  console.log(`${rows.length} fights in ${Math.round(performance.now() - t0)} ms; ${bad} problem${bad === 1 ? '' : 's'}.`);
}
process.exit(bad ? 1 : 0);
