/**
 * Plays Toot Together on the real rules (docs/TOOT-PLAN.md):
 *   node scripts/toot-sim.mjs              every level with the computer in both seats: time, pops, bubbles used, ducks
 *   node scripts/toot-sim.mjs 7 -v         one level, pop by pop
 *   node scripts/toot-sim.mjs pupil        every level with a clumsy pupil (seat 0) and the computer, no right answers
 *   node scripts/toot-sim.mjs hold         the pupil only ever holds forward and toot
 *   node scripts/toot-sim.mjs idle         the pupil never touches anything
 *   node scripts/toot-sim.mjs wild 5       five Wild Rivers
 *   node scripts/toot-sim.mjs ducks          good spots for the golden ducks, to paste into levels.ts
 *   node scripts/toot-sim.mjs map          rivers that run into themselves
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'rolldown';

const dir = mkdtempSync(join(tmpdir(), 'toot-'));
writeFileSync(join(dir, 'in.ts'), `export { default as rules, viewOf } from '${resolve('shared/toot/duo')}'; export * from '${resolve('shared/toot/levels')}'; export { CAUSES, EV } from '${resolve('shared/toot/raft')}'; export { collideItem, fieldSpan } from '${resolve('shared/toot/obstacles')}'; export { pointAt } from '${resolve('shared/toot/track')}'; export { plan, follow } from '${resolve('shared/toot/pilot')}';`);
await build({ input: join(dir, 'in.ts'), output: { file: join(dir, 'out.mjs'), format: 'esm' }, logLevel: 'warn' });
const { rules, viewOf, LEVELS, courseFor, wildParts, CAUSES, EV, plan, follow, collideItem, pointAt } = await import(pathToFileURL(join(dir, 'out.mjs')).href);
const args = process.argv.slice(2);
const loud = args.includes('-v');
const mode = args.find((a) => /^[a-z]+$/.test(a)) ?? 'both';
const n = Number(args.find((a) => /^\d+$/.test(a)) ?? 0);

/** A pupil: sees the way to go, but late, with shaky aim and lapses. */
function pupil() {
  let held = null;
  let wait = 0;
  let lapse = 0;
  return (s, c) => {
    if (lapse > 0) return void lapse--;
    if (Math.random() < 0.012) {
      lapse = 6 + Math.random() * 14;
      const wild = Math.random() < 0.3;
      return rules.input(s, 0, { g: wild ? Math.random() * 600 - 300 : null, f: wild ? 1 : 0 });
    }
    if (wait-- <= 0) {
      const h = { ...s.hippos[0] };
      const copy = { ...s, hippos: [h, s.hippos[1]] };
      follow(copy, c, 0, plan(s, c, null, args.includes('keen'), 0));
      held = { g: Math.round((h.go + (Math.random() - 0.5) * 0.5) * 100), f: h.want ? 1 : 0 };
      wait = 3 + Math.random() * 4;
    }
    rules.input(s, 0, held);
  };
}

function play(lv, seed, who) {
  const s = rules.start({ seed, picks: [{ lv, hat: 0, say: true }, { lv, hat: 0 }], bots: [who === 'both', true], setup: null });
  const c = courseFor(lv, seed);
  const hand = who === 'pupil' ? pupil() : who === 'hold' ? () => rules.input(s, 0, { g: 0, f: 1 }) : null;
  const lost = {};
  let shields = 0;
  let seen = 0;
  let big = 0;
  let real = 0;
  let floats = 0;
  const from = process.hrtime.bigint();
  while (!rules.over(s) && real < 900_000) {
    if (s.q && who !== 'both') for (const id of ['a', 'b']) rules.boost(s, 0, { id, right: false, quick: false });
    if (hand && !s.q) hand(s, c);
    if (s.here >= 5 && who !== 'both') { rules.input(s, 0, { k: 'float' }); floats++; }
    rules.tick(s, 50);
    real += 50;
    if (real % 500 === 0) big = Math.max(big, JSON.stringify(viewOf(s, 0)).length);
    for (const e of s.ev) {
      if (e[0] <= seen) continue;
      seen = e[0];
      if (e[2] !== EV.pop && e[2] !== EV.shield) continue;
      if (e[2] === EV.shield) shields++;
      const part = (lv ? LEVELS[lv - 1].parts : wildParts(seed))[s.raft.cp + 1];
      const k = `${part}:${CAUSES[e[3]]}`;
      lost[k] = (lost[k] ?? 0) + 1;
      if (loud) console.log(`   ${(s.t / 1000).toFixed(1)} ${e[2] === EV.shield ? 'bubble' : 'POP'} ${k} at ${s.raft.s.toFixed(0)}`);
    }
  }
  return { s, c, lost, shields, big, floats, real, cost: Number(process.hrtime.bigint() - from) / 1e6 / (real / 50) };
}

