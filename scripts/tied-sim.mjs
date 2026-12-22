/**
 * Plays Tied Together with the helper as both Noodle and Bean, on the real rules (docs/TIED-PLAN.md):
 *   node scripts/tied-sim.mjs rooms           every kind of room on its own: time and falls
 *   node scripts/tied-sim.mjs room boost4 -v  one room, a line every quarter second
 *   node scripts/tied-sim.mjs levels          every level (or `7`: one)
 *   node scripts/tied-sim.mjs rush 5          five Rope Rushes
 *   node scripts/tied-sim.mjs mess            every room with one clumsy pupil: dawdles, wanders and jumps about
 *   node scripts/tied-sim.mjs levels mess     every level with a clumsy pupil, on the real rules (TRIES=6 in each seat)
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'rolldown';

const dir = mkdtempSync(join(tmpdir(), 'tied-'));
writeFileSync(join(dir, 'in.ts'), ['physics', 'pilot', 'levels', 'rooms', 'duo'].map((f) => `export * from '${resolve('shared/tied', f)}';`).join('\n') + `export { default as rules } from '${resolve('shared/tied/duo')}';`);
await build({ input: join(dir, 'in.ts'), output: { file: join(dir, 'out.mjs'), format: 'esm' }, logLevel: 'warn' });
const g = await import(pathToFileURL(join(dir, 'out.mjs')).href);
const args = process.argv.slice(2);
const loud = args.includes('-v');

let a = 7;
const random = () => ((a = Math.imul(a ^ (a >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;

/** One room between two flat ones, with no falls forgiven. `clumsy`: the role a pupil plays badly. */
function room(name, clumsy = -1) {
  const w = g.build(name, [g.ROOMS.hello, g.ROOMS[name], g.END]);
  const s = g.newSim(w);
  const spots = g.flagSpots(w, 1);
  s.p.forEach((b, i) => { [b.x, b.y] = spots[i]; });
  s.n = Math.floor(random() * 400);
  const n0 = s.n;
  let falls = 0;
  const where = [];
  let odd = 0;
  let bits = 0;
  const past = (b) => b.x > w.rooms[2].x0 * 32 + 16 && b.g;
  while (!(past(s.p[0]) && past(s.p[1])) && s.n - n0 < 60 * 120) {
    const k = [g.think(w, s, 0, 1), g.think(w, s, 1, 1)];
    if (clumsy >= 0) {
      if (odd > 0) { odd--; k[clumsy] = bits; }
      else if (random() < 0.006) { odd = 20 + random() * 90; bits = [0, 0, 1, 2, 4, 6, 8][Math.floor(random() * 7)]; }
    }
    if ((loud && (s.n - n0) % 15 === 0) || (process.env.DUMP && s.n - n0 > 7170 && s.n % 6 === 0)) console.log(((s.n - n0) / 60).toFixed(2), s.p.map((b, i) => `${'NB'[i]} ${(b.x / 32 - w.rooms[1].x0).toFixed(2)},${(b.y / 32 - w.rooms[1].floor).toFixed(2)} v${b.vx.toFixed(0)},${b.vy.toFixed(0)} g${b.g} on${b.on} k${k[i]}`).join(' | '), 'rope', (g.ropeLength(s) / 32).toFixed(1), 'open', s.open[1], s.keys.join(), s.c.map((c) => (c.x / 32 - w.rooms[1].x0).toFixed(2)).join());
    g.step(w, s, k);
    if (g.fallen(w, s, 0) || g.fallen(w, s, 1)) {
      falls++;
      where.push(`${((s.n - n0) / 60).toFixed(1)}s ${s.p.map((b) => `${(b.x / 32 - w.rooms[1].x0).toFixed(1)},${(b.y / 32 - w.rooms[1].floor).toFixed(1)}`).join('/')}`);
      s.p.forEach((b, i) => { s.p[i] = g.newBody(...spots[i]); });
      g.resetRoom(w, s, 1);
      odd = 0;
    }
  }
  if (process.env.DUMP && s.n - n0 >= 7200) console.log('  dump', name, s.p.map((b) => `${(b.x / 32 - w.rooms[1].x0).toFixed(1)},${(b.y / 32 - w.rooms[1].floor).toFixed(1)}`).join(' / '), 'boxes', s.c.map((c) => (c.x / 32 - w.rooms[1].x0).toFixed(2)).join(), 'open', s.open[1]);
  return { secs: (s.n - n0) / 60, falls, where, stuck: s.n - n0 >= 7200, at: s.p.map((b) => `${(b.x / 32 - w.rooms[1].x0).toFixed(1)},${(b.y / 32 - w.rooms[1].floor).toFixed(1)}`) };
}

