/**
 * The weapon looks for the race view (docs/IRON-PLAN.md, section 3): crates, everything flying, and what weapons do to
 * cars (armour bubble, crusher press, squashed flat, tow hook cable), plus bursts, rings and shakes for each event.
 * It only reads the world; renderer.ts calls it every frame. Code-built shapes, nothing to download.
 */
import * as THREE from 'three';
import { GIRDER_WARN_STEPS } from '../../../shared/iron/config';
import type { RaceEvent, World } from '../../../shared/iron/physics';
import type { Track } from '../../../shared/iron/track';

/** What renderer.ts lends the weapon layer for bursts and shakes. */
export interface FxKit {
  burst(x: number, y: number, z: number, n: number, col: THREE.Color, speed: number, life: number, size: number, smoke?: boolean): void;
  trail(x: number, y: number, z: number, col: THREE.Color, size: number, life: number, smoke?: boolean): void;
  shake(amount: number): void;
  kick(amount: number): void;
}

export interface WeaponFx {
  /** Per-car bits drawn on car k's model group (armour, press, flat) and everything on the road. */
  draw(w: World, clockT: number, seconds: number, carAt: (k: number) => THREE.Vector3, kit: FxKit, followK: number): void;
  event(e: RaceEvent, w: World, kit: FxKit, mine: boolean): void;
  /** How flat car k is drawn (1 = normal). */
  squash(k: number): number;
}

const C = (s: string) => new THREE.Color(s);
const FIRE = [C('#ff3b1f'), C('#ff9a1f'), C('#ffe066')];
const OIL_COL = C('#2a1f3a');
const PURPLE = C('#c04bff');
const GREEN = C('#4dff9a');
const BLUE = C('#5ad1ff');
const MUD = C('#6b4a2a');
const STEEL = C('#c9d2dc');

function questionTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const grd = g.createLinearGradient(0, 0, 128, 128);
  grd.addColorStop(0, '#ffcf3a');
  grd.addColorStop(1, '#ff7a1a');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#5a2b00';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 118, 118);
  g.fillStyle = '#fff8e0';
  g.font = 'bold 92px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('?', 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A small pool of meshes: `take()` the next one each frame, `end()` hides the rest. */
function pool(scene: THREE.Scene, n: number, make: () => THREE.Object3D) {
  const list = Array.from({ length: n }, () => {
    const o = make();
    o.visible = false;
    scene.add(o);
    return o;
  });
  let used = 0;
  return {
    list,
    take(): THREE.Object3D | null {
      return used < n ? list[used++] : null;
    },
    end() {
      for (let i = used; i < n; i++) list[i].visible = false;
      used = 0;
    },
  };
}

