// Plays whole games of Word Battle with three kinds of player and prints how far they get. Run it after changing a monster,
// a power or the fight sizes: node scripts/word-battle-sim.mjs [games] [easy|normal|hard]
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const GAMES = Number(process.argv[2] ?? 60);
const LEVEL = process.argv[3] ?? 'normal';
const dir = mkdtempSync(join(tmpdir(), 'word-battle-'));
const entry = join(process.cwd(), `.word-battle-sim-${process.pid}.ts`);
writeFileSync(entry, "export * from './src/literacy/word-battle/engine.ts';\nexport { makeDictionary } from './src/literacy/word-battle/dictionary.ts';\nexport { HEROES, powerById } from './src/literacy/word-battle/content.ts';\n");
let g;
try {
  const bundle = await rolldown({ input: entry, logLevel: 'silent', external: [/\?raw$/] });
  await bundle.write({ file: join(dir, 'sim.mjs'), format: 'esm' });
  await bundle.close();
  g = await import(pathToFileURL(join(dir, 'sim.mjs')).href);
} finally {
  rmSync(entry, { force: true });
  rmSync(dir, { recursive: true, force: true });
}
const dictionary = g.makeDictionary(readFileSync('src/literacy/word-battle/words.txt', 'utf8'));

/** Each player finds words up to `longest` letters, sees `sees` random ones each turn, and plays the best hit. */
const PLAYERS = [
  { name: 'finds 3-4 letter words', longest: 4, sees: 4, spells: 0.4 },
  { name: 'finds 4-5 letter words', longest: 5, sees: 10, spells: 0.7 },
  { name: 'finds long words', longest: 8, sees: 25, spells: 0.95 },
];
for (const player of PLAYERS) {
  const died = {};
  let wins = 0, words = 0, teamWords = 0, stuck = 0, endless = 0;
  const hpAt = Array(10).fill(0), reached = Array(10).fill(0), turns = Array(10).fill(0);
  for (let n = 0; n < GAMES; n++) {
    let b = g.newBattle(n * 7919 + 1, g.HEROES[n % g.HEROES.length].id, dictionary, LEVEL);
    let fight = -1;
    for (let step = 0; step < 400 && b.phase !== 'lost'; step++) {
      if (b.fight !== fight) {
        fight = b.fight;
        if (fight < 9) { reached[fight]++; hpAt[fight] += b.hp; }
      }
      if (b.phase === 'won') { wins++; b = g.goEndless(b); }
      else if (b.phase === 'pick') b = g.pickPower(b, b.offers[Math.floor(Math.random() * b.offers.length)] ?? null, dictionary);
      else if (b.phase === 'finish') b = g.finishBoss(b, Math.random() < player.spells ? b.finish.word : 'zzz', dictionary).battle;
      else {
        const all = g.wordsNow(b, dictionary);
        if (!all.length) stuck++;
        const can = all.filter((w) => w.length <= player.longest);
        const seen = Array.from({ length: Math.min(player.sees, can.length) }, () => can[Math.floor(Math.random() * can.length)]);
        const word = seen.sort((x, y) => g.hitFor(b, y).damage - g.hitFor(b, x).damage)[0];
        if (fight < 9) turns[fight]++;
        b = (word ? g.attack(b, g.tilesFor(b, word), dictionary) : g.shuffle(b, dictionary)).battle;
      }
    }
    if (b.fight < 9) died[b.fight + 1] = (died[b.fight + 1] ?? 0) + 1;
    else endless += b.fight - 8;
    words += b.stats.words;
    teamWords += b.stats.teamWords;
  }
  console.log(`\n${player.name}: won ${Math.round((wins / GAMES) * 100)}%, ${Math.round(words / GAMES)} words a game, ${Math.round((teamWords / words) * 100)}% team words, ${(endless / Math.max(1, wins)).toFixed(1)} endless fights, nothing to play ${stuck} times`);
  console.log('  health at the start of each fight:', hpAt.map((h, i) => (reached[i] ? Math.round(h / reached[i]) : '-')).slice(0, 9).join(' '));
  console.log('  turns each fight:', turns.map((t, i) => (reached[i] ? (t / reached[i]).toFixed(1) : '-')).slice(0, 9).join(' '));
  console.log('  lost at fight:', JSON.stringify(died));
}
