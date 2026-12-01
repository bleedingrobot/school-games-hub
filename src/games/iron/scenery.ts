/**
 * The scenery outside each track's walls (docs/IRON-PLAN.md, section 5), built from simple shapes and merged where it
 * can be (one draw call for every crushed car, rock or girder): the Scrapyard's crushed-car stacks, containers, cranes
 * and floodlights; the Steel Foundry's chimneys, glowing furnaces and pipes; Desert Canyon's red mesas, boulders and
 * cacti; Night Docks' container stacks, gantry cranes, lamps and the harbour water. Never near the road.
 */
import * as THREE from 'three';
import { VERGE, type Track } from '../../../shared/iron/track';
import { seeded } from '../../../shared/seededRandom';
import type { Theme } from './looks';

export function mergeAll(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let count = 0;
  for (const g of geos) count += g.index ? g.index.count : g.attributes.position.count;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  let o = 0;
  for (const g0 of geos) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    pos.set(g.attributes.position.array as Float32Array, o * 3);
    col.set(g.attributes.color.array as Float32Array, o * 3);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}

const colourGeo = (g: THREE.BufferGeometry, col: string) => {
  const c = new THREE.Color(col);
  const arr = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < arr.length; i += 3) [arr[i], arr[i + 1], arr[i + 2]] = [c.r, c.g, c.b];
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute('uv');
  return g;
};

/** The track's middle and how far it reaches from there. */
export function trackMiddle(T: Track) {
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < T.n; i++) {
    cx += T.x[i] / T.n;
    cz += T.z[i] / T.n;
  }
  let reach = 0;
  for (let i = 0; i < T.n; i++) reach = Math.max(reach, Math.hypot(T.x[i] - cx, T.z[i] - cz));
  return { cx, cz, reach };
}

