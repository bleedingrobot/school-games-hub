/**
 * Tiny Town's five maps (James, 17 Dec 2026 NZ: "up to 5 different maps, each new one unlocked by doing something in a previous
 * map"). Each map is its own island and town; the bricks are shared across all of them. Map N+1 opens when map N has `goal`
 * pieces in it, and stays open after that (Progress.maps is the highest map open).
 *
 * Exports (keep stable): MapInfo, MAPS, MAP_COUNT, mapInfo, isMapId, unlockedBy, goalText
 */

export interface MapInfo {
  id: number;
  name: string;
  /** Little City's island kind for a fresh island (null: any, the pupil's first island). */
  kind: 'plains' | 'hills' | 'mountain' | 'valley' | 'islands' | null;
  /** Pieces needed in the map before this one to open this one (0 for the first map). */
  goal: number;
  /** One line for the map card. */
  blurb: string;
}

export const MAPS: readonly MapInfo[] = [
  { id: 1, name: 'Home Island', kind: null, goal: 0, blurb: 'Your very first island.' },
  { id: 2, name: 'Rolling Hills', kind: 'hills', goal: 30, blurb: 'Green hills to build up and down.' },
  { id: 3, name: 'River Valley', kind: 'valley', goal: 50, blurb: 'A river runs right across. Bridges!' },
  { id: 4, name: 'Island Chain', kind: 'islands', goal: 80, blurb: 'Lots of little islands in a lagoon.' },
  { id: 5, name: 'Big Mountain', kind: 'mountain', goal: 120, blurb: 'A tall, rocky peak to climb.' },
];

export const MAP_COUNT = MAPS.length;

export const isMapId = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MAP_COUNT;

export const mapInfo = (id: number): MapInfo => MAPS[Math.max(1, Math.min(MAP_COUNT, Math.floor(id))) - 1]!;

/** The map a save of `pieces` on map `id` opens (null if none): the next one, once its goal is reached. */
export function unlockedBy(id: number, pieces: number, openUpTo: number): number | null {
  const next = MAPS[id];
  if (!next || openUpTo >= next.id || id < openUpTo) return null;
  return pieces >= next.goal ? next.id : null;
}

/** "Build 30 pieces on Home Island" for a locked map. */
export const goalText = (id: number): string => {
  const m = mapInfo(id);
  return m.goal ? `Build ${m.goal} pieces on ${mapInfo(id - 1).name} to open it.` : '';
};
