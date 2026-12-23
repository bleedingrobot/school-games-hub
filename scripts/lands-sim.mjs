/**
 * Plays every Five Lands wizard, the tower and every pair of decks with pretend pupils on the real rules, to check they can be
 * beaten, how long they take and that no land is much stronger. Run it after changing shared/lands/config.ts or duo.ts:
 *   node scripts/lands-sim.mjs [wizards|tower|decks] [goes each, 40]
 */
import { createServer } from 'vite';

const part = process.argv[2] ?? 'wizards';
const goes = Number(process.argv[3]) || 40;
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { default: rules, starterDeck, wizardDeck } = await vite.ssrLoadModule('/shared/lands/duo.ts');
const { WIZARDS, LANDS, CARDS, readyDeck, PROUD_HEARTS, HEARTS, MOST_HEARTS, TOWER_REST, TOWER_HEAL } = await vite.ssrLoadModule('/shared/lands/config.ts');
/** Three pupils: a beginner, a good player, a sharp one. */
const PUPILS = [{ skill: 0.3, good: 0.5 }, { skill: 0.7, good: 0.7 }, { skill: 1, good: 0.85 }];

function play(setup, pupil, seed, deck, theirs = null, rival = null) {
  const s = rules.start({ seed: seed * 7919 + 13, picks: [deck, theirs], bots: [true, true], setup });
  s.sides[0].bot = { ...pupil };
  if (rival) s.sides[1].bot = { ...rival };
  let ms = 0;
  while (!rules.over(s)) {
    rules.tick(s, 250);
    if ((ms += 250) > 3_600_000) throw new Error('a duel never ended');
  }
  return { won: s.winner === 0, hearts: s.sides[0].hearts, turns: Math.ceil(s.turn / 2), secs: ms / 1000 };
}
const pc = (n, of) => `${Math.round((100 * n) / of)}%`.padStart(4);
let bad = 0;
if (part === 'wizards') {
  console.log('wizard              beginner won/proud/quick   good player        sharp player       turns, mins (good); beginner after 3 losses');
  WIZARDS.forEach((w, wizard) => {
    // Pupils own the cards won so far, in any two lands.
    const deck = (i) => { const a = i % 5; const b = (a + 1 + (i >> 2) % 4) % 5; return { lands: [a, b], cards: readyDeck(a, b, (n) => (CARDS[n].win ?? -1) < wizard) }; };
    const cells = PUPILS.map((p) => {
      const all = Array.from({ length: goes }, (_, i) => play({ kind: 'wizard', wizard, help: 0 }, p, i * 97 + wizard, deck(i)));
      const wins = all.filter((r) => r.won);
      return { wins: wins.length, proud: wins.filter((r) => r.hearts >= PROUD_HEARTS).length, quick: wins.filter((r) => r.turns <= w.turns).length, turns: all.reduce((n, r) => n + r.turns, 0) / goes, secs: all.reduce((n, r) => n + r.secs, 0) / goes };
    });
    const helped = Array.from({ length: goes }, (_, i) => play({ kind: 'wizard', wizard, help: 3 }, PUPILS[0], i * 31 + wizard, deck(i))).filter((r) => r.won).length;
    if (helped < goes * 0.3) bad++;
    console.log(`${String(wizard + 1).padStart(2)} ${w.name.padEnd(18)} ${cells.map((x) => `${pc(x.wins, goes)}/${pc(x.proud, goes)}/${pc(x.quick, goes)}`).join('    ')}   ${cells[1].turns.toFixed(1)} t ${(cells[1].secs / 60).toFixed(1)} min  ${pc(helped, goes)}`);
  });
} else if (part === 'tower') {
  for (const [i, p] of PUPILS.entries()) {
    const floors = Array.from({ length: goes }, (_, n) => {
      let hearts = HEARTS;
      const d = starterDeck(n % 5, (n + 1 + (n >> 2) % 4) % 5);
      for (let floor = 1; ; floor++) {
        const r = play({ kind: 'tower', floor, hearts }, p, n * 131 + floor, d);
        if (!r.won || floor > 60) return floor - 1;
        hearts = Math.min(MOST_HEARTS, r.hearts + TOWER_REST + (((n * 7 + floor * 13) % 100) / 100 < p.good ? TOWER_HEAL : 0));
      }
    }).sort((a, b) => a - b);
    console.log(`tower, pupil ${i + 1}: middle ${floors[goes >> 1]}, top tenth ${floors[Math.floor(goes * 0.9)]}, best ${floors[goes - 1]}`);
  }
} else {
  const all = process.argv[4] === 'all';
  const wins = LANDS.map(() => [0, 0]);
  const pairs = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pairs.push([a, b]);
  const table = pairs.map(() => [0, 0]);
  let first = 0; let n = 0; let turns = 0;
  const deckOf = ([a, b]) => (all ? { lands: [a, b], cards: readyDeck(a, b, () => true) } : starterDeck(a, b));
  pairs.forEach((x, i) => pairs.forEach((y, j) => {
    if (i === j) return;
    for (let g = 0; g < Math.max(1, Math.round(goes / 10)); g++) {
      const r = play({ kind: 'friend' }, PUPILS[2], g * 1009 + i * 31 + j, deckOf(x), deckOf(y), PUPILS[2]);
      const [w, l] = r.won ? [i, j] : [j, i];
      table[w][0]++; table[w][1]++; table[l][1]++; n++; turns += r.turns;
      for (const k of pairs[w]) wins[k][0]++;
      for (const k of [...pairs[w], ...pairs[l]]) wins[k][1]++;
    }
  }));
  void first; void wizardDeck;
  console.log(LANDS.map((l, i) => `${l.id} ${pc(wins[i][0], wins[i][1])}`).join('  '), `turns ${(turns / n).toFixed(1)}`);
  console.log(pairs.map(([a, b], i) => `${LANDS[a].id}+${LANDS[b].id} ${pc(table[i][0], table[i][1])}`).join('  '));
}
await vite.close();
if (bad) { console.error(`${bad} wizards are too hard for a beginner even after three losses`); process.exit(1); }
