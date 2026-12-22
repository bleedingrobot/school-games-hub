/**
 * Plays every Sky Bashers adventure fight through with a bot in the pupil's place, and prints how often each skill of
 * player wins (docs/BASHERS-PLAN.md "Playing it through"). Run: npx vite-node scripts/bashers-sim.ts [games a fight] [first level] [last level]
 */
import { Bot } from '../src/games/bashers/engine/bot';
import { LEVELS, setupFor } from '../src/games/bashers/engine/levels';
import { Fight, STEP, seeded } from '../src/games/bashers/engine/sim';
import { HERO_IDS, type HeroId } from '../src/games/bashers/engine/heroes';

export function play(level: (typeof LEVELS)[number], hero: HeroId, skill: number, seed: number, losses = 0) {
  const fight = new Fight(setupFor(level, hero, 0, losses, seed));
  const bots = fight.fighters.map((f) => new Bot(fight, f.id, f.human >= 0 ? skill : f.skill, seeded(seed * 31 + f.id)));
  while (!fight.result) {
    fight.fighters.forEach((f, i) => { f.input = bots[i].next(STEP); });
    fight.step();
    fight.events.length = 0;
  }
  return fight.result;
}

const n = Number(process.argv[2] ?? 24);
const skills = [0.2, 0.4, 0.6];
/** Losses in a row before each go (a pupil who has lost four times gets easier foes). */
const losses = Number(process.env.LOSSES ?? 0);
console.log('fight        mode     ' + skills.map((s) => `skill ${s}: win% stars secs`).join(' | '));
for (const level of LEVELS.slice(Number(process.argv[3] ?? 0), Number(process.argv[4] ?? LEVELS.length))) {
  const cells = skills.map((s) => {
    const rs = Array.from({ length: n }, (_, i) => play(level, i % 2 ? 'kiwi' : 'woolly', s, i + 1, losses));
    const avg = (f: (r: (typeof rs)[number]) => number) => rs.reduce((a, r) => a + f(r), 0) / n;
    return `${String(Math.round(avg((r) => (r.win ? 100 : 0)))).padStart(4)} ${avg((r) => r.stars).toFixed(1)} ${String(Math.round(avg((r) => r.seconds))).padStart(3)}`;
  });
  console.log(`${level.id.padEnd(12)} ${level.mode.padEnd(8)} ${cells.join(' | ')}`);
}
// Every hero against the same middle fight, to keep them fair.
if (!process.argv[3]) console.log(HERO_IDS.map((h) => `${h} ${Math.round((100 * Array.from({ length: n * 2 }, (_, i) => play(LEVELS[10], h, 0.4, i + 100)).filter((r) => r.win).length) / (n * 2))}%`).join('  '));
