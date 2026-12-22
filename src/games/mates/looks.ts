/** What the five worlds are painted with: colours, small patterns drawn on a canvas (nothing to download), and blocks to put them on. */
import * as THREE from 'three';
import type { Look } from '../../../shared/mates/types';

export interface World {
  sky: [string, string, string];
  fog: string;
  sun: string;
  /** Light from above and below. */
  hemi: [string, string];
  /** A hub's top and sides, and the island under it. */
  top: string; side: string; rock: string;
  /** Stone, wood and metal pieces. */
  stone: string; wood: string; metal: string;
  sea: string;
  seaLook: 'water' | 'cloud' | 'lava' | 'dust';
}

export const WORLD_LOOKS: readonly World[] = [
  { sky: ['#2f9df4', '#8fd4ff', '#e9f8ff'], fog: '#c4e9ff', sun: '#fff3d6', hemi: ['#dff2ff', '#7fae66'], top: '#74d04c', side: '#b9764a', rock: '#96603c', stone: '#cfc6b8', wood: '#f0b45e', metal: '#a9b9cc', sea: '#4fb6e8', seaLook: 'water' },
  { sky: ['#2b7de0', '#8ec6ff', '#ffe9cf'], fog: '#dcecff', sun: '#fff0d0', hemi: ['#eaf4ff', '#b7c7e6'], top: '#fdfdff', side: '#8fb7e6', rock: '#7399cc', stone: '#e9dcc3', wood: '#e39a55', metal: '#8fa8c6', sea: '#ffffff', seaLook: 'cloud' },
  { sky: ['#5a6fd0', '#a9b9f2', '#ffe0ec'], fog: '#cfd8f7', sun: '#ffe6ea', hemi: ['#eef1ff', '#8c9fd0'], top: '#f4fbff', side: '#6fa3d8', rock: '#5a86bd', stone: '#b9c8e2', wood: '#d79a6a', metal: '#7f93b8', sea: '#8fc4ee', seaLook: 'water' },
  { sky: ['#2c1230', '#8a2f3c', '#ff9a4a'], fog: '#a2433c', sun: '#ffd9a8', hemi: ['#ffd0b0', '#c2502c'], top: '#8d7f96', side: '#54465f', rock: '#41354a', stone: '#a99aa6', wood: '#d9833e', metal: '#8b8fa8', sea: '#ff7a1e', seaLook: 'lava' },
  { sky: ['#070824', '#1f2160', '#6a4aa8'], fog: '#2a2a68', sun: '#f3f0ff', hemi: ['#b9b6ff', '#4a4480'], top: '#dcd8ea', side: '#8a85a8', rock: '#6b6690', stone: '#b7b2cf', wood: '#c58ae0', metal: '#8fa0d8', sea: '#4a457c', seaLook: 'dust' },
];

