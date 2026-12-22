/**
 * Plays every Kuma & Tora level with two computers (docs/KUMA-PLAN.md): do they finish, how long do they take, where do they
 * fall? Run it after any change to a level, a kind, the physics or the computer.
 *
 *   node scripts/kuma-sim.mjs              every level, 3 seeds, going for every lantern
 *   node scripts/kuma-sim.mjs kinds        every kind of stage on its own
 *   node scripts/kuma-sim.mjs 7 12         only those levels
 *   node scripts/kuma-sim.mjs trek 10      ten treks
 *   node scripts/kuma-sim.mjs clumsy 7 12  the computer with a partner that waits, wanders and falls, as each animal
 */
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, server: { middlewareMode: true, watch: null, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const { default: rules, groundOf } = await vite.ssrLoadModule('/shared/kuma/duo.ts');
const { newPilot, think, THINK_MS } = await vite.ssrLoadModule('/shared/kuma/pilot.ts');
const { launch, newBody, STEP_MS } = await vite.ssrLoadModule('/shared/kuma/physics.ts');
const { ctxFor, F, firm, mayFloat } = await vite.ssrLoadModule('/shared/kuma/duo.ts');
const { LEVELS, KINDS } = await vite.ssrLoadModule('/shared/kuma/levels.ts');
const { mulberry } = await vite.ssrLoadModule('/shared/kuma/build.ts');
const args = process.argv.slice(2);
const trace = args.includes('trace');

/** A pupil's device, played badly: it knows the way, but keeps stopping, wandering off and jumping about. */
function clumsy(s, lv, seed, seat, random) {
  const g = groundOf(lv, seed);
  const d = { b: null, sp: -1, fx: 0, pilot: newPilot(0), flag: 0, daze: 0, sober: 4000, mv: 0, jump: 0 };
  const go = () => {
    const p = s.seats[seat];
    const mate = s.seats[1 - seat];
    if (s.q) {
      if (s.q.answered[seat] < 2 && random() < 0.02) rules.boost(s, seat, { right: random() < 0.7, bonus: 1 });
      return;
    }
    if (p.out > 0 || s.done) return;
    if (d.sp !== p.sp) Object.assign(d, { sp: p.sp, b: newBody(p.at[0], p.at[1], p.hits), pilot: newPilot(p.flag, true) });
    if (d.fx !== p.fx) {
      d.fx = p.fx;
      launch(d.b, p.fv);
      d.pilot.script = null;
    }
    if (p.flag !== d.flag) Object.assign(d, { flag: p.flag, pilot: newPilot(p.flag, true) });
    if (mayFloat(s, seat) && random() < 0.01) return rules.input(s, seat, { k: 'float' });
    d.sober -= 50;
    if (d.sober < 0) {
      d.daze = 500 + random() * 5000;
      d.mv = Math.floor(random() * 4) - 1;
      d.sober = d.daze + 1500 + random() * 6000;
      d.pilot = newPilot(p.flag, true);
    }
    d.daze -= 50;
    const c = ctxFor(s, g, seat);
    const m = { x: mate.x, y: mate.y, face: mate.face, out: mate.out > 0 };
    const kill = g.l.stages[Math.min(p.flag, g.l.stages.length - 1)].kill;
    const t = s.m.t;
    for (let left = 50; left > 0.01 && !d.b.gone; left -= THINK_MS) {
      s.m.t = t - left;
      Object.assign(c.me, { x: d.b.x, y: d.b.y, ground: d.b.ground, block: d.b.block, ride: d.b.ride });
      const mv = d.daze > 0 ? { x: d.mv > 1 ? 0 : d.mv, jump: random() < 0.02, power: random() < 0.004 } : think(g, s.m, d.pilot, d.b, p.who, c, m, kill);
      for (let q = 0; q < 2; q++) {
        s.m.t += STEP_MS;
        g.step(s.m, d.b, p.who, mv, STEP_MS, s.m.t, kill, m, () => {});
        mv.jump = mv.power = false;
      }
    }
    s.m.t = t;
    const b = d.b;
    const f = (b.ground ? F.ground : 0) | (b.ride ? F.ride : 0) | (b.gone ? F.gone : 0) | (b.ground && firm(g.l, b.x, b.block) ? F.safe : 0);
    rules.input(s, seat, { n: p.sp, p: [Math.round(b.x * 10), Math.round(b.y * 10)], w: b.face, b: b.block, f, h: b.hits });
  };
  go.d = d;
  return go;
}

function play(lv, seed, lamps, most = 480, bad = false) {
  const pick = rules.readPick({ lv, say: true, who: seed % 2 }, 0, {});
  const random = mulberry(seed);
  const s = rules.start({ seed, picks: [pick, rules.readPick(null, 1, { lv })], bots: [!bad, true], setup: { lamps } });
  const human = bad ? clumsy(s, lv, seed, 0, random) : null;
  const at = [];
  let falls = [0, 0];
  const where = {};
  let t = 0;
  while (!rules.over(s) && t < most * 1000) {
    human?.();
    rules.tick(s, 50);
    t += 50;
    s.seats.forEach((p, i) => {
      if (p.falls > falls[i]) {
        const st = groundOf(lv, seed).l.stages[p.flag]?.kind;
        const key = `${st}/${p.who ? 'tora' : 'kuma'}`;
        where[key] = (where[key] ?? 0) + 1;
        falls[i] = p.falls;
      }
      if (trace && t % 500 === 0) console.log((t / 1000).toFixed(1), p.who ? 'T' : 'K', p.flag, 'step', p.pilot?.i, Math.round(p.x), Math.round(p.y), p.f, p.out > 0 ? 'OUT' : '', p.pilot?.script ? JSON.stringify(p.pilot.script) : '');
    });
    const both = Math.min(s.seats[0].flag, s.seats[1].flag);
    if (both > at.length) at.push(s.m.t / 1000);
    // Nothing for two minutes: say how it is, and leave it.
    if (s.m.t / 1000 - (at.at(-1) ?? 0) > 120) {
      const l = groundOf(lv, seed).l;
      s.seats.forEach((p, i) => {
        const x0 = l.flags[both].x + 130;
        const pilot = p.pilot ?? human.d.pilot;
        console.log('   stuck in', l.stages[both].kind, p.who ? 'Tora' : 'Kuma', i || !bad ? '(computer)' : '(clumsy)', 'flag', p.flag, 'at', Math.round(p.x - x0), Math.round(p.y - l.flags[both].y), 'f', p.f, 'step', pilot.i, l.stages[pilot.k]?.plan[p.who][pilot.i]?.do, 'sig', s.sig.join(''));
      });
      break;
    }
  }
  return { over: rules.over(s), secs: s.m.t / 1000, at, where, lamps: s.lamps, s };
}

if (args[0] === 'kinds') {
  const only = args.slice(1).filter((a) => a !== 'trace');
  const { build } = await vite.ssrLoadModule('/shared/kuma/build.ts');
  const levels = LEVELS;
  for (const kind of Object.keys(KINDS)) {
    if (only.length && !only.includes(kind)) continue;
    // A level of only this kind, put in place of level 1.
    const old = { ...levels[0] };
    const all = levels.flatMap((l) => l.stages).filter((x) => x[0] === kind);
    const specs = [...new Map([[JSON.stringify([kind]), [kind]], ...all.map((x) => [JSON.stringify(x), x])]).values()];
    for (const spec of specs) {
      Object.assign(levels[0], { stages: [spec], lamps: [0] });
      const out = [];
      for (const lamps of [false, true]) {
        const seed = 1000 + Math.floor(Math.random() * 1e6) * 2 + (lamps ? 1 : 0);
        const r = play(1, seed, lamps, 120);
        out.push(`${r.over ? 'ok ' : 'STUCK'} ${r.secs.toFixed(0)}s ${lamps ? `lamp ${r.lamps}` : ''} ${JSON.stringify(r.where)}`);
      }
      console.log(JSON.stringify(spec).padEnd(22), out.join('  |  '));
      Object.assign(levels[0], old);
    }
  }
  void build;
} else if (args[0] === 'trek') {
  const got = [];
  for (let i = 0; i < Number(args[1] ?? 8); i++) {
    const r = play(0, 77 + i * 13, false, 3000);
    got.push(Math.min(r.s.seats[0].flag, r.s.seats[1].flag));
    console.log('trek', got.at(-1), 'stages', r.secs.toFixed(0), 's', JSON.stringify(r.where), r.at.map((v, k) => (v - (r.at[k - 1] ?? 0)).toFixed(0)).join(' '));
  }
} else {
  const which = args.filter((a) => /^\d+$/.test(a)).map(Number);
  for (let lv = 1; lv <= LEVELS.length; lv++) {
    if (which.length && !which.includes(lv)) continue;
    const bad = args[0] === 'clumsy';
    for (const [seed, lamps] of bad ? [[11, true], [24, true], [35, true], [46, true]] : [[11, true], [24, true], [35, false]]) {
      const r = play(lv, seed, lamps, bad ? 900 : 480, bad);
      console.log(`${String(lv).padStart(2)} ${LEVELS[lv - 1].name.padEnd(24)} ${r.over ? 'ok   ' : 'STUCK'} ${r.secs.toFixed(0).padStart(4)}s par ${LEVELS[lv - 1].par} lamps ${r.lamps.join('')} at ${r.at.map((v) => v.toFixed(0)).join(' ')} ${JSON.stringify(r.where)}`);
    }
  }
}
await vite.close();
