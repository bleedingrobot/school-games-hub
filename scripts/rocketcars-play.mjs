/**
 * Races the whole Rocket Cup with pretend pupils, in a real browser but without drawing, buying upgrades with their coins as a pupil would. Run it
 * after changing js/league.js or the flying, the rivals or the tracks in js/game.js (public/rocketcars):
 *
 *   node scripts/rocketcars-play.mjs              every pupil, 2 goes each
 *   node scripts/rocketcars-play.mjs wobbly 4     one pupil, 4 goes
 *   node scripts/rocketcars-play.mjs school sharp Pilot School only (one pupil, or all of them)
 *
 * TOO HARD (and an error at the end) is 5 or more tries at a race, or a race that nobody can finish.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(import.meta.dirname, '../public/rocketcars');
const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    const file = join(root, new URL(req.url, 'http://x').pathname), body = await readFile(file);
    res.setHeader('content-type', KIND[extname(file)] ?? 'application/octet-stream').end(body);
  } catch { res.statusCode = 404; res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));

/**
 * react: seconds between looks. off: how far out the aim is (radians). keys: arrow keys, so only eight ways. speed: how fast they dare to fly.
 * cool: the heat they let go at. idle: how often they forget to press. right: maths answers.
 */
const PUPILS = {
  wobbly: { react: 0.4, off: 0.4, keys: true, speed: 380, cool: 0.95, idle: 0.12, right: 0.5 },
  steady: { react: 0.26, off: 0.22, keys: true, speed: 560, cool: 0.8, idle: 0.05, right: 0.7 },
  touch: { react: 0.24, off: 0.24, keys: false, speed: 600, cool: 0.8, idle: 0.05, right: 0.7 },
  sharp: { react: 0.13, off: 0.08, keys: false, speed: 860, cool: 0.7, idle: 0, right: 0.9 },
};

const browser = await chromium.launch();
async function season([name, pupil, what]) {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
  page.on('pageerror', (e) => { console.log(name, 'ERROR', e.stack); process.exitCode = 1; });
  await page.addInitScript(() => { window.__manual = true; window.__blind = true; });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  const out = await page.evaluate(async ({ pupil, what }) => {
    const { game, on, ready } = await import('./js/game.js'), L = await import('./js/league.js');
    await ready;
    const G = window.__game;
    Object.assign(on, { frame() {}, call() {}, pause() {} });
    /** Pretend hands: looks along the route now and then and pushes towards it. */
    const hands = (target) => {
      let t = 0, way = 0, press = false;
      return (p, dt) => {
        if ((t -= dt) <= 0) {
          t = pupil.react * (0.7 + Math.random() * 0.6);
          const aim = target(p);
          press = false;
          if (aim) {
            const [x, y, top, flat] = aim, dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1, v = flat ? top : Math.min(top, pupil.speed);
            const ax = (dx / d) * v - p.vx, ay = (dy / d) * v - p.vy - G.P.gravity * 0.45;
            way = Math.atan2(ay, ax) + (Math.random() - 0.5) * 2 * pupil.off;
            if (pupil.keys) way = Math.round(way / (Math.PI / 4)) * (Math.PI / 4);
            press = Math.hypot(ax, ay) > 130 && Math.random() > pupil.idle && !p.overheated && p.heat < pupil.cool;
          }
        }
        p.thrustDir = way; p.wantThrust = press && !p.overheated;
      };
    };
    const route = (p) => {
      const n = 10 + Math.floor(Math.hypot(p.vx, p.vy) / 60), c = G.T.C[(p.cIdx + n) % G.T.N];
      let y = c[1];
      for (const z of G.T.lava ?? []) if (Math.abs(c[1] - z.level) < 260 && c[0] > z.sx0 - 120 && c[0] < z.sx1 + 120) y = Math.min(y, z.level - 150);
      return [c[0], y, 200 + c[2] * 2.4];
    };
    const go = (most, each) => {
      let clock = performance.now(), over = null;
      on.finish = on.school = (r) => { over = r; };
      let steps = 0;
      for (; !over && steps < most * 30; steps++) { G.frame(clock += 1000 / 30); each?.(steps / 30); }
      return over;
    };
    const race = (r, s, pace) => {
      window.__pilot = hands(route);
      game.start(r, { car: L.carFor(s.up), help: true, pace });
      let crashes = 0, alive = true, boosted = false, towed = false, behind = 0;
      const o = go(200, (t) => {
        const p = game.player;
        if (alive && !p.alive) crashes++;
        alive = p.alive;
        if (!boosted && t > 14) { boosted = true; if (Math.random() < pupil.right) game.boost(); }
        behind = game.behind > 0.16 ? behind + 1 / 30 : 0;
        if (!towed && behind > 3) { towed = true; if (Math.random() < pupil.right) game.tow(); }
      });
      return { ...(o ?? { place: 9, beatBoss: false, time: 999 }), crashes, towed };
    };
    const school = (s) => {
            // Each job wants its own place to be: over a pad and then down, above a candle, behind the barrel, through the gates.
      window.__pilot = hands((p) => {
        const T = G.test, g = G.TEST_TASKS[T.i];
        const to = (x, y, top = 420) => [x, y, Math.min(top, 30 + Math.hypot(x - p.x, y - p.y) * 1.1)];
        if (!g) return null;
        if (g.type === 'hover') return p.y > g.y + 60 && T.i > 0 ? to(p.y > g.y + 120 && p.x > 1690 ? 1600 : 1640, p.x > 1690 ? p.y : g.y) : to(g.x, g.y + (p.vy < 40 ? 75 : 0)); // (up beside the ledge, not under it)
        if (g.type === 'land') {
          const x = (g.x0 + g.x1) / 2, near = Math.abs(p.x - x) < (g.x1 - g.x0) * 0.3;
          if (T.hold > 0 || (near && p.vy < 130)) return null;
          return near ? [x, g.y - 10, 90] : to(x, g.y > 1100 && p.x > 640 ? 760 : g.y - 150);
        }
        if (g.type === 'candles') { const k = T.candles.find((c) => !c.lit); if (!k) return null;
          const x = k.bx + (k.bx > p.x ? -26 : 26), over = Math.abs(p.x - x) < 30; // drop towards it, then blast off from just above
          return !over ? to(x, k.by - 130) : p.y < k.by - 75 && p.vy < 120 ? null : [x, k.by - 400, 420]; }
        if (g.type === 'push') { const o = T.obj; if (p.x < 1430) return to(o.x - 90, 800); if (Math.abs(p.x - o.x + 95) < 35 && p.y < o.y - 20) return p.vy < 120 ? null : to(o.x - 95, o.y); return p.x > o.x - 30 || p.y < o.y - 45 ? to(o.x - 95, p.x > o.x - 60 ? o.y - 160 : o.y - 8) : [o.x + 60, o.y, o.x > g.x0 - 60 ? 130 : 320]; }
        if (g.type === 'gates') { const q = g.gates[T.gate]; if (T.gate === 0 && p.x < 2350) return to(2430, q[1]); if (T.gate === 0 && p.y < q[1] + 25) return p.x > 2520 ? to(2440, q[1]) : p.vy < 120 ? null : to(2430, q[3]); return [q[0] + 60, q[3] - 30, p.x < q[0] - 250 ? 420 : 300]; }
        return [p.x + (p.vx < -40 || (p.x > 2600 && p.vx < 300) ? -900 : 900), 740, 1200, true]; // (flat out, back the way it came)
      });
      game.school({ car: L.carFor(s.up), help: true });
      const o = go(310);
      return o ? { passed: o.passed, t: o.t, done: o.done, tasks: o.tasks } : null;
    };
    const s = L.fresh(), rows = [];
    if (what === 'school') return { school: [school(s), school(s)] };
    const early = school(s);
    for (const r of L.RACES) {
      const row = { tries: 0, places: [], times: [], best: [], crashes: 0, won: 0, towed: 0 };
      for (;;) {
        const o = race(r, s, r.pace * L.easeFor(s, r.i)), pass = L.isPass(r, o.place, o.beatBoss), won = o.place === 1;
        row.tries++; row.places.push(o.place); row.times.push(o.time); row.best.push(o.best); row.crashes += o.crashes; row.towed += o.towed;
        L.finishRace(s, r.i, pass, won, 'x');
        L.pay(s, L.coinsFor(o.place, r.cup, 'new', true) * (pass && Math.random() < pupil.right ? 2 : 1));
        for (const u of [...L.UPGRADES].sort(() => Math.random() - 0.5)) L.buy(s, u.k);
        if (pass || row.tries >= 6) { row.won = won; break; }
      }
      rows.push(row);
    }
    return { rows, ups: Object.values(s.up).reduce((a, b) => a + b, 0), stars: L.allStars(s), school: [early, school(s)] };
  }, { pupil, what });
  await page.close();
  return out;
}

