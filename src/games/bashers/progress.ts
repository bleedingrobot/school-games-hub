/**
 * The game's own save, kept for the pupil by the server as { text } (shared/bashers/server.ts). It decides nothing that
 * counts for points or achievements. Anything odd in it is dropped, never trusted.
 */
import { HERO_DAYS } from '../../../shared/bashers/config';
import { COLOUR_PRICES, HERO_IDS, type HeroId } from './engine/heroes';
import { LEVELS, type Stars } from './engine/levels';

export interface Progress {
  stars: Stars;
  coins: number;
  /** Heroes on the team (Rocket and Woolly from the start). */
  heroes: HeroId[];
  hero: HeroId;
  /** Colours bought, and the one worn, by hero. */
  colours: Partial<Record<HeroId, number[]>>;
  wear: Partial<Record<HeroId, number>>;
  /** Losses in a row, by fight: foes ease off a little each time. */
  losses: Record<string, number>;
}
export const FREE_HEROES: readonly HeroId[] = ['kiwi', 'woolly'];
export const fresh = (): Progress => ({ stars: {}, coins: 0, heroes: [...FREE_HEROES], hero: 'kiwi', colours: {}, wear: {}, losses: {} });

const isHero = (v: unknown): v is HeroId => typeof v === 'string' && (HERO_IDS as string[]).includes(v);
const whole = (v: unknown, max: number) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0);

export function readProgress(text: unknown): Progress {
  const p = fresh();
  if (typeof text !== 'string') return p;
  try {
    const raw = JSON.parse(text) as Partial<Progress> | null;
    if (!raw || typeof raw !== 'object') return p;
    for (const l of LEVELS) {
      const s = whole(raw.stars?.[l.id], 3);
      if (s) p.stars[l.id] = s;
      const n = whole(raw.losses?.[l.id], 9);
      if (n) p.losses[l.id] = n;
    }
    p.coins = whole(raw.coins, 99_999);
    p.heroes = HERO_IDS.filter((h) => FREE_HEROES.includes(h) || (Array.isArray(raw.heroes) && raw.heroes.includes(h)));
    if (isHero(raw.hero) && p.heroes.includes(raw.hero)) p.hero = raw.hero;
    for (const h of HERO_IDS) {
      const got = raw.colours?.[h];
      if (Array.isArray(got)) p.colours[h] = [1, 2, 3].filter((c) => got.includes(c));
      const worn = whole(raw.wear?.[h], COLOUR_PRICES.length - 1);
      if (worn && p.colours[h]?.includes(worn)) p.wear[h] = worn;
    }
  } catch {
    return fresh();
  }
  return p;
}

export const colourOf = (p: Progress, h: HeroId) => p.wear[h] ?? 0;
export const totalStars = (p: Progress) => Object.values(p.stars).reduce((a, b) => a + b, 0);
/** Maths days still to go before a locked hero can be won. */
export const heroDaysToGo = (h: HeroId, days: number) => Math.max(0, (HERO_DAYS as Partial<Record<HeroId, number>>)[h] ?? 0) - days;
/** The next fight to play: the first open one not won yet, else the last. */
export const nextLevel = (p: Progress) => LEVELS.find((l) => !p.stars[l.id]) ?? LEVELS[LEVELS.length - 1];
