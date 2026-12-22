/**
 * Plays Carrot Heist on the real rules (docs/HEIST-PLAN.md):
 *   node scripts/heist-sim.mjs            every garden: two computers, then one on its own (the other seat asleep)
 *   node scripts/heist-sim.mjs pupils     every garden with the computer and three pretend pupils: little, steady, keen
 *   node scripts/heist-sim.mjs raid 20    Moonlight Raids
 *   node scripts/heist-sim.mjs 7 -v       one garden, second by second
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'rolldown';

const dir = mkdtempSync(join(tmpdir(), 'heist-'));
writeFileSync(join(dir, 'in.ts'), `export { default as rules, markOf } from '${resolve('shared/heist/duo')}'; export { LEVELS } from '${resolve('shared/heist/levels')}'; export { newBody } from '${resolve('shared/heist/field')}'; export { newPilot } from '${resolve('shared/heist/brain')}';`);
await build({ input: join(dir, 'in.ts'), output: { file: join(dir, 'out.mjs'), format: 'esm' }, logLevel: 'warn' });
const { rules, markOf, LEVELS } = await import(pathToFileURL(join(dir, 'out.mjs')).href);
if (process.env.OUT) writeFileSync(process.env.OUT, join(dir, "out.mjs"));
const args = process.argv.slice(2);
const loud = args.includes('-v');

/** A pretend pupil: the computer's rabbit, which daydreams (`nap`, chance a second), and gets some maths right. */
export const PUPILS = { little: { nap: 0.3, long: 2600, right: 0.5 }, steady: { nap: 0.14, long: 1600, right: 0.75 }, keen: { nap: 0.04, long: 900, right: 0.95 } };
function play(lv, seed, { asleep = false, pupil = null, e = 0 } = {}) {
  const s = rules.start({ seed, picks: [{ hat: 0 }, { hat: 0 }], bots: [!asleep, true], setup: { lv, e } });
  let nap = 0;
  let big = 0;
  let said = 0;
  const rand = (() => { let a = seed * 77 + 5; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  while (!rules.over(s) && s.t < 900_000) {
    if (asleep && s.q) for (const id of ['a', 'b']) rules.boost(s, 0, { id, right: false, quick: false });
    if (pupil && s.q?.computer[0]) s.q.computer[0].good = pupil.right;
    const me = s.seats[0];
    if (pupil && !s.q) {
      if (nap <= 0 && rand() < pupil.nap / 20) nap = pupil.long * (0.5 + rand());
      nap -= 50;
      if (nap > 0 && me.pilot && me.body.on !== -2) { me.pilot.goal = null; me.pilot.think = 60; }
    }
    // "alone" measures whether one rabbit can carry a garden, so the computer is told the sleeper is there.
    if (asleep && !process.env.ASLEEP) s.seats[0].idle = 0;
    rules.tick(s, 50);
    if (loud && s.t >= said) {
      said += 1000;
      console.log(`${(s.t / 1000).toFixed(0)}s bank ${s.bank}/${s.target} giant ${s.giant.st}`, s.seats.map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)} bag${p.bag}${p.gold ? 'G' : ''} on${p.body?.on} -> ${p.pilot?.goal ? `${p.pilot.goal.x.toFixed(0)}/${p.pilot.goal.seg}` : '-'}`).join(' | '), s.poss.map((o) => `P${o.x.toFixed(0)},${o.y.toFixed(0)} ${o.loot}`).join(' '));
    }
    if (s.t % 1000 === 0) big = Math.max(big, JSON.stringify(rules.view(s, 0)).length);
  }
  return { s, mark: markOf(s), big, left: s.reached === null ? null : s.reached / s.full };
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
const pc = (list, f) => `${Math.round((100 * list.filter(f).length) / list.length)}%`.padStart(4);
const mean = (list) => (list.length ? (list.reduce((a, b) => a + b, 0) / list.length).toFixed(2) : '-');

if (args[0] === 'raid') {
  const runs = many(Number(args[1] ?? 12), (i) => play(0, i * 977, { pupil: PUPILS[args[2]] ?? null }));
  console.log('hampers', runs.map((r) => `${r.s.hampers} (${(r.s.t / 1000).toFixed(0)}s)`).join(' '), 'biggest picture', Math.max(...runs.map((r) => r.big)));
} else if (args[0] === 'pupils') {
  for (let lv = 1; lv <= LEVELS.length; lv++) {
    const out = Object.entries(PUPILS).map(([name, pupil]) => {
      const runs = many(12, (i) => play(lv, i * 31, { pupil }));
      return `${name} win ${pc(runs, (r) => r.mark & 1)} gold ${pc(runs, (r) => r.mark & 2)} quick ${pc(runs, (r) => r.mark & 4)}`;
    });
    console.log(String(lv).padStart(2), LEVELS[lv - 1].name.padEnd(22), out.join('  | '));
  }
} else if (/^\d+$/.test(args[0] ?? '')) {
  const r = play(Number(args[0]), 1);
  console.log(r.mark, r.left, r.big);
} else {
  for (let lv = 1; lv <= LEVELS.length; lv++) {
    const t0 = performance.now();
    const two = many(8, (i) => play(lv, i * 31));
    const one = many(6, (i) => play(lv, i * 31, { asleep: true }));
    console.log(String(lv).padStart(2), LEVELS[lv - 1].name.padEnd(22), `two: win ${pc(two, (r) => r.mark & 1)} gold ${pc(two, (r) => r.mark & 2)} left ${mean(two.filter((r) => r.left !== null).map((r) => r.left))}`,
      `alone: win ${pc(one, (r) => r.mark & 1)} banked ${mean(one.map((r) => r.s.bank / r.s.target))}`, `picture ${Math.max(...two.map((r) => r.big))}`, `${(performance.now() - t0).toFixed(0)}ms`);
  }
}
