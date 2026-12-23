/** Tiny Weather's numbers and names outside the villages: cloud friends, funny rain, sunbeams and Forever Day. */
/** Forever Day opens after this forecast. */
export const FOREVER_AFTER = 4;

/** Puff is free; the others each need one right answer, after a forecast. */
export const CLOUDS = [
  { id: 'puff', name: 'Puff', top: '#ffffff', base: '#c4d6ee', edge: '#5f7fae', cheek: '#ff9fb2', hat: '' },
  { id: 'rosie', name: 'Rosie', after: 2, top: '#ffe3ee', base: '#f5a8c6', edge: '#b05a86', cheek: '#ff7fa0', hat: 'bow' },
  { id: 'captain', name: 'Captain Drizzle', after: 6, top: '#f3fbff', base: '#9fd3e6', edge: '#3a7f9c', cheek: '#ffab8f', hat: 'pirate' },
  { id: 'beanie', name: 'Flurry', after: 12, top: '#eef4ff', base: '#a9bdf5', edge: '#5866b8', cheek: '#ffa3c4', hat: 'beanie' },
  { id: 'butter', name: 'Sunny Jim', after: 18, top: '#fffbe0', base: '#ffd873', edge: '#c98a1c', cheek: '#ff9a7a', hat: 'shades' },
  { id: 'boom', name: 'Boomer', after: 24, top: '#b9b4e2', base: '#6f68b4', edge: '#3a356f', cheek: '#ff8fb0', hat: 'bolt' },
  { id: 'queen', name: 'Queen Nimbus', after: 30, top: '#fff6ff', base: '#d9b3f2', edge: '#8a58b8', cheek: '#ff8fc0', hat: 'crown' },
];

/** What falls when it rains: only for fun. */
export const RAINS = [
  { id: 'water', name: 'Rain', cost: 0 },
  { id: 'petals', name: 'Petals', cost: 80 },
  { id: 'hearts', name: 'Hearts', cost: 160 },
  { id: 'beans', name: 'Jellybeans', cost: 260 },
  { id: 'stars', name: 'Stars', cost: 400 },
  { id: 'fish', name: 'Fish', cost: 600 },
  { id: 'ducks', name: 'Rubber ducks', cost: 850 },
];

/** Sunbeams for a finished forecast (or a Forever Day): one a wish, 5 a sun, 3 more a golden wish, 10 for a new critter. */
export const beamsFor = (happy, suns, gold, critter) => happy + suns * 5 + gold * 3 + (critter ? 10 : 0);
