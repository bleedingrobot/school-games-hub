/**
 * Cinderwatch's painted pictures (docs/cinderwatch-art/config.json): the map backdrop and a card per land. Only the addresses
 * are bundled; a missing picture falls back to the land's colours, so the game works before anything is painted.
 */
const FILES = import.meta.glob('./art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (name: string): string | undefined => FILES[`./art/${name}.webp`];

/** Two colours per land, for the card when its picture isn't painted yet. */
export const LAND_COLOURS: Record<string, [string, string]> = {
  ashen: ['#3b3550', '#1a1724'],
  frost: ['#7fa6c9', '#2b3f5c'],
  fen: ['#3f6b45', '#16261b'],
  ember: ['#b4471e', '#3a120a'],
  dunes: ['#d29a55', '#5a3320'],
};
