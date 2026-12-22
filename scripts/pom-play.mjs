/**
 * Plays all 20 patrols of Pom Patrol with pretend pupils, with no page, training their Poms with their treats as a pupil would. Run it after
 * changing js/sim.js, patrols.js, cats.js, poms.js, shop.js or world.js:
 *
 *   node scripts/pom-play.mjs             all three pupils, 2 goes each
 *   node scripts/pom-play.mjs wobbly 6    one pupil, 6 goes
 *
 * TOO HARD (and an error at the end) is 5 or more tries at a patrol.
 */
import { LONG_SEEDS, PATROLS, longRound, patrolRounds, pomsFor } from '../src/games/pom/field/js/patrols.js';
import { POMS, POM_LIST } from '../src/games/pom/field/js/poms.js';
import { buy, finishPatrol, fresh } from '../src/games/pom/field/js/save.js';
import { TRAINING, trainingFor, treatsFor } from '../src/games/pom/field/js/shop.js';
import { Patrol } from '../src/games/pom/field/js/sim.js';
import { roadFor } from './pom-world.mjs';

/** think: seconds between things it does. smart: how good the spots and choices are. right: maths answers. learns: chance of teaching a Pom instead of saving for another. */
export const PUPILS = {
  wobbly: { think: 7, smart: 0.15, right: 0.5, learns: 0.2 },
  steady: { think: 4, smart: 0.55, right: 0.7, learns: 0.4 },
  sharp: { think: 2, smart: 0.95, right: 0.9, learns: 0.5 },
};

/** Spots near the road, best first: how much of the road a Pom there reaches. */
const spots = new Map();
function spotsFor(seed) {
  if (!spots.has(seed)) {
    const road = roadFor(seed), list = [];
    for (let x = -56; x <= 56; x += 2) for (let z = -36; z <= 36; z += 2) {
      if (!road.ok(x, z, 1.9).ok) continue;
      let n = 0, near = 99;
      for (let i = 0; i < road.pts.length; i += 4) { const d = Math.hypot(road.pts[i].x - x, road.pts[i].z - z); if (d < 11) n++; if (d < near) near = d; }
      if (near < 9) list.push({ x, z, n });
    }
    spots.set(seed, list.sort((a, b) => b.n - a.n));
  }
  return spots.get(seed);
}

export function play(game, seed, pupil, poms) {
  const list = spotsFor(seed), hiddenAhead = () => (game.queue.some((q) => q.cat === 'shadow' || q.cat === 'midnight') || game.cats.some((c) => c.type.hidden || c.id === 'midnight'));
  let wait = 1, want = null, sees = false;
  const place = (id) => {
    for (let k = 0; k < 30; k++) { const s = list[Math.floor(Math.random() ** (1 + 2 * pupil.smart) * list.length * (1 - 0.72 * pupil.smart))]; if (s && game.spot(id, s.x, s.z).ok) return game.place(id, s.x, s.z).ok; }
    return false;
  };
  const choose = () => {
    const have = game.poms.reduce((o, p) => ({ ...o, [p.id]: (o[p.id] ?? 0) + 1 }), {}), fits = poms.filter((p) => (p.id === 'baker' ? (have.baker ?? 0) < (pupil.smart > 0.5 ? 2 : 1) && game.rounds && game.round < game.rounds.length * 0.6 : p.id === 'snow' ? (have.snow ?? 0) < 1 + game.poms.length / 6 : true));
    if (!sees && hiddenAhead() && POMS.fetch && poms.includes(POMS.fetch) && Math.random() < 0.4 + pupil.smart) return 'fetch';
    return fits[Math.floor(Math.random() * fits.length)].id;
  };
  while (game.phase !== 'over' && game.t < 2400) {
    game.step(1 / 20);
    if (game.phase === 'down') { if (!game.rescued && Math.random() < pupil.right) game.rescue(); else game.finish(false); continue; }
    if (game.howlReady && game.cats.length > 5) game.giveHowl(Math.random() < pupil.right);
    if (game.finds.length && Math.random() < pupil.smart * 0.01) game.pickBone(game.finds[0]);
    if ((wait -= 1 / 20) > 0) continue;
    wait = pupil.think * (0.5 + Math.random());
    for (const p of game.poms) if (p.ice > 0 && Math.random() < 0.3 + pupil.smart) game.thaw(p);
    sees = game.poms.filter((p) => p.stats.sees).length >= 1 + game.round / 5;
    if (game.poms.length >= 3 && Math.random() < pupil.learns) {
      const p = game.poms[Math.floor(Math.random() * game.poms.length)], k = Math.random() < 0.5 ? 0 : 1;
      if (game.learn(p, k)) continue;
    }
    want ??= choose();
    if (game.bones >= POMS[want].cost && place(want)) want = null;
    if (game.phase === 'ready' && game.poms.length && (game.bones < 200 || Math.random() < 0.3)) game.startRound();
  }
  return game.result();
}

