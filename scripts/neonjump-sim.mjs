// Neon Jump's sim: the bot plays every level (normal and Gentle, every answer right and every answer wrong, through every
// door lane, and with maths off), checks the server's replay gets the same run, and prints the times and item counts.
// With --write-medals it writes shared/neonjump/medals.ts (gold ≈ bot time + 15%, silver + 40%).
// Run from the project folder: npm run neonjump:sim  [-- --write-medals] [-- --json] [-- --level 3] [-- --quick]
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const JSON_OUT = process.argv.includes('--json');
const WRITE_MEDALS = process.argv.includes('--write-medals');
const QUICK = process.argv.includes('--quick');
const ONLY = process.argv.includes('--level') ? process.argv[process.argv.indexOf('--level') + 1] : null;
const entryFile = join(process.cwd(), `.neonjump-sim-entry-${process.pid}.ts`);
writeFileSync(entryFile, [
  "export { botRun, packInputs } from './shared/neonjump/bot.ts';",
  "export { LEVELS, buildCourse } from './shared/neonjump/levels.ts';",
  "export { replayRun, scoreRun, encodeInputs, decodeInputs, stateKey } from './shared/neonjump/engine.ts';",
  "export * as config from './shared/neonjump/config.ts';",
].join('\n') + '\n');
const dir = mkdtempSync(join(tmpdir(), 'neonjump-sim-'));
let mod;
try {
  const bundle = await rolldown({ input: entryFile, logLevel: 'silent' });
  await bundle.write({ file: join(dir, 'sim.mjs'), format: 'esm' });
  await bundle.close();
  mod = await import(pathToFileURL(join(dir, 'sim.mjs')).href);
} finally {
  rmSync(entryFile, { force: true });
}
const { config } = mod;
const sec = (steps) => steps / config.STEPS_PER_SECOND;
let bad = 0;
const rows = [];
const medals = {};
/** The bot's runs, kept in medals.ts so the tests can replay every level quickly. */
const runs = {};

/** Plays one way through and checks the replay; returns the bot's result or null (and counts a problem). */
function play(def, label, gentle, opts, row) {
  const course = mod.buildCourse(def, gentle);
  const started = Date.now();
  // A narrow search can miss a way a wider one finds (level 7 at the 1 Dec 2026 jump height), so try wider before giving up.
  const run = mod.botRun(course, opts) ?? mod.botRun(course, { ...opts, width: 80 });
  const ms = Date.now() - started;
  if (!run) {
    bad++;
    row.problems.push(`${label}: no way through`);
    return null;
  }
  const masks = mod.decodeInputs(mod.encodeInputs(run.masks));
  const replay = mod.replayRun(course, masks, run.bossRight, { maths: opts.maths ?? true });
  if (!replay.valid || mod.stateKey(replay.state) !== mod.stateKey(run.state)) {
    bad++;
    row.problems.push(`${label}: replay differs`);
  }
  if (run.state.bumps > 0) row.problems.push(`${label}: ${run.state.bumps} bumps`);
  return { course, run, ms };
}

for (const def of mod.LEVELS) {
  if (ONLY && def.id !== ONLY) continue;
  const course = mod.buildCourse(def);
  const row = {
    level: def.n, name: def.name, width: course.width, bits: course.bitsOf, chips: course.chipsOf, gears: course.items.filter((i) => i.kind === 'gear').length,
    stations: course.stations.length, doors: course.doors.map((d) => d.lanes.length).join('+') || '-', problems: [],
  };
  const best = play(def, 'normal', false, { right: true }, row);
  const keep = (name, played) => {
    if (played) (runs[def.id] ??= {})[name] = mod.packInputs(played.run.masks);
  };
  keep('normal', best);
  if (best) {
    row.ms = best.ms;
    row.botSeconds = sec(best.run.state.t);
    row.bitsGot = best.run.state.bits;
    const score = mod.scoreRun(best.run.state, { stationsRight: course.stations.length, doorsRight: course.doors.length });
    row.scored = score.seconds;
    const plain = play(def, 'maths off', false, { maths: false }, row);
    keep('plain', plain);
    const plainSeconds = plain ? sec(plain.run.state.t) : row.botSeconds;
    medals[def.id] = {
      gold: Math.ceil(score.seconds * config.GOLD_SLACK),
      silver: Math.ceil(score.seconds * config.SILVER_SLACK),
      goldPlain: Math.ceil(plainSeconds * config.GOLD_SLACK),
      silverPlain: Math.ceil(plainSeconds * config.SILVER_SLACK),
    };
    row.medals = medals[def.id];
  }
  if (!QUICK) {
    const gentle = play(def, 'gentle', true, { right: true }, row);
    keep('gentle', gentle);
    row.gentle = gentle ? sec(gentle.run.state.t) : null;
    if (course.boss) {
      const wrong = play(def, 'all wrong', false, { right: false }, row);
      row.wrong = wrong ? sec(wrong.run.state.t) : null;
      keep('wrong', wrong);
      keep('gentleWrong', play(def, 'gentle all wrong', true, { right: false }, row));
    }
    const most = Math.max(0, ...course.doors.map((d) => d.lanes.length));
    for (let lane = 1; lane < most; lane++) play(def, `lane ${lane}`, false, { lanes: course.doors.map(() => lane) }, row);
  }
  rows.push(row);
  if (!JSON_OUT) {
    console.log(`${String(def.n).padStart(2)} ${def.name.padEnd(15)} ${String(row.width).padStart(4)} cols  bits ${row.bits} chips ${row.chips} gear ${row.gears}  stations ${row.stations} doors ${row.doors}  bot ${row.botSeconds?.toFixed(1)}s (scored ${row.scored?.toFixed(1)}s, got ${row.bitsGot} bits, ${row.ms} ms)  gentle ${row.gentle?.toFixed?.(1) ?? '-'}s${row.wrong ? `  all wrong ${row.wrong.toFixed(1)}s` : ''}  gold ${row.medals?.gold}s silver ${row.medals?.silver}s${row.problems.length ? '  PROBLEMS: ' + row.problems.join('; ') : ''}`);
  }
}

if (WRITE_MEDALS && (ONLY || QUICK)) console.log('--write-medals needs every level and every way through (no --level, no --quick)');
if (WRITE_MEDALS && !ONLY && !QUICK && !bad) {
  const body = Object.entries(medals).map(([id, m]) => `  '${id}': { gold: ${m.gold}, silver: ${m.silver}, goldPlain: ${m.goldPlain}, silverPlain: ${m.silverPlain} },`).join('\n');
  writeFileSync('shared/neonjump/medals.ts', `/**
 * Medal times for each level, in seconds. Written by the sim: npm run neonjump:sim -- --write-medals
 * (scripts/neonjump-sim.mjs). Don't edit by hand.
 */
import type { LevelMedals } from './levels';

export const MEDALS: Readonly<Record<string, LevelMedals>> = {
${body}
};

/**
 * The bot's runs that set these times (bot.ts packInputs): every answer right ('normal', 'gentle'), maths off ('plain'),
 * and on boss levels every answer wrong ('wrong', 'gentleWrong'). The tests replay them to prove every level can be
 * finished and that these medal times are up to date.
 */
export const BOT_RUNS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
${Object.entries(runs).map(([id, r]) => `  '${id}': {\n${Object.entries(r).map(([k, v]) => `    ${k}: '${v}',`).join('\n')}\n  },`).join('\n')}
};
`);
  console.log('wrote shared/neonjump/medals.ts');
}
if (JSON_OUT) console.log(JSON.stringify(rows, null, 2));
process.exit(bad ? 1 : 0);
