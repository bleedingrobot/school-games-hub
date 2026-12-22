/**
 * The heroes, built from shapes: a big round head, a small body, and gloves and boots that float beside them (so every
 * punch and kick can stretch as far as it likes). The front is +z; posing them is pose() at the foot.
 */
import * as THREE from 'three';
import { HEROES, type HeroId } from './heroes';
import { ball, box, cone, join, outline, ring, shape, toon, tube } from './shapes';
import { MOVES, type Fight, type Fighter } from './sim';

type Geo = THREE.BufferGeometry;
const DARK = '#2b2138';

interface Parts { head: Geo[]; body: Geo[]; hand: Geo[]; foot: Geo[]; eyeY: number; eyeX: number; eyeZ: number; eyeR: number }

/** Darker or lighter by a share. */
const shade = (hex: string, by: number) => {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color(by > 0 ? '#ffffff' : '#1a1030'), Math.abs(by));
  return `#${c.getHexString()}`;
};

function parts(id: HeroId, colour: number): Parts {
  const { body: b, light: l, cape } = HEROES[id].colours[colour] ?? HEROES[id].colours[0];
  const d = shade(b, -0.25);
  const p: Parts = {
    head: [], body: [ball(0.33, b, { at: [0, 0.44, 0], size: [1, 1, 0.9] })],
    hand: [ball(0.17, cape), ring(0.12, 0.045, shade(cape, 0.45), { at: [0, 0, -0.12] })],
    foot: [ball(0.17, cape, { at: [0, 0, 0.05], size: [0.85, 0.7, 1.25] })],
    eyeY: 1.06, eyeX: 0.18, eyeZ: 0.4, eyeR: 0.135,
  };
  const mask = (y: number, r: number, z = 0) => ball(r, DARK, { at: [0, y, z], size: [1.03, 0.36, 1.03] });
  // A star on every chest.
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.055 : 0.125;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const badge = shape(new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false }), '#ffe14d', { at: [0, 0.47, 0.3] });
  switch (id) {
    case 'kiwi':
      p.head.push(ball(0.47, b, { at: [0, 1.0, 0] }), mask(1.06, 0.475), ball(0.2, l, { at: [0, 0.86, 0.33], size: [1.1, 0.8, 0.7] }),
        cone(0.075, 0.62, l, { at: [0, 0.8, 0.72], turn: [Math.PI / 2 + 0.22, 0, 0] }), tube(0.075, 0.1, 0.12, shade(l, -0.15), { at: [0, 0.875, 0.44], turn: [Math.PI / 2 + 0.22, 0, 0] }));
      for (let i = 0; i < 5; i++) p.head.push(cone(0.05, 0.3, d, { at: [(i - 2) * 0.07, 1.5, -0.05 - Math.abs(i - 2) * 0.03], turn: [-0.35, 0, -(i - 2) * 0.35] }, 6));
      p.body.push(ball(0.22, l, { at: [0, 0.42, 0.16], size: [1, 1.1, 0.7] }), badge);
      break;
    case 'woolly': {
      p.head.push(ball(0.36, l, { at: [0, 0.98, 0.12], size: [0.95, 1, 0.95] }), mask(1.06, 0.36, 0.12));
      const puffs: [number, number, number, number][] = [[0, 1.42, 0, 0.25], [-0.24, 1.35, 0, 0.21], [0.24, 1.35, 0, 0.21], [-0.36, 1.12, -0.08, 0.2], [0.36, 1.12, -0.08, 0.2], [0, 1.3, -0.25, 0.27], [-0.25, 1.05, -0.26, 0.25], [0.25, 1.05, -0.26, 0.25], [0, 0.85, -0.25, 0.27], [0, 1.38, 0.2, 0.17], [-0.33, 0.87, -0.1, 0.18], [0.33, 0.87, -0.1, 0.18]];
      for (const [x, y, z, r] of puffs) p.head.push(ball(r, b, { at: [x, y, z] }, 12));
      p.head.push(ball(0.13, l, { at: [-0.47, 1.0, 0.1], size: [1.5, 0.6, 0.6], turn: [0, 0, 0.45] }), ball(0.13, l, { at: [0.47, 1.0, 0.1], size: [1.5, 0.6, 0.6], turn: [0, 0, -0.45] }),
        ball(0.06, '#ff9aae', { at: [0, 0.88, 0.46], size: [1.3, 0.8, 0.6] }));
      for (const [x, y, z] of [[0.2, 0.4, 0], [-0.2, 0.4, 0], [0, 0.35, 0.16], [0, 0.4, -0.2], [0.14, 0.55, 0.1], [-0.14, 0.55, 0.1]]) p.body.push(ball(0.2, b, { at: [x, y, z] }, 10));
      p.body.push(shape(badge, '#ffe14d', { at: [0, 0, 0.08] }));
      p.eyeZ = 0.43; p.eyeX = 0.155; p.eyeR = 0.125;
      break;
    }
    case 'penguin':
      p.head.push(ball(0.48, b, { at: [0, 1.0, 0] }), ball(0.4, l, { at: [0, 0.96, 0.13], size: [0.98, 0.92, 0.95] }), mask(1.07, 0.485),
        cone(0.13, 0.3, '#ffa52e', { at: [0, 0.86, 0.6], turn: [Math.PI / 2, 0, 0], size: [1.25, 1, 0.75] }), ball(0.09, d, { at: [0, 1.5, -0.02], size: [0.8, 1.4, 0.8] }));
      p.body.push(ball(0.28, l, { at: [0, 0.42, 0.11], size: [0.95, 1.05, 0.8] }), badge);
      break;
    case 'kea':
      p.head.push(ball(0.46, b, { at: [0, 1.0, 0] }), mask(1.07, 0.465), ball(0.22, l, { at: [0, 0.84, 0.28], size: [1.2, 0.7, 0.8] }),
        ball(0.15, '#59606e', { at: [0, 0.92, 0.5], size: [0.8, 0.9, 1.2] }), cone(0.1, 0.32, '#3c4250', { at: [0, 0.78, 0.66], turn: [Math.PI - 0.5, 0, 0] }));
      for (let i = 0; i < 4; i++) p.head.push(cone(0.07, 0.36, i % 2 ? '#ffb02e' : shade(b, 0.25), { at: [0, 1.48 - i * 0.09, -0.06 - i * 0.13], turn: [-0.75 - i * 0.2, 0, 0] }, 6));
      p.body.push(ball(0.23, l, { at: [0, 0.42, 0.14], size: [1, 1.1, 0.75] }), badge,
        cone(0.14, 0.45, d, { at: [0, 0.32, -0.42], turn: [-1.9, 0, 0], size: [1.2, 1, 0.4] }));
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.hand.push(cone(0.06, 0.3, i === 1 ? shade(b, 0.2) : d, { at: [s * 0.05, 0.03 + i * 0.05, -0.22], turn: [-1.7 - i * 0.2, 0, 0] }, 5));
      break;
    case 'tuatara':
      p.head.push(ball(0.45, b, { at: [0, 1.0, -0.02], size: [1.04, 0.94, 1] }), ball(0.32, b, { at: [0, 0.87, 0.3], size: [1.05, 0.7, 0.95] }), ball(0.29, l, { at: [0, 0.79, 0.29], size: [1.05, 0.55, 0.95] }), mask(1.09, 0.45),
        ball(0.03, d, { at: [-0.09, 0.95, 0.58] }, 8), ball(0.03, d, { at: [0.09, 0.95, 0.58] }, 8));
      for (let i = 0; i < 6; i++) p.head.push(cone(0.09, 0.26, l, { at: [0, 1.5 - i * 0.13, 0.08 - i * 0.12 - (i > 3 ? 0 : 0.02)], turn: [0.1 - i * 0.33, 0, 0], size: [0.5, 1, 1] }, 5));
      p.body.push(ball(0.36, b, { at: [0, 0.44, 0] }), ball(0.27, l, { at: [0, 0.42, 0.13], size: [1, 1.05, 0.85] }), badge,
        cone(0.17, 0.75, b, { at: [0, 0.26, -0.55], turn: [-1.75, 0, 0] }));
      p.eyeZ = 0.38;
      break;
    case 'robot':
      p.body = [box(0.56, 0.5, 0.46, b, { at: [0, 0.44, 0] }), ring(0.24, 0.05, d, { at: [0, 0.68, 0], turn: [Math.PI / 2, 0, 0] }), badge];
      p.head.push(box(0.92, 0.74, 0.72, b, { at: [0, 1.06, 0] }), box(0.78, 0.5, 0.1, l, { at: [0, 1.06, 0.35] }), tube(0.12, 0.12, 0.14, cape, { at: [-0.52, 1.06, 0], turn: [0, 0, Math.PI / 2] }), tube(0.12, 0.12, 0.14, cape, { at: [0.52, 1.06, 0], turn: [0, 0, Math.PI / 2] }),
        tube(0.025, 0.025, 0.3, d, { at: [0, 1.55, 0] }), ball(0.09, '#ffe14d', { at: [0, 1.73, 0] }), box(0.26, 0.05, 0.04, '#7dfcff', { at: [0, 0.89, 0.4] }));
      p.eyeZ = 0.4; p.eyeR = 0.12; p.eyeY = 1.1;
      break;
    case 'dragon':
      p.head.push(ball(0.45, b, { at: [0, 1.0, 0] }), ball(0.26, b, { at: [0, 0.87, 0.34], size: [1.1, 0.75, 0.9] }), ball(0.23, l, { at: [0, 0.8, 0.34], size: [1.1, 0.6, 0.9] }), mask(1.08, 0.455),
        ball(0.035, d, { at: [-0.1, 0.96, 0.56] }, 8), ball(0.035, d, { at: [0.1, 0.96, 0.56] }, 8),
        cone(0.09, 0.42, l, { at: [-0.24, 1.48, -0.1], turn: [-0.5, 0, 0.3] }), cone(0.09, 0.42, l, { at: [0.24, 1.48, -0.1], turn: [-0.5, 0, -0.3] }));
      p.body.push(ball(0.25, l, { at: [0, 0.42, 0.13], size: [1, 1.1, 0.8] }), badge, cone(0.13, 0.7, b, { at: [0, 0.27, -0.52], turn: [-1.8, 0, 0] }), cone(0.13, 0.22, l, { at: [0, 0.17, -0.9], turn: [-1.8, 0, 0], size: [1, 1, 0.4] }, 4));
      for (const s of [-1, 1]) p.body.push(cone(0.2, 0.62, shade(b, 0.25), { at: [s * 0.46, 0.8, -0.3], turn: [-0.3, 0, -s * 1.0], size: [1.2, 1, 0.18] }, 4));
      break;
    case 'tiger':
      p.head.push(ball(0.47, b, { at: [0, 1.0, 0] }), mask(1.08, 0.475), ball(0.2, l, { at: [-0.1, 0.84, 0.34], size: [0.9, 0.72, 0.8] }), ball(0.2, l, { at: [0.1, 0.84, 0.34], size: [0.9, 0.72, 0.8] }),
        ball(0.065, '#ff7a8a', { at: [0, 0.92, 0.51], size: [1.2, 0.8, 0.7] }));
      for (const s of [-1, 1]) {
        p.head.push(ball(0.17, b, { at: [s * 0.31, 1.42, -0.04], size: [1, 1, 0.55] }), ball(0.1, l, { at: [s * 0.31, 1.42, 0.05], size: [1, 1, 0.4] }));
        for (let i = 0; i < 2; i++) p.head.push(ball(0.12, DARK, { at: [s * 0.44, 0.92 - i * 0.14, 0.1], size: [0.35, 0.22, 1] }, 8));
      }
      for (let i = -1; i < 2; i++) p.head.push(ball(0.13, DARK, { at: [i * 0.13, 1.42 - Math.abs(i) * 0.03, 0.12], size: [0.24, 0.35, 1] }, 8));
      p.body.push(ball(0.24, l, { at: [0, 0.42, 0.14], size: [1, 1.1, 0.75] }), badge);
      for (let i = 0; i < 5; i++) p.body.push(ball(0.085, i % 2 ? DARK : b, { at: [0, 0.3 + i * i * 0.028, -0.36 - i * 0.1] }, 8));
      break;
  }
  return p;
}

