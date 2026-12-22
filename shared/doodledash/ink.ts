/**
 * Ink: a drawing as the page, the room and Nib all share it. A drawing is strokes; a stroke is a list of points on a 512 by
 * 512 page. As text, each point is three letters and strokes are split by `|`, so a whole drawing is about 1,000 letters.
 *
 * `picture` turns a drawing into the 28 by 28 grey picture Nib's brain reads. The same function made the pictures the brain
 * learnt from (scripts/doodledash/), so what it sees here is what it was taught with. Pure TypeScript.
 */
export type Point = [number, number];
export type Stroke = Point[];

export const PAGE = 512;
/** The most points in one drawing: far more than any 20 second doodle. */
export const MAX_POINTS = 700;
export const MAX_STROKES = 80;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function inkText(strokes: readonly Stroke[]): string {
  return strokes
    .map((s) => s.map(([x, y]) => {
      const n = x * PAGE + y;
      return LETTERS[n >> 12] + LETTERS[(n >> 6) & 63] + LETTERS[n & 63];
    }).join(''))
    .join('|');
}

/** Reads ink from another device: null for anything that isn't a drawing. */
export function readInk(text: unknown): Stroke[] | null {
  if (typeof text !== 'string' || text.length > MAX_POINTS * 3 + MAX_STROKES) return null;
  if (!text) return [];
  const parts = text.split('|');
  if (parts.length > MAX_STROKES) return null;
  const out: Stroke[] = [];
  for (const p of parts) {
    if (!p || p.length % 3) return null;
    const s: Stroke = [];
    for (let i = 0; i < p.length; i += 3) {
      const [a, b, c] = [LETTERS.indexOf(p[i]), LETTERS.indexOf(p[i + 1]), LETTERS.indexOf(p[i + 2])];
      if (a < 0 || b < 0 || c < 0) return null;
      const n = (a << 12) | (b << 6) | c;
      s.push([Math.floor(n / PAGE), n % PAGE]);
    }
    out.push(s);
  }
  return out;
}

export const pointCount = (strokes: readonly Stroke[]) => strokes.reduce((n, s) => n + s.length, 0);

/** How far the pen has travelled, in page widths. */
export function inkLength(strokes: readonly Stroke[]): number {
  let d = 0;
  for (const s of strokes) for (let i = 1; i < s.length; i++) d += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  return d / PAGE;
}

export const SIDE = 28;
/** The drawing's longest side, and half its line, in the small picture. */
const FILL = 23.5;
const HALF = 1.05;

/** The drawing cropped, centred and shrunk to 28 by 28, 0 (paper) to 1 (ink). Null while there is nothing to see. */
export function picture(strokes: readonly Stroke[], half = HALF): Float32Array | null {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const s of strokes) for (const [x, y] of s) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const side = Math.max(x1 - x0, y1 - y0);
  if (!(side >= 8)) return null;
  const k = FILL / side;
  const ox = SIDE / 2 - ((x0 + x1) / 2) * k;
  const oy = SIDE / 2 - ((y0 + y1) / 2) * k;
  const px = new Float32Array(SIDE * SIDE);
  const reach = half + 0.5;
  const line = (ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const X1 = Math.min(SIDE - 1, Math.floor(Math.max(ax, bx) + reach));
    const Y1 = Math.min(SIDE - 1, Math.floor(Math.max(ay, by) + reach));
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - reach)); y <= Y1; y++) {
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - reach)); x <= X1; x++) {
        const cx = x + 0.5 - ax;
        const cy = y + 0.5 - ay;
        const t = len2 ? Math.max(0, Math.min(1, (cx * dx + cy * dy) / len2)) : 0;
        const v = reach - Math.hypot(cx - t * dx, cy - t * dy);
        const i = y * SIDE + x;
        if (v > px[i]) px[i] = v > 1 ? 1 : v;
      }
    }
  };
  for (const s of strokes) {
    if (s.length === 1) line(s[0][0] * k + ox, s[0][1] * k + oy, s[0][0] * k + ox, s[0][1] * k + oy);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0] * k + ox, s[i - 1][1] * k + oy, s[i][0] * k + ox, s[i][1] * k + oy);
  }
  return px;
}
