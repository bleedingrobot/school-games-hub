/**
 * Plays Booster Draft with pretend pupils on the real rules: every Tour table, the Parade, class tables of 2 to 32, and how often
 * each card is in a winning line. Run it after changing shared/booster/cards.ts, config.ts or battle.ts:
 *   node scripts/booster-sim.mjs [goes each, 200]
 */
import { createServer } from 'vite';

const goes = Number(process.argv[2]) || 200;
const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const T = await vite.ssrLoadModule('/shared/booster/table.ts');
const { CARDS, TEAMS } = await vite.ssrLoadModule('/shared/booster/cards.ts');
const { battle, palBump, palHearts } = await vite.ssrLoadModule('/shared/booster/battle.ts');
const { TOUR, HELP } = await vite.ssrLoadModule('/shared/booster/config.ts');
const P = await vite.ssrLoadModule('/shared/booster/parade.ts');
/** A beginner, a good player and a sharp one. */
const PUPILS = [0.1, 0.5, 0.95];
const pc = (n, of) => `${Math.round((100 * n) / Math.max(1, of))}%`.padStart(4);
const mean = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);

function play(skills, seed, twist, each) {
  const t = T.startTable({ seed: seed * 7919 + 5, seats: skills.map((s, i) => ({ name: `P${i}`, bot: s })), twist, clocks: false });
  for (let n = 0; t.phase !== 'over'; n++) {
    if (n > 200) throw new Error('a table never ended');
    if (t.phase === 'battle') {
      each?.(t);
      // Nobody watches: on to the next round.
      t.lasts = 1;
      t.ms = 1;
    }
    T.tickTable(t, 100);
  }
  return t;
}
const table = (stop, me, seed, help = 0) => {
  const t = play([me, ...Array.from({ length: stop.seats - 1 }, () => Math.max(0, stop.skill - help * HELP))], seed, stop.twist);
  return T.places(t)[0];
};
console.log('table               beginner top half/2nd/1st   good               sharp            beginner after 3 misses');
TOUR.forEach((stop, k) => {
  const cells = PUPILS.map((me) => {
    const p = Array.from({ length: goes }, (_, i) => table(stop, me, i * 41 + k));
    return `${pc(p.filter((x) => x <= stop.seats / 2).length, goes)} /${pc(p.filter((x) => x <= 2).length, goes)} /${pc(p.filter((x) => x === 1).length, goes)}`;
  });
  const helped = Array.from({ length: goes }, (_, i) => table(stop, PUPILS[0], i * 17 + k, 3)).filter((x) => x <= stop.seats / 2).length;
  console.log(`${String(k + 1).padStart(2)} ${stop.name.padEnd(17)}${cells.join('    ')}    ${pc(helped, goes)}`);
});

const inWin = CARDS.map(() => [0, 0]);
const kept = CARDS.map(() => 0);
const cheers = TEAMS.map(() => [[0, 0], [0, 0]]);
const steps = [[], [], [], []];
let draws = 0, all = 0;
for (let i = 0; i < goes * 2; i++) {
  const t = play(Array.from({ length: 8 }, () => 0.7), i + 1, {}, (x) => {
    for (const p of x.pairs) {
      all++;
      if (p.won === null) draws++;
      const f = battle(p.lines[0], p.lines[1], p.seed);
      steps[x.round - 1].push(T.battleMs(f.steps) / 1000);
      p.lines.forEach((l, side) => {
        if (p.won === null) return;
        for (const q of l) { inWin[q.c][1]++; if (p.won === side) inWin[q.c][0]++; }
        TEAMS.forEach((_, k) => {
          const m = l.filter((q) => CARDS[q.c].team === k).length;
          if (m >= 2) { const c = cheers[k][m >= 4 ? 1 : 0]; c[1]++; if (p.won === side) c[0]++; }
        });
      });
    }
  });
  for (const s of t.seats) for (const c of s.seen) kept[c]++;
}
console.log(`\nbattles: draws ${pc(draws, all)}; seconds by round ${steps.map((l) => `${mean(l).toFixed(0)} (most ${Math.max(...l).toFixed(0)})`).join(', ')}`);
console.log('teams (2 or 3 / 4 or more in the line, won):', TEAMS.map((x, k) => `${x.name} ${pc(...cheers[k][0])}/${pc(...cheers[k][1])}`).join('  '));
for (const tier of [1, 2, 3]) console.log(`tier ${tier}:`, CARDS.map((c, i) => ({ c, i })).filter((x) => x.c.tier === tier).map(({ c, i }) => ({ c, i, w: inWin[i][0] / Math.max(1, inWin[i][1]) })).sort((a, b) => b.w - a.w).map(({ c, i, w }) => `${c.id} ${Math.round(w * 100)}% (${kept[i]})`).join(', '));

for (const [k, skill] of PUPILS.entries()) {
  const far = Array.from({ length: goes }, (_, i) => {
    let p = P.newParade(i * 101 + 7);
    const s = { line: p.line, bench: p.bench };
    for (;;) {
      while (p.pack) {
        const best = p.pack.map((d, n) => ({ n, v: T.worth({ twist: {} }, { line: p.line, bench: p.bench }, d) * (0.3 + skill * 0.7) + Math.random() * (1 - skill) * 14 })).sort((a, b) => b.v - a.v)[0].n;
        p = P.keepParade(p, best);
      }
      if (p.at % 2 === 0) p.snacks += [0, 2, 3][(Math.random() < 0.5 + skill * 0.4) + (Math.random() < 0.5 + skill * 0.4)];
      Object.assign(s, { line: p.line, bench: p.bench });
      T.arrange({ rng: i, twist: {} }, s, skill);
      p.line = s.line; p.bench = s.bench;
      while (p.snacks) { p.snacks--; const q = p.line[Math.floor(Math.random() * Math.min(3, p.line.length))]; q.b++; q.h++; }
      const r = P.meet(p);
      if (r.over || p.at > 200) return p.at - 1;
      p = r.after;
    }
  }).sort((a, b) => a - b);
  console.log(`parade, pupil ${k + 1}: middle ${far[goes >> 1]}, top tenth ${far[Math.floor(goes * 0.9)]}, best ${far[goes - 1]}`);
}
for (const n of [2, 5, 16, 31, 32]) {
  // A class: clocks on, some pupils who never touch anything.
  const seats = Math.max(6, n + (n % 2));
  const t = T.startTable({ seed: n, clocks: true, seats: Array.from({ length: seats }, (_, i) => ({ name: `P${i}`, bot: i < n && i % 4 === 0 ? null : 0.4 })) });
  let ms = 0;
  let big = 0;
  while (t.phase !== 'over' && ms < 3_600_000) { T.tickTable(t, 250); ms += 250; big = Math.max(big, JSON.stringify(T.viewTable(t, 0)).length); }
  console.log(`class of ${n}: ${seats} seats, ${(ms / 60000).toFixed(1)} min with sleepers, biggest picture ${big} letters, kept in the room ${JSON.stringify(t).length}`);
}
void palBump; void palHearts;
await vite.close();
