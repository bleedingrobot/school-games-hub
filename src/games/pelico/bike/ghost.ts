/** Your best ride on a stage, kept as a short text (four points a second) and ridden again beside you as a ghost. */
const EVERY = 0.25, MOST = 520;
export interface GhostPoint { x: number; y: number; angle: number; dir: number }

/** Collects the ride as it happens. */
export class Recorder {
  private out: number[] = []; private next = 0; private lx = 0; private ly = 0;
  add(t: number, p: GhostPoint): void {
    if (t < this.next || this.out.length > MOST * 3) return;
    this.next += EVERY;
    const x = Math.round(p.x * 5), y = Math.round(p.y * 5), turn = Math.PI * 2;
    this.out.push(x - this.lx, y - this.ly, (Math.round((((p.angle % turn) + turn) % turn) * 5) % 32) * 2 + (p.dir > 0 ? 1 : 0));
    this.lx = x;
    this.ly = y;
  }
  /** Empty for a ride too long to keep. */
  text(): string { return this.out.length > MOST * 3 ? '' : this.out.map((n) => n.toString(36)).join(' '); }
}

/** Where the ghost is after `t` seconds (null once it is home, or for a text that can't be read). */
export function readGhost(text: string): ((t: number) => GhostPoint | null) | null {
  const n = text ? text.split(' ').map((v) => parseInt(v, 36)) : [];
  if (n.length < 12 || n.length % 3 || n.some((v) => !Number.isFinite(v))) return null;
  const pts: GhostPoint[] = [];
  let x = 0, y = 0;
  for (let i = 0; i < n.length; i += 3) { x += n[i]; y += n[i + 1]; pts.push({ x: x / 5, y: y / 5, angle: (n[i + 2] >> 1) / 5, dir: n[i + 2] & 1 ? 1 : -1 }); }
  return (t) => {
    const f = t / EVERY, i = Math.floor(f), u = f - i;
    if (i < 0 || i >= pts.length - 1) return null;
    const a = pts[i], b = pts[i + 1];
    let d = b.angle - a.angle;
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, angle: a.angle + d * u, dir: a.dir };
  };
}
