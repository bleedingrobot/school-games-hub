/** The domino sets: two to start with, the rest won with stars and a right answer. A set changes only how the dominoes look. */
export type Face = 'pips' | 'stars' | 'hearts' | 'paws' | 'flakes' | 'swirls';
export interface DominoSet {
  id: string;
  name: string;
  /** Stars needed before it can be won (0: yours from the start). */
  stars: number;
  /** Colours taken in turn along a row. */
  body: string[];
  ink: string;
  face: Face;
  /** How shiny, 0 to 1 (gold and diamonds). */
  metal?: number;
  glow?: number;
}

const rainbow = ['#ff5d5d', '#ff9f3f', '#ffd93d', '#5fd068', '#4aa8ff', '#9b72ff'];
export const SETS: DominoSet[] = [
  { id: 'rainbow', name: 'Rainbow', stars: 0, body: rainbow, ink: '#ffffff', face: 'pips' },
  { id: 'classic', name: 'Classic', stars: 0, body: ['#f6f1e6', '#f3ecdf'], ink: '#14110e', face: 'pips' },
  { id: 'candy', name: 'Candy', stars: 4, body: ['#ff8fc7', '#ffffff', '#8fe3ff', '#ffffff'], ink: '#d6338a', face: 'swirls' },
  { id: 'ocean', name: 'Ocean', stars: 9, body: ['#0b7fc0', '#17a2d8', '#4fd0e7', '#a6ecf2'], ink: '#ffffff', face: 'swirls' },
  { id: 'forest', name: 'Forest', stars: 15, body: ['#1f7a3d', '#4caf50', '#8bc34a', '#8d5a2b'], ink: '#fff6d8', face: 'paws' },
  { id: 'sunset', name: 'Sunset', stars: 22, body: ['#ff3d6e', '#ff6f4d', '#ffa33d', '#ffd166', '#8c4ad8'], ink: '#fff1d6', face: 'hearts' },
  { id: 'neon', name: 'Neon', stars: 30, body: ['#ff2bd6', '#21f0ff', '#aaff2b', '#ffe92b'], ink: '#1a1033', face: 'stars', glow: 0.55 },
  { id: 'choc', name: 'Chocolate', stars: 38, body: ['#4e2a14', '#7b4522', '#fff0d9'], ink: '#e9b36b', face: 'hearts' },
  { id: 'ice', name: 'Ice', stars: 47, body: ['#dff6ff', '#b8e8ff', '#8fd3ff'], ink: '#2f7fd0', face: 'flakes', metal: 0.15 },
  { id: 'bee', name: 'Bumblebee', stars: 57, body: ['#ffcf1f', '#1d1a16'], ink: '#ffffff', face: 'paws' },
  { id: 'galaxy', name: 'Galaxy', stars: 68, body: ['#2a1a6e', '#5b2aa8', '#0d1b4c', '#b13fd0'], ink: '#ffe9a8', face: 'stars', metal: 0.3 },
  { id: 'gold', name: 'Gold', stars: 80, body: ['#ffc93c', '#ffb300'], ink: '#7a4a00', face: 'stars', metal: 0.85 },
  { id: 'paua', name: 'Pāua', stars: 94, body: ['#0f8a8a', '#3b5bd6', '#7a3fc2', '#19b38a', '#d05fb8'], ink: '#e8fff8', face: 'swirls', metal: 0.6 },
  { id: 'diamond', name: 'Diamond', stars: 110, body: ['#ffffff', '#d9f3ff', '#ffe3f6'], ink: '#46b5e8', face: 'flakes', metal: 0.5, glow: 0.18 },
];
export const setOf = (id: string): DominoSet => SETS.find((s) => s.id === id) ?? SETS[0];
