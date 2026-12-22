/** Trees, rocks, houses and towers for each place, as little models made in code (js/kit.js). */
import { ball, box, cyl, dome, glow, ring } from './kit.js';

const TREES = {
  pine: [cyl('#6a4a2c', 0, 0, 0, 0.55, 0.4, 2.4, 6), cyl('#2f7a3a', 0, 1.8, 0, 2.9, 0.9, 3.4, 8), cyl('#3a9046', 0, 4.3, 0, 2.2, 0.6, 3, 8), cyl('#4aa856', 0, 6.6, 0, 1.5, 0.05, 3, 8)],
  snowpine: [cyl('#5a4636', 0, 0, 0, 0.55, 0.4, 2.4, 6), cyl('#2c6a5a', 0, 1.8, 0, 2.9, 1.2, 2.6, 8), cyl('#f4faff', 0, 3.6, 0, 2, 0.8, 1.2, 8), cyl('#2c6a5a', 0, 4.4, 0, 2.1, 0.8, 2.3, 8), cyl('#f4faff', 0, 6.3, 0, 1.4, 0.05, 2.9, 8)],
  cactus: [cyl('#4a9a4e', 0, 0, 0, 0.95, 0.9, 6, 8), ball('#5ab05e', 0, 6, 0, 0.92), cyl('#4a9a4e', 1.3, 2.6, 0, 0.5, 0.5, 1.9, 7, [0, 0, 1.3]), cyl('#5ab05e', 2.2, 2.9, 0, 0.5, 0.45, 2.1, 7), cyl('#4a9a4e', -1.2, 1.9, 0, 0.45, 0.45, 1.6, 7, [0, 0, -1.3]), cyl('#5ab05e', -1.9, 2.1, 0, 0.45, 0.4, 1.6, 7), ball('#ff7ab0', 0, 6.9, 0, 0.35)],
  round: [cyl('#6a4a34', 0, 0, 0, 0.6, 0.45, 3.2, 6), ball('#5a9a3e', 0, 4.8, 0, 2.5, [1, 0.9, 1]), ball('#74b44a', 1.2, 5.7, 0.6, 1.5), ball('#4a8a38', -1.3, 4.4, -0.5, 1.6)],
  spike: [cyl('#3a2a2c', 0, 0, 0, 0.75, 0.35, 4, 5, [0.1]), cyl('#3a2a2c', 0.8, 3, 0, 0.35, 0.08, 3.2, 5, [0, 0, -0.5]), cyl('#3a2a2c', -0.7, 2.6, 0.3, 0.3, 0.06, 2.6, 5, [0.3, 0, 0.6]), glow(ball('#ff8a2a', 0.1, 1.6, 0.6, 0.16)), glow(ball('#ff8a2a', -0.3, 2.7, 0.4, 0.13))],
};
const ROCKS = { valley: '#9a938a', canyon: '#c0643a', snow: '#c8d8ea', city: '#8a8d92', ember: '#4a4048' };
const CRYSTAL = { snow: ['#7ad8ff', '#d8f8ff'], ember: ['#ff7a2a', '#ffd05a'] };

export const THINGS = {
  tree: (p) => TREES[p.trees],
  rock: (p) => [ball(ROCKS[p.id], 0, 0.3, 0, 1, [1, 0.75, 0.9], 0), ball(ROCKS[p.id], 0.6, 0.1, 0.4, 0.55, [1, 0.8, 1], 0), ...(p.id === 'snow' ? [ball('#ffffff', 0, 0.62, 0, 0.78, [1, 0.6, 0.9], 1)] : [])],
  crystal: (p) => { const [a, b] = CRYSTAL[p.id]; return [glow(cyl(a, 0, -0.4, 0, 0.7, 0.35, 2.6, 6)), glow(cyl(b, 0, 2.2, 0, 0.35, 0.02, 0.9, 6)), glow(cyl(a, 0.7, -0.4, 0.2, 0.45, 0.03, 2, 6, [0, 0, -0.45])), glow(cyl(b, -0.6, -0.4, -0.2, 0.4, 0.03, 1.6, 6, [0.3, 0, 0.5]))]; },
  column: () => [box('#c8b892', 0, 0, 0, 4.6, 0.12, 4.6), cyl('#d4c6a4', 0, 0.1, 0, 1.75, 1.5, 0.88, 10), box('#e0d4b6', 0, 0.96, 0, 3.8, 0.05, 3.8)],
  pillar: () => [cyl('#b0552e', 0, 0, 0, 1.12, 0.86, 0.36, 9), cyl('#d07a44', 0, 0.33, 0, 0.9, 0.98, 0.2, 9), cyl('#b85e34', 0, 0.52, 0, 0.92, 0.72, 0.28, 9), cyl('#dc8a50', 0, 0.78, 0, 0.8, 0.92, 0.13, 9), cyl('#b85e34', 0, 0.9, 0, 0.92, 0.78, 0.1, 9)],
};
/** A radar tower: the frame, and the dish that turns (its own model). */
export const RADAR = [box('#5a626e', 0, 0, 0, 9, 0.8, 9), ...[[-3, -3], [3, -3], [-3, 3], [3, 3]].flatMap(([x, z]) => [box('#8a94a4', x, 0, z, 0.8, 26, 0.8)]), ...[5, 11, 17, 23].flatMap((y) => [box('#d8593a', 0, y, 3, 6.6, 0.5, 0.5), box('#d8593a', 0, y, -3, 6.6, 0.5, 0.5), box('#d8593a', 3, y, 0, 0.5, 0.5, 6.6), box('#d8593a', -3, y, 0, 0.5, 0.5, 6.6)]), box('#6a7280', 0, 26, 0, 9, 1, 9), ring('#ffd23f', 0, 27.4, 0, 4.2, 0.16, [Math.PI / 2], 18), box('#4a525e', 0, 2, 0, 3.4, 4.6, 3.4), glow(box('#ffe9a0', 0, 3.4, 1.72, 1.6, 1.2, 0.06))];
export const DISH = [cyl('#5a626e', 0, 0, 0, 0.6, 0.5, 3.6, 8), dome('#eef2f6', 0, 0, 0, 6, [1, 0.42, 1], 18), ring('#d8593a', 0, 0, 0, 6, 0.22, [Math.PI / 2], 24), cyl('#8a94a4', 0, -3.4, 0, 0.12, 0.12, 3.6, 5), glow(ball('#ff4a3a', 0, -3.6, 0, 0.5))];

