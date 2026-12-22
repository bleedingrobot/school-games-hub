/**
 * Plays every Star Cup race of Hyperforge with pretend pupils, with no page, in order, drawing the champions' tracks and buying upgrades as a
 * pupil would. Run it after changing js/sim.js, geom.js, cups.js, setup.js, hangar.js or tracks.js:
 *
 *   node scripts/hyperforge-play.mjs            all four pupils, 4 times each
 *   node scripts/hyperforge-play.mjs wobbly 10  one pupil, 10 times
 *
 * It exits with an error when a pupil needs too many tries at a race, or a craft can't clear a jump.
 */
import { CRAFT, SPARK, UPGRADES, prizeFor, statsFor } from '../src/games/hyperforge/engine/js/hangar.js';
import { CUPS, RACES, lapsFor, raceTitle } from '../src/games/hyperforge/engine/js/cups.js';
import { ideaFor } from '../src/games/hyperforge/engine/js/forge.js';
import { build } from '../src/games/hyperforge/engine/js/geom.js';
import { Race, TICK, fly } from '../src/games/hyperforge/engine/js/sim.js';
import { allStars, buy, finishRace, fresh, openPieces } from '../src/games/hyperforge/engine/js/save.js';
import { gridOf, hurtFor, rivalFor, toughFor } from '../src/games/hyperforge/engine/js/setup.js';
import { TRACKS } from '../src/games/hyperforge/engine/js/tracks.js';

/** react: seconds between looks at the road. shaky: how far off they aim, in metres. boosts: how often they use one. right: maths answers. */
export const PUPILS = {
  hands_off: { react: 99, shaky: 0, steers: false, boosts: 0, drifts: 0, right: 0.5 },
  wobbly: { react: 0.45, shaky: 7, steers: true, boosts: 0.25, drifts: 0.1, right: 0.5 },
  steady: { react: 0.28, shaky: 4, steers: true, boosts: 0.6, drifts: 0.5, right: 0.7 },
  sharp: { react: 0.12, shaky: 1.5, steers: true, boosts: 1, drifts: 0.9, right: 0.9 },
};

export function hands(p) {
  const inp = { left: 0, right: 0, drift: false, boost: false };
  let t = 0;
  return (c, race) => {
    if ((t -= TICK) <= 0) {
      t = p.react * (0.6 + Math.random() * 0.8);
      const T = race.T, i = T.index(c.s), ahead = T.ahead[i];
      let goal = Math.sign(ahead) * Math.min(5, Math.abs(ahead) * 900);
      for (const q of T.pads) { const d = (q.s - c.s + T.len) % T.len; if (d < 140) goal = q.x; }
      for (const q of race.traps) { const d = (q.s - c.s + T.len) % T.len; if (d < 70 && Math.abs(q.x - goal) < 3.5) goal = q.x > 0 ? q.x - 6 : q.x + 6; }
      const off = goal - c.x + (Math.random() - 0.5) * 2 * p.shaky - c.u * 0.12 + ahead * c.v * c.v * 0.02;
      inp.right = p.steers && off > 1.6 ? 1 : 0; inp.left = p.steers && off < -1.6 ? 1 : 0;
      inp.drift = Math.abs(ahead) > 0.005 && Math.random() < p.drifts;
      inp.boost = c.energy >= 1 && Math.abs(ahead) < 0.005 && Math.random() < p.boosts * 0.5;
    }
    fly(c, race, inp);
  };
}

const cache = new Map();
const setTrack = (k) => cache.get(k) ?? cache.set(k, build(TRACKS[k])).get(k);

