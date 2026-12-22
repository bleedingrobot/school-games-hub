/**
 * Plays Dodgeball Duel's League with pretend pupils on the real rules, to check every team can be beaten and none is a
 * walkover (docs/DODGE-PLAN.md). Run it after changing shared/dodge/:
 *
 *   node scripts/dodge-play.mjs [matches each] [first] [last]     (friends' matches too when no first and last are given)
 *
 * Three pupils: a learner (slow, poor aim, answers half right, after a few losses to that team), a steady one and a sharp one. Each plays through messages, as
 * a device does, seeing the match 100 ms late. Also plays friends' matches (steady v steady) and prints how even they are.
 */
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, watch: null, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', configFile: false });
const { default: rules } = await vite.ssrLoadModule('/shared/dodge/duo.ts');
const { LEAGUE, SOFTEST, courtOf, COURTS } = await vite.ssrLoadModule('/shared/dodge/config.ts');
const { runStep } = await vite.ssrLoadModule('/shared/dodge/court.ts');

const PUPILS = {
  learner: { run: 0.75, miss: 95, wait: 1300, see: 0.3, grab: 0.1, right: 0.5, react: 380 },
  steady: { run: 0.95, miss: 55, wait: 750, see: 0.55, grab: 0.25, right: 0.75, react: 280 },
  sharp: { run: 1, miss: 28, wait: 420, see: 0.8, grab: 0.45, right: 0.9, react: 210 },
};
const rnd = (seed) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let a = Math.imul(seed ^ (seed >>> 15), seed | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };

function pupil(kind, court, random) {
  const k = PUPILS[kind];
  const me = { x: 0, y: 0, vx: 0, vy: 0, f: 0, fix: -1, tx: 0, ty: 0, think: 0, throwAt: 0, grabAt: 0, asked: -1, seen: new Map() };
  const past = [];
  return (v, seat, send, answer) => {
    past.push(v);
    const now = past.length > 2 ? past.shift() : past[0];
    if (v.p === 'break' && v.q && v.q[0] < 2 && v.q[2] >= (v.q[0] + 1) * 6000) return answer(random() < k.right);
    if (v.p === 'set') return send('go');
    if (now.p !== 'play') return;
    const [i, fix] = now.m;
    const r = now.r[i];
    if (me.fix !== fix) Object.assign(me, { x: r[0], y: r[1], vx: 0, vy: 0, fix, think: 0, throwAt: 0, grabAt: 0 });
    if (!(r[3] & 1)) return;
    const dir = seat === 0 ? 1 : -1;
    const mine = now.b.findIndex((b) => b[4] === i);
    const team = (j) => (j < 4 ? 0 : 1);
    const foes = now.r.filter((o, j) => team(j) !== seat && o[3] & 1);
    if (now.t >= me.think) {
      me.think = now.t + 160;
      let dodged = false;
      for (const [n, b] of now.b.entries()) {
        const sp = Math.hypot(b[2], b[3]);
        if (b[4] > -2 || b[2] * dir > 0) { me.seen.delete(n); continue; }
        const rx = me.x - b[0], ry = me.y - b[1], along = (rx * b[2] + ry * b[3]) / sp, off = (rx * b[3] - ry * b[2]) / sp;
        if (along < 0 || along > 600 || Math.abs(off) > 45) continue;
        if (!me.seen.has(n)) me.seen.set(n, { at: now.t + k.react, see: random() < k.see, grab: random() < k.grab });
        const s = me.seen.get(n);
        if (!s.see || now.t < s.at) continue;
        dodged = true;
        if (s.grab && mine < 0) { if (!me.grabAt) me.grabAt = now.t + Math.max(0, ((along - 90 + (random() - 0.5) * 90) / sp) * 1000); break; }
        const way = off >= 0 ? 1 : -1;
        me.tx = me.x + (b[3] / sp) * way * 120; me.ty = me.y - (b[2] / sp) * way * 120;
        me.think = now.t + 260;
        break;
      }
      if (!dodged) {
        const free = now.b.filter((b) => b[4] === -1 && b[0] * dir <= 6).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y))[0];
        if (mine < 0 && free) { me.tx = free[0]; me.ty = free[1]; }
        else { me.tx = -dir * (mine < 0 ? 330 : 190); me.ty = Math.max(-260, Math.min(260, me.y + (random() - 0.5) * 260)); }
      }
    }
    const move = {};
    if (me.grabAt && now.t >= me.grabAt) { me.grabAt = 0; me.till = now.t + 420; move.c = 1; }
    const dx = me.tx - me.x, dy = me.ty - me.y, d = Math.hypot(dx, dy) || 1;
    runStep(me, d > 6 ? dx / d : 0, d > 6 ? dy / d : 0, k.run * (me.till > now.t ? 0.45 : 1), seat, court, 0.05);
    const foe = foes.sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y))[0];
    if (foe) me.f = Math.atan2(foe[1] - me.y, foe[0] - me.x);
    if (mine < 0) me.throwAt = 0;
    else if (!me.throwAt) me.throwAt = now.t + k.wait * (0.6 + random() * 0.8);
    else if (now.t >= me.throwAt && foe) { me.throwAt = 0; move.th = Math.atan2(foe[1] + (random() - 0.5) * 2 * k.miss - me.y, foe[0] + (random() - 0.5) * 2 * k.miss - me.x); }
    send({ x: me.x, y: me.y, f: me.f, n: me.fix, t: now.t, ...move });
  };
}

