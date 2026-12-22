/**
 * Drives Tandem Drift's courses with the computer in one or both seats, on the real rules (docs/TANDEM-PLAN.md):
 *   node scripts/tandem-sim.mjs            every course with two computers: time, falls, wheels
 *   node scripts/tandem-sim.mjs 7 -v       one course, part by part
 *   node scripts/tandem-sim.mjs long 5     five Long Roads
 *   node scripts/tandem-sim.mjs wheel      every course with a wobbly pupil on the wheel and the computer on the pedals
 *   node scripts/tandem-sim.mjs pedals     ... and a flat-out pupil on the pedals and the computer on the wheel
 *   node scripts/tandem-sim.mjs lag        ... and a wobbly pupil whose moves come half a second late
 */
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'rolldown';

const dir = mkdtempSync(join(tmpdir(), 'tandem-'));
writeFileSync(join(dir, 'in.ts'), `export { default as rules, courseOf } from '${resolve('shared/tandem/duo')}'; export { COURSES } from '${resolve('shared/tandem/courses')}'; export * from '${resolve('shared/tandem/course')}'; export * from '${resolve('shared/tandem/pilot')}'; export * from '${resolve('shared/tandem/car')}';`);
await build({ input: join(dir, 'in.ts'), output: { file: join(dir, 'out.mjs'), format: 'esm' }, logLevel: 'warn' });
const { rules, courseOf, COURSES, locate, steerFor, safeSpeed, newPilot, forward } = await import(pathToFileURL(join(dir, 'out.mjs')).href);
const args = process.argv.slice(2);
const mode = ['wheel', 'pedals', 'lag', 'long'].find((m) => args.includes(m)) ?? '';
const loud = args.includes('-v');
const only = Number(args.find((a) => /^\d+$/.test(a)) ?? 0);

function play(lv, seed, most = 600) {
  const pupil = mode === 'wheel' || mode === 'pedals' || mode === 'lag';
  const s = rules.start({ seed, picks: [rules.readPick({ lv, job: mode === 'pedals' ? 1 : 0 }, 0, null), rules.readPick({ lv }, 1, null)], bots: [!pupil, true], setup: null });
  const c = courseOf(lv, seed);
  const lost = {};
  const stay = {};
  let falls = 0;
  let part = 0;
  let from = 0;
  let n = 0;
  let sway = 0;
  let random = seed;
  const rnd = () => ((random = (random * 16807 + 7) % 2147483647) / 2147483647);
  const me = newPilot();
  const late = [];
  let ms = 0;
  let tows = 0;
  let fast = 0;
  while (!rules.over(s) && ms < most * 1000) {
    if (pupil && s.q) for (const id of ['a', 'b']) rules.boost(s, 0, { id, right: rnd() < 0.6, quick: false });
    if (pupil && !s.q && ms % 150 === 0) {
      // A pupil on the wheel looks, wobbles and only ever turns all the way or not at all. One on the pedals brakes late.
      sway = sway * 0.85 + (rnd() - 0.5) * 0.5;
      const want = steerFor(c, s.car, s.t, s.horn, [], me) + sway;
      const v = forward(s.car);
      const safe = safeSpeed(c, s.car, s.t, s.horn, 40) * 1.12;
      const move = { n: ++n, s: want > 0.3 ? 100 : want < -0.3 ? -100 : 0, g: v < safe ? 1 : 0, b: v > safe + 2 ? 1 : 0, d: 0 };
      late.push([ms + (mode === 'lag' ? 450 : 0), move]);
      if (rnd() < 0.01) rules.input(s, 0, { k: 'turbo' });
      if (rnd() < 0.02) rules.input(s, 0, { k: 'horn' });
    }
    while (late.length && late[0][0] <= ms) {
      const [, move] = late.shift();
      // Keep the same half even when a swap gate changes the jobs: send both.
      rules.input(s, 0, move);
    }
    if (pupil && !s.q && rules.view(s, 0).tow) {
      rules.input(s, 0, { k: 'tow' });
      tows++;
      if (loud) console.log('   TOWED');
    }
    rules.tick(s, 50);
    ms += 50;
    fast = Math.max(fast, Math.hypot(s.car.vx, s.car.vz));
    const kind = c.parts[s.part]?.join(':');
    stay[kind] = (stay[kind] ?? 0) + 1;
    if (s.falls > falls) {
      lost[kind] = (lost[kind] ?? 0) + 1;
      falls = s.falls;
      const w = locate(c, s.car.x, s.car.z, s.car.i);
      if (loud) console.log(`   ${(s.t / 1000).toFixed(1)} fell in ${kind} at s ${w.s.toFixed(0)} d ${w.d.toFixed(1)} (w ${w.w.toFixed(1)} m ${w.m.toFixed(1)}) v ${Math.hypot(s.car.vx, s.car.vz).toFixed(1)}`);
    }
    if (loud && s.part > part) {
      console.log(`   ${(s.t / 1000).toFixed(1)} over ${c.parts[part].join(':')} in ${((s.t - from) / 1000).toFixed(1)}s, ${(c.stops[part + 1] - c.stops[part]).toFixed(0)} m`);
      part = s.part;
      from = s.t;
    }
    if (loud && args.includes('-vv')) {
      const w = locate(c, s.car.x, s.car.z, s.car.i);
      if (ms % 200 === 0) console.log((s.t / 1000).toFixed(1), `s ${w.s.toFixed(1)} d ${w.d.toFixed(1)} v ${forward(s.car).toFixed(1)} y ${(s.car.y - w.y).toFixed(2)} off ${(s.car.h - w.h).toFixed(2)}`, JSON.stringify(rules.view(s, 0).u));
    }
  }
  const stuck = rules.over(s) ? '' : ` STUCK in ${c.parts[s.part]?.join(':')} at ${JSON.stringify(locate(c, s.car.x, s.car.z, s.car.i))}`;
  return { s, c, lost, stuck, tows, fast, stay };
}

if (mode === 'long') {
  for (let i = 1; i <= (only || 5); i++) {
    const r = play(0, i * 977);
    console.log(`long ${i}: ${r.s.far.toFixed(0)} m, ${r.s.part} parts in ${(r.s.t / 1000).toFixed(0)}s, falls ${JSON.stringify(r.lost)}${r.stuck}`);
  }
} else {
  for (let lv = 1; lv <= COURSES.length; lv++) {
    if (only && only !== lv) continue;
    const runs = Array.from({ length: loud ? 1 : mode ? 8 : 3 }, (_, i) => play(lv, 1 + i * 31));
    const r = runs[0];
    const lost = {};
    for (const x of runs) for (const [k, n] of Object.entries(x.lost)) lost[k] = (lost[k] ?? 0) + n;
    console.log(`${String(lv).padStart(2)} ${r.c.name.padEnd(20)} ${r.c.length.toFixed(0).padStart(5)} m  ${runs.map((x) => (x.stuck ? 'STUCK' : (x.s.t / 1000).toFixed(0))).join(' ')}s par ${COURSES[lv - 1].par} top ${r.fast.toFixed(0)} wheels ${runs.map((x) => x.s.got.join('')).join(' ')} falls ${JSON.stringify(lost)} tows ${runs.reduce((n, x) => n + x.tows, 0)}${runs.find((x) => x.stuck)?.stuck ?? ''} (${JSON.stringify(r.s).length}, view ${JSON.stringify(rules.view(r.s, 0)).length})`);
  }
}