type Paint = (g: CanvasRenderingContext2D, n: number, rnd: () => number) => void;
/** Patterns are light and dark marks on white, so one pattern takes any colour. */
const PATTERNS: Record<string, Paint> = {
  speck: (g, n, rnd) => {
    for (let i = 0; i < 90; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.07)';
      g.beginPath();
      g.arc(rnd() * n, rnd() * n, 1 + rnd() * 4, 0, 7);
      g.fill();
    }
  },
  grass: (g, n, rnd) => {
    for (let i = 0; i < 150; i++) {
      g.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,220,.5)' : 'rgba(0,60,20,.14)';
      g.lineWidth = 3;
      const x = rnd() * n;
      const y = rnd() * n;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 5, y - 7);
      g.stroke();
    }
  },
  plank: (g, n) => {
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.25)';
      g.fillRect(0, (i * n) / 4, n, n / 4);
      g.fillStyle = 'rgba(60,25,0,.28)';
      g.fillRect(0, (i * n) / 4, n, 3);
      g.fillRect(((i * 47) % 100) * (n / 100), (i * n) / 4, 3, n / 4);
    }
  },
  plate: (g, n) => {
    g.fillStyle = 'rgba(0,0,0,.16)';
    g.fillRect(0, 0, n, 4);
    g.fillRect(0, 0, 4, n);
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.fillRect(4, 4, n, 3);
    for (const [x, y] of [[16, 16], [n - 14, 16], [16, n - 14], [n - 14, n - 14]]) {
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.beginPath();
      g.arc(x, y, 5, 0, 7);
      g.fill();
    }
  },
  brick: (g, n) => {
    g.fillStyle = 'rgba(0,0,0,.13)';
    for (let r = 0; r < 4; r++) {
      g.fillRect(0, (r * n) / 4, n, 4);
      for (let c = 0; c < 2; c++) g.fillRect((c * n) / 2 + (r % 2 ? n / 4 : 0), (r * n) / 4, 4, n / 4);
    }
    g.fillStyle = 'rgba(255,255,255,.4)';
    for (let r = 0; r < 4; r++) g.fillRect(0, (r * n) / 4 + 4, n, 3);
  },
  ice: (g, n, rnd) => {
    g.strokeStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 9; i++) {
      g.lineWidth = 2 + rnd() * 5;
      const x = rnd() * n;
      const y = rnd() * n;
      const len = 12 + rnd() * 30;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + len, y - len);
      g.stroke();
    }
  },
  stripe: (g, n) => {
    g.fillStyle = 'rgba(20,20,30,.85)';
    for (let i = -1; i < 2; i++) {
      g.beginPath();
      g.moveTo(i * n, n);
      g.lineTo(i * n + n / 2, n);
      g.lineTo(i * n + n * 1.5, 0);
      g.lineTo(i * n + n, 0);
      g.fill();
    }
  },
  arrow: (g, n) => {
    g.fillStyle = 'rgba(0,0,0,.12)';
    g.fillRect(0, 0, n, 5);
    g.strokeStyle = 'rgba(255,255,255,.95)';
    g.lineWidth = 13;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(n * 0.25, n * 0.62);
    g.lineTo(n / 2, n * 0.36);
    g.lineTo(n * 0.75, n * 0.62);
    g.stroke();
  },
  crack: (g, n) => {
    g.strokeStyle = 'rgba(70,35,10,.6)';
    g.lineWidth = 4;
    for (const line of [[0, 30, 44, 50, 60, 20, 90, 0], [44, 50, 50, 96, 30, 128], [50, 96, 100, 80, 128, 96]]) {
      g.beginPath();
      for (let i = 0; i < line.length; i += 2) g.lineTo((line[i] * n) / 128, (line[i + 1] * n) / 128);
      g.stroke();
    }
  },
  lava: (g, n, rnd) => {
    g.fillStyle = '#ff5a10';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * n;
      const y = rnd() * n;
      const r = 8 + rnd() * 22;
      for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) {
        const f = g.createRadialGradient(x + dx, y + dy, 1, x + dx, y + dy, r);
        f.addColorStop(0, i % 3 ? 'rgba(255,214,70,.9)' : 'rgba(150,20,0,.7)');
        f.addColorStop(1, 'rgba(255,120,20,0)');
        g.fillStyle = f;
        g.fillRect(0, 0, n, n);
      }
    }
  },
};
export type Pattern = 'speck' | 'grass' | 'plank' | 'plate' | 'brick' | 'ice' | 'stripe' | 'arrow' | 'crack' | 'lava';

const kept = new Map<Pattern, THREE.CanvasTexture>();
export function pattern(name: Pattern): THREE.CanvasTexture {
  let t = kept.get(name);
  if (t) return t;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 128, 128);
  let seed = 7;
  PATTERNS[name](g, 128, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  kept.set(name, t);
  return t;
}

/** How each kind of box is painted: its pattern, top colour and side colour. */
export function paintOf(look: Look, w: World, world: number, seat: string | null): { p: Pattern; top: string; side: string } {
  switch (look) {
    case 'hub': return { p: world === 0 ? 'grass' : world === 3 ? 'brick' : 'speck', top: w.top, side: w.side };
    case 'wood': return { p: 'plank', top: w.wood, side: w.wood };
    case 'metal': return { p: 'plate', top: w.metal, side: w.metal };
    case 'stone': return { p: 'brick', top: w.stone, side: w.stone };
    case 'wall': return { p: 'brick', top: w.side, side: w.side };
    case 'post': return { p: 'plate', top: '#6a7180', side: '#6a7180' };
    case 'ice': return { p: 'ice', top: '#9fe6ff', side: '#58b4ea' };
    case 'bridge': case 'swap': return { p: 'plate', top: seat ?? '#ffd257', side: seat ?? '#e0a92c' };
    case 'door': return { p: 'plate', top: '#8e63d6', side: '#8e63d6' };
    case 'drum': return { p: 'speck', top: '#ff5f8f', side: '#fff1f5' };
    case 'hazard': return { p: 'stripe', top: '#ffd23f', side: '#ffd23f' };
    case 'raft': return { p: 'plank', top: seat ?? w.wood, side: '#9a5f33' };
    case 'belt': return { p: 'arrow', top: '#5c6474', side: '#434a58' };
    case 'crumble': return { p: 'crack', top: '#f0c98a', side: '#cf9a5a' };
    case 'beat': return { p: 'plate', top: '#ff6fd0', side: '#b53f96' };
    case 'glow': return { p: 'speck', top: '#fff27a', side: '#ffc83d' };
    case 'saw': return { p: 'plank', top: seat ?? w.wood, side: '#8c5a2e' };
  }
}