const strongest = (s) => trainingFor(s.up);
export function playPatrol(p, s, pupil) {
  const road = roadFor(p.seed), game = new Patrol({ world: road, rounds: patrolRounds(p, s.losses[p.i] ?? 0), train: strongest(s), bones: p.bones, seed: Math.floor(Math.random() * 1e6), on: (t) => { if (t === 'treat' && Math.random() < pupil.right) game.giveBones(treatBones(game.round)); } });
  return play(game, p.seed, pupil, pomsFor(p.i, POM_LIST));
}
export const treatBones = (r) => 150 + 30 * r;
export function playLong(place, s, pupil, won) {
  const seed = LONG_SEEDS[place], game = new Patrol({ world: roadFor(seed), next: (r) => longRound(r, seed), train: strongest(s), bones: 700, on: (t) => { if (t === 'treat' && Math.random() < pupil.right) game.giveBones(treatBones(game.round)); } });
  return play(game, seed, pupil, pomsFor(won, POM_LIST));
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1]?.endsWith('pom-play.mjs')) {
  const only = process.argv[2], runs = Number(process.argv[3] ?? 2);
  let bad = 0;
  for (const [name, pupil] of Object.entries(PUPILS)) {
    if (only && only !== name) continue;
    const rows = PATROLS.map(() => ({ tries: [], star: [], hearts: [], time: [], poms: [], rounds: [] })), long = [];
    let levels = 0;
    for (let r = 0; r < runs; r++) {
      const s = fresh();
      for (const p of PATROLS) for (let n = 1; ; n++) {
        const o = playPatrol(p, s, pupil), done = finishPatrol(s, p.i, o.won, o.hearts, 'x'), row = rows[p.i];
        s.treats += treatsFor({ kind: 'first', rounds: o.rounds, hearts: o.hearts, boss: !!p.boss, won: o.won }) * (o.won && Math.random() < pupil.right ? 2 : 1);
        for (const u of [...TRAINING].sort(() => Math.random() - 0.5)) buy(s, u.k);
        if (n === 1) { row.time.push(o.time); row.poms.push(o.poms); row.hearts.push(o.hearts); }
        if (!o.won) row.rounds.push(o.rounds);
        if (o.won || n >= 12) { row.tries.push(n); row.star.push(done.won && s.stars[p.i][1] ? 1 : 0); break; }
        if (p.i === 3 || p.i === 19) long.push([p.i + 1, playLong(p.place, s, pupil, p.i + 1)]);
      }
      long.push([20, playLong(4, s, pupil, 20)]);
      levels += Object.values(s.up).reduce((a, b) => a + b, 0);
    }
    console.log(`\n${name}: ${(levels / runs).toFixed(0)} of 30 training steps at the end. Long Patrol: ${long.map(([k, o]) => `after ${k}: ${o.rounds} rounds, ${o.sent} cats, ${(o.time / 60).toFixed(0)} min`).join('; ')}`);
    for (const p of PATROLS) {
      const w = rows[p.i], tries = mean(w.tries), hard = tries >= 5;
      if (hard) bad++;
      console.log(`${String(p.i + 1).padStart(3)} ${p.name.padEnd(22)} tries ${tries.toFixed(1)}  second star ${(100 * mean(w.star)).toFixed(0).padStart(3)}%  first go: hearts ${(100 * mean(w.hearts)).toFixed(0).padStart(3)}%  ${(mean(w.time) / 60).toFixed(1)} min  ${mean(w.poms).toFixed(0)} Poms${w.rounds.length ? `  lost at ${mean(w.rounds).toFixed(0)}/${p.rounds}` : ''}${hard ? '  TOO HARD' : ''}`);
    }
  }
  if (bad) process.exitCode = 1;
}