/** A building w by d by h: look 1 an old base hut, 2 a city block with windows and plants. */
export function house(w, d, h, look, place, r) {
  const wall = look === 2 ? ['#a8a49c', '#94a0a6', '#b0a088', '#8f9a8c'][Math.floor(r() * 4)] : { valley: '#a4a89c', canyon: '#c89a6e', snow: '#a8b8c8', city: '#a0a4a8', ember: '#5c525a' }[place.id], roof = { valley: '#5c6a58', canyon: '#8a4a2c', snow: '#f6fbff', city: '#6c8a4a', ember: '#3a3036' }[place.id], lit = place.id === 'ember' ? '#ff8a2a' : '#ffe08a';
  const out = [box(wall, 0, -3, 0, w, h + 3, d), box('#50565e', 0, -3, 0, w + 0.8, 4.2, d + 0.8), box(roof, 0, h, 0, w + 0.9, 0.8, d + 0.9)];
  if (look === 1) {
    out.push(box('#7a828c', w * 0.2, h + 0.8, 0, w * 0.3, 1.8, d * 0.3), cyl('#8a929c', -w * 0.3, h + 0.6, -d * 0.2, 0.7, 0.7, 3, 8), box('#d8a03a', 0, 0, d / 2 + 0.08, Math.min(6, w * 0.5), Math.min(6.4, h * 0.7), 0.2), box('#3a4048', 0, 0, d / 2 + 0.14, Math.min(5.2, w * 0.43), Math.min(5.8, h * 0.63), 0.2));
    for (const s of [-1, 1]) if (h > 9) out.push(glow(box(lit, s * (w / 2 + 0.05), h * 0.68, 0, 0.12, 1.3, d * 0.5)));
    return out;
  }
  for (let y = 4; y < h - 3; y += 4.4) for (const [n, far, turn] of [[w, d, 0], [d, w, 1]]) for (const s of [-1, 1]) for (let i = 0, k = Math.floor((n - 3) / 4); i < k; i++) {
    if (r() < 0.25) continue;
    const q = (i - (k - 1) / 2) * 4, on = r() < 0.2, b = turn ? box(on ? '#ffd87a' : '#46586a', s * (far / 2 + 0.05), y, q, 0.14, 2.3, 2.2) : box(on ? '#ffd87a' : '#46586a', q, y, s * (far / 2 + 0.05), 2.2, 2.3, 0.14);
    out.push(on ? glow(b) : b);
  }
  // The plants are winning.
  for (let i = 0; i < 3; i++) out.push(ball(i % 2 ? '#5a9a3e' : '#74b44a', (r() - 0.5) * w * 0.8, h + 0.7, (r() - 0.5) * d * 0.8, 1.6 + r() * 1.8, [1.2, 0.6, 1.2]));
  const s = r() < 0.5 ? -1 : 1, l = 4 + r() * h * 0.4;
  out.push(box('#5a9a3e', (r() - 0.5) * w * 0.5, h - l, s * (d / 2 + 0.2), 2.4, l + 0.5, 0.4), box('#74b44a', (r() - 0.5) * w * 0.5, h - l * 0.6, s * (d / 2 + 0.25), 1.6, l * 0.6 + 0.5, 0.45));
  return out;
}
export const wall = (w, d, h, place) => { const c = { valley: '#8a8f86', canyon: '#b07a50', snow: '#c0ccd8', city: '#8c8f92', ember: '#4c444c' }[place.id], n = Math.max(w, d), out = [box(c, 0, -3, 0, w, h + 3, d)]; for (let i = -n / 2 + 1.5; i < n / 2; i += 5) out.push(box(place.id === 'snow' ? '#fff' : '#d8a03a', w > d ? i : 0, h, w > d ? 0 : i, w > d ? 1.8 : d + 1, 0.7, w > d ? w > 0 ? d + 0.5 : 1 : 1.8)); return out; };