export function playRace(e, s, pupil) {
  const losses = s.losses[e.i] ?? 0, T = e.brief ? build(ideaFor(e.brief, openPieces(s), CUPS[e.cup].world)) : setTrack(e.track);
  const rivals = e.rivals.map((k, n) => rivalFor(k, e.i, losses, n, s.heat, k === e.champion));
  let used = false, fixed = false, outs = 0, falls = 0, traps = 0;
  const race = new Race({ track: T, laps: lapsFor(T.len), roster: gridOf(rivals, { name: 'YOU', craft: s.craft, color: 0, stats: statsFor(s.craft, s.up), isPlayer: true }), hurt: hurtFor(e.i, losses), tough: toughFor(e.i, losses),
    on: (what, d) => {
      if (what === 'trap' && d.c.isPlayer) traps++;
      if (what !== 'out' || !d.c.isPlayer) return;
      outs++; if (d.fell) falls++;
      if (!d.fell && !fixed) { fixed = true; if (Math.random() < pupil.right) race.rescue(); }
    } });
  const drive = hands(pupil);
  while (race.phase !== 'over' && race.t < 400) {
    race.step(TICK, (c) => drive(c, race));
    if (!used && race.rt > 25) { used = true; if (Math.random() < pupil.right) race.hyper(); }
  }
  const { order, place } = race.result(), champ = e.champion ? order.findIndex((c) => c.key === e.champion) + 1 : 0;
  return { place, champ, outs, falls, traps, lap: race.player.best, time: race.player.time ?? race.rt, sparks: race.player.sparks, won: race.finished[0]?.time, stuck: race.t >= 400 };
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1]?.endsWith('hyperforge-play.mjs')) {
  const only = process.argv[2], runs = Number(process.argv[3] ?? 4);
  let bad = 0;
  for (const [name, pupil] of Object.entries(PUPILS)) {
    if (only && only !== 'all' && only !== name) continue;
    const log = RACES.map(() => []);
    let levels = 0, stars = 0;
    for (let r = 0; r < runs; r++) {
      const s = fresh();
      for (const e of RACES) {
        for (let n = 1; ; n++) {
          const o = playRace(e, s, pupil), done = finishRace(s, e.i, o.place, o.champ, 'x');
          s.sparks += (prizeFor(o.place, e.cup, 'first') + o.sparks * SPARK) * (done.pass && Math.random() < pupil.right ? 2 : 1);
          if (done.pass && Math.random() < pupil.right) s.stars[e.i][2] = 1;
          for (const u of [...UPGRADES].sort(() => Math.random() - 0.5)) buy(s, u.k);
          if (Math.random() < pupil.right) s.craft = CRAFT.filter((c) => c.stars <= allStars(s)).at(-1).id;
          log[e.i].push({ ...o, tries: done.pass || n >= 15 ? n : 0 });
          if (done.pass || n >= 15) break;
        }
      }
      levels += Object.values(s.up).reduce((a, b) => a + b, 0); stars += allStars(s);
    }
    console.log(`\n${name}: ${(levels / runs).toFixed(0)} of 20 upgrades and ${(stars / runs).toFixed(0)} of 60 stars at the end`);
    for (const e of RACES) {
      const L = log[e.i], ends = L.filter((o) => o.tries), m = mean(ends.map((o) => o.tries)), get = (k) => mean(L.map((o) => o[k]));
      // Nobody steering is only there to see how much the steering help does.
      const hard = name !== 'hands_off' && (m > (e.champion ? 6 : 4) || get('falls') > 0.5 || L.some((o) => o.stuck));
      if (hard) bad++;
      console.log(`${String(e.i + 1).padStart(3)} ${CUPS[e.cup].name.padEnd(10)} ${raceTitle(e).padEnd(24)} tries ${m.toFixed(1)}  won ${(100 * mean(ends.map((o) => (o.place === 1 ? 1 : 0)))).toFixed(0).padStart(3)}%  ${get('time').toFixed(0)} s (winner ${get('won').toFixed(0)})  best lap ${get('lap').toFixed(1)}  out ${get('outs').toFixed(1)}  fell ${get('falls').toFixed(2)}  traps ${get('traps').toFixed(1)}  sparks ${get('sparks').toFixed(0)}${hard ? '  TOO HARD' : ''}`);
    }
  }
  if (bad) process.exitCode = 1;
}
