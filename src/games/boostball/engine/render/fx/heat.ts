// Heat shimmer: a short-lived ring of hot air lying flat on a surface (a car's first jump). Studied over 16 jumps in
// blendi's capture of the reference (2026-11-25): a round disc on the ground about as wide as the car is long, and
// what lies on or behind it (the ground, the car's shadow, its lower edge seen through it) is bent into curved arcs
// that follow the circle, for ~0.25 s; the car itself, in front of the disc, stays sharp.
// Effects (../effects.ts) add rings; the finishing pass (bloom.ts) runs this: per pixel it finds where the view ray
// meets the ring's plane, and only if the scene there is not nearer than that plane (depth) does it read the picture
// a little toward the ring's centre, most strongly on a band that spreads out with time. Medium and high tiers only.


export const MAX_HEAT = 4;
type Ring = { x: number; y: number; z: number; nx: number; ny: number; nz: number; t0: number; life: number; radius: number; strength: number; seed: number };

// render metres (x, up, z), in the effects' clock (paused with the game)
export const HEAT = {
  time: 0,
  rings: [] as Ring[],
  // a ring on the surface through x, y, z with normal n: radius = how far its band spreads (m)
  add(x: number, y: number, z: number, nx: number, ny: number, nz: number, radius: number, life: number, strength: number): void {
    this.rings.push({ x, y, z, nx, ny, nz, t0: this.time, life, radius, strength, seed: Math.random() * 50 });
    if (this.rings.length > MAX_HEAT) this.rings.shift();
  },
  clear(): void {
    this.rings.length = 0;
  },
};
