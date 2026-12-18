/**
 * Paper Boat's own save (the `stash`, kept by the server as { text } and deciding nothing that counts): lanterns (from
 * voyages) and pearls (from Storm runs) to spend, the voyages open and their best goes, the best Storm score and the Boat
 * Shed's boats, flags and wakes. Plus the looks themselves: the paper a boat is folded
 * from, drawn in code by river.ts (colours, a pattern, a flag) with a painted picture in the shed.
 */

import { LEVELS, STAR_LANTERNS } from './levels';

const LEVEL_COUNT = LEVELS.length;

export type Rgb = readonly [number, number, number];

export interface Look {
  id: string;
  name: string;
  /** Lanterns. */
  price: number;
  /** Stand-in for the shed picture until it is painted. */
  emoji: string;
  /** The boat's outside, inside, left and right folds (the original's paper: 238 228 208 / 196 184 160 / 255 251 240 / 214 203 180). */
  hull: Rgb;
  inner: Rgb;
  left: Rgb;
  right: Rgb;
  pattern: 'lines' | 'stripes' | 'dots' | 'dash' | 'stars' | 'shine' | 'scales' | null;
  ink: string;
  flag: string | null;
  stripes?: readonly string[];
}

/** Lighter and darker shades of one paper colour, for the folds. */
const shades = (c: Rgb): Pick<Look, 'hull' | 'inner' | 'left' | 'right'> => {
  const k = (f: number): Rgb => [Math.min(255, Math.round(c[0] * f)), Math.min(255, Math.round(c[1] * f)), Math.min(255, Math.round(c[2] * f))];
  return { hull: c, inner: k(0.82), left: k(1.08), right: k(0.9) };
};

export const LOOKS: readonly Look[] = [
  { id: 'newspaper', name: 'Newspaper', price: 25, emoji: '📰', ...shades([214, 212, 204]), pattern: 'lines', ink: 'rgba(40,40,45,.55)', flag: null },
  { id: 'sky', name: 'Sky blue', price: 40, emoji: '💙', ...shades([150, 200, 245]), pattern: null, ink: 'rgba(30,60,110,.5)', flag: '#ffffff' },
  { id: 'leaf', name: 'Leaf green', price: 55, emoji: '🍃', ...shades([140, 205, 120]), pattern: null, ink: 'rgba(30,80,30,.5)', flag: '#ffe066' },
  { id: 'sunset', name: 'Sunset', price: 80, emoji: '🌅', ...shades([255, 160, 110]), pattern: 'stripes', ink: 'rgba(120,40,30,.5)', flag: '#ffe066', stripes: ['#ff7a59', '#ffb14a', '#ff5f8f'] },
  { id: 'dots', name: 'Polka dots', price: 110, emoji: '🩷', ...shades([255, 150, 200]), pattern: 'dots', ink: 'rgba(255,255,255,.85)', flag: '#ffffff' },
  { id: 'rainbow', name: 'Rainbow', price: 160, emoji: '🌈', ...shades([245, 245, 245]), pattern: 'stripes', ink: 'rgba(60,60,60,.45)', flag: '#ff4d6d', stripes: ['#ff4d4d', '#ff9f1c', '#ffe14d', '#4dd06a', '#4da3ff', '#9b5de5'] },
  { id: 'map', name: 'Treasure map', price: 210, emoji: '🗺️', ...shades([232, 205, 150]), pattern: 'dash', ink: 'rgba(190,40,30,.85)', flag: '#8b5a2b' },
  { id: 'dragon', name: 'Dragon scales', price: 270, emoji: '🐉', ...shades([90, 175, 120]), pattern: 'scales', ink: 'rgba(20,70,40,.7)', flag: '#ff6b3d' },
  { id: 'stars', name: 'Starry night', price: 350, emoji: '🌟', ...shades([60, 70, 140]), pattern: 'stars', ink: 'rgba(255,230,120,.95)', flag: '#ffe066' },
  { id: 'gold', name: 'Gold foil', price: 480, emoji: '👑', ...shades([240, 196, 80]), pattern: 'shine', ink: 'rgba(120,80,10,.6)', flag: '#d62839' },
];

