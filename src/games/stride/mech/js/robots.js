/**
 * The mechs and robots, all built in code from little boxes, balls and cylinders (js/kit.js): legs that stride, a body that turns on its hips
 * and arms that fire. The walk is Iron Stride's by Ron Sissons (MIT); the shapes are ours.
 */
import * as THREE from 'three';
import { ball, box, cyl, dome, glow, join, ring } from './kit.js';

const DARK = '#23262e', STEEL = '#8d97a8', GREY = '#525a69';
const both = (fn) => [...fn(-1), ...fn(1)];

/** c: [main, trim, accent], eye colour, and what each part is made of (the usual shape if left out). */
function legs([a, b, d], w = 1) {
  return {
    hips: [box(b, 0, -0.55, 0, 2.7 * w, 1.1, 1.9), cyl(GREY, 0, 0.4, 0, 1, 1, 0.5, 10), box(d, 0, -0.3, 0.96, 0.9, 0.6, 0.1)],
    upper: [cyl(GREY, 0, -0.55, 0, 0.75, 0.75, 1.1, 10, [0, 0, 0]), box(a, 0, -2.7, 0, 1.15 * w, 2.5, 1.4), box(b, 0, -1.5, 0.72, 0.7 * w, 1, 0.16), cyl(STEEL, 0, -2.6, -0.85, 0.16, 0.16, 2.1, 6)],
    knee: [ball(GREY, 0, 0, 0, 0.72), box(a, 0, -2.5, -0.1, 1 * w, 2.1, 1.25), box(d, 0, -0.75, 0.55, 1.15 * w, 0.95, 0.45), box(b, 0, -2, 0.55, 0.6 * w, 1, 0.14)],
    foot: [box(b, 0, -0.28, 0.35, 1.7 * w, 0.6, 2.7), box(DARK, 0, -0.32, 1.6, 1.8 * w, 0.42, 0.5), box(DARK, 0, -0.32, -0.95, 1.4 * w, 0.42, 0.5), ball(GREY, 0, 0.2, -0.1, 0.55)],
  };
}
const gun = (a, b, len = 1.7, thick = 0.24) => [ball(GREY, 0, 0, 0, 0.72), box(a, 0, -0.95, 1.1, 0.95, 1, 2.9), box(b, 0, -0.55, 0.3, 1.1, 0.7, 1.1), cyl(DARK, 0, -0.45 - len / 2, 2.5 + len / 2, thick, thick, len, 8, [Math.PI / 2]), ring(STEEL, 0, -0.45, 2.7 + len, thick + 0.06, 0.08, [0], 10)];
const pods = (b, d) => both((s) => [box(b, s * 1.45, 2.75, -0.3, 1.5, 1.2, 1.9), ...[-0.35, 0.35].flatMap((x) => [0.3, 0.85].map((y) => cyl(d, s * 1.45 + x, 2.75 + y, 0.68, 0.2, 0.2, 0.08, 8, [Math.PI / 2])))]);
const eyes = (c, x, y, z, r = 0.3) => both((s) => [glow(ball(c, s * x, y, z, r))]);
const visor = (c, y, z, w = 1.9, h = 0.55) => [box(DARK, 0, y - 0.12, z - 0.12, w + 0.3, h + 0.24, 0.3), glow(box(c, 0, y, z, w, h, 0.16))];