function play(seed, kinds, setup) {
  const s = rules.start({ seed, picks: [null, null], bots: [false, !kinds[1]], setup });
  const random = rnd(seed + 5);
  const court = courtOf(s.court);
  const kids = kinds.map((k) => k && pupil(k, court, random));
  let id = 0, longest = 0;
  for (let ms = 0; ms < 15 * 60000; ms += 50) {
    kids.forEach((kid, seat) => {
      if (!kid) return;
      const v = rules.view(s, seat);
      longest = Math.max(longest, JSON.stringify(v).length);
      kid(v, seat, (m) => rules.input(s, seat, m), (right) => rules.boost(s, seat, { id: `q${id++}`, right, quick: false }));
    });
    rules.tick(s, 50);
    const over = rules.over(s);
    if (over) return { over, secs: ms / 1000, play: s.playMs / 1000, rounds: s.round, longest, left: s.runners.filter((r) => r.team === 0 && r.in).length };
  }
  throw new Error(`never ended (seed ${seed})`);
}

const N = Number(process.argv[2] ?? 40), from = Number(process.argv[3] ?? 1), to = Number(process.argv[4] ?? LEAGUE.length);
const pad = (x, n) => String(x).padEnd(n);
let bad = 0;
for (let r = from - 1; r < to; r++) {
  const out = {};
  for (const kind of Object.keys(PUPILS)) {
    const games = Array.from({ length: N }, (_, i) => play(1000 * r + i + 1, [kind, null], { rival: r, soft: kind === 'learner' ? SOFTEST : 0 }));
    const mean = (f) => games.reduce((a, g) => a + f(g), 0) / N;
    out[kind] = { win: mean((g) => (g.over.winner === 0 ? 1 : 0)), play: mean((g) => g.play), rounds: mean((g) => g.rounds), outs: mean((g) => g.over.add[0].outs), catches: mean((g) => g.over.add[0].catches), longest: Math.max(...games.map((g) => g.longest)) };
  }
  if (out.learner.win < 0.3 || out.steady.win < 0.3) bad++;
  console.log(pad(`${r + 1} ${LEAGUE[r].name}`, 22), ...Object.entries(out).map(([k, o]) => pad(`${k} ${Math.round(o.win * 100)}% ${Math.round(o.play)}s ${o.rounds.toFixed(1)}r ${o.outs.toFixed(1)}out ${o.catches.toFixed(1)}c`, 40)), out.steady.longest);
}
for (const c of process.argv[3] ? [] : COURTS) {
  const games = Array.from({ length: N }, (_, i) => play(7000 + i, ['steady', 'steady'], { court: c.id }));
  console.log(pad(`friends, ${c.id}`, 22), 'first seat wins', games.filter((g) => g.over.winner === 0).length, 'second', games.filter((g) => g.over.winner === 1).length, 'even', games.filter((g) => g.over.winner === null).length, `${Math.round(games.reduce((a, g) => a + g.play, 0) / N)}s of play, ${Math.round(games.reduce((a, g) => a + g.secs, 0) / N)}s in all`);
}
await vite.close();
if (bad) { console.error(`${bad} teams are too hard`); process.exit(1); }