/** A flag for the boat's mast, bought with pearls from Storm runs (drawn by river.ts). */
export interface Flag {
  id: string;
  name: string;
  /** Pearls. */
  price: number;
  style: 'solid' | 'split' | 'stripes' | 'check' | 'bolt' | 'star';
  colours: readonly string[];
}

export const FLAGS: readonly Flag[] = [
  { id: 'cherry', name: 'Cherry red', price: 60, style: 'solid', colours: ['#e63946'] },
  { id: 'split', name: 'Sea and sand', price: 100, style: 'split', colours: ['#2a9df4', '#ffd166'] },
  { id: 'candy', name: 'Candy stripes', price: 150, style: 'stripes', colours: ['#ff6fa8', '#ffffff', '#7bdff2'] },
  { id: 'check', name: 'Finish flag', price: 220, style: 'check', colours: ['#111111', '#ffffff'] },
  { id: 'bolt', name: 'Lightning', price: 300, style: 'bolt', colours: ['#3a0ca3', '#ffd60a'] },
  { id: 'star', name: 'Lucky star', price: 400, style: 'star', colours: ['#0b3d91', '#ffe066'] },
];

/** A trail behind the boat, bought with pearls from Storm runs (the foam river.ts draws). */
export interface Wake {
  id: string;
  name: string;
  /** Pearls. */
  price: number;
  /** One colour, or several taken in turn ('rainbow' style). */
  colours: readonly [number, number, number][];
  glow: boolean;
}

export const WAKES: readonly Wake[] = [
  { id: 'bubbles', name: 'Bubbles', price: 80, colours: [[150, 220, 255]], glow: false },
  { id: 'minty', name: 'Mint fizz', price: 130, colours: [[140, 255, 190]], glow: true },
  { id: 'candy', name: 'Candy floss', price: 200, colours: [[255, 140, 210], [190, 150, 255]], glow: true },
  { id: 'fire', name: 'Fire trail', price: 280, colours: [[255, 120, 40], [255, 210, 70]], glow: true },
  { id: 'gold', name: 'Gold sparkle', price: 380, colours: [[255, 215, 90]], glow: true },
  { id: 'rainbow', name: 'Rainbow', price: 500, colours: [[255, 80, 80], [255, 170, 50], [255, 235, 80], [90, 220, 110], [80, 160, 255], [170, 110, 240]], glow: true },
];

/** The best go at one voyage. */
export interface Best {
  stars: number;
  /** Lanterns at the harbour (caught + lock gates), the most so far: only lanterns past this are added again. */
  lanterns: number;
}

export interface Stash {
  /** Lanterns to spend in the Boat Shed (boats). Voyages earn them. */
  lanterns: number;
  /** Pearls to spend on flags and wakes. Storm runs earn them. */
  pearls: number;
  /** The best Storm run score. */
  best: number;
  sails: number;
  /** Seconds of the longest sail. */
  longest: number;
  looks: string[];
  wear: string | null;
  flags: string[];
  flag: string | null;
  wakes: string[];
  wake: string | null;
  /** Best go at each voyage, by its number. */
  voyages: Record<string, Best>;
  /** Voyages open (1 to 15): one more opens a NZ day once the newest is reached. */
  open: number;
  /** The NZ day the newest voyage opened (YYYY-MM-DD), '' before any. */
  openedOn: string;
}

const fresh = (): Stash => ({
  lanterns: 0, pearls: 0, best: 0, sails: 0, longest: 0, looks: [], wear: null, flags: [], flag: null, wakes: [], wake: null, voyages: {}, open: 1, openedOn: '',
});
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const ids = (v: unknown, known: readonly { id: string }[]) => {
  const ok = new Set(known.map((k) => k.id));
  return Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok.has(x)))] : [];
};
const worn = (v: unknown, have: string[]) => (typeof v === 'string' && have.includes(v) ? v : null);