/** The pupil's mech in its paint. */
const hero = (c, eye) => ({
  c, ...legs(c, 1.08),
  torso: [box(c[1], 0, 0, 0, 3.6, 0.6, 2.6), box(c[0], 0, 0.5, 0, 4, 2.2, 3), box(c[0], 0, 0.9, 1.5, 2.6, 1.3, 0.5), box(c[2], 0, 1.05, 1.78, 1.5, 0.28, 0.08), glow(cyl(eye, 0, 1.6, 1.78, 0.32, 0.32, 0.1, 12, [Math.PI / 2])), box(GREY, 0, 0.8, -1.7, 2.4, 1.5, 0.6), ...both((s) => [box(c[1], s * 2.15, 1.7, 0, 0.9, 1.15, 2.3), box(c[2], s * 2.15, 2.86, 0, 0.92, 0.14, 1.5), cyl(DARK, s * 0.75, 1.9, -1.9, 0.28, 0.34, 1, 8)]),
    box(c[0], 0, 2.7, 0.15, 1.7, 1.15, 1.7), box(c[1], 0, 3.75, 0.05, 1.3, 0.25, 1.5), ...visor(eye, 3.05, 1.02, 1.35, 0.42), cyl(STEEL, -0.95, 3, -0.4, 0.05, 0.05, 2, 5), ball(c[2], -0.95, 5.1, -0.4, 0.16), ...both((s) => [box(c[1], s * 1.75, 2.85, -0.7, 1.15, 0.95, 1.6), cyl(DARK, s * 1.75, 3.32, 0.14, 0.32, 0.32, 0.08, 10, [Math.PI / 2])])],
  arm: gun(c[0], c[1]), top: 4,
});
export const HAT_BITS = {
  none: [], party: [cyl('#ff5a9a', 0, 0, 0, 0.75, 0.03, 1.9, 12), ring('#ffe45a', 0, 0.15, 0, 0.74, 0.12), ring('#5ad0ff', 0, 0.8, 0, 0.45, 0.09), ball('#ffe45a', 0, 1.95, 0, 0.25)],
  viking: [dome('#b8893a', 0, 0, 0, 0.95), ring('#7a5520', 0, 0.08, 0, 0.95, 0.13), ...both((s) => [cyl('#fff4da', s * 1.2, 0.35, 0, 0.27, 0.2, 0.75, 8, [0, 0, -s * 1.25]), cyl('#fff4da', s * 1.62, 0.65, 0, 0.2, 0.02, 1.1, 8, [0, 0, -s * 0.15])])],
  propeller: [dome('#ff5a5a', 0, 0, 0, 0.85), ring('#ffe45a', 0, 0.06, 0, 0.85, 0.11), cyl('#444', 0, 0.8, 0, 0.06, 0.06, 0.4, 6)],
  crown: [cyl('#ffc928', 0, 0, 0, 0.8, 0.95, 0.75, 12), ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.283; return [cyl('#ffc928', Math.cos(a) * 0.85, 0.7, Math.sin(a) * 0.85, 0.26, 0.02, 0.75, 6), ball(i % 2 ? '#ff4a6a' : '#4ac0ff', Math.cos(a) * 0.93, 0.36, Math.sin(a) * 0.93, 0.15)]; }).flat()],
};

