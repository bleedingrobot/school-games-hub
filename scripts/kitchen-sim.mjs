/**
 * Plays Kitchen Sync with the computer chef, on the real rules (docs/KITCHEN-PLAN.md):
 *   node scripts/kitchen-sim.mjs              every kitchen: two chefs, one chef with a mate who never moves; points and meals
 *   node scripts/kitchen-sim.mjs 7 -v         one kitchen, everything that happens
 *   node scripts/kitchen-sim.mjs mess         every kitchen with a clumsy mate: wrong benches, wrong food, drop-outs
 *   node scripts/kitchen-sim.mjs rush 5       five Dinner Rushes
 *   node scripts/kitchen-sim.mjs stars        what `stars` in levels.ts should be
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'rolldown';

const dir = mkdtempSync(join(tmpdir(), 'kitchen-'));
writeFileSync(join(dir, 'in.ts'), `export { default as rules } from '${resolve('shared/kitchen/duo')}'; export { LEVELS } from '${resolve('shared/kitchen/levels')}'; export { use } from '${resolve('shared/kitchen/use')}'; export { think } from '${resolve('shared/kitchen/chef')}'; export * from '${resolve('shared/kitchen/floor')}';`);
await build({ input: join(dir, 'in.ts'), output: { file: join(dir, 'out.mjs'), format: 'esm' }, logLevel: 'warn' });
const { rules, LEVELS, use, floorOf, spread, standBy } = await import(pathToFileURL(join(dir, 'out.mjs')).href);
const args = process.argv.slice(2);
const loud = args.includes('-v');
const only = Number(args.find((a) => /^\d+$/.test(a)) ?? 0);

/** how: 'two' chefs, 'one' (the other never moves), 'mess' (the other is a muddle). */
function play(lv, seed, how) {
  const pick = { lv, hat: 0, tool: 0, tip: false, say: false };
  const s = rules.start({ seed, picks: [pick, pick], bots: [how !== 'one', true], setup: null });
  if (how === 'one') for (const id of ['a', 'b']) rules.boost(s, 0, { id, right: false, quick: false });
  let quiet = 0;
  let longest = 0;
  let where = '';
  let seen = 0;
  let served = 0;
  let big = 0;
  let r = seed * 7919;
  const rand = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  while (!rules.over(s) && s.now < 1_800_000) {
    if (how === 'one' && s.q && s.q.answered[0] < 2) for (const id of ['a', 'b']) rules.boost(s, 0, { id, right: false, quick: false });
    rules.tick(s, 100);
    if (how === 'mess' && !s.q && rand() < 0.02) {
      const f = floorOf(lv);
      const cells = Object.values(f.find).flat().filter((c) => f.at[c] !== '.' && f.at[c] !== '~' && f.at[c] !== 'X');
      use(s, 0, cells[Math.floor(rand() * cells.length)]);
      if (rand() < 0.1) { rules.computer(s, 0, false); rules.computer(s, 0, true); }
    }
    for (const h of s.log) {
      if (h[0] <= seen) continue;
      seen = h[0];
      if (loud) console.log((s.t / 1000).toFixed(1), h[2], h[3], h[4], 'seat', h[5], '| holds', s.chefs.map((c) => c.hold).join(' / '), '| on', JSON.stringify(s.on), '| cook', Object.values(s.cook).map((c) => c.in + '>' + c.out).join(' '), '| plates', s.clean, s.dirty);
    }
    quiet = s.served > served || s.q ? 0 : quiet + 100;
    served = s.served;
    if (quiet > longest) { longest = quiet; where = JSON.stringify([s.on, s.cook, s.chefs.map((c) => [c.hold, c.bot?.goal]), s.orders.map((o) => o.r), s.clean, s.dirty]); }
    if (s.t % 1000 === 0) big = Math.max(big, JSON.stringify(rules.view(s, 0)).length);
  }
  return { s, longest, where, big, over: rules.over(s) };
}
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const seeds = Array.from({ length: Number(args.find((a) => a.startsWith('seeds='))?.slice(6) ?? 6) }, (_, i) => i + 1);

LEVELS.forEach((l, i) => {
  if (l.map.length !== 7 || l.map.some((r) => r.length !== 13)) console.log('BAD MAP', i + 1, l.name, l.map.map((r) => r.length));
  const f = floorOf(i + 1);
  for (const wet of [false, true]) {
    const { far } = spread(f, f.find['.'][0], wet);
    for (const [k, cells] of Object.entries(f.find)) if (!'.~X#'.includes(k)) for (const c of cells) if (standBy(far, c) < 0 && k !== 'belt') console.log('CAN’T REACH', i + 1, l.name, k, c, wet ? 'at high tide' : '');
    for (const c of f.find['.']) if (far[c] === Infinity) console.log('CUT OFF', i + 1, l.name, c, wet);
  }
});

if (args[0] === 'rush') {
  for (let i = 1; i <= Number(args[1] ?? 5); i++) {
    const a = play(0, i * 31, 'two');
    const b = play(0, i * 31, 'one');
    console.log(`rush ${i}: two ${a.s.served} meals in ${(a.s.t / 1000).toFixed(0)}s · one ${b.s.served} in ${(b.s.t / 1000).toFixed(0)}s · picture ${a.big}`);
  }
} else {
  for (let lv = 1; lv <= LEVELS.length; lv++) {
    if (only && only !== lv) continue;
    const hows = args[0] === 'mess' ? ['mess'] : ['two', 'one'];
    const out = hows.map((how) => {
      const runs = (loud ? [Number(args.find((a) => a.startsWith('seed='))?.slice(5) ?? 1)] : seeds).map((x) => play(lv, x, how));
      const p = runs.map((r) => r.s.points);
      if (args.includes('each')) console.log(how, p.join(' '));
      const w = runs.reduce((a, b) => (b.longest > a.longest ? b : a));
      return { how, low: Math.min(...p), mid: Math.round(mean(p)), meals: mean(runs.map((r) => r.s.served)).toFixed(1), lost: mean(runs.map((r) => r.s.lost)).toFixed(1), quiet: Math.round(w.longest / 1000), where: w.where, big: Math.max(...runs.map((r) => r.big)), stars: Math.min(...runs.map((r) => r.over?.add?.[0].stars ?? -1)) };
    });
    if (args[0] === 'stars') {
      const [two, one] = out;
      const round = (n) => Math.round(n / 10) * 10;
      const a = round(Math.min(one.low * 0.8, two.mid * 0.3));
      const c = round(two.mid * 0.62);
      console.log(`${lv}\t[${a}, ${round((a + c) / 2)}, ${c}]`);
    } else {
      console.log(`${String(lv).padStart(2)} ${LEVELS[lv - 1].name.padEnd(17)} ${out.map((o) => `${o.how}: ${o.mid} (low ${o.low}, ★${o.stars}) meals ${o.meals} lost ${o.lost} quiet ${o.quiet}s`).join(' · ')} · picture ${out[0].big}`);
      for (const o of out) if (o.quiet > 60) console.log(`    ${o.how} longest wait: ${o.where}`);
    }
  }
}
