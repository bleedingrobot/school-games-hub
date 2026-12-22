/**
 * Plays Egg Attack's nests with pretend pupils on the real rules, to check every one can be won and none is a walkover
 * (docs/EGG-PLAN.md). Run it after changing shared/egg/:
 *
 *   node scripts/egg-play.mjs [games each] [first nest] [last nest] [pupils, e.g. learner,steady] [softness]
 *
 * A pupil plays through messages, as a device does: it moves its own T-rex, reacts late, misses some dodges and says which
 * moment it was showing. `two` is the computer in both seats; `idle` is a pupil who does nothing (the partner alone shouldn't win much).
 */
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, watch: null, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', configFile: false, optimizeDeps: { noDiscovery: true, include: [] } });
const { default: rules } = await vite.ssrLoadModule('/shared/egg/duo.ts');
const { NESTS, HAPPY_STAR } = await vite.ssrLoadModule('/shared/egg/config.ts');
const { partner } = await vite.ssrLoadModule('/shared/egg/brain.ts');
const { runStep } = await vite.ssrLoadModule('/shared/egg/sim.ts');

const PUPILS = {
  learner: { late: 24, dodge: 0.3, every: 44, right: 0.5 }, steady: { late: 15, dodge: 0.65, every: 30, right: 0.75 }, sharp: { late: 9, dodge: 0.9, every: 23, right: 0.95 },
  idle: null, two: null,
};
const [each = '20', first = '1', last = String(NESTS.length), who = 'learner,steady,sharp,idle,two', soft = '0'] = process.argv.slice(2);
const rnd = (seed) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let a = Math.imul(seed ^ (seed >>> 15), seed | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };

function play(kind, nest, seed, softness) {
  const k = PUPILS[kind];
  const random = rnd(seed * 7919 + nest);
  const bots = [kind === 'two', true];
  const picks = [rules.readPick({ rex: 'rex' }, 0), rules.readPick(null, 1)];
  const s = rules.start({ seed: seed * 104729 + nest, setup: { nest, soft: softness }, bots, picks });
  const me = { x: 0, y: 216, vx: 0, vy: 0, face: 1, fix: 0, kick: 0, bite: 0, skip: new Map() };
  const plans = [];
  let ms = 0;
  let id = 0;
  let big = 0;
  while (!rules.over(s) && ms < 20 * 60_000) {
    if (kind !== 'two') {
      const w = s.w;
      const p = w.players[0];
      if (s.phase === 'break' && s.pause.answered[0] < 2 && s.pause.ms > (s.pause.answered[0] + 1) * 5000) rules.boost(s, 0, { id: String(++id), right: k ? random() < k.right : false, quick: false });
      if (s.phase === 'set') rules.input(s, 0, 'go');
      if (s.phase === 'play' && k) {
        if (me.fix !== p.fix) Object.assign(me, { fix: p.fix, x: p.x, y: p.y, vx: 0, vy: 0, kick: p.kick });
        if (me.kick !== p.kick) Object.assign(me, { kick: p.kick, vx: p.kvx, vy: -2.4, y: Math.min(me.y, 215.9) });
        // What it means to do now happens a moment later; some dodges are never noticed.
        const real = { x: p.x, y: p.y, face: p.face };
        Object.assign(p, { x: me.x, y: me.y, face: me.face });
        const seen = w.beasts;
        w.beasts = seen.filter((b) => {
          if (b.atk !== 'wind' && b.atk !== 'strike') return true;
          const key = `${b.id}.${b.n}`;
          if (!me.skip.has(key)) me.skip.set(key, random() > k.dodge);
          return !me.skip.get(key);
        });
        const plan = partner(w, 0);
        w.beasts = seen;
        Object.assign(p, real);
        plans.push(plan);
        const now = plans.length > k.late / 3 ? plans.shift() : { mx: 0 };
        let bite = 0;
        for (let i = 0; i < 3; i++) {
          me.bite--;
          if (p.down <= 0) runStep(me, now.mx, i === 0 && now.jump, { type: p.type, carry: p.carry >= 0, slow: p.slow > 0, stun: p.stun > 0, nest, half: w.half });
        }
        if (now.bite && me.bite <= 0) { bite = 1; me.bite = k.every; }
        rules.input(s, 0, { x: me.x, y: me.y, v: me.vx || me.face * 0.01, t: w.t - 5, n: me.fix, ...(bite ? { b: 1 } : {}), ...(now.roar ? { r: 1 } : {}) });
      }
    }
    rules.tick(s, 50);
    ms += 50;
    if (ms % 1000 === 0) big = Math.max(big, JSON.stringify(rules.view(s, 0)).length);
  }
  const end = rules.over(s);
  return { end, secs: s.w.t / 60, low: s.w.low, w: s.w, big, breaks: s.round };
}

const mid = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;
console.log('nest'.padEnd(26), who.split(',').map((k) => k.padEnd(34)).join(''));
let biggest = 0;
for (let n = Number(first) - 1; n < Number(last); n++) {
  let line = `${n + 1} ${n < 0 ? 'Egg Watch' : NESTS[n].name}`.padEnd(27);
  for (const kind of who.split(',')) {
    const runs = Array.from({ length: Number(each) }, (_, i) => play(kind, n, i + 1, Number(soft)));
    for (const r of runs) biggest = Math.max(biggest, r.big);
    const wins = runs.filter((r) => r.end?.add[0].won);
    const stuck = runs.filter((r) => !r.end).length;
    const good = n < 0 ? 0 : wins.filter((r) => { const a = r.end.add[0]; const g = NESTS[n]; return { quick: r.secs <= g.goal, fetch: a.fed >= g.goal, steady: a.downs === 0, shoo: a.shooed >= g.goal }[g.bonus]; }).length;
    line += (n < 0 ? `waves ${mid(runs.map((r) => r.w.wave))} (most ${Math.max(...runs.map((r) => r.w.wave))}) ${Math.round(mid(runs.map((r) => r.secs)))}s`
      : `${Math.round((wins.length / runs.length) * 100)}% ${Math.round(mid(wins.map((r) => r.secs)))}s ♥${wins.filter((r) => r.low >= HAPPY_STAR).length} ★${good} ko${mid(runs.map((r) => r.w.players[0].downs))}${stuck ? ` STUCK ${stuck}` : ''}`).padEnd(34);
  }
  console.log(line);
}
console.log('biggest picture sent:', biggest, 'letters');
await vite.close();
