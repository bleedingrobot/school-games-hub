/** Your best jump on a hill, kept as a short text (up to 40 points of its path) and flown again beside you as a ghost. */
const POINTS = 40;

export interface Point { t: number; x: number; y: number }

export function packGhost(path: readonly Point[]): string {
  if (path.length < 4) return '';
  const end = path[path.length - 1].t, start = path[0].t;
  const out: string[] = [(Math.round((end - start) * 100)).toString(36)];
  let k = 0;
  for (let n = 0; n < POINTS; n++) {
    const t = start + ((end - start) * n) / (POINTS - 1);
    while (k < path.length - 2 && path[k + 1].t < t) k++;
    const a = path[k], b = path[k + 1], u = (t - a.t) / Math.max(1e-6, b.t - a.t);
    out.push(Math.round((a.x + (b.x - a.x) * u) * 5).toString(36), Math.round((a.y + (b.y - a.y) * u) * 5).toString(36));
  }
  return out.join(' ');
}

/** Where the ghost is `t` seconds after leaving the edge (null once it has landed, or for a text that can't be read). */
export function readGhost(text: string): ((t: number) => { x: number; y: number } | null) | null {
  const n = text.split(' ').map((v) => parseInt(v, 36));
  if (n.length !== POINTS * 2 + 1 || n.some((v) => !Number.isFinite(v))) return null;
  const total = n[0] / 100;
  const at = (i: number, j: number) => n[1 + Math.max(0, Math.min(POINTS - 1, i)) * 2 + j] / 5;
  return (t) => {
    if (t < 0 || t > total) return null;
    const f = (t / total) * (POINTS - 1), i = Math.floor(f), u = f - i;
    // A smooth curve through the points, so 40 of them are enough for the longest flight.
    const curve = (j: number) => {
      const [a, b, c, d] = [at(i - 1, j), at(i, j), at(i + 1, j), at(i + 2, j)];
      return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
    };
    return { x: curve(0), y: curve(1) };
  };
}
