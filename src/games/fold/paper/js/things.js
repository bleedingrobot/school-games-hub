/** Fold's numbers and names outside the rooms: origami friends, papers, paperclips and Paper Chase. */
export const hopTime = 20;
/** Paper Chase opens after this room. */
export const RUN_AFTER = 4;
export const INK = { start: 50, most: 75, door: 13, doorLeast: 6, doorDrop: 0.5, star: 5, refill: 30 };

/** Tuck is free; the others each need one right answer, after a room. a: main colour, b: shaded side, c: light side, d: tummy. */
export const FRIENDS = [
  { id: 'fox', name: 'Tuck', a: '#f0762a', b: '#c9541a', c: '#ff9548', d: '#fffdf5' },
  { id: 'frog', name: 'Hopper', after: 2, a: '#4fb052', b: '#2f7f3a', c: '#7fd36a', d: '#eaffc9' },
  { id: 'cat', name: 'Inky', after: 6, a: '#6a5fb8', b: '#473d8c', c: '#8f84dc', d: '#f3eaff' },
  { id: 'penguin', name: 'Pleat', after: 10, a: '#2f6f9f', b: '#1f4a70', c: '#4f97c9', d: '#ffffff' },
  { id: 'rabbit', name: 'Flip', after: 16, a: '#f2a7bd', b: '#cf7892', c: '#ffcbd9', d: '#ffffff' },
  { id: 'owl', name: 'Quill', after: 22, a: '#a9754a', b: '#7a4f2d', c: '#cf9a68', d: '#ffeccd' },
  { id: 'dragon', name: 'Scorch', after: 30, a: '#d8433f', b: '#98262a', c: '#ff7a5c', d: '#ffd23f' },
];

/** What the back of the paper looks like. The first keeps each book's own colour. */
export const PAPERS = [
  { id: 'own', name: 'Plain back', cost: 0 },
  { id: 'dots', name: 'Dotty', cost: 60, back: '#ffb3c7', mark: '#ff86a6', ink: '#8c1f48' },
  { id: 'stripes', name: 'Stripy', cost: 120, back: '#a8e0c0', mark: '#7fcaa2', ink: '#1a5f45' },
  { id: 'waves', name: 'Waves', cost: 200, back: '#9fd4f5', mark: '#6fb6e6', ink: '#1b4a86' },
  { id: 'stars', name: 'Starry', cost: 320, back: '#c9b2f5', mark: '#fff2a8', ink: '#4a2a92' },
  { id: 'gold', name: 'Gold leaf', cost: 500, back: '#f2c33c', mark: '#fff0a0', ink: '#7a4300' },
  { id: 'rainbow', name: 'Rainbow', cost: 700, back: '#ffffff', mark: '', ink: '#33275c' },
];

/** Paperclips for a finished room. */
export const clipsFor = (bits, fresh) => 5 + 5 * [1, 2, 4].filter((b) => bits & b).length + 10 * [1, 2, 4].filter((b) => fresh & b).length;
/** Folds allowed for the third star, from the fewest the solver found. */
export const parOf = (fewest) => Math.max(2, fewest + 1);
