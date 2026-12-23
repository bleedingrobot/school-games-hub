/**
 * Plays every Cuttle Cove rival, the Deep Dive and friends' matches with pretend pupils on the real rules, to check they can be
 * beaten and how long they take. Run it after changing anything in shared/cuttle/:
 *   node scripts/cuttle-sim.mjs [rivals|dive|friends] [goes each, 40]
 */
import { createServer } from 'vite';

const part = process.argv[2] ?? 'rivals';
const goes = Number(process.argv[3]) || 40;
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error' });
const { default: rules } = await vite.ssrLoadModule('/shared/cuttle/duo.ts');
const { RIVALS, AIR, MOST_AIR, LOW_STAR } = await vite.ssrLoadModule('/shared/cuttle/config.ts');
const { total } = await vite.ssrLoadModule('/shared/cuttle/table.ts');
/** Three pupils: a beginner, a good player, a sharp one. */
const PUPILS = [{ skill: 0.15, good: 0.5 }, { skill: 0.55, good: 0.7 }, { skill: 1, good: 0.85 }];

function play(setup, pupil, seed, rival = null) {
  const s = rules.start({ seed: seed * 7919 + 13, picks: [null, null], bots: [true, true], setup });
  s.bots[0] = { ...pupil };
  if (rival) s.bots[1] = { ...rival };
  let ms = 0;
  while (!rules.over(s)) {
    rules.tick(s, 250);
    if ((ms += 250) > 3_600_000) throw new Error('a match never ended');
  }
  return { won: s.winner === 0, draw: s.winner === 'draw', low: total(s.t.sides[1]) < LOW_STAR, turns: Math.ceil(s.turn / 2), secs: ms / 1000, pearls: s.pearls[0], first: s.winner === s.first };
}
const pc = (n, of) => `${Math.round((100 * n) / of)}%`.padStart(4);
const middle = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
let bad = 0;
if (part === 'rivals') {
  console.log('rival              beginner won/low/quick   good player       sharp player      draws, turns, mins (good); beginner after 3 losses');
  RIVALS.forEach((r, rival) => {
    const cells = PUPILS.map((p) => {
      const all = Array.from({ length: goes }, (_, i) => play({ kind: 'rival', rival, help: 0 }, p, i * 97 + rival));
      const wins = all.filter((x) => x.won);
      return { all, wins: wins.length, low: wins.filter((x) => x.low).length, quick: wins.filter((x) => x.turns <= r.turns).length };
    });
    const helped = Array.from({ length: goes }, (_, i) => play({ kind: 'rival', rival, help: 3 }, PUPILS[0], i * 31 + rival)).filter((x) => x.won).length;
    if (helped < goes * 0.3) bad++;
    const g = cells[1].all;
    console.log(`${String(rival + 1).padStart(2)} ${r.name.padEnd(16)} ${cells.map((x) => `${pc(x.wins, goes)}/${pc(x.low, goes)}/${pc(x.quick, goes)}`).join('   ')}   ${g.filter((x) => x.draw).length} ${middle(g.map((x) => x.turns))} t ${(middle(g.map((x) => x.secs)) / 60).toFixed(1)} min  ${pc(helped, goes)}`);
  });
} else if (part === 'dive') {
  for (const [i, p] of PUPILS.entries()) {
    const deep = Array.from({ length: goes }, (_, n) => {
      let air = AIR;
      let pearls = 0;
      for (let dive = 1; ; ) {
        const r = play({ kind: 'dive', dive, pearls }, p, n * 131 + dive * 7 + air);
        if (r.won) {
          dive++;
          pearls = r.pearls;
          if (((n * 7 + dive * 13) % 100) / 100 < p.good) air = Math.min(MOST_AIR, air + 1);
        } else if (--air <= 0) return dive - 1;
        if (dive > 60) return 60;
      }
    });
    console.log(`dive, pupil ${i + 1}: middle ${middle(deep)}, best ${Math.max(...deep)}`);
  }
} else {
  for (const easy of [true, false]) for (const [i, p] of PUPILS.entries()) {
    const all = Array.from({ length: goes }, (_, n) => play({ kind: 'friend', easy }, p, n * 61 + i, p));
    console.log(`friends${easy ? ' (easy pack)' : ''}, pupil ${i + 1}: goes first and wins ${pc(all.filter((x) => x.first).length, goes)}, draws ${all.filter((x) => x.draw).length}, ${middle(all.map((x) => x.turns))} turns, longest ${Math.max(...all.map((x) => x.turns))}`);
  }
}
await vite.close();
if (bad) { console.error(`${bad} rivals are too hard for a beginner even after three losses`); process.exit(1); }
