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
  /** Best run in each mansion, by mansion id (1..20, see PLAY_ORDER in levels.ts). */
  best: Record<string, Best>;
  /** Night heists escaped (the next is nights + 1). */
  nights: number;
  looks: string[];
  wear: string | null;
  /** Every escape, mansions and nights. */
  escapes: number;
  /**
   * How far the cat may go: levels 1 to 20 are the mansions, 21 on are the night heists (21 is night 1). One new level
   * opens a day (James, 18 Dec 2026): escaping the newest open level opens the next, unless one already opened today.
   */
  open: number;
  /** The New Zealand date ('YYYY-MM-DD') the last level opened, '' for never. */
  openedOn: string;
  /**
   * Which diamond rate the save was made at: 2 = one diamond a piece of loot (30 Dec 2026 NZ on). A save without it was
   * made at ten a piece, so its diamonds are divided by ten once when read (hats already bought are kept).
   */
  rate: 2;
}

export const freshStash = (): Stash => ({ v: 1, diamonds: 0, best: {}, nights: 0, looks: [], wear: null, escapes: 0, open: 1, openedOn: '', rate: 2 });

/** The Wardrobe: a painted hat each (src/games/klepto/art/looks/<id>.webp), price in diamonds (1,600 for all ten). */
export const LOOKS: readonly { id: string; name: string; price: number; emoji: string }[] = [
  { id: 'beanie', name: 'Red beanie', price: 20, emoji: '🧶' },
  { id: 'party', name: 'Party hat', price: 40, emoji: '🥳' },
  { id: 'beret', name: 'Painter’s beret', price: 60, emoji: '🎨' },
  { id: 'flowers', name: 'Flower crown', price: 90, emoji: '🌼' },
  { id: 'pirate', name: 'Pirate hat', price: 120, emoji: '🏴‍☠️' },
  { id: 'tophat', name: 'Top hat', price: 160, emoji: '🎩' },
  { id: 'wizard', name: 'Wizard hat', price: 200, emoji: '🧙' },
  { id: 'viking', name: 'Viking helmet', price: 250, emoji: '⚔️' },
  { id: 'crown', name: 'Gold crown', price: 300, emoji: '👑' },
  { id: 'santa', name: 'Santa hat', price: 360, emoji: '🎅' },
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
      diamonds: raw.rate === 2 ? int(raw.diamonds, 10_000_000) : Math.ceil(int(raw.diamonds, 10_000_000) / 10),
      best,
      nights: int(raw.nights, 100_000),
      looks,
      wear: typeof raw.wear === 'string' && looks.includes(raw.wear) ? raw.wear : null,
      escapes: int(raw.escapes, 10_000_000),
      // Saves from before the daily rule keep what they had opened: every mansion escaped, and any night heists.
      open: typeof raw.open === 'number' ? Math.max(1, int(raw.open, 100_000)) : Math.max(1, Math.min(MANSIONS.length, 1 + Object.values(best).filter((b) => b.stars > 0).length), int(raw.nights, 100_000) > 0 ? MANSIONS.length + int(raw.nights, 100_000) + 1 : 0),
      openedOn: typeof raw.openedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.openedOn) ? raw.openedOn : '',
      rate: 2,
    };
  } catch {
    return freshStash();
  }
}

export const writeStash = (s: Stash): string => JSON.stringify(s);

/** Today's New Zealand date ('YYYY-MM-DD'): a new level may open once each NZ day. */
export function nzToday(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find((x) => x.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** Mansions open to play (1 to 20). */
export const mansionsOpen = (s: Stash): number => Math.min(MANSIONS.length, s.open);

/** Night heists open once mansion 20 is escaped (and a day has turned). */
export const nightsOpen = (s: Stash): boolean => s.open > MANSIONS.length;

/** The newest night heist open (1 on); replayable until the next one opens. */
export const nightOpen = (s: Stash): number => Math.max(1, s.open - MANSIONS.length);

/** The level number of a mansion or a night heist. */
export const levelOf = (w: { kind: 'mansion' | 'night'; n: number }): number => (w.kind === 'mansion' ? w.n : MANSIONS.length + w.n);

/** After escaping a level: opens the next if this was the newest and none opened today; `tomorrow` when it must wait. */
export function afterEscape(s: Stash, level: number, today: string): { stash: Stash; tomorrow: boolean } {
  if (level !== s.open) return { stash: s, tomorrow: false };
  if (s.openedOn === today) return { stash: s, tomorrow: true };
  return { stash: { ...s, open: s.open + 1, openedOn: today }, tomorrow: false };
}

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
