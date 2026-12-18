/**
 * KleptoKitty's own save (the `stash` the server keeps as { text }, docs/KLEPTO-PLAN.md): diamonds, looks bought and worn,
 * the best run in each mansion and how many night heists are done. It decides nothing that counts: points, achievements
 * and quests come only from the server's marked answers. Read with care (an old or odd save becomes a fresh one).
 */
import { LOOT_VALUE } from '../../../../shared/klepto/config';
import { MANSIONS } from './levels';

export interface Best {
  stars: number;
  loot: number;
  seconds: number;
  moves: number;
}

export interface Stash {
  v: 1;
  diamonds: number;
  /** Best run in each of the original mansions, by number (1..7). */
  best: Record<string, Best>;
  /** Night heists escaped (the next is nights + 1). */
  nights: number;
  looks: string[];
  wear: string | null;
  /** Every escape, mansions and nights. */
  escapes: number;
}

export const freshStash = (): Stash => ({ v: 1, diamonds: 0, best: {}, nights: 0, looks: [], wear: null, escapes: 0 });

/** The Wardrobe: a painted hat each (src/games/klepto/art/looks/<id>.webp), price in diamonds. */
export const LOOKS: readonly { id: string; name: string; price: number; emoji: string }[] = [
  { id: 'beanie', name: 'Red beanie', price: 50, emoji: '🧶' },
  { id: 'party', name: 'Party hat', price: 80, emoji: '🥳' },
  { id: 'beret', name: 'Painter’s beret', price: 120, emoji: '🎨' },
  { id: 'flowers', name: 'Flower crown', price: 160, emoji: '🌼' },
  { id: 'pirate', name: 'Pirate hat', price: 200, emoji: '🏴‍☠️' },
  { id: 'tophat', name: 'Top hat', price: 260, emoji: '🎩' },
  { id: 'wizard', name: 'Wizard hat', price: 320, emoji: '🧙' },
  { id: 'viking', name: 'Viking helmet', price: 400, emoji: '⚔️' },
  { id: 'crown', name: 'Gold crown', price: 500, emoji: '👑' },
  { id: 'santa', name: 'Santa hat', price: 600, emoji: '🎅' },
];

const int = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);

export function readStash(text: string | null | undefined): Stash {
  if (!text) return freshStash();
  try {
    const raw = JSON.parse(text) as Partial<Stash>;
    if (!raw || typeof raw !== 'object' || raw.v !== 1) return freshStash();
    const best: Record<string, Best> = {};
    for (let n = 1; n <= MANSIONS.length; n++) {
      const b = (raw.best as Record<string, Partial<Best>> | undefined)?.[String(n)];
      if (b && typeof b === 'object') best[String(n)] = { stars: int(b.stars, 3), loot: int(b.loot, 999), seconds: int(b.seconds, 9999), moves: int(b.moves, 9999) };
    }
    const ids = new Set(LOOKS.map((l) => l.id));
    const looks = Array.isArray(raw.looks) ? [...new Set(raw.looks.filter((l): l is string => typeof l === 'string' && ids.has(l)))] : [];
    return {
      v: 1,
      diamonds: int(raw.diamonds, 10_000_000),
      best,
      nights: int(raw.nights, 100_000),
      looks,
      wear: typeof raw.wear === 'string' && looks.includes(raw.wear) ? raw.wear : null,
      escapes: int(raw.escapes, 10_000_000),
    };
  } catch {
    return freshStash();
  }
}

export const writeStash = (s: Stash): string => JSON.stringify(s);

/** Mansions open to play: the first, and each after one escaped from. */
export const mansionsOpen = (s: Stash): number => Math.min(MANSIONS.length, 1 + Object.keys(s.best).filter((k) => s.best[k].stars > 0).length);

/** Night heists open once the seventh mansion is escaped. */
export const nightsOpen = (s: Stash): boolean => (s.best[String(MANSIONS.length)]?.stars ?? 0) > 0;

/** Stars for a run: 1 for escaping, 1 for every piece of loot, 1 for escaping within 20 seconds. */
export function starsFor(r: { loot: number; levelLoot: number; seconds: number }): number {
  return 1 + (r.loot >= r.levelLoot ? 1 : 0) + (r.seconds <= 20 ? 1 : 0);
}

export const diamondsFor = (loot: number, multiplier = 1) => loot * LOOT_VALUE * multiplier;

/** Keeps the better of two runs, field by field (stars and loot up, time and moves down). */
export function better(a: Best | undefined, b: Best): Best {
  if (!a) return b;
  return { stars: Math.max(a.stars, b.stars), loot: Math.max(a.loot, b.loot), seconds: Math.min(a.seconds, b.seconds), moves: Math.min(a.moves, b.moves) };
}
