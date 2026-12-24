/**
 * Garden visitors (24 Dec 2026): one new friend moves in for the first whole round of each day, in this order, seven to a
 * garden. Only the count is saved (shared/subitising/saved.ts), so never change the order; add new ones at the end.
 */
export interface Visitor {
  id: string;
  name: string;
  /** Drawn until the painting is there. */
  emoji: string;
  /** Up in the air (bees, birds, bats) or down on the grass. */
  flies?: boolean;
}

export const VISITORS: readonly Visitor[] = [
  { id: 'bee', name: 'Bumblebee', emoji: '🐝', flies: true },
  { id: 'snail', name: 'Snail', emoji: '🐌' },
  { id: 'butterfly', name: 'Monarch butterfly', emoji: '🦋', flies: true },
  { id: 'hedgehog', name: 'Hedgehog', emoji: '🦔' },
  { id: 'caterpillar', name: 'Caterpillar', emoji: '🐛' },
  { id: 'fantail', name: 'Fantail', emoji: '🐦', flies: true },
  { id: 'rabbit', name: 'Rabbit', emoji: '🐇' },
  { id: 'duckling', name: 'Duckling', emoji: '🐥' },
  { id: 'dragonfly', name: 'Dragonfly', emoji: '🪰', flies: true },
  { id: 'frog', name: 'Frog', emoji: '🐸' },
  { id: 'turtle', name: 'Turtle', emoji: '🐢' },
  { id: 'pukeko', name: 'Pūkeko', emoji: '🐓' },
  { id: 'gecko', name: 'Green gecko', emoji: '🦎' },
  { id: 'heron', name: 'White heron', emoji: '🦢' },
  { id: 'mouse', name: 'Mouse', emoji: '🐭' },
  { id: 'firefly', name: 'Firefly', emoji: '✨', flies: true },
  { id: 'kiwi', name: 'Kiwi', emoji: '🥝' },
  { id: 'moth', name: 'Moon moth', emoji: '🦋', flies: true },
  { id: 'owl', name: 'Ruru', emoji: '🦉', flies: true },
  { id: 'bat', name: 'Little bat', emoji: '🦇', flies: true },
  { id: 'moon-dragon', name: 'Moon dragon', emoji: '🐉' },
];

export const visitorsIn = (garden: number, visits: number): Visitor[] => VISITORS.slice(0, visits).slice((garden - 1) * 7, garden * 7);
