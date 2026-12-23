/** Shadow Shift's numbers and names outside the rooms: paper friends, lamps, moonbeams and Candle Run. */
export const moonTime = 20;
/** Candle Run opens after this room. */
export const RUN_AFTER = 4;
export const CANDLE = { start: 50, most: 75, door: 13, doorLeast: 6, doorDrop: 0.5, star: 5, relight: 30 };

/** Pip is free; the others each need one right answer, after a room. */
export const FRIENDS = [
  { id: 'pip', name: 'Pip', paper: '#fffaf0', shade: '#e5d3cf', scarf: '#d8433f', head: 'plain' },
  { id: 'fox', name: 'Rusty', after: 2, paper: '#f58a3c', shade: '#c9652a', scarf: '#2f8f8a', head: 'fox' },
  { id: 'cat', name: 'Miso', after: 6, paper: '#b9b4c9', shade: '#8f89a5', scarf: '#ffc21f', head: 'cat' },
  { id: 'kiwi', name: 'Kiri', after: 10, paper: '#a9754a', shade: '#7f5534', scarf: '#5fae57', head: 'kiwi' },
  { id: 'robot', name: 'Bolt', after: 16, paper: '#8fd3dc', shade: '#62a9b5', scarf: '#e0567a', head: 'robot' },
  { id: 'ninja', name: 'Shade', after: 22, paper: '#6b5bb0', shade: '#4d3f8c', scarf: '#ff5d4f', head: 'ninja' },
  { id: 'star', name: 'Nova', after: 30, paper: '#ffe27a', shade: '#e0b63f', scarf: '#6a4bd8', head: 'space' },
];

/** Lamps change the colour of the light: near, middle and far. */
export const LAMPS = [
  { id: 'red', name: 'Red lamp', cost: 0, body: '#d8433f', light: ['#fff4d2', '#ffd79a', '#b66a6e', '#4a2450'] },
  { id: 'moss', name: 'Mushroom lamp', cost: 60, body: '#5fae57', light: ['#fbffdc', '#d6f0a0', '#6f9a78', '#23394a'] },
  { id: 'sea', name: 'Sea lamp', cost: 120, body: '#2f8fb0', light: ['#f0ffff', '#a8ecea', '#5a8fb5', '#22285c'] },
  { id: 'rose', name: 'Rose lamp', cost: 200, body: '#e0567a', light: ['#fff2f4', '#ffbccb', '#b8629a', '#3a1c58'] },
  { id: 'moon', name: 'Moon lamp', cost: 320, body: '#6a78c8', light: ['#ffffff', '#cfd8ff', '#7a7cc0', '#1c1c4c'] },
  { id: 'gold', name: 'Golden lamp', cost: 500, body: '#e0a21a', light: ['#fffbe0', '#ffd84a', '#c9762c', '#4c1f34'] },
  { id: 'party', name: 'Party lamp', cost: 700, body: '#8a4bd8', light: null },
];
/** The party lamp slowly goes through the others' colours. */
export function lightOf(id, t) {
  const L = LAMPS.find((l) => l.id === id) ?? LAMPS[0];
  if (L.light) return L.light;
  const many = LAMPS.filter((l) => l.light).slice(1, 6), k = (t / 4) % many.length, i = Math.floor(k), f = Math.min(1, (k - i) * 2);
  const mix = (a, b) => `#${[1, 3, 5].map((j) => Math.round(parseInt(a.slice(j, j + 2), 16) * (1 - f) + parseInt(b.slice(j, j + 2), 16) * f).toString(16).padStart(2, '0')).join('')}`;
  return many[i].light.map((c, j) => mix(c, many[(i + 1) % many.length].light[j]));
}

/** Moonbeams for a finished room. */
export const beamsFor = (bits, fresh) => 5 + 5 * [1, 2, 4].filter((b) => bits & b).length + 10 * [1, 2, 4].filter((b) => fresh & b).length;
/** Lamp moves allowed for the third star, from the fewest the solver found. */
export const parOf = (fewest) => Math.max(2, fewest + 1);
