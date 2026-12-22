/**
 * Plays all 20 missions of Saucer Snatch with pretend pupils, with no page, buying upgrades with their coins as a pupil would. Run it after changing
 * js/sim.js, places.js, missions.js, shop.js or things.js:
 *
 *   node scripts/saucer-play.mjs             all three pupils, 2 goes each
 *   node scripts/saucer-play.mjs wobbly 6    one pupil, 6 goes
 *
 * TOO HARD (and an error at the end) is 5 or more tries at a mission.
 */
import { Flight, STEP } from '../src/games/saucer/ship/js/sim.js';
import { MISSIONS, goalOf, rivalOf, torchesFor } from '../src/games/saucer/ship/js/missions.js';
import { UPGRADES, coinsFor, extraTime, statsFor } from '../src/games/saucer/ship/js/shop.js';
import { buy, finishMission, fresh } from '../src/games/saucer/ship/js/save.js';

/** react: seconds between looks. miss: how far off the stop is (metres). patient: chance of waiting for heavy things. smart: how good the spots it picks are. right: maths answers. */
export const PUPILS = {
  wobbly: { react: 0.45, miss: 3.2, patient: 0.6, smart: 0.25, right: 0.5 },
  steady: { react: 0.28, miss: 1.8, patient: 0.85, smart: 0.55, right: 0.7 },
  sharp: { react: 0.14, miss: 0.7, patient: 1, smart: 0.9, right: 0.9 },
};

/** A pair of hands: returns the stick for this step. */
export function hands(pupil) {
  const out = { x: 0, y: 0 };
  let t = 0, plan = null, stopT = 0, away = 0;
  return (f) => {
    const you = f.you;
    if ((t -= STEP) > 0) return out;
    t = pupil.react * (0.7 + Math.random() * 0.6);
    out.x = out.y = 0;
    if (f.phase !== 'play') return out;
    const busy = f.active.some((p) => p.by === you && p.state === 'lift' && !p.def.scenery);
    if (stopT > 0) { stopT -= t; if (busy || (stopT > 0 && !you.ready)) return out; stopT = 0; plan = null; }
    if (busy && pupil.patient > Math.random()) return out;
    const lamp = f.torches.find((l) => Math.hypot(l.x - you.pos.x, l.z - you.pos.z) < l.r + 1.5);
    if (lamp && f.mega <= 0 && Math.random() < 0.8) away = 0.6;
    if (away > 0 && lamp) { away -= t; const d = Math.hypot(you.pos.x - lamp.x, you.pos.z - lamp.z) || 1; out.x = (you.pos.x - lamp.x) / d; out.y = -(you.pos.z - lamp.z) / d; return out; }
    if (!plan || (plan.age += t) > 7) {
      const need = Object.fromEntries(f.needs()), listed = f.goal.type === 'list';
      const spots = f.spots(you, (p) => (listed ? (need[p.kind] ? 400 : 0) : p.def.value * (p.kind === 'golden' ? 0.4 : 1)), 12);
      if (!spots.length) return out;
      plan = { ...spots[Math.min(spots.length - 1, Math.floor(Math.random() * (1 - pupil.smart) * 12))], age: 0 };
      const a = Math.random() * 6.28, m = Math.random() * pupil.miss;
      plan.ox = Math.cos(a) * m; plan.oz = Math.sin(a) * m;
    }
    const dx = plan.p.pos.x + plan.ox - you.pos.x, dz = plan.p.pos.z + plan.oz - you.pos.z, d = Math.hypot(dx, dz);
    if (plan.p.state !== 'idle' && !busy) { plan = null; return out; }
    if (d < 1.2 + you.speed * (1 / (you.stats.brake + 1.4)) + pupil.react * you.speed * 0.4) { stopT = 1.6; return out; }
    const k = Math.min(1, 0.45 + d / 12);
    out.x = (dx / d) * k; out.y = (-dz / d) * k;
    return out;
  };
}

export function playMission(m, s, pupil) {
  const losses = s.losses[m.i] ?? 0, you = hands(pupil);
  let mega = false;
  const f = new Flight({ place: m.place, seed: m.seed, stats: statsFor(s.up), goal: goalOf(m, losses), seconds: m.seconds + extraTime(s.up), torches: torchesFor(m, losses), rival: rivalOf(m, losses) });
  while (f.phase !== 'over' && f.t < 300) {
    f.step(STEP, you(f));
    if (!mega && f.rt > 20) { mega = true; if (Math.random() < pupil.right) f.giveMega(); }
    if (f.phase === 'timeup') { if (!f.passed() && !f.rescued && Math.random() < pupil.right) f.more(); else f.finish(); }
  }
  return { ...f.result(), drops: f.you.drops };
}
/** A Sky Rush. */
export function playRush(place, s, pupil) {
  const you = hands(pupil), f = new Flight({ place, seed: 50, stats: statsFor(s.up), goal: { type: 'rush' } });
  while (f.phase !== 'over' && f.t < 1200) { f.step(STEP, you(f)); if (f.phase === 'timeup') { if (!f.rescued && Math.random() < pupil.right) f.more(); else f.finish(); } }
  return f.result();
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1]?.endsWith('saucer-play.mjs')) {
  const only = process.argv[2], runs = Number(process.argv[3] ?? 2);
  let bad = 0;
  for (const [name, pupil] of Object.entries(PUPILS)) {
    if (only && only !== name) continue;
    const rows = MISSIONS.map(() => ({ tries: [], first: [], star: [], left: [], drops: [] }));
    let levels = 0;
    const rush = [];
    for (let r = 0; r < runs; r++) {
      const s = fresh();
      rush.push(['new', playRush(0, s, pupil)]);
      for (const m of MISSIONS) for (let n = 1; ; n++) {
        const o = playMission(m, s, pupil), done = finishMission(s, m.i, o.pass, o.star, 'x');
        s.coins += coinsFor(o.score, 'first', o.pass) * (o.pass && Math.random() < pupil.right ? 2 : 1);
        for (const u of [...UPGRADES].sort(() => Math.random() - 0.5)) buy(s, u.k);
        const row = rows[m.i];
        if (n === 1) { row.first.push(o.score); row.left.push(o.left); }
        row.drops.push(o.drops);
        if (o.pass || n >= 12) { row.tries.push(n); row.star.push(done.pass && o.star ? 1 : 0); row.rival = o.rival; break; }
      }
      levels += Object.values(s.up).reduce((a, b) => a + b, 0);
      rush.push(['end', playRush(4, s, pupil)]);
    }
    console.log(`\n${name}: ${(levels / runs).toFixed(0)} of 30 upgrades at the end. Sky Rush: ${rush.map(([k, o]) => `${k} ${o.time.toFixed(0)} s, ${o.score}`).join('; ')}`);
    for (const m of MISSIONS) {
      const w = rows[m.i], tries = mean(w.tries), hard = tries >= 5;
      if (hard) bad++;
      console.log(`${String(m.i + 1).padStart(3)} ${m.name.padEnd(24)} ${m.type.padEnd(5)} tries ${tries.toFixed(1)}  second star ${(100 * mean(w.star)).toFixed(0).padStart(3)}%  first score ${mean(w.first).toFixed(0).padStart(6)} ${m.type === 'score' ? `of ${m.target}/${m.star}` : m.type === 'list' ? `left ${mean(w.left).toFixed(0)} s` : `v ${w.rival}`}  dropped ${mean(w.drops).toFixed(1)}${hard ? '  TOO HARD' : ''}`);
    }
  }
  if (bad) process.exitCode = 1;
}