const FOES = {
  zipper: (gold) => { const c = gold ? ['#ffcf2a', '#c98a10', '#fff6c2'] : ['#f2c43a', '#7a5a1c', '#ffffff'], e = gold ? '#7dffff' : '#ff5a2a'; return { c, ...legs(c, 0.8), torso: [ball(c[0], 0, 1.7, 0, 1.75), ring(c[1], 0, 1.5, 0, 1.72, 0.18), ...eyes(e, 0.55, 2.05, 1.5, 0.36), box(c[1], 0, 3.3, -0.2, 0.3, 0.5, 1.2), cyl(STEEL, 0.6, 3.1, -0.4, 0.05, 0.05, 1.5, 5), ball(e, 0.6, 4.7, -0.4, 0.17)], arm: gun(c[1], c[0], 1, 0.18) }; },
  basher: () => { const c = ['#d8433a', '#6a1f22', '#ffd0a0']; return { c, ...legs(c, 1), torso: [box(c[0], 0, 0.2, 0, 3.9, 2.4, 2.9), box(c[1], 0, 0, 0.4, 4.1, 0.8, 3), box(DARK, 0, 0.95, 1.5, 2.6, 0.55, 0.1), ...[-0.9, -0.3, 0.3, 0.9].map((x) => box('#fff2dc', x, 0.98, 1.56, 0.32, 0.48, 0.08)), ...visor('#ffe45a', 1.75, 1.5, 2.2, 0.4), box(c[1], 0, 2.6, -0.2, 3, 0.5, 2), ...both((s) => [cyl(c[2], s * 1.4, 2.9, 0, 0.3, 0.02, 1, 6)])], arm: gun(c[0], c[1]) }; },
  sniper: () => { const c = ['#4a8a7a', '#20443c', '#b8ffe0']; return { c, ...legs(c, 0.75), torso: [box(c[0], 0, 0, 0, 2.2, 2.6, 2), box(c[1], 0, 2.5, -0.1, 1.5, 1.3, 1.6), glow(cyl('#ff3a3a', 0, 3.1, 0.8, 0.42, 0.42, 0.2, 14, [Math.PI / 2])), ring(DARK, 0, 3.1, 0.8, 0.5, 0.12, [0], 14), cyl(STEEL, 0, 3.8, -0.3, 0.05, 0.05, 1.6, 5)], arm: gun(c[1], c[0], 4.2, 0.17) }; },
  heavy: () => { const c = ['#8a6238', '#46301c', '#ffb84a']; return { c, ...legs(c, 1.3), torso: [box(c[0], 0, 0.1, 0, 4.8, 2.6, 3.6), box(c[1], 0, -0.1, 0.1, 5, 0.7, 3.8), box(c[1], 0, 1.8, 1.8, 2.6, 0.9, 0.3), ...eyes('#ff6a2a', 0.7, 2.25, 1.98, 0.32), box(c[2], 0, 0.8, 1.84, 3, 0.25, 0.08), ...pods(c[1], c[2])], arm: gun(c[0], c[1], 1.5, 0.36) }; },
  clanker: () => { const c = ['#7d9a3a', '#3d4a20', '#ffc928']; return { c, ...legs(c, 1.35), torso: [box(c[0], 0, 0.2, 0, 4.9, 2.7, 3.6), box(c[2], 0, 0.1, 0.1, 5.1, 0.5, 3.8), box(c[2], 0, 2.8, 0.2, 2.8, 1.3, 2.4), ...eyes('#ff8a1f', 0.65, 3.6, 1.45, 0.32), box(DARK, 0, 2.3, 1.7, 3.4, 0.9, 0.5), ...[-1.3, -0.65, 0, 0.65, 1.3].map((x) => cyl(STEEL, x, 2.2, 2.05, 0.2, 0.03, 0.5, 5, [Math.PI])), ...both((s) => [cyl(GREY, s * 1.9, 2.8, -1.2, 0.35, 0.42, 2, 8), box(c[2], s * 2.6, 1.6, 0, 0.8, 1.4, 2.4)])], arm: gun(c[2], c[1], 1.4, 0.42) }; },
  dune: () => { const c = ['#e0a83a', '#8a4f1c', '#3ae0d0']; return { c, ...legs(c, 1), torso: [ball(c[0], 0, 1.6, -0.2, 2.2, [1.05, 0.95, 1]), box(c[1], 0, -0.1, 0, 3.4, 0.7, 2.6), ball(c[1], 0, 3.2, 0.5, 1.15, [1, 0.85, 1.2]), ...eyes(c[2], 0.5, 3.4, 1.5, 0.3), ...both((s) => [cyl('#fff0c8', s * 0.9, 3.9, 0.5, 0.32, 0.2, 1.3, 7, [0, 0, -s * 0.6]), cyl('#fff0c8', s * 1.55, 5, 0.5, 0.2, 0.02, 1.7, 7, [0, 0, s * 0.25]), ball(c[1], s * 2, 2.6, -0.2, 0.95)]), ring(c[2], 0, 1.6, 0, 2.2, 0.13, [Math.PI / 2], 20)], arm: gun(c[0], c[1], 1.6, 0.26) }; },
  frost: () => { const c = ['#a8d8f8', '#4a78b0', '#ffffff']; return { c, ...legs(c, 1.2), torso: [box(c[0], 0, 0.1, 0, 4.4, 2.7, 3.2), box(c[1], 0, -0.1, 0, 4.6, 0.6, 3.4), box(c[0], 0, 2.8, 0.2, 2.2, 1.7, 2.1), ...visor('#3ad0ff', 3.6, 1.25, 1.8, 0.4), ...[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) => cyl(c[2], x, [2.4, 2, 1.6, 2, 2.4][i], 1.35, 0.03, 0.24, [0.8, 1.1, 1.5, 1.1, 0.8][i], 6)), box(c[2], 0, 4.45, 0.2, 2.4, 0.35, 2.3), ...both((s) => [0, 1, 2].map((i) => cyl('#e8f8ff', s * (1.9 + i * 0.45), 2.5, -0.6 + i * 0.6, 0.35, 0.02, 1.9 - i * 0.4, 6, [0, 0, -s * 0.35])))], arm: gun(c[0], c[1], 1.6, 0.32) }; },
  fizz: () => { const c = ['#9a4ae0', '#4a1f80', '#ff7ad8']; return { c, ...legs(c, 0.95), torso: [cyl(c[0], 0, 0, 0, 1.7, 2.2, 2.6, 10), ring(c[2], 0, 0.6, 0, 1.9, 0.16, [Math.PI / 2], 18), ring(c[2], 0, 2.6, 0, 2.05, 0.2, [Math.PI / 2], 18), glow(ball('#ffe83a', 0, 3.6, 0, 0.75)), ...Array.from({ length: 6 }, (_, i) => glow(cyl('#fff8a0', 0, 3.55, 0, 0.05, 0.05, 1.5, 4, [Math.sin(i * 2.1) * 1.4, i, Math.cos(i * 1.7) * 1.4]))), ...both((s) => [glow(ball('#ffe83a', s * 0.75, 1.7, 1.85, s > 0 ? 0.5 : 0.34)), ring(DARK, s * 0.75, 1.7, 1.85, s > 0 ? 0.56 : 0.4, 0.1, [0], 14), cyl(STEEL, s * 1.7, 2.6, -0.5, 0.12, 0.12, 2.2, 6), glow(ball(c[2], s * 1.7, 5, -0.5, 0.34))])], glass: [0, 2.7, 0, 1.75], arm: gun(c[0], c[1], 1.8, 0.28) }; },
  warlord: () => { const c = ['#a8202c', '#241a20', '#ffc93a']; return { c, ...legs(c, 1.25), torso: [box(c[1], 0, -0.1, 0, 4.6, 0.7, 3.4), box(c[0], 0, 0.4, 0, 4.7, 2.4, 3.3), box(c[2], 0, 0.75, 1.68, 2.2, 0.3, 0.1), box(c[1], 0, 1.3, 1.7, 1.6, 1.1, 0.1), glow(cyl('#ff7a2a', 0, 1.85, 1.8, 0.42, 0.42, 0.1, 6, [Math.PI / 2])), box(c[1], 0, 2.75, 0.2, 2.2, 1.5, 2.1), ...both((s) => [glow(box('#ff6a1f', s * 0.5, 3.45, 1.28, 0.7, 0.24, 0.1, [0, 0, s * 0.3])), box(c[0], s * 2.7, 1.5, 0, 1.4, 1.6, 2.7), cyl(c[2], s * 2.9, 3, 0, 0.4, 0.02, 1.6, 6, [0, 0, -s * 0.3]), cyl(c[2], s * 2.6, 3, -0.9, 0.3, 0.02, 1.1, 6, [0, 0, -s * 0.3])]), box(DARK, 0, 2.75, 1.25, 1.5, 0.45, 0.4), cyl(c[2], 0, 4.2, 0.2, 1.1, 1.25, 0.5, 8), ...Array.from({ length: 8 }, (_, i) => cyl(c[2], Math.cos((i / 8) * 6.283) * 1.12, 4.6, 0.2 + Math.sin((i / 8) * 6.283) * 1.12, 0.26, 0.02, i % 2 ? 0.8 : 1.4, 5)), ...pods(c[1], c[2])], arm: gun(c[0], c[2], 1.8, 0.36) }; },
};
const OTHERS = {
  drone: { body: [ball('#5a6ad8', 0, 0, 0, 1.7, [1, 0.75, 1]), ring('#2c3480', 0, -0.1, 0, 1.75, 0.22, [Math.PI / 2], 16), glow(ball('#ffe45a', 0, 0.1, 1.45, 0.5)), ring(DARK, 0, 0.1, 1.5, 0.55, 0.12, [0], 12), cyl(DARK, 0, -1.6, 1.4, 0.18, 0.18, 1.6, 6, [Math.PI / 2]), ...both((s) => [box('#2c3480', s * 2.2, 0.1, 0, 1.6, 0.25, 0.4), cyl('#8090ff', s * 3, -0.1, 0, 0.28, 0.28, 0.7, 8)])], rotors: [[-3, 0.7, 0], [3, 0.7, 0]] },
  turret: { base: [cyl('#4a4f5c', 0, 0, 0, 2.2, 1.5, 1.4, 8), cyl(GREY, 0, 1.3, 0, 0.9, 0.8, 2.6, 8), ring('#ff8a1f', 0, 1.4, 0, 1.5, 0.14, [Math.PI / 2], 16)], head: [box('#c8602a', 0, -0.9, 0, 2.7, 1.9, 2.7), box('#6a2c14', 0, 1, -0.1, 2, 0.35, 2), ...eyes('#ffe45a', 0.6, 0.4, 1.38, 0.26), ...both((s) => [cyl(DARK, s * 0.75, -1.65, 2.4, 0.28, 0.28, 2.3, 8, [Math.PI / 2]), ring(STEEL, s * 0.75, -0.5, 3.5, 0.32, 0.09, [0], 10)])] },
  truck: { body: [box('#4d6b8a', 0, 1.1, 3.3, 3, 2.4, 2.4), box('#2a3a50', 0, 0.8, 0, 3, 0.5, 9), box('#d8953a', 0, 1.3, -1.5, 3.2, 1, 5.6), ...[[-0.8, -3.2], [0.7, -2], [-0.6, -0.7], [0.8, 0.4]].map(([x, z], i) => (i % 2 ? cyl(['#7a8aa0', '#c04a3a'][i >> 1], x, 2.3, z, 0.7, 0.7, 1.2, 8) : box(['#9aa8b8', '#5a9a6a'][i >> 1], x, 2.3, z, 1.3, 1.1, 1.3, [0, i]))), glow(box('#bff4ff', 0, 2.1, 4.52, 2.3, 0.8, 0.06)), ...both((s) => [glow(cyl('#ffe9a0', s * 1.05, 1.4, 4.54, 0.24, 0.24, 0.06, 8, [Math.PI / 2])), ...[-3.4, -1.2, 3.2].map((z) => cyl(DARK, s * 1.55, 0.35, z, 0.9, 0.9, 0.6, 12, [0, 0, Math.PI / 2]))])] },
  mast: { body: [cyl('#4a4f5c', 0, 0, 0, 2.2, 1.7, 1, 8), ...[0, 1, 2].map((i) => cyl('#c84a3a', Math.cos(i * 2.094) * 0.9, 0.8, Math.sin(i * 2.094) * 0.9, 0.16, 0.12, 11, 5, [Math.sin(i * 2.094) * -0.06, 0, Math.cos(i * 2.094) * 0.06])), ...[3, 5.5, 8, 10.5].map((y) => ring(y % 1 ? '#fff' : '#c84a3a', 0, y, 0, 1.05 - y * 0.05, 0.11, [Math.PI / 2], 3)), glow(ball('#ff3a3a', 0, 12.4, 0, 0.55))] },
};

