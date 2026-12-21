import * as THREE from 'three';
import { GEO } from './assets.js';

// One InstancedMesh holds every sparkle, so bursts cost a single draw call.
export class Particles {
  constructor(scene, max = 260) {
    this.max = max;
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(GEO.smallStar, mat, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.pool = [];
    this.dummy = new THREE.Object3D();
    this.color = new THREE.Color();
    this.enabled = true;
  }

  burst(x, y, z, colors, count = 14, { speed = 4, up = 3, size = 0.22, life = 0.8 } = {}) {
    if (!this.enabled) count = Math.ceil(count / 3);
    for (let i = 0; i < count; i++) {
      if (this.pool.length >= this.max) this.pool.shift();
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      this.pool.push({
        x, y, z,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s * 0.6 + up * Math.random(),
        vz: (Math.random() - 0.5) * s * 0.5,
        life,
        max: life,
        size: size * (0.6 + Math.random() * 0.7),
        spin: (Math.random() - 0.5) * 10,
        rot: Math.random() * 6,
        color: colors[i % colors.length],
      });
    }
  }

  update(dt) {
    const alive = [];
    for (const p of this.pool) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.vy -= 9 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.spin * dt;
      alive.push(p);
    }
    this.pool = alive;
    alive.forEach((p, i) => {
      const k = p.life / p.max;
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(0, 0, p.rot);
      this.dummy.scale.setScalar(p.size * (0.3 + 0.7 * k));
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.mesh.setColorAt(i, this.color.set(p.color));
    });
    this.mesh.count = alive.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  clear() {
    this.pool = [];
    this.mesh.count = 0;
  }
}
