export const SPRINT_CLASSES = {
  classic: { label: 'Sky Sprint', hearts: 3, speed: 110, topSpeed: 195, gap: [96, 112] },
  gale: { label: 'Gale Sprint', hearts: 1, speed: 145, topSpeed: 215, gap: [72, 86] },
} as const;

export type SprintClass = keyof typeof SPRINT_CLASSES;


// Unlike campaign flight, each Sprint flap reverses a fall immediately.
export const SPRINT_FLIGHT = {
  gravity: 620, maxFall: 280, flapVelocity: -250, minFlapGapMs: 150, repeatMs: 250,
} as const;

export const newSprintSeed = (): number => crypto.getRandomValues(new Uint32Array(1))[0] & ((1 << 20) - 1) || 1;
