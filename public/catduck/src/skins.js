// Ball colours (added for Games Hub): new balls unlock at best scores; the first go with each needs a right answer
// (the "New ball!" maths moment). Silver is the original's ball and always free.

export const SKINS = [
  { id: 'silver', name: 'Silver ball', best: 0, stops: ['#ffffff', '#cbd5e1', '#64748b'] },
  { id: 'gold', name: 'Gold ball', best: 5000, stops: ['#fffbe6', '#facc15', '#a16207'] },
  { id: 'lily', name: 'Lily ball', best: 10000, stops: ['#f0fdf4', '#4ade80', '#166534'] },
  { id: 'duck', name: 'Duck ball', best: 20000, stops: ['#fffbeb', '#fde047', '#ea580c'] },
  { id: 'berry', name: 'Berry ball', best: 35000, stops: ['#fdf2f8', '#f472b6', '#9d174d'] },
  { id: 'moon', name: 'Moon ball', best: 50000, stops: ['#f5f3ff', '#a78bfa', '#4c1d95'] },
  { id: 'ocean', name: 'Ocean ball', best: 75000, stops: ['#ecfeff', '#22d3ee', '#155e75'] },
];

export const skinOf = (id) => SKINS.find((s) => s.id === id) || SKINS[0];
