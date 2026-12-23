/**
 * Plays every Tower Tussle rival and the Sky Climb with pretend pupils on the real rules, to check they can be beaten, how long
 * they take, and that no card is a dud or a sure win. Run it after changing shared/tussle/config.ts or duo.ts:
 *   node scripts/tussle-sim.mjs [goes each, 200] [cards]
 */
import { createServer } from 'vite';

const goes = Number(process.argv[2]) || 200;
const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { default: rules } = await vite.ssrLoadModule('/shared/tussle/duo.ts');
const { RIVALS, CARDS, LANDS, CLIMB_TOWER, CLIMB_MOST, CLIMB_MEND, WALL_STAR } = await vite.ssrLoadModule('/shared/tussle/config.ts');
/** Three pupils: a beginner, a good player, a sharp one. */
const PUPILS = [{ skill: 0.1, good: 0.5, likes: 'both' }, { skill: 0.5, good: 0.7, likes: 'both' }, { skill: 0.9, good: 0.9, likes: 'both' }];
const played = CARDS.map(() => [0, 0]);

function play(setup, pupil, seed, count = false) {
  const s = rules.start({ seed: seed * 7919, picks: [null, null], bots: [true, true], setup });
  s.sides[0].bot = { ...pupil };
  let ms = 0;
  let seen = 0;
  const used = [new Set(), new Set()];
  while (!rules.over(s)) {
    rules.tick(s, 100);
    if ((ms += 100) > 3_600_000) throw new Error('a match never ended');
    if (count && s.phase === 'show' && s.round !== seen) {
      seen = s.round;
      s.shown.forEach((x, i) => { for (const q of x.quick) used[i].add(q); if (!x.swap) used[i].add(x.card); });
    }
  }
  if (count) used.forEach((u, i) => { for (const n of u) { played[n][1]++; if (s.winner === i) played[n][0]++; } });
  const [a, b] = s.sides;
  return { won: s.winner === 0, draw: s.winner === 'draw', rounds: s.round, wall: a.wall, tower: a.tower, flat: a.tower === 0 || b.tower === 0, secs: ms / 1000 };
}
const pc = (n, of) => `${Math.round((100 * n) / of)}%`.padStart(4);
const mean = (list, f) => list.reduce((n, r) => n + f(r), 0) / list.length;
let bad = 0;
console.log('rival           beginner won/wall/quick   good player            sharp player      rounds, mins (good); beginner after 3 losses');
RIVALS.forEach((r, rival) => {
  const won = Array.from({ length: rival }, (_, i) => i);
  const all = PUPILS.map((p) => Array.from({ length: goes }, (_, i) => play({ kind: 'rival', rival, help: 0, won }, p, i * 97 + rival)));
  const helped = Array.from({ length: goes }, (_, i) => play({ kind: 'rival', rival, help: 3, won }, PUPILS[0], i * 31 + rival)).filter((x) => x.won).length;
  if (helped < goes * 0.25) bad++;
  const cells = all.map((list) => { const w = list.filter((x) => x.won); return `${pc(w.length, goes)} /${pc(w.filter((x) => x.wall >= WALL_STAR).length, goes)} /${pc(w.filter((x) => x.rounds <= r.rounds).length, goes)}`; });
  console.log(`${String(rival + 1).padStart(2)} ${r.name.padEnd(12)} ${cells.join('    ')}   ${mean(all[1], (x) => x.rounds).toFixed(1)} r ${(mean(all[1], (x) => x.secs) / 60).toFixed(1)} min   ${pc(helped, goes)}`);
});
for (const [i, p] of PUPILS.entries()) {
  const floors = Array.from({ length: goes }, (_, n) => {
    let tower = CLIMB_TOWER;
    for (let floor = 1; ; floor++) {
      const r = play({ kind: 'climb', floor, tower, won: [0, 1, 2, 3, 4, 5, 6] }, p, n * 131 + floor);
      if (!r.won || floor > 98) return floor - 1;
      tower = Math.min(CLIMB_MOST, r.tower);
      if (((n * 7 + floor * 13) % 100) / 100 < p.good) tower += CLIMB_MEND;
    }
  }).sort((a, b) => a - b);
  console.log(`climb, pupil ${i + 1}: middle ${floors[goes >> 1]}, top tenth ${floors[Math.floor(goes * 0.9)]}, best ${floors[goes - 1]}`);
}
LANDS.forEach((l, land) => {
  const list = Array.from({ length: goes * 2 }, (_, i) => play({ kind: 'friend', land }, { skill: 0.5, good: 0.6, likes: 'both' }, i + land * 1000, true));
  console.log(`friends, ${l.name.padEnd(17)} seat 1 wins ${pc(list.filter((x) => x.won).length, list.length)}, draws ${pc(list.filter((x) => x.draw).length, list.length)}, ${mean(list, (x) => x.rounds).toFixed(1)} rounds, longest ${Math.max(...list.map((x) => x.rounds))}, knocked flat ${pc(list.filter((x) => x.flat).length, list.length)}`);
});
if (process.argv[3]) for (const [i, [w, n]] of [...played.entries()].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])) console.log(`${CARDS[i].name.padEnd(18)} cost ${String(CARDS[i].cost).padStart(2)}  wins ${pc(w, n)} of ${n}`);
await vite.close();
if (bad) { console.error(`${bad} rivals are too hard for a beginner even after three losses`); process.exit(1); }
