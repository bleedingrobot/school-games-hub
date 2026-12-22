/**
 * The hangar: the ten hovercraft (names, shapes and markings from Hyperforge by rickey1990, MIT), paints, what sparks buy, and what it all
 * does to a craft. Stars and a right answer win every craft and paint after the first ones. No page needed.
 */
export const MAX_LEVEL = 5;
/** top, accel, grip, shield, boost: next to 1. w, h, l, fin, decal: the shape (craft.js). */
export const CRAFT = [
  { id: 'aurora', name: 'Aurora', desc: 'Good at everything', stars: 0, top: 1, accel: 1, grip: 1, shield: 1, boost: 1, w: 0.88, h: 0.65, l: 1, fin: 2, decal: 2 },
  { id: 'bulwark', name: 'Bulwark', desc: 'Tough: shoves others aside', stars: 0, top: 0.985, accel: 0.95, grip: 1, shield: 1.5, boost: 1, w: 1, h: 0.85, l: 0.94, fin: 0, decal: 0 },
  { id: 'comet', name: 'Comet', desc: 'Quick off the line', stars: 3, top: 1, accel: 1.35, grip: 1.03, shield: 1, boost: 1, w: 0.84, h: 0.68, l: 0.98, fin: 1, decal: 7 },
  { id: 'vector', name: 'Vector', desc: 'Turns on a pin', stars: 8, top: 1, accel: 1.05, grip: 1.16, shield: 1, boost: 1, w: 0.94, h: 0.72, l: 0.92, fin: 1, decal: 3 },
  { id: 'needle', name: 'Needle', desc: 'Fast but fragile', stars: 13, top: 1.035, accel: 1, grip: 1, shield: 0.75, boost: 1, w: 0.79, h: 0.62, l: 1, fin: 1, decal: 1 },
  { id: 'monarch', name: 'Monarch', desc: 'Heavy, with big boosts', stars: 19, top: 1.01, accel: 1, grip: 1.02, shield: 1.4, boost: 1.25, w: 0.97, h: 0.8, l: 0.96, fin: 2, decal: 4 },
  { id: 'mantis', name: 'Mantis', desc: 'Sticks to every bend', stars: 26, top: 1.015, accel: 1.15, grip: 1.24, shield: 1, boost: 1.1, w: 1, h: 0.58, l: 0.9, fin: 2, decal: 6 },
  { id: 'talon', name: 'Talon', desc: 'Boosts for longer', stars: 33, top: 1.025, accel: 1.1, grip: 1.08, shield: 1.1, boost: 1.45, w: 0.96, h: 0.66, l: 0.95, fin: 2, decal: 9 },
  { id: 'wraith', name: 'Wraith', desc: 'The fastest there is', stars: 41, top: 1.055, accel: 1.1, grip: 1.08, shield: 0.95, boost: 1.1, w: 0.75, h: 0.6, l: 1, fin: 0, decal: 5 },
  { id: 'logic', name: 'Logic', desc: 'Brilliant at everything', stars: 50, top: 1.05, accel: 1.25, grip: 1.2, shield: 1.4, boost: 1.35, w: 0.92, h: 0.7, l: 0.86, fin: 0, decal: 8 },
];
export const craftById = (id) => CRAFT.find((c) => c.id === id) ?? CRAFT[0];

/** Three paints to start with, eight to win. */
export const PAINTS = [
  { id: 'orange', name: 'Orange', color: 0xff8a1e, stars: 0 }, { id: 'aqua', name: 'Aqua', color: 0x22c8f0, stars: 0 }, { id: 'lime', name: 'Lime', color: 0x62e04a, stars: 0 },
  { id: 'pink', name: 'Hot Pink', color: 0xff4fbd, stars: 1 }, { id: 'snow', name: 'Snow', color: 0xeef3ff, stars: 5 }, { id: 'kowhai', name: 'Kōwhai', color: 0xffc91e, stars: 10 },
  { id: 'pounamu', name: 'Pounamu', color: 0x0c9466, stars: 16 }, { id: 'violet', name: 'Violet', color: 0x8f55ff, stars: 22 }, { id: 'chrome', name: 'Chrome', color: 0xdfe8f2, finish: 'metal', stars: 29 },
  { id: 'plasma', name: 'Plasma', color: 0x18f0d8, finish: 'glow', stars: 37 }, { id: 'gold', name: 'Star Gold', color: 0xffc23a, finish: 'metal', stars: 46 },
];
export const paintById = (id) => PAINTS.find((p) => p.id === id) ?? PAINTS[0];
export const PRIZES = CRAFT.filter((c) => c.stars).length + PAINTS.filter((p) => p.stars).length;

const steps = (k) => [200, 420, 760, 1250, 1900].map((c) => Math.round((c * 1.5 * k) / 10) * 10);
export const UPGRADES = [
  { k: 'engine', name: 'Engine', emoji: '⚙️', fx: 'Faster', cost: steps(1.2) },
  { k: 'wings', name: 'Wings', emoji: '🪽', fx: 'Turns better in bends', cost: steps(1) },
  { k: 'shield', name: 'Shield', emoji: '🛡️', fx: 'Takes more bumps', cost: steps(0.8) },
  { k: 'boost', name: 'Boost', emoji: '🔥', fx: 'Longer boosts', cost: steps(1) },
];
export const noUpgrades = () => ({ engine: 0, wings: 0, shield: 0, boost: 0 });

/** Top speed in metres a second (the dial shows eight times as much), quickness, sideways speed, shield points and seconds in a boost. */
export function statsFor(id, up) {
  const c = craftById(id);
  return { top: 92 * c.top * (1 + 0.022 * up.engine), accel: 0.62 * c.accel * (1 + 0.05 * up.engine), grip: 37 * c.grip * (1 + 0.045 * up.wings), shield: Math.round(100 * c.shield + 20 * up.shield), boost: 1.5 * c.boost + 0.18 * up.boost, mass: c.shield };
}
/** The time trial's craft: the same for everyone, so best laps are fair. */
export const TRIAL = { craft: 'aurora', stats: statsFor('aurora', { engine: 2, wings: 2, shield: 2, boost: 2 }) };

/** Sparks won: more in later cups; racing one again, or on your own track, pays a bit less. */
export function prizeFor(place, cup, how) {
  return Math.round(([260, 190, 140, 100, 80, 70, 60, 50][place - 1] ?? 50) * (1 + 0.28 * cup) * (how === 'again' ? 0.6 : how === 'own' ? 0.5 : 1) / 5) * 5;
}
export const SPARK = 4;