/** One level on the real rules. `clumsy`: the seat a pupil plays badly, sending buttons as a device does. */
function level(lv, seed, clumsy = -1) {
  const s = g.rules.start({ seed, picks: [{ lv, who: 0, rope: 0, say: true }, { lv, who: 0, rope: 0, say: false }], bots: [clumsy !== 0, clumsy !== 1], setup: null });
  let real = 0;
  const falls = {};
  const lifts = {};
  let [was, up, at] = [0, 0, 0];
  let [odd, bits, i, held] = [0, 0, 0, 0];
  let biggest = 0;
  const w = g.worldFor(lv, seed);
  while (!g.rules.over(s) && real < 900_000) {
    if (clumsy >= 0) {
      if (s.q) for (const id of ['a', 'b']) g.rules.boost(s, clumsy, { id, right: random() < 0.6, quick: false });
      else {
        let k = g.think(w, s.sim, clumsy, s.at);
        if (odd > 0) { odd -= 3; k = bits; }
        else if (random() < 0.018) { odd = 20 + random() * 90; bits = [0, 0, 1, 2, 4, 6, 8][Math.floor(random() * 7)]; }
        if (k !== held) g.rules.input(s, clumsy, { i: ++i, k: s.sim.n + 1, b: (held = k) });
        if (g.mayLift(s)) g.rules.input(s, clumsy, { k: 'lift' });
      }
    }
    g.rules.tick(s, 50);
    real += 50;
    if (real % 1000 === 0) biggest = Math.max(biggest, JSON.stringify(g.rules.view(s, 0)).length);
    if (s.oops > was) { const k = `${at}:${w.rooms[at].kind}`; falls[k] = (falls[k] ?? 0) + s.oops - was; was = s.oops; }
    if (s.lifts > up) { const k = `${at}:${w.rooms[at].kind}`; lifts[k] = (lifts[k] ?? 0) + 1; up = s.lifts; }
    if (loud && real % 500 === 0 && (!process.env.ROOM || s.at === Number(process.env.ROOM))) console.log((g.clock(s) / 1000).toFixed(1), s.at, s.sim.p.map((b) => `${(b.x / 32 - w.rooms[s.at].x0).toFixed(1)},${(b.y / 32 - w.rooms[s.at].floor).toFixed(1)} v${b.vx.toFixed(0)},${b.vy.toFixed(0)} d${b.dir} b${b.br}`).join(' | '), s.sim.keys.join());
    at = s.at;
  }
  return { s, real, falls, lifts, biggest, secs: g.clock(s) / 1000, stuck: real >= 900_000 };
}

if (args[0] === 'rooms' || args[0] === 'room' || args[0] === 'mess') {
  const names = args[0] === 'room' ? [args[1]] : Object.keys(g.ROOMS);
  const tries = loud ? 1 : Number(process.env.TRIES ?? 12);
  for (const name of names) {
    const say = (label, runs) => console.log(name.padEnd(12), label.padEnd(14), 'secs', runs.map((r) => (r.stuck ? 'STUCK' : r.secs.toFixed(0))).join(' '), ' falls', runs.map((r) => r.falls).join(''), runs.find((r) => r.stuck) ? `at ${runs.find((r) => r.stuck).at.join(' / ')}` : '', args[0] === 'mess' ? '' : runs.flatMap((r) => r.where).slice(0, 2).join(' ; '));
    if (args[0] === 'mess') for (const c of [0, 1]) say(`clumsy ${'NB'[c]}`, Array.from({ length: tries }, () => room(name, c)));
    else say('helpers', Array.from({ length: tries }, () => room(name)));
  }
} else if (args[0] === 'rush') {
  for (let i = 1; i <= Number(args[1] ?? 5); i++) {
    const r = level(0, i * 977);
    console.log(`rush ${i}: ${r.s.at} rooms in ${r.secs.toFixed(0)}s, falls ${JSON.stringify(r.falls)} lifts ${JSON.stringify(r.lifts)} view ${r.biggest}`);
  }
} else {
  // `levels` alone: two helpers. `levels mess`: a clumsy pupil in each seat, a few times.
  for (let lv = 1; lv <= g.LEVELS.length; lv++) {
    if (Number(args[0]) && Number(args[0]) !== lv) continue;
    const name = `${String(lv).padStart(2)} ${g.LEVELS[lv - 1].name.padEnd(22)}`;
    if (args[1] === 'mess') {
      const runs = [0, 1].flatMap((c) => Array.from({ length: Number(process.env.TRIES ?? 6) }, (_, i) => level(lv, i + 1, c)));
      const lifts = {};
      for (const r of runs) for (const [k, n] of Object.entries(r.lifts)) lifts[k] = (lifts[k] ?? 0) + n;
      console.log(name, runs.map((r) => (r.stuck ? 'STUCK' : r.secs.toFixed(0))).join(' '), ' oops', runs.map((r) => r.s.oops).join(' '), ' lifts', JSON.stringify(lifts));
      continue;
    }
    const r = level(lv, 5);
    console.log(`${name} ${r.secs.toFixed(0).padStart(4)}s par ${g.LEVELS[lv - 1].par} falls ${JSON.stringify(r.falls)} lifts ${JSON.stringify(r.lifts)}${r.stuck ? ' STUCK' : ''} beads ${r.s.sim.beads.toString(2)} view ${r.biggest} state ${JSON.stringify(r.s).length}`);
  }
}
