/** The river's path and the ground, the same for the rules and the drawing. */
export const HALF = 58; // metres from the middle to x = 1
export const FT = 0.11; // metres drawn for each foot of height

export const riverX = (z) => Math.sin(z * 0.0062) * 0.4 + Math.sin(z * 0.0027 + 1.7) * 0.22;

/** A small seeded random, so a mission can be played again the same way. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
