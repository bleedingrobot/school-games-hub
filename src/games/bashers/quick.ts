/** Quick battle: pick the island, the kind of fight, how many rivals and how clever they are; one player, or two on one computer. */
import { HERO_IDS, type HeroId } from './engine/heroes';
import type { WorldId } from './engine/arenas';
import { seeded, type FighterSetup, type FightSetup } from './engine/sim';

export type QuickMode = 'stand' | 'rush' | 'team';
export const QUICK_MODES: readonly QuickMode[] = ['stand', 'rush', 'team'];
export const SKILLS = [{ name: 'Easy', skill: 0.08 }, { name: 'Medium', skill: 0.28 }, { name: 'Hard', skill: 0.5 }, { name: 'Super', skill: 0.8 }] as const;
export const MAX_RIVALS = 7;

export interface Quick { arena: WorldId; mode: QuickMode; rivals: number; skill: number; players: 1 | 2; second: HeroId }
export const QUICK_START: Quick = { arena: 'meadow', mode: 'stand', rivals: 3, skill: 0, players: 1, second: 'woolly' };

export function quickSetup(q: Quick, hero: HeroId, colour: number, secondColour: number, seed: number): FightSetup {
  const rng = seeded(seed);
  const skill = SKILLS[q.skill].skill;
  const pick = (n: number): HeroId[] => {
    // Shuffle the heroes nobody is playing first, then go round again.
    const people = q.players === 2 ? [hero, q.second] : [hero];
    const bag = HERO_IDS.map((h) => ({ h, at: rng() + (people.includes(h) ? 2 : 0) })).sort((a, b) => a.at - b.at).map((b) => b.h);
    return Array.from({ length: n }, (_, i) => bag[i % bag.length]);
  };
  const lives = 3;
  const people: FighterSetup[] = [{ hero, colour, team: 0, lives, human: 0, sturdy: 1.1 }];
  if (q.players === 2) people.push({ hero: q.second, colour: q.second === hero && secondColour === colour ? (colour + 1) % 4 : secondColour, team: q.mode === 'team' ? 0 : 1, lives, human: 1, sturdy: 1.1 });
  const worn = new Map<string, number>(people.map((p) => [p.hero, 1]));
  const bot = (h: HeroId, team: number): FighterSetup => {
    const n = worn.get(h) ?? 0;
    worn.set(h, n + 1);
    return { hero: h, colour: n === 0 ? 0 : ((colour + n) % 4), team, lives, skill };
  };
  const rivals = pick(q.rivals + (q.mode === 'team' ? Math.max(0, q.rivals - q.players) : 0));
  const fighters = [
    ...people,
    ...rivals.slice(0, q.rivals).map((h, i) => bot(h, q.mode === 'team' ? 1 : people.length + i)),
    ...rivals.slice(q.rivals).map((h) => bot(h, 0)),
  ].slice(0, 8);
  return { arena: q.arena, mode: q.mode, seconds: q.mode === 'rush' ? 60 : 120, seed, fighters };
}
/** Most rivals for a kind of fight: eight heroes at most on an island. */
export const mostRivals = (q: Pick<Quick, 'mode' | 'players'>) => (q.mode === 'team' ? 4 : 8 - q.players);
/** Fewest: two players can fight just each other. */
export const fewestRivals = (q: Pick<Quick, 'mode' | 'players'>) => (q.players === 2 && q.mode !== 'team' ? 0 : 1);