const { RACES } = await import('../public/rocketcars/js/league.js');
const [only, times] = process.argv.slice(2), what = only === 'school' ? 'school' : 'cup', runs = Number(times ?? 2) || 1;
const who = what === 'school' ? times : only, names = Object.keys(PUPILS).filter((n) => !PUPILS[who] || n === who);
const jobs = names.flatMap((n) => Array.from({ length: what === 'school' ? 1 : runs }, () => n)), done = Object.fromEntries(names.map((n) => [n, []]));
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const n = jobs.shift(); done[n].push(await season([n, PUPILS[n], what])); } }));
await browser.close();
server.close();

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
let bad = 0;
for (const name of names) {
  const all = done[name];
  if (what === 'school') console.log(all[0].school.map((o) => o?.tasks.map((t) => (t.t === null ? '-' : t.t.toFixed(0))).join(' ')).join(' | '));
  console.log(`\n${name}: Pilot School ${all.flatMap((o) => o.school).map((o) => (o?.passed ? `passed ${o.t.toFixed(0)} s` : `${o?.done ?? 0} of 9 jobs`)).join(', ')}`);
  if (what === 'school') continue;
  console.log(`upgrades ${all.map((o) => o.ups).join('/')} of 25, stars ${all.map((o) => o.stars).join('/')} without the maths ones`);
  for (const r of RACES) {
    const w = all.map((o) => o.rows[r.i]), tries = mean(w.map((x) => x.tries)), hard = tries >= 5;
    if (hard) bad++;
    console.log(`${String(r.i + 1).padStart(3)} ${r.name.padEnd(18)} tries ${tries.toFixed(1)}  places ${w.map((x) => x.places.join('')).join('/').padEnd(10)} time ${mean(w.map((x) => x.times.at(-1))).toFixed(0).padStart(4)} s  best lap ${mean(w.map((x) => x.best.at(-1) ?? 0)).toFixed(1).padStart(5)}  crashes ${mean(w.map((x) => x.crashes / x.tries)).toFixed(1)}  tows ${mean(w.map((x) => x.towed / x.tries)).toFixed(1)}${hard ? '  TOO HARD' : ''}`);
  }
}
if (bad) process.exitCode = 1;