const cache = new Map();
/** Joined geometry for a list, made once for each key. */
function made(key, list) { if (!cache.has(key)) cache.set(key, join(list()).parts); return cache.get(key); }
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const metal = () => new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 38, specular: 0x3c4450 });
const GLASS = new THREE.MeshPhongMaterial({ color: 0xc8f0ff, transparent: true, opacity: 0.28, shininess: 120, specular: 0xffffff, depthWrite: false });
const BUBBLE = new THREE.MeshPhongMaterial({ color: 0x5ac8ff, transparent: true, opacity: 0.36, shininess: 120, specular: 0xffffff, emissive: 0x1a5a90, depthWrite: false, side: THREE.DoubleSide });
const BLADE = new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });

export class Rig {
  /** kind: 'hero' or a robot's; look: the pupil's { paint: [3 colours], paintId, laser, hat }. */
  constructor(scene, kind, T, look) {
    this.scene = scene; this.root = new THREE.Group(); this.mat = metal(); this.kind = kind; this.s = T?.s ?? 1; this.hurtT = 0; this.kick = [0, 0];
    this.turn = new THREE.Group(); this.turn.scale.setScalar(this.s); this.root.add(this.turn);
    if (kind === 'hero' || kind === 'golden' || FOES[kind]) this.biped(kind, look); else this.other(kind);
    if (T?.tricks?.includes('bubble')) { this.bubble = new THREE.Mesh(new THREE.SphereGeometry(7.4, 28, 18), BUBBLE); this.bubble.position.y = 5.6; this.bubble.visible = false; this.turn.add(this.bubble); }
    scene.add(this.root);
  }
  part(key, list, parent) {
    const g = new THREE.Group();
    for (const p of made(key, () => list)) { const m = new THREE.Mesh(p.geometry, p.mat === 'Glow' ? GLOW : this.mat); m.castShadow = p.mat !== 'Glow'; m.receiveShadow = p.mat !== 'Glow'; g.add(m); }
    parent.add(g);
    return g;
  }
  biped(kind, look) {
    const eye = look ? `#${(look.laser === 0xffffff ? 0xff8af0 : look.laser).toString(16).padStart(6, '0')}` : '', d = kind === 'hero' ? hero(look.paint, eye) : kind === 'golden' ? FOES.zipper(true) : FOES[kind](), id = kind === 'hero' ? `hero-${look.paintId}` : kind, group = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    this.hips = group(this.turn, 0, 5.65, 0); this.part(`${id}.hips`, d.hips, this.hips);
    this.legs = [-1, 1].map((side) => { const upper = group(this.hips, side * 1.6, 0, 0), knee = group(upper, 0, -2.8, 0), foot = group(knee, 0, -2.6, -0.15); this.part(`${id}.upper`, d.upper, upper); this.part(`${id}.knee`, d.knee, knee); this.part(`${id}.foot`, d.foot, foot); return { side, upper, knee, foot }; });
    this.torso = group(this.turn, 0, 6.1, 0); this.part(`${id}.torso${eye}`, d.torso, this.torso);
    const wide = kind === 'heavy' || kind === 'clanker' ? 3.1 : kind === 'warlord' ? 3.2 : kind === 'frost' || kind === 'hero' ? 2.95 : kind === 'sniper' ? 1.75 : kind === 'zipper' || kind === 'golden' ? 2.2 : 2.6;
    this.arms = [-1, 1].map((side) => { const a = group(this.torso, side * wide, 1.5, 0); this.part(`${id}.arm`, d.arm, a); return a; });
    if (d.glass) { const [x, y, z, r] = d.glass, m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, 6.3, 0, 1.75), GLASS); m.position.set(x, y + 0.2, z); m.userData.own = true; this.torso.add(m); }
    if (kind === 'hero') { this.hat = group(this.torso, 0, 4, 0.1); if (HAT_BITS[look.hat]?.length) this.part(`hat-${look.hat}`, HAT_BITS[look.hat], this.hat); if (look.hat === 'propeller') this.blades([[0, 1.25, 0]], this.hat, 1.5); }
  }
  blades(at, parent, r = 1.9) { this.spin = [...(this.spin ?? []), ...at.map(([x, y, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, 0.42).rotateX(-Math.PI / 2), BLADE); m.userData.own = true; m.position.set(x, y, z); parent.add(m); return m; })]; }
  other(kind) {
    const d = OTHERS[kind];
    if (d.body) this.part(kind, d.body, this.turn);
    if (d.base) { this.part(`${kind}.base`, d.base, this.turn); this.torso = new THREE.Group(); this.torso.position.y = 4.8; this.turn.add(this.torso); this.part(`${kind}.head`, d.head, this.torso); }
    if (d.rotors) this.blades(d.rotors, this.turn);
  }
  stride(phase, k, t) {
    for (const L of this.legs) { const p = phase + (L.side > 0 ? Math.PI : 0), up = -Math.sin(p) * 0.52 * k, kn = Math.max(0, Math.cos(p)) * 0.85 * k; L.upper.rotation.x = up; L.knee.rotation.x = kn; L.foot.rotation.x = -(up + kn) * 0.75; }
    const bob = Math.abs(Math.cos(phase)) * 0.3 * k + Math.sin(t * 1.8) * 0.05 * (1 - k);
    this.hips.position.y = 5.6 + bob; this.torso.position.y = 6.05 + bob; this.torso.rotation.z = Math.sin(phase) * 0.035 * k;
  }
  /** Puts the rig where robot (or pupil) e now is. */
  pose(e, dt, t) {
    this.root.position.set(e.x, e.y, e.z); this.root.rotation.y = e.yaw;
    this.near = (this.near ?? 0) + (Math.min(1, (e.speed ?? 0) / 5) - (this.near ?? 0)) * Math.min(1, dt * 8);
    if (this.legs) this.stride(e.phase, this.near, t + this.s * 7);
    if (this.torso) { this.torso.rotation.y = e.you ? e.look - e.yaw : e.twist; }
    if (this.arms) this.arms.forEach((a, i) => { this.kick[i] = Math.max(0, this.kick[i] - dt * 5); a.position.z = -this.kick[i] * 0.9; a.rotation.x = e.you ? -e.pitch : e.act?.k === 'stomp' ? -1.6 * Math.min(1, e.act.t * 1.4) : 0; });
    if (e.act?.k === 'stomp') { const u = e.act.t < 1.2 ? Math.sin((e.act.t / 1.2) * 1.57) * 3.2 : Math.max(0, 3.2 - (e.act.t - 1.2) * 22); this.root.position.y += u; }
    if (e.act?.k === 'charge' && e.act.t < 1 && this.torso) this.torso.rotation.x = 0.35; else if (this.torso) this.torso.rotation.x = e.act ? 0.45 : 0;
    if (this.spin) for (const m of this.spin) m.rotation.y = t * 31;
    if (e.T?.fly) { this.turn.rotation.y = e.twist; this.turn.rotation.x = Math.min(0.3, (e.speed ?? 0) * 0.02); this.turn.rotation.z = Math.sin(t * 2 + e.phase) * 0.08; }
    const hit = Math.max(0, e.hurt ?? 0) / 0.12, gold = e.kind === 'golden' ? 0.25 + 0.15 * Math.sin(t * 6) : 0;
    this.mat.emissive.setRGB(hit * 0.75 + gold, hit * 0.6 + gold * 0.75, hit * 0.5);
    if (e.you) { const f = e.over > 0 ? 0.28 + 0.14 * Math.sin(t * 14) : e.jam > 0 ? 0.4 : 0; this.mat.emissive.setRGB(f, e.over > 0 ? f * 0.75 : f * 0.15, 0); this.root.visible = !e.down && !e.cockpit && !(e.safe > 0 && e.blink && Math.sin(t * 22) > 0.55); }
    if (this.bubble) { this.bubble.visible = e.bubble > 0; this.bubble.scale.setScalar(1 + 0.03 * Math.sin(t * 8)); }
  }
  /** The end of an arm in the world. */
  muzzle(side, out) { const a = this.arms?.[side]; this.root.updateMatrixWorld(true); return a ? out.set(0, -0.4, 4.4).applyMatrix4(a.matrixWorld) : out.copy(this.root.position); }
  dispose() { this.scene.remove(this.root); this.mat.dispose(); this.root.traverse((o) => { if (o.userData.own || o === this.bubble) o.geometry.dispose(); }); }
}