if (mode === 'ducks') {
  // One in each third of a level: off the middle, near something, and safe to float over most of the time.
  const KIND = new Set(['pickup', 'duck', 'boost', 'current', 'kelp']);
  LEVELS.forEach((l, i) => {
    const c = courseFor(i + 1, 1);
    const from = c.startS + 16;
    const third = (c.finishS - 8 - from) / 3;
    const spots = [0, 1, 2].map((k) => {
      let best = [-1, 0, 0];
      for (let s = from + k * third + 6; s < from + (k + 1) * third - 6; s += 2) for (const f of [-1, -0.75, -0.5, 0.5, 0.75, 1]) {
        const at = pointAt(c, s);
        const i2 = Math.round(s / 0.5);
        const d = Math.round(f * (c.hw[i2] - (c[f > 0 ? 'right' : 'left'][i2] ? 3 : 2.1)) * 10) / 10;
        const pt = pointAt(c, s, d);
        const near = c.items.filter((it) => Math.abs(it.s - s) < 22 && !(it.def.kind in { boost: 1, duck: 1 }));
        let bad = 0;
        for (let t = 0; t < 30; t += 0.15) if (near.some((it) => { const h = collideItem(it, t, pt.x, pt.z, 1.9); return h && h.type !== 'pickup'; })) bad++;
        if (near.some((it) => it.def.kind === 'pickup' && Math.abs(it.s - s) < 6)) continue;
        const gap = Math.min(...near.filter((it) => !KIND.has(it.def.kind)).map((it) => Math.abs(it.s - s)), 20);
        const score = 10 - (bad / 200) * 40 - Math.abs(gap - 6) * 0.4 + Math.abs(f) * 2 + Math.abs(Math.sin(s * 12.9 + i)) * 2 + ((i + k) % 2 === (f > 0 ? 0 : 1) ? 1.5 : 0);
        if (at && score > best[0]) best = [score, Math.round(s), d];
      }
      return best.slice(1);
    });
    console.log(JSON.stringify(spots));
  });
} else if (mode === 'map') {
  const check = (name, c) => {
    let worst = 99;
    let where = 0;
    for (let i = 0; i < c.count; i += 6) for (let j = i + 80; j < c.count; j += 6) {
      const gap = Math.hypot(c.x[i] - c.x[j], c.z[i] - c.z[j]) - c.hw[i] - c.hw[j];
      if (gap < worst) [worst, where] = [gap, c.s[i]];
    }
    if (worst < 14) console.log(name, 'comes within', worst.toFixed(1), 'm of itself at', where.toFixed(0));
    return worst;
  };
  LEVELS.forEach((l, i) => check(`${i + 1} ${l.name}`, courseFor(i + 1, 1)));
  for (let seed = 1; seed <= (n || 40); seed++) check(`wild ${seed}`, courseFor(0, seed));
} else if (mode === 'wild') {
  for (let seed = 1; seed <= (n || 5); seed++) for (const who of ['both', 'pupil']) {
    const r = play(0, seed * 7919, who);
    console.log(who, r.s.far, 'm in', (r.s.t / 1000).toFixed(0), 's', JSON.stringify(r.lost));
  }
} else {
  const all = {};
  LEVELS.forEach((l, i) => {
    if (n && n !== i + 1) return;
    const runs = Array.from({ length: args.includes('x5') ? 5 : 2 }, (_, k) => play(i + 1, 11 + k * 101, mode));
    const mean = (f) => runs.reduce((t, r) => t + f(r), 0) / runs.length;
    for (const r of runs) for (const [k, v] of Object.entries(r.lost)) all[k.replace('-', '')] = (all[k.replace('-', '')] ?? 0) + v / runs.length;
    console.log(`${String(i + 1).padStart(2)} ${l.name.padEnd(18)} ${mean((r) => r.s.run / 1000).toFixed(0).padStart(4)}s par ${l.par} ${metresOf(runs[0].c)}m pops ${mean((r) => r.s.raft.pops).toFixed(1)} bubbles ${mean((r) => r.shields).toFixed(1)} floats ${mean((r) => r.floats).toFixed(1)} ducks ${runs.map((r) => r.s.ducks.join('')).join(' ')} syncs ${mean((r) => r.s.syncs).toFixed(0)} view ${Math.max(...runs.map((r) => r.big))} ${mean((r) => r.cost).toFixed(2)}ms${runs.every((r) => rules.over(r.s)) ? '' : ' STUCK at ' + runs.map((r) => r.s.raft.s.toFixed(0))}`);
  });
  console.log(Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${k} ${v.toFixed(1)}`).join('  '));
}
function metresOf(c) { return Math.round(c.finishS - c.startS); }
