/**
 * Plays every Sea Battle captain and voyage with pretend pupils on the real rules, to check they can be beaten and how long
 * they take. Run it after changing shared/seabattle/config.ts or duo.ts:
 *   node scripts/seabattle-sim.mjs [goes each, 60]
 */
import { createServer } from 'vite';

const goes = Number(process.argv[2]) || 60;
const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { default: rules, sunkBoats } = await vite.ssrLoadModule('/shared/seabattle/duo.ts');
const { CAPTAINS, voyageLeg, VOYAGE_FLEET } = await vite.ssrLoadModule('/shared/seabattle/config.ts');
/** Three pupils: a beginner, a good player, a sharp one. */
const PUPILS = [{ skill: 0.05, good: 0.5, fewer: 0 }, { skill: 0.35, good: 0.7, fewer: 0 }, { skill: 0.75, good: 0.85, fewer: 0 }];

function play(setup, pupil, seed) {
  const s = rules.start({ seed, picks: [null, null], bots: [true, true], setup });
  s.sides[0].bot = { ...pupil };
  let ms = 0;
  while (!rules.over(s)) {
    rules.tick(s, 100);
    if ((ms += 100) > 3_600_000) throw new Error('a match never ended');
  }
  const mine = s.sides[0];
  const lost = sunkBoats(mine.boats, mine.marks, s.size);
  const left = mine.boats.map((b) => b.len);
  for (const b of lost) left.splice(left.indexOf(b.len), 1);
  return { won: s.winner === 0, draw: s.winner === 'draw', volleys: s.volley, left, secs: ms / 1000 };
}

const pc = (n, of) => `${Math.round((100 * n) / of)}%`.padStart(4);
let bad = 0;
console.log('captain            beginner won/2 boats/quick   good player             sharp player     volleys (good), mins; beginner after 3 losses');
CAPTAINS.forEach((c, captain) => {
  const cells = PUPILS.map((p) => {
    const all = Array.from({ length: goes }, (_, i) => play({ kind: 'captain', captain, help: 0 }, p, i * 97 + captain));
    const wins = all.filter((r) => r.won);
    return { wins: wins.length, two: wins.filter((r) => r.left.length >= 2).length, quick: wins.filter((r) => r.volleys <= c.volleys).length, volleys: all.reduce((n, r) => n + r.volleys, 0) / goes, secs: all.reduce((n, r) => n + r.secs, 0) / goes };
  });
  const helped = Array.from({ length: goes }, (_, i) => play({ kind: 'captain', captain, help: 3 }, PUPILS[0], i * 31 + captain)).filter((r) => r.won).length;
  if (helped < goes * 0.25) bad++;
  console.log(`${String(captain + 1).padStart(2)} ${c.name.padEnd(12)} ${cells.map((x) => `${pc(x.wins, goes)} /${pc(x.two, goes)} /${pc(x.quick, goes)}`).join('    ')}    ${cells[1].volleys.toFixed(1)} v ${(cells[1].secs / 60).toFixed(1)} min   ${pc(helped, goes)}`);
});
for (const [i, p] of PUPILS.entries()) {
  const legs = Array.from({ length: goes }, (_, n) => {
    let boats = [...VOYAGE_FLEET];
    for (let leg = 1; ; leg++) {
      const r = play({ kind: 'voyage', leg, boats }, p, n * 131 + leg);
      if (!r.won && !r.draw) return leg - 1;
      boats = [...r.left];
      // A right answer brings one sunk boat back.
      const gone = [...VOYAGE_FLEET];
      for (const b of boats) gone.splice(gone.indexOf(b), 1);
      if (gone.length && ((n * 7 + leg * 13) % 100) / 100 < p.good) boats.push(gone[0]);
      if (!boats.length || leg > 60) return leg;
    }
  }).sort((a, b) => a - b);
  console.log(`voyage, pupil ${i + 1}: middle ${legs[goes >> 1]}, top tenth ${legs[Math.floor(goes * 0.9)]}, best ${legs[goes - 1]}`);
}
void voyageLeg;
await vite.close();
if (bad) { console.error(`${bad} captains are too hard for a beginner even after three losses`); process.exit(1); }
