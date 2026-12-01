/**
 * Draws the tracks' timed hazards (shared/iron/hazards.ts) from the same `hazardNow` the physics uses, so what you see
 * is what hits you: the Scrapyard's presses (rise, shudder, SLAM) and magnet crane (glows and pulls), the Foundry's
 * ladles (tip, then pour a glowing column) and belts (scrolling arrows), the Canyon's rockfalls (a shadow that darkens,
 * then a rock drops) and the Docks' container swinging across the road on its crane.
 */
import * as THREE from 'three';
import { SLAM_STEPS, SWING_R, hazardNow } from '../../../shared/iron/hazards';
import type { World } from '../../../shared/iron/physics';
import type { Hazard, Track } from '../../../shared/iron/track';
import type { FxKit } from './weaponFx';

type Patch = (T: Track, i: number, d0: number, d1: number, lift: number) => THREE.BufferGeometry;

interface Drawn {
  h: Hazard;
  n: number;
  update(w: World, now: ReturnType<typeof hazardNow>, t: number, kit: FxKit): void;
}

const STRIPES = () => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#1b1b1b';
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#f2b705';
    for (let x = -64; x < 128; x += 32) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 16, 0);
      g.lineTo(x + 80, 64);
      g.lineTo(x + 64, 64);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export function createHazardFx(scene: THREE.Scene, T: Track, patch: Patch, beltTex: THREE.Texture) {
  const drawn: Drawn[] = [];
  let follow = 0;
  const stripes = STRIPES();
  const stripeMat = new THREE.MeshBasicMaterial({ map: stripes, transparent: true, opacity: 0.55, depthWrite: false });
  const steel = new THREE.MeshStandardMaterial({ color: '#3a3d42', metalness: 0.75, roughness: 0.4 });
  const yellow = new THREE.MeshStandardMaterial({ color: '#d9a400', metalness: 0.5, roughness: 0.5 });
  const hot = new THREE.Color('#ff7a1a');
  const dust = new THREE.Color('#c9925e');
  const spark = new THREE.Color('#ffcf5a');
  const blue = new THREE.Color('#7cc8ff');

  /** A point `d` m right of the zone's middle, `along` m on down the road. */
  const at = (h: Hazard, d: number, along = 0) => {
    const mid = (h.dMin + h.dMax) / 2;
    return new THREE.Vector3(h.x - h.az * (d - mid) + h.ax * along, h.y, h.z + h.ax * (d - mid) + h.az * along);
  };
  const yaw = (h: Hazard) => -Math.atan2(h.az, h.ax);
  /** The zone painted on the road (warning stripes or belt arrows). */
  const zone = (h: Hazard, mat: THREE.Material) => {
    const group = new THREE.Group();
    for (let i = h.from; i !== h.to; i = (i + 1) % T.n) group.add(new THREE.Mesh(patch(T, i, h.dMin, h.dMax, 0.05), mat));
    scene.add(group);
    return group;
  };
  /** Two posts and a beam over the road across the zone. */
  const gantry = (h: Hazard, height: number) => {
    const g = new THREE.Group();
    const span = T.w[h.from] + 1.5;
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.6, height, 0.6), yellow);
      post.position.set(0, height / 2, s * span);
      g.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 1, span * 2 + 0.6), yellow);
    beam.position.y = height;
    g.add(beam);
    const p = at(h, 0);
    g.position.set(p.x, h.y, p.z);
    g.rotation.y = yaw(h);
    scene.add(g);
    return g;
  };

  T.hazards.forEach((h, n) => {
    const wide = h.dMax - h.dMin;
    if (h.kind === 'crusher') {
      zone(h, stripeMat);
      gantry(h, 9);
      const press = new THREE.Mesh(new THREE.BoxGeometry(h.length, 2.2, wide), steel);
      const face = new THREE.Mesh(new THREE.BoxGeometry(h.length + 0.1, 0.5, wide + 0.1), stripeMat.clone());
      (face.material as THREE.MeshBasicMaterial).opacity = 1;
      face.position.y = -1.1;
      press.add(face);
      const p = at(h, (h.dMin + h.dMax) / 2);
      press.position.set(p.x, h.y + 6, p.z);
      press.rotation.y = yaw(h);
      scene.add(press);
      let was = false;
      drawn.push({
        h, n,
        update(_w, now, t, kit) {
          // Slammed: on the road. Rising after, waiting at the top, shuddering just before.
          let y = 6.5;
          if (now.active) y = 1.1;
          else if (now.phase < 24) y = 1.1 + (5.4 * now.phase) / 24;
          const shudder = !now.active && now.warn > 0.8 ? Math.sin(t * 60) * 0.12 : 0;
          press.position.set(p.x + shudder, h.y + y, p.z);
          if (now.active && !was) {
            kit.burst(p.x, h.y + 0.4, p.z, 18, spark, 9, 0.5, 0.35);
            kit.burst(p.x, h.y + 0.4, p.z, 8, dust, 3, 1, 1.6, true);
          }
          was = now.active;
        },
      });
    } else if (h.kind === 'magnet') {
      zone(h, stripeMat);
      gantry(h, 10);
      const glow = new THREE.MeshBasicMaterial({ color: '#2a3a48', toneMapped: false });
      const magnet = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1, 16), glow);
      const side = h.power >= 0 ? (h.dMin + h.dMax) / 2 + wide * 0.35 : (h.dMin + h.dMax) / 2 - wide * 0.35;
      const p = at(h, side);
      magnet.position.set(p.x, h.y + 8.2, p.z);
      scene.add(magnet);
      drawn.push({
        h, n,
        update(_w, now, t, kit) {
          glow.color.set(now.active ? '#3aa0ff' : now.warn > 0.8 && Math.sin(t * 20) > 0 ? '#1d5b8c' : '#2a3a48');
          magnet.rotation.y = t * (now.active ? 3 : 0.4);
          if (now.active && Math.random() < 0.6) {
            const q = at(h, h.dMin + Math.random() * wide, (Math.random() - 0.5) * h.length);
            kit.trail(q.x, h.y + 1 + Math.random() * 6, q.z, blue, 0.35, 0.5);
          }
        },
      });
    } else if (h.kind === 'pour') {
      zone(h, stripeMat);
      const p = at(h, (h.dMin + h.dMax) / 2);
      const ladle = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.5, 2.4, 12, 1, true), steel);
      ladle.add(pot);
      const melt = new THREE.Mesh(new THREE.CircleGeometry(1.9, 12), new THREE.MeshBasicMaterial({ color: '#ff8a1a', toneMapped: false }));
      melt.rotation.x = -Math.PI / 2;
      melt.position.y = 1;
      ladle.add(melt);
      ladle.position.set(p.x, h.y + 10, p.z);
      ladle.rotation.y = yaw(h);
      scene.add(ladle);
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 14, 4), steel);
      hook.position.set(p.x, h.y + 18, p.z);
      scene.add(hook);
      const columnMat = new THREE.MeshBasicMaterial({ color: '#ff9a2a', toneMapped: false, transparent: true, opacity: 0.95 });
      const column = new THREE.Mesh(new THREE.CylinderGeometry(wide * 0.3, wide * 0.42, 9, 12, 1, true), columnMat);
      column.position.set(p.x, h.y + 4.5, p.z);
      scene.add(column);
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(wide * 0.55, 16), new THREE.MeshBasicMaterial({ color: '#ff6a00', toneMapped: false, transparent: true }));
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(p.x, h.y + 0.08, p.z);
      scene.add(puddle);
      drawn.push({
        h, n,
        update(_w, now, t, kit) {
          // The ladle tips as the pour comes, pours while on, then rights itself.
          const tip = now.active ? 0.9 : now.warn > 0.7 ? ((now.warn - 0.7) / 0.3) * 0.9 : 0;
          ladle.rotation.z = tip;
          column.visible = now.active;
          column.scale.set(1 + Math.sin(t * 30) * 0.05, 1, 1 + Math.cos(t * 27) * 0.05);
          const pm = puddle.material as THREE.MeshBasicMaterial;
          pm.opacity = now.active ? 0.95 : Math.max(0, 0.6 - (now.phase - h.on) / 40);
          puddle.visible = pm.opacity > 0.02;
          if (now.active && Math.random() < 0.8) kit.burst(p.x, h.y + 0.3, p.z, 2, hot, 6, 0.5, 0.35);
        },
      });
    } else if (h.kind === 'belt') {
      const tex = beltTex.clone();
      tex.needsUpdate = true;
      const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: h.power > 0 ? '#7dff9a' : '#ff6a5a', transparent: true, opacity: 0.85 });
      if (h.power < 0) tex.repeat.y = -1;
      zone(h, mat);
      drawn.push({
        h, n,
        update(_w, _now, t) {
          tex.offset.y = -t * (h.power > 0 ? 1.6 : -1.6);
        },
      });
    } else if (h.kind === 'rock') {
      const shadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthWrite: false });
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.4, 16), shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      scene.add(shadow);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), new THREE.MeshStandardMaterial({ color: '#9a5a38', roughness: 1, flatShading: true }));
      scene.add(rock);
      let landed = -1;
      drawn.push({
        h, n,
        update(w, now, t, kit) {
          const p = at(h, now.d);
          const fallFrom = h.on - 15;
          shadow.position.set(p.x, h.y + 0.06, p.z);
          shadowMat.opacity = now.active ? 0.5 : now.phase >= h.on * 0.4 && now.phase < h.on ? 0.15 + 0.4 * ((now.phase - h.on * 0.4) / (h.on * 0.6)) : 0;
          shadow.visible = shadowMat.opacity > 0;
          if (now.phase >= fallFrom && now.phase < h.on) {
            rock.visible = true;
            const f = (now.phase - fallFrom) / 15;
            rock.position.set(p.x, h.y + 1.2 + 28 * (1 - f * f), p.z);
          } else if (now.active) {
            rock.visible = true;
            rock.position.set(p.x, h.y + 1.2, p.z);
            if (landed !== now.cycle) {
              landed = now.cycle;
              kit.burst(p.x, h.y + 0.5, p.z, 16, dust, 5, 1.2, 2, true);
              const me = w.cars[follow];
              if (me && Math.hypot(me.x - p.x, me.z - p.z) < 25) kit.shake(0.6);
            }
          } else rock.visible = false;
          rock.rotation.set(t * 2, t * 1.3, 0);
          if (now.phase >= h.on + SLAM_STEPS && now.phase < h.on + SLAM_STEPS + 1) kit.burst(p.x, h.y + 0.5, p.z, 10, dust, 3, 1, 1.5, true);
        },
      });
    } else {
      // Swing: a crane over the road, the container hanging on two cables and swinging across.
      const g = gantry(h, 14);
      g.scale.set(1, 1, 1.15);
      const box = new THREE.Mesh(new THREE.BoxGeometry(SWING_R * 2.2, 2.6, SWING_R * 1.9), new THREE.MeshStandardMaterial({ color: '#1f6fb2', metalness: 0.3, roughness: 0.6 }));
      scene.add(box);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 4), steel);
      scene.add(cable);
      const top = at(h, (h.dMin + h.dMax) / 2);
      drawn.push({
        h, n,
        update(_w, now) {
          const p = at(h, now.d);
          box.position.set(p.x, h.y + 1.6, p.z);
          box.rotation.y = yaw(h);
          const mx = (p.x + top.x) / 2;
          const mz = (p.z + top.z) / 2;
          const dx = top.x - p.x;
          const dz = top.z - p.z;
          const len = Math.hypot(dx, 11, dz);
          cable.position.set(mx, h.y + 3 + 11 / 2, mz);
          cable.scale.set(1, len, 1);
          cable.lookAt(top.x, h.y + 14, top.z);
          cable.rotateX(Math.PI / 2);
        },
      });
    }
  });

  return {
    draw(w: World, t: number, kit: FxKit, followK: number) {
      follow = followK;
      for (const d of drawn) d.update(w, hazardNow(w, d.n), t, kit);
    },
  };
}