export interface HeroModel {
  root: THREE.Group;
  /** Turns, leans and squashes; everything hangs from it. */
  lean: THREE.Group;
  head: THREE.Group;
  body: THREE.Group;
  hands: [THREE.Group, THREE.Group];
  feet: [THREE.Group, THREE.Group];
  eyes: THREE.Group;
  pupils: THREE.Mesh;
  cape: THREE.Mesh;
  bubble: THREE.Mesh;
  ice: THREE.Mesh;
  paint: THREE.MeshToonMaterial;
  turn: number;
  spin: number;
  blink: number;
  squash: number;
  dispose(): void;
}

export function buildHero(id: HeroId, colour: number): HeroModel {
  const p = parts(id, colour);
  const paint = toon();
  const line = outline(0.028);
  const junk: { dispose(): void }[] = [paint, line];
  const lean = new THREE.Group();
  const root = new THREE.Group();
  root.add(lean);
  const piece = (geo: Geo) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, paint), new THREE.Mesh(geo, line));
    junk.push(geo);
    lean.add(g);
    return g;
  };
  const head = piece(join(p.head));
  const body = piece(join(p.body));
  const handGeo = join(p.hand);
  const footGeo = join(p.foot);
  const hands: [THREE.Group, THREE.Group] = [piece(handGeo), piece(handGeo)];
  const feet: [THREE.Group, THREE.Group] = [piece(footGeo), piece(footGeo)];
  const glow = id === 'robot';
  const eyes = new THREE.Group();
  const flat = new THREE.MeshBasicMaterial({ vertexColors: true });
  junk.push(flat);
  const whites = join([-1, 1].map((s) => ball(p.eyeR, glow ? '#7dfcff' : '#ffffff', { at: [s * p.eyeX, 0, 0], size: [1, 1.15, 0.45] })));
  const dots = join([-1, 1].flatMap((s) => [ball(p.eyeR * 0.55, glow ? '#0d3b57' : '#1d1430', { at: [s * p.eyeX * 0.92, -0.01, p.eyeR * 0.36], size: [1, 1.15, 0.4] }, 12), ball(p.eyeR * 0.2, '#ffffff', { at: [s * p.eyeX * 0.92 + 0.03, 0.045, p.eyeR * 0.6], size: [1, 1, 0.4] }, 8)]));
  junk.push(whites, dots);
  const pupils = new THREE.Mesh(dots, flat);
  eyes.add(new THREE.Mesh(whites, flat), pupils);
  eyes.position.set(0, p.eyeY, p.eyeZ);
  head.add(eyes);
  const capeGeo = new THREE.PlaneGeometry(0.72, 0.85, 4, 6);
  capeGeo.translate(0, -0.425, 0);
  const capePaint = new THREE.MeshToonMaterial({ color: HEROES[id].colours[colour]?.cape ?? '#e8413c', side: THREE.DoubleSide, gradientMap: paint.gradientMap });
  const cape = new THREE.Mesh(capeGeo, capePaint);
  cape.position.set(0, 0.72, -0.3);
  lean.add(cape);
  const bubbleGeo = new THREE.SphereGeometry(1.02, 24, 18);
  const bubblePaint = new THREE.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: 0.35, depthWrite: false });
  const bubble = new THREE.Mesh(bubbleGeo, bubblePaint);
  bubble.position.y = 0.78;
  bubble.visible = false;
  const iceGeo = new THREE.BoxGeometry(1.35, 1.75, 1.35);
  const icePaint = new THREE.MeshToonMaterial({ color: '#a6ecff', transparent: true, opacity: 0.6, gradientMap: paint.gradientMap });
  const ice = new THREE.Mesh(iceGeo, icePaint);
  ice.position.y = 0.85;
  ice.visible = false;
  root.add(bubble, ice);
  junk.push(capeGeo, capePaint, bubbleGeo, bubblePaint, iceGeo, icePaint);
  return {
    root, lean, head, body, hands, feet, eyes, pupils, cape, bubble, ice, paint, turn: 1, spin: 0, blink: 2, squash: 0,
    dispose: () => { for (const j of junk) j.dispose(); },
  };
}