export function createWeaponFx(scene: THREE.Scene, T: Track, cars: number): WeaponFx {
  // Crates: glowing "?" boxes that spin and bob; under a Scrambler they turn into oily purple-black.
  const qTex = questionTexture();
  const crateMat = new THREE.MeshBasicMaterial({ map: qTex, toneMapped: false });
  const crateBad = new THREE.MeshBasicMaterial({ color: '#3a1f55', toneMapped: false });
  const crateGeo = new THREE.BoxGeometry(1.4, 1.4, 1.4);
  const crates = T.crates.map((b) => {
    const m = new THREE.Mesh(crateGeo, crateMat);
    m.position.set(b.x, b.y + 1.2, b.z);
    scene.add(m);
    return m;
  });

  // Flying things.
  const missiles = pool(scene, 16, () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.4, 8), new THREE.MeshStandardMaterial({ color: '#e6e6e6', metalness: 0.7, roughness: 0.3 }));
    body.rotation.z = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }));
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 0.95;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.6, 0.06), new THREE.MeshBasicMaterial({ color: '#ff2a2a' }));
    fin.position.x = -0.6;
    g.add(body, nose, fin);
    return g;
  });
  const balls = pool(scene, 16, () => {
    const g = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), new THREE.MeshStandardMaterial({ color: '#2b2b30', metalness: 0.95, roughness: 0.25 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.07, 6, 20), new THREE.MeshBasicMaterial({ color: '#ffb020', toneMapped: false }));
    g.add(ball, band);
    return g;
  });
  const oils = pool(scene, 40, () => {
    const g = new THREE.Group();
    const pool1 = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20), new THREE.MeshStandardMaterial({ color: '#120d18', metalness: 1, roughness: 0.05 }));
    const sheen = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.2, 20), new THREE.MeshBasicMaterial({ color: '#8a4dff', transparent: true, opacity: 0.35, toneMapped: false }));
    pool1.rotation.x = sheen.rotation.x = -Math.PI / 2;
    sheen.position.y = 0.01;
    g.add(pool1, sheen);
    return g;
  });
  const drones = pool(scene, 8, () => {
    const g = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 0.35, 14), new THREE.MeshStandardMaterial({ color: '#30363f', metalness: 0.8, roughness: 0.3 }));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: '#4dff9a', toneMapped: false }));
    dome.position.y = 0.2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 6, 24), new THREE.MeshBasicMaterial({ color: '#4dff9a', toneMapped: false }));
    ring.rotation.x = Math.PI / 2;
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#4dff9a', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    beam.position.y = -2.1;
    g.add(disc, dome, ring, beam);
    return g;
  });
  const girders = pool(scene, 8, () => {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: '#d0582a', metalness: 0.7, roughness: 0.4 });
    const web = new THREE.Mesh(new THREE.BoxGeometry(5, 0.9, 0.15), steel);
    const top = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 0.7), steel);
    const bot = top.clone();
    top.position.y = 0.45;
    bot.position.y = -0.45;
    g.add(web, top, bot);
    return g;
  });
  const warnings = pool(scene, 8, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.8, 28), new THREE.MeshBasicMaterial({ color: '#ff2020', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  });

  // On cars.
  const shields = Array.from({ length: cars }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), new THREE.MeshBasicMaterial({ color: '#4dff9a', transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false }));
    m.scale.set(1, 0.6, 0.75);
    m.visible = false;
    scene.add(m);
    return m;
  });
  const presses = Array.from({ length: cars }, () => {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: '#8a9099', metalness: 0.9, roughness: 0.35 });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 2.4), steel);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.6, 10), steel);
    ram.position.y = 0.9;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.12, 2.42), new THREE.MeshBasicMaterial({ color: '#ffd43b', toneMapped: false }));
    stripe.position.y = -0.2;
    g.add(plate, ram, stripe);
    g.visible = false;
    scene.add(g);
    return g;
  });
  const cables = Array.from({ length: cars }, () => {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#fff3a0', toneMapped: false }));
    l.frustumCulled = false;
    l.visible = false;
    scene.add(l);
    return l;
  });
  const squashNow = new Float64Array(cars).fill(1);

  // Expanding rings (EMP pulse, girder slam).
  const rings = pool(scene, 6, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.15, 6, 40), new THREE.MeshBasicMaterial({ color: '#5ad1ff', transparent: true, toneMapped: false, depthWrite: false }));
    m.rotation.x = Math.PI / 2;
    return m;
  });
  const ringLive: { x: number; y: number; z: number; age: number; max: number; col: THREE.Color }[] = [];

  return {
    squash: (k) => squashNow[k],
    draw(w, clockT, seconds, carAt, kit, followK) {
      const st = w.step;
      const scrambled = w.scramble > st;
      crates.forEach((m, n) => {
        m.visible = w.crates[n] <= st;
        m.material = scrambled ? crateBad : crateMat;
        m.rotation.set(0.4, clockT * 1.6 + n, 0.3);
        m.position.y = T.crates[n].y + 1.25 + Math.sin(clockT * 2.6 + n) * 0.22;
      });

      for (const s of w.shots) {
        if (s.kind === 'missile') {
          const o = missiles.take();
          if (!o) continue;
          o.visible = true;
          o.position.set(s.x, s.y + 0.3, s.z);
          o.rotation.set(0, -s.heading, 0);
          kit.trail(s.x - Math.cos(s.heading) * 0.9, s.y + 0.3, s.z - Math.sin(s.heading) * 0.9, FIRE[(Math.random() * 3) | 0], 0.55, 0.25);
          kit.trail(s.x - Math.cos(s.heading) * 1.2, s.y + 0.3, s.z - Math.sin(s.heading) * 1.2, STEEL, 0.9, 0.7, true);
        } else if (s.kind === 'ball') {
          const o = balls.take();
          if (!o) continue;
          o.visible = true;
          o.position.set(s.x, s.y + 0.9, s.z);
          o.rotation.set(0, -s.heading, -(st - s.born) * 0.28);
          if (Math.random() < 0.4) kit.trail(s.x, s.y + 0.1, s.z, FIRE[1], 0.3, 0.3);
        } else if (s.kind === 'oil') {
          const o = oils.take();
          if (!o) continue;
          o.visible = true;
          const grow = Math.min(1, (st - s.born) / 8);
          o.position.set(s.x, s.y + 0.06, s.z);
          o.scale.setScalar(0.3 + grow * 0.7);
          (o.children[1] as THREE.Mesh).rotation.z = clockT * 0.6;
        } else if (s.kind === 'drone') {
          const o = drones.take();
          if (!o) continue;
          o.visible = true;
          o.position.set(s.x, s.y + 1.4, s.z);
          o.rotation.y = clockT * 4;
          if (Math.random() < 0.5) kit.trail(s.x, s.y + 1.2, s.z, GREEN, 0.4, 0.35);
        } else if (s.kind === 'girder') {
          const t = w.cars[s.target];
          const left = Math.max(0, s.until - st) / GIRDER_WARN_STEPS;
          const ring = warnings.take();
          if (ring) {
            ring.visible = true;
            ring.position.set(t.x, t.y + 0.08, t.z);
            ring.scale.setScalar(0.8 + 0.25 * Math.sin(clockT * 20));
          }
          const o = girders.take();
          if (!o) continue;
          o.visible = true;
          o.position.set(t.x, t.y + 1.5 + left * left * 16, t.z);
          o.rotation.set(0, -t.heading + Math.PI / 2 + left * 1.5, left * 0.6);
        }
      }
      missiles.end();
      balls.end();
      oils.end();
      drones.end();
      girders.end();
      warnings.end();

      w.cars.forEach((c, k) => {
        const at = carAt(k);
        const sh = shields[k];
        sh.visible = c.armour > 0;
        if (sh.visible) {
          sh.position.set(at.x, at.y + 0.9, at.z);
          sh.rotation.y = clockT * 1.5;
          (sh.material as THREE.MeshBasicMaterial).opacity = 0.16 + 0.1 * Math.sin(clockT * 8) + (c.armour < 60 && Math.sin(clockT * 25) > 0 ? 0.15 : 0);
        }
        const pr = presses[k];
        pr.visible = c.crush > 0;
        if (pr.visible) {
          pr.position.set(at.x, at.y + 3.1 + Math.abs(Math.sin(clockT * 6)) * 0.8, at.z);
          pr.rotation.y = -c.heading;
        }
        const want = c.flat > 0 ? 0.45 : 1;
        squashNow[k] += (want - squashNow[k]) * Math.min(1, seconds * (want < squashNow[k] ? 30 : 4));
        const cb = cables[k];
        cb.visible = c.hookLeft > 0 && c.hookTarget >= 0;
        if (cb.visible) {
          const to = carAt(c.hookTarget);
          const pos = cb.geometry.attributes.position as THREE.BufferAttribute;
          pos.setXYZ(0, at.x, at.y + 1, at.z);
          pos.setXYZ(1, to.x, to.y + 1, to.z);
          pos.needsUpdate = true;
          if (Math.random() < 0.5) {
            const f = Math.random();
            kit.trail(at.x + (to.x - at.x) * f, at.y + 1 + (to.y - at.y) * f, at.z + (to.z - at.z) * f, C('#fff3a0'), 0.25, 0.2);
          }
        }
        if (c.slowLeft > 0 && Math.random() < 0.35) kit.trail(at.x, at.y + 1.6, at.z, PURPLE, 0.35, 0.4);
        if (c.mud > 0 && k !== followK && Math.random() < 0.3) kit.trail(at.x, at.y + 1.3, at.z, MUD, 0.6, 0.5, true);
      });

      for (let i = ringLive.length - 1; i >= 0; i--) {
        const r = ringLive[i];
        r.age += seconds;
        if (r.age >= r.max) ringLive.splice(i, 1);
      }
      for (const r of ringLive) {
        const o = rings.take() as THREE.Mesh | null;
        if (!o) break;
        o.visible = true;
        const t = r.age / r.max;
        o.position.set(r.x, r.y + 0.8, r.z);
        o.scale.setScalar(1 + t * 40);
        const mat = o.material as THREE.MeshBasicMaterial;
        mat.color.copy(r.col);
        mat.opacity = 1 - t;
      }
      rings.end();
    },
    event(e, w, kit, mine) {
      const c = e.car >= 0 ? w.cars[e.car] : null;
      const y = c ? c.y + 0.8 : 0.8;
      switch (e.kind) {
        case 'crate':
          kit.burst(e.x, y + 0.5, e.z, 18, FIRE[2], 7, 0.6, 0.4);
          kit.burst(e.x, y + 0.5, e.z, 8, FIRE[1], 4, 0.5, 0.6);
          if (mine) kit.kick(0.4);
          break;
        case 'arm':
          if (mine) kit.kick(0.3);
          break;
        case 'fire':
          kit.burst(e.x, y, e.z, 10, FIRE[1], 5, 0.3, 0.45);
          if (e.power === 8) {
            // EMP: a blue shock ring from the firer.
            ringLive.push({ x: e.x, y: c?.y ?? 0, z: e.z, age: 0, max: 0.9, col: BLUE });
            kit.burst(e.x, y, e.z, 30, BLUE, 14, 0.6, 0.4);
            if (mine) kit.shake(0.5);
          } else if (e.power === 5) {
            kit.burst(e.x, y + 1, e.z, 26, PURPLE, 9, 0.8, 0.5);
          } else if (e.power === 3 && mine) kit.kick(1);
          else if (e.power === 6) kit.burst(e.x, y + 2, e.z, 16, STEEL, 5, 0.5, 0.4);
          break;
        case 'hit':
        case 'boom': {
          if (e.kind === 'boom' && e.power === 7) {
            kit.burst(e.x, y, e.z, 20, GREEN, 8, 0.6, 0.45);
            break;
          }
          for (const col of FIRE) kit.burst(e.x, y, e.z, 12, col, 11, 0.6, 0.6);
          kit.burst(e.x, y, e.z, 12, STEEL, 3, 1.4, 2, true);
          if (mine) kit.shake(1);
          break;
        }
        case 'slowed':
          kit.burst(e.x, y, e.z, 10, e.power === 0 ? OIL_COL : PURPLE, 4, 0.5, 0.5, e.power === 0);
          if (mine) kit.shake(0.35);
          break;
        case 'armour':
          kit.burst(e.x, y, e.z, 20, GREEN, 6, 0.5, 0.4);
          break;
        case 'armour-pop':
          kit.burst(e.x, y, e.z, 28, GREEN, 10, 0.6, 0.35);
          if (mine) kit.shake(0.4);
          break;
        case 'bounce':
          kit.burst(e.x, 1, e.z, 10, FIRE[2], 6, 0.35, 0.3);
          break;
        case 'scramble':
          kit.burst(e.x, y + 1, e.z, 30, PURPLE, 12, 0.9, 0.5);
          break;
        case 'mud':
          kit.burst(e.x, y + 0.6, e.z, 16, MUD, 5, 0.8, 1.2, true);
          break;
        case 'hook':
          if (mine) kit.kick(0.8);
          break;
        case 'girder':
          ringLive.push({ x: e.x, y: c?.y ?? 0, z: e.z, age: 0, max: 0.5, col: C('#ffb020') });
          kit.burst(e.x, y, e.z, 26, FIRE[2], 9, 0.5, 0.4);
          kit.burst(e.x, y, e.z, 14, C('#b99572'), 4, 1.2, 1.8, true);
          if (mine) kit.shake(1);
          break;
      }
    },
  };
}