const tint = new THREE.Color();
/**
 * A block with softened edges, the pattern laid across it in metres and its colours on its corners. `solid`: laid by where it
 * is in the world, so blocks side by side join up.
 */
export function block(sx: number, sy: number, sz: number, top: string, side: string, at: [number, number, number] = [0, 0, 0], scale = 2.2): THREE.BufferGeometry {
  const r = Math.min(0.12, sy / 3, sx / 4, sz / 4);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const [hx, hy, hz] = [sx / 2, sy / 2, sz / 2];
  const cTop = new THREE.Color(top);
  const cSide = new THREE.Color(side);
  const cLow = cSide.clone().multiplyScalar(0.72);
  const put = (p: number[], n: number[], c: THREE.Color) => {
    pos.push(p[0] + at[0], p[1] + at[1], p[2] + at[2]);
    nor.push(n[0], n[1], n[2]);
    const [x, y, z] = [p[0] + at[0], p[1] + at[1], p[2] + at[2]];
    if (Math.abs(n[1]) > 0.8) uv.push(x / scale, -z / scale);
    else if (Math.abs(n[0]) > Math.abs(n[2])) uv.push(z / scale, y / scale);
    else uv.push(x / scale, y / scale);
    col.push(c.r, c.g, c.b);
  };
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[], cs: THREE.Color[]) => {
    const l = Math.hypot(n[0], n[1], n[2]);
    const m = [n[0] / l, n[1] / l, n[2] / l];
    // Wound so that it faces outwards.
    const cross = (b[0] - a[0]) * ((c[1] - a[1]) * m[2] - (c[2] - a[2]) * m[1]) - (b[1] - a[1]) * ((c[0] - a[0]) * m[2] - (c[2] - a[2]) * m[0]) + (b[2] - a[2]) * ((c[0] - a[0]) * m[1] - (c[1] - a[1]) * m[0]);
    const order = cross > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    const ps = [a, b, c, d];
    for (const i of order) put(ps[i], m, cs[i]);
  };
  const [ix, iy, iz] = [hx - r, hy - r, hz - r];
  const four = (c: THREE.Color) => [c, c, c, c];
  quad([-ix, hy, -iz], [ix, hy, -iz], [ix, hy, iz], [-ix, hy, iz], [0, 1, 0], four(cTop));
  quad([-ix, -hy, -iz], [ix, -hy, -iz], [ix, -hy, iz], [-ix, -hy, iz], [0, -1, 0], four(cLow));
  const fade = [cLow, cLow, cSide, cSide];
  const lip = tint.copy(cTop).lerp(new THREE.Color('#fff'), 0.25).clone();
  for (const s of [-1, 1]) {
    quad([s * hx, -iy, -iz], [s * hx, -iy, iz], [s * hx, iy, iz], [s * hx, iy, -iz], [s, 0, 0], fade);
    quad([-ix, -iy, s * hz], [ix, -iy, s * hz], [ix, iy, s * hz], [-ix, iy, s * hz], [0, 0, s], fade);
    quad([s * ix, hy, -iz], [s * ix, hy, iz], [s * hx, iy, iz], [s * hx, iy, -iz], [s, 1, 0], four(lip));
    quad([-ix, hy, s * iz], [ix, hy, s * iz], [ix, iy, s * hz], [-ix, iy, s * hz], [0, 1, s], four(lip));
    quad([s * ix, -hy, -iz], [s * ix, -hy, iz], [s * hx, -iy, iz], [s * hx, -iy, -iz], [s, -1, 0], four(cLow));
    quad([-ix, -hy, s * iz], [ix, -hy, s * iz], [ix, -iy, s * hz], [-ix, -iy, s * hz], [0, -1, s], four(cLow));
    for (const q of [-1, 1]) {
      quad([s * hx, -iy, q * iz], [s * ix, -iy, q * hz], [s * ix, iy, q * hz], [s * hx, iy, q * iz], [s, 0, q], fade);
      quad([s * ix, hy, q * iz], [s * hx, iy, q * iz], [s * ix, iy, q * hz], [s * ix, hy, q * iz], [s, 1, q], four(lip));
      quad([s * ix, -hy, q * iz], [s * hx, -iy, q * iz], [s * ix, -iy, q * hz], [s * ix, -hy, q * iz], [s, -1, q], four(cLow));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/** Any shape in one colour, ready to be joined with blocks. */
export function solid(g: THREE.BufferGeometry, color: string): THREE.BufferGeometry {
  const f = g.index ? g.toNonIndexed() : g;
  if (!f.getAttribute('normal')) f.computeVertexNormals();
  const n = f.getAttribute('position').count;
  const c = new THREE.Color(color);
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
  f.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return f;
}
