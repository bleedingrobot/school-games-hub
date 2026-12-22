/**
 * Nib's brain: a small neural network that says what a doodle looks like. It runs in plain JavaScript in the page (as you
 * draw) and in the match room (to check a word was really guessed), and gives the same answer in both. After
 * chillshreyansh-netizen/doodle-dash (MIT); taught again with more words by scripts/doodledash/ on Google's Quick, Draw!
 * drawings (CC BY 4.0). Its numbers are in brainData.ts.
 */
import { NUMBERS, SCALES } from './brainData';
import { picture, SIDE, type Stroke } from './ink';
import { WORDS } from './words';

const CONV = [[1, 24], [24, 48], [48, 72], [72, 96]] as const;
const FLAT = 96 * 9;
const HIDDEN = 128;

interface Layer { w: Float32Array; b: Float32Array }
let layers: Layer[] | null = null;

const bytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** Unpacks the numbers the first time they're needed: each output's weights are whole numbers times its own scale. */
function unpack(): Layer[] {
  if (layers) return layers;
  const w8 = new Int8Array(bytes(NUMBERS).buffer);
  const f = new Float32Array(bytes(SCALES).buffer);
  let [at, fat] = [0, 0];
  const take = (outs: number, each: number): Layer => {
    const w = new Float32Array(outs * each);
    for (let o = 0; o < outs; o++) for (let i = 0; i < each; i++) w[o * each + i] = w8[at++] * f[fat + o];
    const b = f.slice(fat + outs, fat + 2 * outs);
    fat += 2 * outs;
    return { w, b };
  };
  layers = [...CONV.map(([i, o]) => take(o, i * 9)), take(HIDDEN, FLAT), take(WORDS.length, HIDDEN)];
  return layers;
}

/** 3 by 3 convolution, nothing below 0. */
function conv(x: Float32Array, ins: number, side: number, { w, b }: Layer, outs: number): Float32Array {
  const area = side * side;
  const out = new Float32Array(outs * area);
  for (let o = 0; o < outs; o++) {
    const base = o * area;
    out.fill(b[o], base, base + area);
    for (let i = 0; i < ins; i++) {
      for (let k = 0; k < 9; k++) {
        const v = w[(o * ins + i) * 9 + k];
        if (v === 0) continue;
        const dy = Math.floor(k / 3) - 1;
        const dx = (k % 3) - 1;
        const x1 = Math.min(side, side - dx);
        for (let y = Math.max(0, -dy); y < Math.min(side, side - dy); y++) {
          const to = base + y * side;
          const from = i * area + (y + dy) * side + dx;
          for (let c = Math.max(0, -dx); c < x1; c++) out[to + c] += v * x[from + c];
        }
      }
    }
    for (let i = base; i < base + area; i++) if (out[i] < 0) out[i] = 0;
  }
  return out;
}

/** The biggest of each 2 by 2 square. */
function pool(x: Float32Array, outs: number, side: number): Float32Array {
  const half = side >> 1;
  const out = new Float32Array(outs * half * half);
  for (let o = 0; o < outs; o++) {
    for (let y = 0; y < half; y++) {
      for (let c = 0; c < half; c++) {
        const i = o * side * side + 2 * y * side + 2 * c;
        out[(o * half + y) * half + c] = Math.max(x[i], x[i + 1], x[i + side], x[i + side + 1]);
      }
    }
  }
  return out;
}

function dense(x: Float32Array, { w, b }: Layer, outs: number): Float32Array {
  const out = new Float32Array(outs);
  for (let o = 0; o < outs; o++) {
    let sum = b[o];
    for (let i = 0; i < x.length; i++) sum += w[o * x.length + i] * x[i];
    out[o] = sum;
  }
  return out;
}

/** How sure Nib is of each word (the same order as WORDS, adding up to 1), or null if there is nothing to see yet. */
export function look(strokes: readonly Stroke[]): Float32Array | null {
  const px = picture(strokes);
  if (!px) return null;
  const [a, b, c, d, e, f] = unpack();
  let x = pool(conv(px, 1, SIDE, a, 24), 24, 28);
  x = pool(conv(x, 24, 14, b, 48), 48, 14);
  x = conv(x, 48, 7, c, 72);
  x = pool(conv(x, 72, 7, d, 96), 96, 7);
  const h = dense(x, e, HIDDEN);
  for (let i = 0; i < h.length; i++) if (h[i] < 0) h[i] = 0;
  const z = dense(h, f, WORDS.length);
  const top = Math.max(...z);
  let sum = 0;
  for (let i = 0; i < z.length; i++) sum += z[i] = Math.exp(z[i] - top);
  for (let i = 0; i < z.length; i++) z[i] /= sum;
  return z;
}

/** The words Nib thinks of first. */
export function guesses(sure: Float32Array, n = 3): { word: number; sure: number }[] {
  return Array.from(sure, (s, word) => ({ word, sure: s })).sort((p, q) => q.sure - p.sure).slice(0, n);
}

/** How sure Nib must be: less as the clock runs down, and less again with Kind Nib. */
export const sureEnough = (secs: number, kind: boolean) => (kind ? 0.2 : Math.max(0.28, 0.5 - Math.max(0, secs - 6) * 0.02));

/** Has Nib got the word? `secs` is how long they have been drawing. */
export function gotIt(sure: Float32Array | null, word: number, secs: number, kind: boolean): boolean {
  if (!sure || sure[word] < sureEnough(secs, kind)) return false;
  let better = 0;
  for (const s of sure) if (s > sure[word]) better++;
  return better <= (kind ? 2 : 0);
}