export function readStash(text: string | null): Stash {
  if (!text) return fresh();
  try {
    const v = JSON.parse(text) as Partial<Record<keyof Stash, unknown>>;
    const looks = ids(v.looks, LOOKS);
    const flags = ids(v.flags, FLAGS);
    const wakes = ids(v.wakes, WAKES);
    const voyages: Record<string, Best> = {};
    if (v.voyages && typeof v.voyages === 'object') {
      for (const [k, b] of Object.entries(v.voyages as Record<string, unknown>)) {
        const n = Number(k);
        if (!Number.isInteger(n) || n < 1 || n > LEVEL_COUNT || !b || typeof b !== 'object') continue;
        const bb = b as Record<string, unknown>;
        voyages[k] = { stars: Math.min(3, count(bb.stars)), lanterns: count(bb.lanterns) };
      }
    }
    return {
      lanterns: count(v.lanterns), pearls: count(v.pearls), best: count(v.best), sails: count(v.sails), longest: count(v.longest),
      looks, wear: worn(v.wear, looks), flags, flag: worn(v.flag, flags), wakes, wake: worn(v.wake, wakes), voyages,
      open: Math.min(LEVEL_COUNT, Math.max(1, count(v.open))),
      openedOn: typeof v.openedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.openedOn) ? v.openedOn : '',
    };
  } catch {
    return fresh();
  }
}

export const writeStash = (s: Stash): string => JSON.stringify(s);

/** The stash after a Storm run: its pearls added, the best score and longest sail kept. */
export function afterStorm(s: Stash, sail: { score: number; lanterns: number; seconds: number }): Stash {
  return { ...s, pearls: s.pearls + sail.lanterns, best: Math.max(s.best, sail.score), sails: s.sails + 1, longest: Math.max(s.longest, sail.seconds) };
}

/** What reaching a voyage's harbour pays: lanterns past the best so far, and STAR_LANTERNS for each new star. */
export function voyagePay(s: Stash, n: number, run: { stars: number; lanterns: number }): { pay: number; newStars: number } {
  const was = s.voyages[String(n)];
  const newStars = Math.max(0, run.stars - (was?.stars ?? 0));
  return { pay: Math.max(0, run.lanterns - (was?.lanterns ?? 0)) + newStars * STAR_LANTERNS, newStars };
}

/**
 * The stash after reaching a voyage's harbour: the pay added, the best kept, and the next voyage opened if this was the
 * newest and none opened today (`tomorrow` when it has to wait for the next NZ day).
 */
export function afterVoyage(s: Stash, n: number, run: { stars: number; lanterns: number; seconds: number }, today: string): { stash: Stash; pay: number; newStars: number; opened: boolean; tomorrow: boolean } {
  const { pay, newStars } = voyagePay(s, n, run);
  const was = s.voyages[String(n)];
  const best: Best = { stars: Math.max(was?.stars ?? 0, run.stars), lanterns: Math.max(was?.lanterns ?? 0, run.lanterns) };
  let next: Stash = { ...s, lanterns: s.lanterns + pay, sails: s.sails + 1, longest: Math.max(s.longest, run.seconds), voyages: { ...s.voyages, [String(n)]: best } };
  let opened = false;
  let tomorrow = false;
  if (n === s.open && n < LEVEL_COUNT) {
    if (s.openedOn === today) tomorrow = true;
    else {
      next = { ...next, open: s.open + 1, openedOn: today };
      opened = true;
    }
  }
  return { stash: next, pay, newStars, opened, tomorrow };
}

/** Today in New Zealand, YYYY-MM-DD (a new voyage opens once a NZ day). */
export function nzToday(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find((x) => x.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
