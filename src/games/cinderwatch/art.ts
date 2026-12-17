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
  moss: ['#5c8a34', '#1e3016'],
  amber: ['#e08a24', '#4a2410'],
  crystal: ['#b8a0e8', '#3a2e5a'],
  glow: ['#3ab0c8', '#0e1e2a'],
  canyon: ['#c0603c', '#4a1e12'],
  glacier: ['#a0d0ff', '#2a4a70'],
  rift: ['#9a50d0', '#1a1028'],
  downs: ['#7ab040', '#2a4a1a'],
  moor: ['#4aa090', '#142420'],
  savanna: ['#e0c060', '#6a4a1e'],
  blossom: ['#ffa8cc', '#5a2a40'],
  storm: ['#8090a8', '#20242e'],
  gloop: ['#a0d030', '#243010'],
  star: ['#7a70e0', '#141030'],
  crown: ['#ffb040', '#4a1408'],
};
