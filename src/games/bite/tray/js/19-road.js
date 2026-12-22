// ---------- Sweet Road: 20 trays in four worlds, and the rules of what is open ----------
// No page and no arena in this file, so scripts/bite-tray.test.ts can check a whole road lasts as long as the plan says.
// A tray: its goal and bonus goal ([type, how many], the types mission() counts, plus 'boss' and 'safe'), its clock, and
// how the arena is set: twist (a Candy of the Day id), start (your size), hunt (how keenly the others go for you), cap
// (the biggest a rival arrives), boss (the size of the cake you must eat).
const WORLDS = ['choco', 'berry', 'mint', 'gold'];
const ROAD = [
  // Chocolate trays: soft and slow, no hedgehogs
  { name: 'First Bites', goal: ['bites', 10], bonus: ['food', 40], time: 100, start: 55, hunt: 0.25, cap: 90 },
  { name: 'Sprinkle Sweep', goal: ['food', 240], bonus: ['kills', 2], time: 100, start: 55, hunt: 0.3, cap: 100 },
  { name: 'Little Snacks', goal: ['kills', 6], bonus: ['combo', 6], time: 120, start: 55, hunt: 0.35, cap: 120, twist: 'small' },
  { name: 'Grow Up', goal: ['mass', 700], bonus: ['bites', 25], time: 130, start: 50, hunt: 0.4, cap: 130 },
  { name: 'Cupcake Boss', goal: ['boss', 1], bonus: ['safe', 1], time: 150, start: 120, hunt: 0.35, cap: 110, boss: 560 },
  // Strawberry trays: the tongue, bonuses and hedgehogs
  { name: 'Sticky Tongue', goal: ['tongue', 6], bonus: ['kills', 5], time: 120, start: 50, hunt: 0.45, cap: 140 },
  { name: 'Magnet Mess', goal: ['pickup', 5], bonus: ['mass', 380], time: 130, start: 50, hunt: 0.5, cap: 150, twist: 'magnet' },
  { name: 'Sore Spots', goal: ['wound', 8], bonus: ['combo', 6], time: 130, start: 50, hunt: 0.5, cap: 170 },
  { name: 'Prickly Party', goal: ['hedge', 4], bonus: ['safe', 1], time: 140, start: 70, hunt: 0.5, cap: 160, twist: 'hedge' },
  { name: 'Berry Cake Boss', goal: ['boss', 1], bonus: ['kills', 3], time: 170, start: 150, hunt: 0.5, cap: 150, boss: 700 },
  // Mint trays: quick teeth and piranhas
  { name: 'Double Sprinkles', goal: ['mass', 1800], bonus: ['kills', 5], time: 130, start: 50, hunt: 0.6, cap: 200, twist: 'double' },
  { name: 'Fishy Feast', goal: ['piranha', 3], bonus: ['mass', 450], time: 160, start: 130, hunt: 0.4, cap: 120, twist: 'piranha' },
  { name: 'Quick Teeth', goal: ['combo', 7], bonus: ['bites', 22], time: 130, start: 55, hunt: 0.65, cap: 200, twist: 'quick' },
  { name: 'Stay Alive', goal: ['time', 60], bonus: ['kills', 6], time: 140, start: 45, hunt: 0.9, cap: 260 },
  { name: 'Mint Slice Boss', goal: ['boss', 1], bonus: ['safe', 1], time: 190, start: 190, hunt: 0.6, cap: 200, boss: 1050 },
  // Gold trays: everything at once
  { name: 'Tiny Titan', goal: ['mass', 550], bonus: ['kills', 6], time: 150, start: 16, hunt: 0.7, cap: 220 },
  { name: 'Cherry Picker', goal: ['cake', 3], bonus: ['safe', 1], time: 150, start: 120, hunt: 0.7, cap: 200, twist: 'cake' },
  { name: 'Big Eater', goal: ['kills', 7], bonus: ['combo', 9], time: 150, start: 55, hunt: 0.75, cap: 240 },
  { name: 'Top of the Tray', goal: ['top', 25], bonus: ['mass', 800], time: 170, start: 60, hunt: 0.8, cap: 260 },
  { name: 'The Golden Cake', goal: ['boss', 1], bonus: ['kills', 5], time: 220, start: 240, hunt: 0.7, cap: 240, boss: 1500 },
];
const worldOf = (i) => WORLDS[Math.floor(i / 5)];
const FREE_TRAYS = 3; // open from the start; after that the hub says how many new ones a day

// what a pupil has done, kept as bite.road: stars { tray: [clear, bonus, gold] }, misses in a row, and today's new trays
const roadFresh = () => ({ stars: {}, misses: {}, day: '', used: 0 });
function roadRead(o) {
  const s = roadFresh();
  if (!o || typeof o !== 'object') return s;
  for (const k in o.stars || {}) if (ROAD[k] && Array.isArray(o.stars[k])) s.stars[k] = [0, 1, 2].map((j) => (o.stars[k][j] ? 1 : 0));
  for (const k in o.misses || {}) if (ROAD[k] && o.misses[k] > 0) s.misses[k] = Math.floor(o.misses[k]);
  if (typeof o.day === 'string') s.day = o.day;
  if (o.used > 0) s.used = Math.floor(o.used);
  return s;
}
const roadStars = (s, i) => s.stars[i] || [0, 0, 0];
const roadCleared = (s, i) => roadStars(s, i)[0] === 1;
const roadTotal = (s) => Object.values(s.stars).reduce((n, x) => n + x[0] + x[1] + x[2], 0);
const roadNext = (s) => ROAD.findIndex((_, i) => !roadCleared(s, i)); // -1: all cleared
// 'open', 'locked' (clear the one before) or 'tomorrow' (today's new trays are used up); allowed null: no limit
function roadState(s, i, today, allowed) {
  if (roadCleared(s, i)) return 'open';
  if (i > 0 && !roadCleared(s, i - 1)) return 'locked';
  if (i >= FREE_TRAYS && allowed !== null && (s.day === today ? s.used : 0) >= allowed) return 'tomorrow';
  return 'open';
}
// the end of a go: true when this tray is cleared for the first time
function roadEnd(s, i, passed, bonus, today) {
  if (!passed) {
    if (!roadCleared(s, i)) s.misses[i] = (s.misses[i] || 0) + 1;
    return false;
  }
  const first = !roadCleared(s, i),
    old = roadStars(s, i);
  s.stars[i] = [1, bonus || old[1] ? 1 : 0, old[2]];
  delete s.misses[i];
  if (first && i >= FREE_TRAYS) {
    s.used = (s.day === today ? s.used : 0) + 1;
    s.day = today;
  }
  return first;
}
// each miss in a row on a tray makes the next go easier: you start bigger, the others hunt less, the cake is smaller
function roadEase(tray, misses) {
  const m = Math.min(5, misses || 0);
  return {
    start: Math.round(tray.start * (1 + 0.14 * m)),
    hunt: tray.hunt * (1 - 0.14 * m),
    grace: 6,
    speed: 1.12 + 0.02 * m,
    chase: 2.2,
    time: tray.time + 8 * m,
    boss: tray.boss ? Math.round(tray.boss * (1 - 0.09 * m)) : 0,
  };
}