export function buildScenery(scene: THREE.Scene, T: Track, theme: Theme, container: THREE.Texture, night: boolean) {
  const rand = seeded(7);
  const merged: THREE.BufferGeometry[] = [];
  const pick = <V>(list: readonly V[]) => list[Math.floor(rand() * list.length)];
  // Keep scenery clear of the track: nothing within this of any sample.
  const clear = (x: number, z: number, r: number) => {
    for (let i = 0; i < T.n; i += 3) {
      const lim = T.w[i] + VERGE + r + 2;
      if ((T.x[i] - x) ** 2 + (T.z[i] - z) ** 2 < lim * lim) return false;
    }
    return true;
  };
  const steel = new THREE.MeshStandardMaterial({ color: theme === 'docks' ? '#c9a227' : '#d9a400', metalness: 0.6, roughness: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2f3237', metalness: 0.7, roughness: 0.45 });
  const lampMat = new THREE.MeshBasicMaterial({ color: night ? '#ffe6a8' : '#fff4cf', toneMapped: false });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#ff7a1a', toneMapped: false });
  const containerMat = (col: string) => new THREE.MeshStandardMaterial({ color: col, map: container, roughness: 0.6 });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, ry: number, col: string) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.rotateY(ry);
    g.translate(x, y, z);
    merged.push(colourGeo(g, col));
  };
  const lamp = (x: number, z: number, h: number) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, h, 6), theme === 'docks' ? dark : steel);
    pole.position.set(x, h / 2, z);
    scene.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.2), lampMat);
    head.position.set(x, h + 0.3, z);
    scene.add(head);
  };
  /** A spot `out` m beyond the wall beside a random sample, or null if something is there. */
  const spot = (minOut: number, spread: number, r: number) => {
    const i = Math.floor(rand() * T.n);
    const side = rand() < 0.5 ? -1 : 1;
    const out = T.w[i] + VERGE + minOut + rand() * spread;
    const x = T.x[i] - T.dz[i] * side * out;
    const z = T.z[i] + T.dx[i] * side * out;
    return clear(x, z, r) ? { x, z, i } : null;
  };

  let placed = 0;
  const want = theme === 'canyon' ? 120 : 140;
  for (let tries = 0; tries < 1000 && placed < want; tries++) {
    const kind = rand();
    if (theme === 'scrapyard') {
      if (kind < 0.55) {
        const p = spot(5, 30, 3);
        if (!p) continue;
        // A stack of crushed cars.
        const levels = 2 + Math.floor(rand() * 4);
        for (let l = 0; l < levels; l++) {
          const g = new THREE.BoxGeometry(3.6, 1.0, 1.9);
          g.rotateY(rand() * 0.4 - 0.2 + (rand() < 0.5 ? 0 : Math.PI / 2));
          g.rotateZ(rand() * 0.08 - 0.04);
          g.translate(p.x + rand() * 0.6 - 0.3, 0.5 + l * 1.0, p.z + rand() * 0.6 - 0.3);
          merged.push(colourGeo(g, pick(['#7a3b1f', '#8e5a2b', '#5b4a3a', '#6b2f2f', '#4a5a5f', '#7f6a3a'])));
        }
      } else if (kind < 0.75) {
        const p = spot(5, 30, 7);
        if (!p) continue;
        const m = new THREE.Mesh(new THREE.BoxGeometry(12, 2.6, 2.5), containerMat(pick(['#c0392b', '#1f6fb2', '#2e8b57', '#e67e22'])));
        m.position.set(p.x, 1.3 + (rand() < 0.3 ? 2.6 : 0), p.z);
        m.rotation.y = rand() * Math.PI;
        scene.add(m);
      } else if (kind < 0.85) {
        const p = spot(5, 30, 4);
        if (!p) continue;
        lamp(p.x, p.z, 16);
      } else if (kind < 0.92) {
        const p = spot(8, 30, 10);
        if (!p) continue;
        // A crane: tower, jib and a hanging magnet.
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.4, 26, 1.4), steel);
        tower.position.set(p.x, 13, p.z);
        scene.add(tower);
        const a = rand() * Math.PI * 2;
        const jib = new THREE.Mesh(new THREE.BoxGeometry(22, 1.1, 1.1), steel);
        jib.position.set(p.x + Math.cos(a) * 7, 26, p.z + Math.sin(a) * 7);
        jib.rotation.y = -a;
        scene.add(jib);
        const magnet = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.8, 12), dark);
        magnet.position.set(p.x + Math.cos(a) * 15, 13.6, p.z + Math.sin(a) * 15);
        scene.add(magnet);
      } else {
        const p = spot(6, 30, 6);
        if (!p) continue;
        const g = new THREE.ConeGeometry(4 + rand() * 4, 3 + rand() * 4, 7);
        g.translate(p.x, 1.5, p.z);
        merged.push(colourGeo(g, pick(['#7a3b1f', '#5b4a3a', '#6b2f2f', '#7f6a3a'])));
      }
    } else if (theme === 'foundry') {
      if (kind < 0.2) {
        const p = spot(12, 60, 6);
        if (!p) continue;
        // A chimney with a red band and a glowing mouth.
        const h = 26 + rand() * 22;
        const r = 1.8 + rand() * 1.4;
        const g = new THREE.CylinderGeometry(r * 0.8, r, h, 10);
        g.translate(p.x, h / 2, p.z);
        merged.push(colourGeo(g, pick(['#5a3a30', '#4a3a36', '#62423a'])));
        const band = new THREE.CylinderGeometry(r * 0.83, r * 0.85, 1.6, 10);
        band.translate(p.x, h * 0.85, p.z);
        merged.push(colourGeo(band, '#b8321e'));
        const mouth = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.4, 10), glowMat);
        mouth.position.set(p.x, h + 0.1, p.z);
        scene.add(mouth);
      } else if (kind < 0.42) {
        const p = spot(6, 35, 8);
        if (!p) continue;
        // A furnace hall: a dark block with a glowing strip of windows and an open, glowing door.
        const w = 10 + rand() * 8;
        const h = 7 + rand() * 6;
        const ry = rand() * Math.PI;
        box(w, h, 9, p.x, h / 2, p.z, ry, pick(['#3e3936', '#4b4440', '#3a3230']));
        box(w * 1.02, 0.6, 9.4, p.x, h, p.z, ry, '#2a2523');
        const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 1.2, 9.2), glowMat);
        win.position.set(p.x, h * 0.62, p.z);
        win.rotation.y = ry;
        scene.add(win);
      } else if (kind < 0.62) {
        const p = spot(5, 30, 4);
        if (!p) continue;
        // A pile of steel girders.
        const ry = rand() * Math.PI;
        for (let l = 0; l < 2 + Math.floor(rand() * 3); l++) box(7, 0.5, 0.6, p.x + rand() * 0.4, 0.3 + l * 0.55, p.z + (l % 2) * 0.7, ry + rand() * 0.1, pick(['#6a6e74', '#7a5a48', '#585c62']));
      } else if (kind < 0.8) {
        const p = spot(6, 40, 6);
        if (!p) continue;
        // A pipe run on two legs.
        const ry = rand() * Math.PI;
        const pipe = new THREE.CylinderGeometry(0.7, 0.7, 16, 8);
        pipe.rotateZ(Math.PI / 2);
        pipe.rotateY(ry);
        pipe.translate(p.x, 5, p.z);
        merged.push(colourGeo(pipe, pick(['#8a8f96', '#a0553a'])));
        for (const s of [-6, 6]) box(0.5, 5, 0.5, p.x + Math.cos(ry) * s, 2.5, p.z - Math.sin(ry) * s, ry, '#3a3d42');
      } else if (kind < 0.9) {
        const p = spot(5, 30, 4);
        if (!p) continue;
        lamp(p.x, p.z, 15);
      } else {
        const p = spot(6, 30, 6);
        if (!p) continue;
        // A slag heap with a hot glow on top.
        const g = new THREE.ConeGeometry(4 + rand() * 4, 3 + rand() * 3, 7);
        g.translate(p.x, 1.5, p.z);
        merged.push(colourGeo(g, pick(['#2e2a28', '#3a3230'])));
      }
    } else if (theme === 'canyon') {
      if (kind < 0.3) {
        const p = spot(18, 110, 20);
        if (!p) continue;
        // A red mesa: a wide, flat-topped rock, banded.
        const r = 10 + rand() * 22;
        const h = 14 + rand() * 40;
        const g = new THREE.CylinderGeometry(r * 0.85, r, h, 7);
        g.rotateY(rand() * Math.PI);
        g.translate(p.x, h / 2, p.z);
        merged.push(colourGeo(g, pick(['#a8502e', '#b85c34', '#94462a', '#c06a3c'])));
        const cap = new THREE.CylinderGeometry(r * 0.88, r * 0.86, 2.5, 7);
        cap.translate(p.x, h - 1, p.z);
        merged.push(colourGeo(cap, '#d08050'));
      } else if (kind < 0.55) {
        const p = spot(4, 30, 3);
        if (!p) continue;
        const r = 1 + rand() * 2.5;
        const g = new THREE.DodecahedronGeometry(r, 0);
        g.scale(1, 0.7, 1);
        g.translate(p.x, r * 0.5, p.z);
        merged.push(colourGeo(g, pick(['#9a5a38', '#8a5030', '#b0704a'])));
      } else if (kind < 0.8) {
        const p = spot(4, 35, 2);
        if (!p) continue;
        // A cactus: a trunk and an arm or two.
        const h = 3 + rand() * 3;
        const t = new THREE.CylinderGeometry(0.35, 0.4, h, 6);
        t.translate(p.x, h / 2, p.z);
        merged.push(colourGeo(t, '#4f7a3a'));
        for (const s of rand() < 0.5 ? [1] : [1, -1]) {
          const a = new THREE.CylinderGeometry(0.25, 0.25, 1.6, 6);
          a.translate(p.x + s * 0.8, h * 0.55 + 0.6, p.z);
          merged.push(colourGeo(a, '#4f7a3a'));
          const j = new THREE.CylinderGeometry(0.25, 0.25, 0.8, 6);
          j.rotateZ(Math.PI / 2);
          j.translate(p.x + s * 0.5, h * 0.55, p.z);
          merged.push(colourGeo(j, '#4f7a3a'));
        }
      } else {
        const p = spot(3, 30, 2);
        if (!p) continue;
        const g = new THREE.ConeGeometry(1 + rand(), 1 + rand(), 6);
        g.translate(p.x, 0.5, p.z);
        merged.push(colourGeo(g, pick(['#7a6a3a', '#8a7a48', '#6a5a30'])));
      }
    } else {
      if (kind < 0.5) {
        const p = spot(5, 30, 7);
        if (!p) continue;
        // A container stack, 1 to 3 high.
        const ry = rand() < 0.5 ? Math.atan2(T.dz[p.i], T.dx[p.i]) : rand() * Math.PI;
        for (let l = 0; l < 1 + Math.floor(rand() * 3); l++) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(12, 2.6, 2.5), containerMat(pick(['#c0392b', '#1f6fb2', '#2e8b57', '#e67e22', '#7d3c98', '#d4ac0d'])));
          m.position.set(p.x, 1.3 + l * 2.6, p.z);
          m.rotation.y = -ry + (rand() - 0.5) * 0.08;
          scene.add(m);
        }
      } else if (kind < 0.62) {
        const p = spot(10, 40, 12);
        if (!p) continue;
        // A gantry crane: two legs and a top beam, red with a glowing cab.
        const ry = rand() * Math.PI;
        for (const s of [-7, 7]) box(1.2, 30, 1.2, p.x + Math.cos(ry) * s, 15, p.z - Math.sin(ry) * s, ry, '#b8321e');
        box(18, 1.6, 1.6, p.x, 30, p.z, ry, '#b8321e');
        box(26, 1, 1, p.x + Math.sin(ry) * 4, 28, p.z + Math.cos(ry) * 4, ry + Math.PI / 2, '#8a2a18');
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 2), lampMat);
        cab.position.set(p.x, 27.5, p.z);
        scene.add(cab);
      } else if (kind < 0.85) {
        const p = spot(3, 25, 3);
        if (!p) continue;
        lamp(p.x, p.z, 12);
      } else {
        const p = spot(2, 20, 2);
        if (!p) continue;
        // A bollard.
        const g = new THREE.CylinderGeometry(0.4, 0.5, 1, 8);
        g.translate(p.x, 0.5, p.z);
        merged.push(colourGeo(g, '#d4ac0d'));
      }
    }
    placed++;
  }
  if (merged.length) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.2, flatShading: true });
    scene.add(new THREE.Mesh(mergeAll(merged), mat));
  }
}
