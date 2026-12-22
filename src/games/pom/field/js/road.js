/** What a patrol (sim.js) needs to know of a world (world.js): how long the road is, where a cat that far along it stands, and where a Pom fits. */
export function roadOf(world) {
  const n = Math.round(world.pathLength / 0.5), pts = world.path.getSpacedPoints(n), length = world.pathLength, step = length / n;
  return {
    length, pts,
    at(dist, out) {
      const f = Math.min(Math.max(dist, 0) / step, n - 0.001), i = Math.floor(f), k = f - i, a = pts[i], b = pts[i + 1];
      out.x = a.x + (b.x - a.x) * k; out.y = a.y + (b.y - a.y) * k; out.z = a.z + (b.z - a.z) * k;
      return out;
    },
    /** Which way the road goes there. */
    way(dist) { const i = Math.min(Math.max(Math.floor(dist / step), 0), n), a = pts[Math.max(0, i - 2)], b = pts[Math.min(n, i + 3)]; return Math.atan2(b.x - a.x, b.z - a.z); },
    ok: (x, z, room) => world.isBuildable(x, z, room),
  };
}
