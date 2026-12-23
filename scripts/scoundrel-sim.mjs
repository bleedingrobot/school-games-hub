/**
 * Plays every Dungeon Scoundrel floor, the Deep and the daily deck with pretend pupils on the real rules, to check they can be won and
 * how long they take. Run it after changing shared/scoundrel/config.ts or rules.ts:
 *   node scripts/scoundrel-sim.mjs [goes each, 60] [floors or modes: only that half]
 */
import { createServer } from 'vite';

const goes = Number(process.argv[2]) || 60;
const only = process.argv[3];
const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const rules = await vite.ssrLoadModule('/shared/scoundrel/rules.ts');
const bot = await vite.ssrLoadModule('/shared/scoundrel/bot.ts');
const { RULES, FLOORS, HEROES, HIDEOUT, hideoutCost } = await vite.ssrLoadModule('/shared/scoundrel/config.ts');

const NONE = HIDEOUT.map(() => 0);
const seeded = (n) => () => ((n = (n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
/** Three pupils: a beginner, a thinker who gets half the maths right, a sharp one. */
const PUPILS = [{ name: 'beginner', maths: 0.5 }, { name: 'thinker', maths: 0.6 }, { name: 'sharp', maths: 0.95 }];

function play(setup, pupil) {
  const random = seeded(setup.seed + 11);
  const maths = () => random() < pupil.maths;
  const s = rules.begin(setup);
  const moves = [];
  while (s.phase !== 'won' && s.phase !== 'lost') {
    const m = pupil.name === 'beginner' ? bot.beginner(s, random, maths) : bot.suggest(s, maths, pupil.name === 'sharp' ? 6 : 3);
    rules.apply(s, m);
    moves.push(m);
    if (setup.mode === 'deep' && moves.length > 2500) break;
  }
  const again = rules.replay(setup, moves);
  if (!again || again.phase !== s.phase || again.hearts !== s.hearts) throw new Error('did not play out the same again');
  return { won: s.phase === 'won', moves: moves.length, rooms: s.cleared, loot: rules.lootOf(s), stars: rules.starsOf(s), score: rules.scoreOf(s), best: s.best, wind: s.wind, text: moves.join(' ').length };
}
const mean = (l, f) => l.reduce((n, x) => n + f(x), 0) / l.length;
const pc = (l, f) => `${Math.round(100 * mean(l, (x) => (f(x) ? 1 : 0)))}%`.padStart(5);

/** What a pupil has by each floor: the newest hero, and the hideout bought with the coins so far (cheapest first). */
let coins = 0;
let home = NONE.slice();
console.log('floor  beginner  thinker  sharp   3 stars  second wind  moves  loot  hero, hideout');
if (only !== 'modes') FLOORS.forEach((_, f) => {
  const floor = f + 1;
  const hero = HEROES.reduce((b, h, i) => (h.after < floor ? i : b), 0);
  const all = PUPILS.map((p) => Array.from({ length: goes }, (_, i) => play({ rules: RULES, mode: 'floor', floor, seed: i * 7919 + floor, hero, home: home.slice() }, p)));
  const [b, t, s] = all;
  console.log(String(floor).padStart(4), '  ', pc(b, (x) => x.won), '   ', pc(t, (x) => x.won), ' ', pc(s, (x) => x.won), '  ', pc(s, (x) => x.stars === 7), '      ', pc(s, (x) => x.wind),
    '    ', mean(t, (x) => x.moves).toFixed(0).padStart(3), '  ', mean(t, (x) => x.loot).toFixed(0).padStart(3), '  ', HEROES[hero].name, home.join(''));
  coins += 1.6 * mean(t, (x) => x.loot);
  for (;;) {
    const next = home.map((n, i) => ({ i, cost: n < HIDEOUT[i].most ? hideoutCost(i, n) : Infinity })).sort((x, y) => x.cost - y.cost)[0];
    if (next.cost > coins) break;
    coins -= next.cost;
    home[next.i]++;
  }
});
if (only !== 'floors') for (const [mode, hero] of [['deep', 0], ['deep', 1], ['daily', 0]]) {
  for (const p of PUPILS) {
    const l = Array.from({ length: goes }, (_, i) => play({ rules: RULES, mode, floor: 0, seed: i * 104729 + 5, hero, home: NONE }, p));
    const by = (f) => l.map(f).sort((x, y) => x - y);
    const rooms = by((x) => x.rooms);
    console.log(mode, HEROES[hero].name, p.name, 'won', pc(l, (x) => x.won), 'rooms middle', rooms[goes >> 1], 'best', rooms[goes - 1], 'score middle', by((x) => x.score)[goes >> 1], 'best', by((x) => x.score)[goes - 1],
      'longest streak', by((x) => x.best)[goes - 1], 'most letters', by((x) => x.text)[goes - 1]);
  }
}
await vite.close();
