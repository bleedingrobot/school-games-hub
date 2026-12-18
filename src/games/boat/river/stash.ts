/**
 * Paper Boat's own save (the `stash`, kept by the server as { text } and deciding nothing that counts): lanterns to
 * spend, the best score, sails finished and the Boat Shed's looks. Plus the looks themselves: the paper a boat is folded
 * from, drawn in code by river.ts (colours, a pattern, a flag) with a painted picture in the shed.
 */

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
  { id: 'newspaper', name: 'Newspaper', price: 15, emoji: '📰', ...shades([214, 212, 204]), pattern: 'lines', ink: 'rgba(40,40,45,.55)', flag: null },
  { id: 'sky', name: 'Sky blue', price: 25, emoji: '💙', ...shades([150, 200, 245]), pattern: null, ink: 'rgba(30,60,110,.5)', flag: '#ffffff' },
  { id: 'leaf', name: 'Leaf green', price: 35, emoji: '🍃', ...shades([140, 205, 120]), pattern: null, ink: 'rgba(30,80,30,.5)', flag: '#ffe066' },
  { id: 'sunset', name: 'Sunset', price: 50, emoji: '🌅', ...shades([255, 160, 110]), pattern: 'stripes', ink: 'rgba(120,40,30,.5)', flag: '#ffe066', stripes: ['#ff7a59', '#ffb14a', '#ff5f8f'] },
  { id: 'dots', name: 'Polka dots', price: 70, emoji: '🩷', ...shades([255, 150, 200]), pattern: 'dots', ink: 'rgba(255,255,255,.85)', flag: '#ffffff' },
  { id: 'rainbow', name: 'Rainbow', price: 100, emoji: '🌈', ...shades([245, 245, 245]), pattern: 'stripes', ink: 'rgba(60,60,60,.45)', flag: '#ff4d6d', stripes: ['#ff4d4d', '#ff9f1c', '#ffe14d', '#4dd06a', '#4da3ff', '#9b5de5'] },
  { id: 'map', name: 'Treasure map', price: 130, emoji: '🗺️', ...shades([232, 205, 150]), pattern: 'dash', ink: 'rgba(190,40,30,.85)', flag: '#8b5a2b' },
  { id: 'dragon', name: 'Dragon scales', price: 170, emoji: '🐉', ...shades([90, 175, 120]), pattern: 'scales', ink: 'rgba(20,70,40,.7)', flag: '#ff6b3d' },
  { id: 'stars', name: 'Starry night', price: 220, emoji: '🌟', ...shades([60, 70, 140]), pattern: 'stars', ink: 'rgba(255,230,120,.95)', flag: '#ffe066' },
  { id: 'gold', name: 'Gold foil', price: 300, emoji: '👑', ...shades([240, 196, 80]), pattern: 'shine', ink: 'rgba(120,80,10,.6)', flag: '#d62839' },
];

export interface Stash {
  /** Lanterns to spend in the Boat Shed. */
  lanterns: number;
  best: number;
  sails: number;
  /** Seconds of the longest sail. */
  longest: number;
  looks: string[];
  wear: string | null;
}

const fresh = (): Stash => ({ lanterns: 0, best: 0, sails: 0, longest: 0, looks: [], wear: null });
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

export function readStash(text: string | null): Stash {
  if (!text) return fresh();
  try {
    const v = JSON.parse(text) as Partial<Stash>;
    const known = new Set(LOOKS.map((l) => l.id));
    const looks = Array.isArray(v.looks) ? [...new Set(v.looks.filter((x): x is string => typeof x === 'string' && known.has(x)))] : [];
    return {
      lanterns: count(v.lanterns), best: count(v.best), sails: count(v.sails), longest: count(v.longest), looks,
      wear: typeof v.wear === 'string' && looks.includes(v.wear) ? v.wear : null,
    };
  } catch {
    return fresh();
  }
}

export const writeStash = (s: Stash): string => JSON.stringify(s);

/** The stash after a sail: its lanterns added, the best score and longest sail kept. */
export function afterSail(s: Stash, sail: { score: number; lanterns: number; seconds: number }): Stash {
  return { ...s, lanterns: s.lanterns + sail.lanterns, best: Math.max(s.best, sail.score), sails: s.sails + 1, longest: Math.max(s.longest, sail.seconds) };
}
