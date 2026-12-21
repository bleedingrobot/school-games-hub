/**
 * The place a match is played in: the table and net (Danji Tosaka's), and around them one place a cup: floor, low fence with
 * its light strip, and a painted view behind (art/backdrops/<cup>.webp; a plain sky until it's painted). Indoors (Neon City
 * and Space) the original's big hanging scoreboard is up too.
 */
import * as THREE from 'three';
import { CUPS } from './foes.js';
import { NET_H, NET_HALF_W, NET_W, TABLE_HALF_L, TABLE_HALF_W, TABLE_L, TABLE_THICK, TABLE_W, TABLE_Y } from './physics.js';
import { floorTop, makeCanvas, tableTop } from './textures.js';

const BACKDROPS = import.meta.glob('../art/backdrops/*.webp', { eager: true, query: '?url', import: 'default' });
const backdropUrl = (id) => BACKDROPS[`../art/backdrops/${id}.webp`] ?? null;

function plainSky([top, low], floor) {
  const [c, g] = makeCanvas(64, 256);
  const s = g.createLinearGradient(0, 0, 0, 140);
  s.addColorStop(0, top);
  s.addColorStop(1, low);
  g.fillStyle = s;
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = floor;
  g.fillRect(0, 134, 64, 122);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

class Scoreboard {
  constructor() {
    [this.canvas, this.g] = makeCanvas(1024, 256);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.key = '';
  }
  show(you, them, foe, rally) {
    const key = `${you}|${them}|${foe}|${rally}`;
    if (key === this.key) return;
    this.key = key;
    const g = this.g;
    g.fillStyle = '#050a16';
    g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 6;
    g.strokeRect(8, 8, 1008, 240);
    g.textAlign = 'center';
    g.font = '800 40px Arial, sans-serif';
    g.fillStyle = '#67e8f9';
    g.fillText('YOU', 210, 66);
    g.fillStyle = '#fda4af';
    g.fillText(foe.toUpperCase(), 794, 66, 380);
    g.fillStyle = '#fff';
    g.font = '900 140px Arial, sans-serif';
    g.fillText(String(you), 210, 206);
    g.fillText(String(them), 794, 206);
    g.fillStyle = '#fbbf24';
    g.font = '900 34px Arial, sans-serif';
    g.fillText('RALLY', 512, 120);
    g.font = '900 80px Arial, sans-serif';
    g.fillText(String(rally), 512, 206);
    this.texture.needsUpdate = true;
  }
}

export class Arena {
  constructor(scene, tex, aniso) {
    this.scene = scene;
    this.aniso = aniso;
    this.board = new Scoreboard();
    this.#table(tex);
    this.#around();
    this.cup = null;
  }

  #table(tex) {
    const scene = this.scene;
    const box = (w, h, l, m, x, y, z, shadow = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), m); o.position.set(x, y, z); o.castShadow = shadow; scene.add(o); return o; };
    this.topMat = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.04 });
    tex.tableRoughTex.center.set(0.5, 0.5);
    tex.tableRoughTex.rotation = Math.PI / 2;
    this.topMat.roughnessMap = tex.tableRoughTex;
    const side = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, TABLE_THICK, TABLE_L), [side, side, this.topMat, side, side, side]);
    slab.position.y = TABLE_Y - TABLE_THICK / 2;
    slab.receiveShadow = slab.castShadow = true;
    scene.add(slab);
    const frame = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.6 });
    for (const s of [-1, 1]) {
      box(0.022, 0.055, TABLE_L - 0.04, frame, s * (TABLE_HALF_W - 0.025), TABLE_Y - TABLE_THICK - 0.0275, 0);
      box(TABLE_W - 0.04, 0.055, 0.022, frame, 0, TABLE_Y - TABLE_THICK - 0.0275, s * (TABLE_HALF_L - 0.025));
    }
    this.led = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.1 });
    for (const s of [-1, 1]) {
      box(0.01, 0.012, TABLE_L, this.led, s * (TABLE_HALF_W + 0.002), TABLE_Y - TABLE_THICK - 0.004, 0, false);
      box(TABLE_W, 0.012, 0.01, this.led, 0, TABLE_Y - TABLE_THICK - 0.004, s * (TABLE_HALF_L + 0.002), false);
    }
    const leg = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4, metalness: 0.6 });
    for (const [x, z] of [[-0.58, -1.08], [0.58, -1.08], [-0.58, 1.08], [0.58, 1.08]]) box(0.055, TABLE_Y - TABLE_THICK, 0.055, leg, x, (TABLE_Y - TABLE_THICK) / 2, z);
    for (const z of [-1.08, 1.08]) box(1.16, 0.035, 0.035, leg, 0, 0.18, z);

    const post = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.3 });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, NET_H + 0.055, 14), post);
      p.position.set(s * NET_HALF_W, TABLE_Y + (NET_H + 0.055) / 2 - 0.035, 0);
      p.castShadow = true;
      scene.add(p);
    }
    const geo = new THREE.PlaneGeometry(NET_W, NET_H, 48, 6);
    this.netFlat = new Float32Array(geo.attributes.position.array);
    this.net = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex.netTex, alphaTest: 0.18, transparent: true, side: THREE.DoubleSide, roughness: 0.65 }));
    this.net.position.set(0, TABLE_Y + NET_H / 2, 0);
    scene.add(this.net);
    this.wave = { amp: 0, x: 0, at: 0 };
  }

  #around() {
    const scene = this.scene;
    this.floorMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.02 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 5.6; // back edge at z = -9.4, where the view begins
    floor.receiveShadow = true;
    scene.add(floor);
    this.viewMat = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false });
    const view = new THREE.Mesh(new THREE.PlaneGeometry(32, 18), this.viewMat);
    view.position.set(0, 3.1, -9.4);
    scene.add(view);
    this.fence = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.15 });
    this.strip = new THREE.MeshStandardMaterial({ roughness: 0.3 });
    for (const [w, x, z, ry] of [[7.6, 0, -4.4, 0], [9, -3.8, 0, Math.PI / 2], [9, 3.8, 0, Math.PI / 2]]) {
      const g = new THREE.Group();
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 0.08), this.fence);
      panel.position.y = 0.25;
      panel.castShadow = panel.receiveShadow = true;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.1), this.strip);
      strip.position.y = 0.5;
      g.add(panel, strip);
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      scene.add(g);
    }
    this.jumbo = new THREE.Group();
    this.jumbo.add(new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 0.16), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 })));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.62, 0.9), new THREE.MeshBasicMaterial({ map: this.board.texture }));
    screen.position.z = 0.085;
    this.jumbo.add(screen);
    this.jumbo.position.set(0, 2.55, -5.6);
    scene.add(this.jumbo);
  }

  /** Moves everything to a cup's place (its number, 0 to 4). */
  go(cup, lights) {
    const c = CUPS[cup] ?? CUPS[2];
    if (this.cup === c.id) return;
    this.cup = c.id;
    this.topMat.map?.dispose();
    this.topMat.map = tableTop(c.table, this.aniso);
    this.topMat.needsUpdate = true;
    this.floorMat.map?.dispose();
    this.floorMat.map = floorTop(c.floor, this.aniso);
    this.floorMat.needsUpdate = true;
    this.fence.color.set(c.barrier);
    for (const m of [this.led, this.strip]) { m.color.set(c.led); m.emissive.set(c.led); m.emissiveIntensity = 0.9; }
    this.ledColour = c.led;
    const inside = c.id === 'neon' || c.id === 'space';
    this.jumbo.visible = inside;
    this.inside = inside;
    lights(inside);
    this.viewMat.map?.dispose();
    this.viewMat.map = plainSky(c.sky, c.floor);
    this.viewMat.needsUpdate = true;
    const url = backdropUrl(c.id);
    if (url) new THREE.TextureLoader().load(url, (t) => {
      if (this.cup !== c.id) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      this.viewMat.map.dispose();
      this.viewMat.map = t;
      this.viewMat.needsUpdate = true;
    });
  }

  netHit(x, speed) { this.wave = { amp: Math.min(0.035, 0.012 + speed * 0.002), x, at: 0 }; }
  flash(colour, strong) { this.led.emissive.set(colour); this.led.emissiveIntensity = strong ? 3 : 1.7; }

  update(dt) {
    this.led.emissiveIntensity += (0.9 - this.led.emissiveIntensity) * Math.min(1, dt * 4);
    if (this.led.emissiveIntensity < 1.05) this.led.emissive.set(this.ledColour);
    const w = this.wave;
    if (w.amp < 0.0002) return;
    w.at += dt * 42;
    w.amp *= Math.exp(-dt * 6.5);
    const p = this.net.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const up = (this.netFlat[i * 3 + 1] + NET_H / 2) / NET_H;
      const d = Math.abs(this.netFlat[i * 3] - w.x);
      p.array[i * 3 + 2] = Math.sin(w.at - d * 8) * w.amp * Math.exp(-d * 2.2) * up;
    }
    p.needsUpdate = true;
  }
}