const ease = (t: number) => t * t * (3 - 2 * t);
const at = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const REST = { hand: [0.44, 0.62, 0.22], foot: [0.17, 0.12, 0.02] } as const;

/** Puts a hero in the pose for what its fighter is doing. `t` is the clock, `dt` the time since the last picture. */
export function pose(m: HeroModel, f: Fighter, fight: Fight, t: number, dt: number): void {
  const size = fight.size(f);
  m.root.position.set(f.x, f.y, 0);
  m.root.scale.setScalar(THREE.MathUtils.damp(m.root.scale.x, size, 10, dt));
  m.turn = THREE.MathUtils.damp(m.turn, f.face, 16, dt);
  const ground = f.ground >= 0;
  const moving = Math.min(1, Math.abs(f.vx) / f.hero.speed);
  const hr: number[] = [...REST.hand];
  const hl: number[] = [-REST.hand[0], REST.hand[1], REST.hand[2]];
  const fr: number[] = [...REST.foot];
  const fl: number[] = [-REST.foot[0], REST.foot[1], REST.foot[2]];
  let bob = Math.sin(t * 5 + f.id) * 0.025;
  let leanX = 0;
  let twist = 0;
  let tumble = 0;
  let fistR = 1;
  let headX = 0;
  let wide = 1;

  if (ground && moving > 0.1) {
    const a = t * (9 + moving * 9) + f.id;
    fr[2] += Math.sin(a) * 0.34 * moving; fr[1] += Math.max(0, Math.cos(a)) * 0.24 * moving;
    fl[2] -= Math.sin(a) * 0.34 * moving; fl[1] += Math.max(0, -Math.cos(a)) * 0.24 * moving;
    hr[2] -= Math.sin(a) * 0.3 * moving; hl[2] += Math.sin(a) * 0.3 * moving;
    bob += Math.abs(Math.cos(a)) * 0.09 * moving;
    leanX = 0.24 * moving;
  } else if (!ground) {
    const up = f.vy > 0 ? 1 : -1;
    hr[1] += 0.12 - up * 0.2; hl[1] += 0.12 - up * 0.2; hr[0] += 0.1; hl[0] -= 0.1;
    fr[1] += up > 0 ? 0 : 0.1; fl[1] += 0.12; fr[2] -= 0.12; fl[2] += 0.12;
    leanX = up > 0 ? -0.12 : 0.12;
  } else {
    hr[1] += Math.sin(t * 5 + f.id) * 0.03; hl[1] += Math.sin(t * 5 + f.id + 0.6) * 0.03;
  }

  if (f.move) {
    const mv = MOVES[f.move];
    const out = at(f.t, 0, mv.start + 0.04) * (1 - at(f.t, mv.stop, mv.end));
    if (f.move === 'jab1') { hr[2] += out * 0.95; hr[0] -= out * 0.3; hr[1] += out * 0.1; twist = out * 0.5; }
    else if (f.move === 'jab2') { hl[2] += out * 0.95; hl[0] += out * 0.3; hl[1] += out * 0.1; twist = -out * 0.5; }
    else if (f.move === 'jab3') { fr[2] += out * 1.15; fr[1] += out * 0.6; leanX = -out * 0.35; fistR = 1; }
    else if (f.move === 'upper' || f.move === 'airUp') { hr[1] += out * 1.35; hr[0] -= out * 0.32; hr[2] += out * 0.25; bob += out * 0.12; fistR = 1 + out * 0.5; headX = -out * 0.3; }
    else if (f.move === 'sweep') { fr[2] += out * 1.05; fl[2] -= out * 0.1; bob -= out * 0.22; leanX = -out * 0.3; twist = -out * 0.4; }
    else if (f.move === 'air') { fr[2] += out * 0.95; fr[1] += out * 0.35; fl[2] += out * 0.5; fl[1] += out * 0.15; leanX = -out * 0.6; }
    else if (f.move === 'airDown') { fr[1] -= out * 0.42; fl[1] -= out * 0.42; hr[1] += out * 0.6; hl[1] += out * 0.6; wide = 1 - out * 0.12; }
    else if (f.move === 'smash') { hr[2] += out * 1.2; hr[0] -= out * 0.4; hr[1] += out * 0.12; twist = out * 0.75; fistR = 1 + out * (1 + f.smashPower * 0.9); leanX = out * 0.3; }
  } else if (f.charging) {
    const c = Math.min(1, f.charge / 0.9);
    hr[2] -= 0.55 + c * 0.15; hr[1] += 0.2; hr[0] += 0.12; twist = -0.7; leanX = -0.12;
    fistR = 1.2 + c * 0.9;
    m.root.position.x += Math.sin(t * 70) * 0.03 * c;
  }
  if (f.special >= 0) {
    const s = f.special;
    if (f.hero.id === 'kiwi') { leanX = 1.35 * at(s, 0, 0.1) * (1 - at(s, 0.42, 0.55)); hr[2] -= 0.5; hl[2] -= 0.5; fr[2] -= 0.3; fl[2] -= 0.45; bob += 0.1; }
    else if (f.hero.id === 'woolly') { tumble = s * 17; hr[0] = 0.25; hl[0] = -0.25; fr[1] += 0.2; fl[1] += 0.2; wide = 1.15; }
    else if (f.hero.id === 'tuatara') { hr[1] += s < 0.3 ? 0.8 : -0.2; hl[1] += s < 0.3 ? 0.8 : -0.2; fr[1] += 0.12; fl[1] += 0.12; fistR = 1.3; }
    else if (f.hero.id === 'tiger') { tumble = s * 20; hr[2] += 0.5; hl[2] += 0.5; }
    else { const out = at(s, 0.02, 0.16) * (1 - at(s, 0.28, 0.42)); hr[2] += out * 0.7; hl[2] += out * 0.7; hr[0] -= out * 0.2; hl[0] += out * 0.2; headX = -out * 0.2; }
  }
  if (f.guarding) { hr[0] = 0.16; hl[0] = -0.16; hr[2] = 0.5; hl[2] = 0.5; hr[1] = 0.85; hl[1] = 0.85; bob -= 0.08; }
  if (f.roll > 0 && f.rollDir) tumble = (0.36 - f.roll) * 17;
  if (f.stun > 0 && f.spin > 0.15) { tumble = -f.spin * 16; hr[0] += 0.2; hl[0] -= 0.2; fr[0] += 0.12; fl[0] -= 0.12; }
  if (f.dizzy > 0) { leanX = Math.sin(t * 6) * 0.2; twist = Math.cos(t * 6) * 0.35; hr[1] -= 0.25; hl[1] -= 0.25; }
  if (fight.result && !f.out && f.team === fight.result.winner) { hr[1] = 1.5 + Math.sin(t * 10) * 0.1; hl[1] = 1.5 - Math.sin(t * 10) * 0.1; bob += Math.abs(Math.sin(t * 7)) * 0.3; leanX = 0; }

  // Landing and launching squash and stretch.
  const want = ground ? 0 : Math.min(0.2, Math.abs(f.vy) * 0.009);
  m.squash = THREE.MathUtils.damp(m.squash, want, 14, dt);
  m.lean.rotation.set(0, m.turn * 1.02 + twist * 0.6, 0);
  m.lean.scale.set(wide * (1 - m.squash * 0.6), 1 + m.squash, wide * (1 - m.squash * 0.6));
  const pivot = 0.75;
  const a = leanX + tumble;
  // Everything turns about the hero's middle.
  const put = (g: THREE.Object3D, p: ArrayLike<number>, k: number, scale = 1) => {
    const y = p[1] - pivot;
    const z = p[2];
    const tx = p[0];
    const ty = pivot + y * Math.cos(a) - z * Math.sin(a) + bob;
    const tz = y * Math.sin(a) + z * Math.cos(a);
    g.position.set(THREE.MathUtils.damp(g.position.x, tx, k, dt), THREE.MathUtils.damp(g.position.y, ty, k, dt), THREE.MathUtils.damp(g.position.z, tz, k, dt));
    g.rotation.x = a;
    if (scale !== 1 || g.scale.x !== 1) g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale, 25, dt));
  };
  put(m.hands[0], hr, 45, fistR);
  put(m.hands[1], hl, 45, 1);
  put(m.feet[0], fr, 45);
  put(m.feet[1], fl, 45);
  put(m.body, [0, 0, 0], 60);
  put(m.head, [0, 0, 0], 60);
  put(m.cape, [0, 0.74, -0.27], 60);
  m.head.rotation.x += headX + (ground && moving > 0.1 ? -0.12 : 0);

  // The cape streams behind.
  const pos = m.cape.geometry.attributes.position;
  const stream = Math.min(1.25, 0.25 + Math.abs(f.vx) * 0.075 + Math.max(0, -f.vy) * 0.05);
  for (let i = 0; i < pos.count; i++) {
    const row = Math.floor(i / 5) / 6;
    const col = (i % 5) / 4 - 0.5;
    const ang = stream * row;
    pos.setXYZ(i, col * (0.46 + row * 0.42), -Math.cos(ang) * row * 0.85, -Math.sin(ang) * row * 0.85 - Math.sin(t * 9 + row * 5 + col * 3) * 0.05 * row);
  }
  pos.needsUpdate = true;
  m.cape.geometry.computeVertexNormals();

  // Eyes: blinks, squeezed shut when hit, narrowed when bashing.
  m.blink -= dt;
  if (m.blink < -0.12) m.blink = 1.5 + Math.random() * 3;
  const eye = f.stun > 0 || f.dizzy > 0 ? 0.28 : m.blink < 0 ? 0.1 : f.move || f.charging ? 0.72 : 1;
  m.eyes.scale.y = eye;
  m.pupils.visible = eye > 0.2;

  m.bubble.visible = f.guarding || f.bubble;
  if (m.bubble.visible) {
    const paint = m.bubble.material as THREE.MeshBasicMaterial;
    paint.color.set(f.guarding ? (f.shield < 0.35 ? '#ff8a6b' : '#8ff0ff') : '#ffd6ff');
    m.bubble.scale.setScalar(f.guarding ? 0.72 + 0.42 * f.shield : 1.1);
  }
  m.ice.visible = f.frozen > 0;
  // Flashing while safe, and golden while super.
  const shown = f.away <= 0 && !f.out && !(f.safe > 0.45 && f.move === null && Math.floor(t * 14) % 2 === 0);
  m.root.visible = shown;
  m.paint.emissive.set(f.superFor > 0 ? '#ffb400' : f.starFor > 0 ? '#c02020' : '#000000');
  m.paint.emissiveIntensity = f.superFor > 0 ? 0.32 + Math.sin(t * 10) * 0.16 : f.starFor > 0 ? 0.25 : 0;
}
