/**
 * Plays the whole Riot League of Overdrive Riot with pretend pupils, with no page: every race, in order, buying upgrades with the prize money
 * as a pupil would. Run it after changing js/drive.js, race.js, league.js, garage.js or tracks.js:
 *
 *   node scripts/overdrive-play.mjs            all four pupils, 4 leagues each
 *   node scripts/overdrive-play.mjs wobbly 10  one pupil, 10 leagues
 *
 * It exits with an error when a pupil needs too many tries at a race.
 */
import { CARS, COIN_CASH, KO_CASH, prizeFor, statsFor, UPGRADES } from '../src/games/overdrive/riot/js/garage.js';
import { CUPS, RACES, trackDef, trackTitle } from '../src/games/overdrive/riot/js/league.js';
import { gridOf, playerDrive, Race, STEP, wrapA } from '../src/games/overdrive/riot/js/race.js';
import { allStars, buy, finishRace, fresh } from '../src/games/overdrive/riot/js/save.js';
import { hurtFor, rivalFor, toughFor } from '../src/games/overdrive/riot/js/setup.js';

/** react: seconds between looks at the road. shaky: how far off the steering is. shoots: chance of firing when lined up. right: maths answers. */
export const PUPILS = {
  hands_off: { react: 9, shaky: 0, steers: false, shoots: 0.3, right: 0.5 },
  wobbly: { react: 0.38, shaky: 0.35, steers: true, shoots: 0.4, right: 0.5 },
  steady: { react: 0.24, shaky: 0.2, steers: true, shoots: 0.7, right: 0.7 },
  sharp: { react: 0.1, shaky: 0.08, steers: true, shoots: 1, right: 0.9 },
};

export function hands(pupil) {
  const inp = { left: 0, right: 0, brake: false, fire: false, mine: false, nitro: false };
  let t = 0, lane = 0;
  return (c, dt, race) => {
    const T = race.T;
    if ((t -= dt) <= 0) {
      t = pupil.react * (0.6 + Math.random() * 0.8);
      if (Math.random() < 0.1) lane = (Math.random() * 2 - 1) * (T.hw - 3);
      if (T.gapAhead[c.idx]) lane = 0;
      const j = (c.idx + Math.round(6 + c.speed * 0.45)) % T.N;
      const d = wrapA(Math.atan2(T.px[j] + T.nx[j] * lane - c.pos.x, T.pz[j] + T.nz[j] * lane - c.pos.z) - c.h) + (Math.random() - 0.5) * pupil.shaky;
      inp.left = pupil.steers && d > 0.09 ? 1 : 0; inp.right = pupil.steers && d < -0.09 ? 1 : 0;
      inp.brake = pupil.steers && Math.abs(d) > 0.9 && c.speed > 20;
      const ahead = race.cars.some((o) => o !== c && o.alive && Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z) < 40 && Math.abs(wrapA(Math.atan2(o.pos.x - c.pos.x, o.pos.z - c.pos.z) - c.h)) < 0.3);
      inp.fire = ahead && Math.random() < pupil.shoots;
      inp.mine = Math.random() < 0.06 * pupil.shoots;
      inp.nitro = T.cAhead[c.idx] < 0.4 && Math.random() < 0.25 * pupil.shoots;
    }
    playerDrive(c, dt, inp, T, 0);
  };
}

export function playRace(e, s, pupil) {
  const losses = s.losses[e.i] ?? 0, stats = statsFor(s.car, s.up);
  const rivals = e.rivals.map((k, n) => rivalFor(k, e, losses, n, s.heat));
  let used = false, fixed = false, outs = 0;
  const race = new Race({ def: trackDef(e), laps: e.laps, roster: gridOf(rivals, { name: 'YOU', model: s.car, color: 0, stats, isPlayer: true }), aggro: 0.4 + e.i * 0.03, hurt: hurtFor(e.i, losses), tough: toughFor(e.i, losses),
    on: (what, d) => { if (what === 'out' && d.car.isPlayer) { outs++; if (!fixed) { fixed = true; if (Math.random() < pupil.right) race.quickFix(); } } } });
  const drive = hands(pupil);
  while (race.phase !== 'over' && race.t < 400) {
    race.step(STEP, (c, dt) => drive(c, dt, race));
    if (!used && race.rt > 25) { used = true; if (Math.random() < pupil.right) race.giveOverdrive(); }
  }
  const { order, place } = race.result(), boss = e.boss ? order.findIndex((c) => c.key === e.boss) + 1 : 0;
  return { place, boss, outs, time: race.player.finishT ?? race.rt, kills: race.player.kills, coins: race.player.coins, stuck: race.t >= 400 };
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (process.argv[1]?.endsWith('overdrive-play.mjs')) {
  const only = process.argv[2], runs = Number(process.argv[3] ?? 4);
  let bad = 0;
  for (const [name, pupil] of Object.entries(PUPILS)) {
    if (only && only !== name) continue;
    const tries = RACES.map(() => []), wins = RACES.map(() => []), times = RACES.map(() => []), outs = RACES.map(() => []);
    let levels = 0, stars = 0;
    for (let r = 0; r < runs; r++) {
      const s = fresh();
      for (const e of RACES) {
        for (let n = 1; ; n++) {
          const o = playRace(e, s, pupil), done = finishRace(s, e.i, o.place, o.boss, 'x');
          const cash = prizeFor(o.place, e.cup, 'first') + o.kills * KO_CASH + o.coins * COIN_CASH;
          s.money += cash * (done.pass && Math.random() < pupil.right ? 2 : 1);
          if (done.pass && Math.random() < pupil.right) s.stars[e.i][2] = 1;
          for (const u of [...UPGRADES].sort(() => Math.random() - 0.5)) buy(s, u.k);
          const car = CARS.filter((c) => c.stars <= allStars(s) && c.id !== 'truck').at(-1);
          if (Math.random() < pupil.right) s.car = car.id;
          times[e.i].push(o.time); outs[e.i].push(o.outs);
          if (done.pass || n >= 15) { tries[e.i].push(n); wins[e.i].push(o.place === 1 ? 1 : 0); break; }
        }
      }
      levels += Object.values(s.up).reduce((a, b) => a + b, 0); stars += allStars(s);
    }
    console.log(`\n${name}: ${(levels / runs).toFixed(0)} of 30 upgrades and ${(stars / runs).toFixed(0)} of 60 stars at the end`);
    for (const e of RACES) {
      const m = mean(tries[e.i]);
      // Nobody steering is only there to see how much the steering help does; bosses may take a wobbly pupil a few goes.
      const hard = name !== 'hands_off' && m > (e.boss ? 7 : 4);
      if (hard) bad++;
      console.log(`${String(e.i + 1).padStart(3)} ${CUPS[e.cup].name.padEnd(12)} ${trackTitle(e).padEnd(32)} tries ${m.toFixed(1)}  won ${(100 * mean(wins[e.i])).toFixed(0).padStart(3)}%  ${mean(times[e.i]).toFixed(0)} s  knocked out ${mean(outs[e.i]).toFixed(1)}${hard ? '  TOO HARD' : ''}`);
    }
  }
  if (bad) process.exitCode = 1;
}
