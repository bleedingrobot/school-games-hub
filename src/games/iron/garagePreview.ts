/**
 * The Garage shop's turntable (Stage 8b): the chosen car with its looks, spinning slowly under two lights. Loaded with
 * three.js only when the shop opens. `set` rebuilds the car when its looks change; `stop` frees everything.
 */
import * as THREE from 'three';
import { carById } from '../../../shared/iron/config';
import type { CarLook } from '../../../shared/iron/garage';
import { buildCar } from './cars';

export interface Turntable {
  set(carId: string, look: CarLook): void;
  stop(): void;
}

export function createTurntable(canvas: HTMLCanvasElement): Turntable {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(6.6, 3.1, 6.6);
  camera.lookAt(0, 0.9, 0);
  scene.add(new THREE.HemisphereLight('#ffe2c4', '#2b1055', 1.4));
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(4, 8, 5);
  scene.add(key);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.3, 40), new THREE.MeshStandardMaterial({ color: '#4a3a58', metalness: 0.3, roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const holder = new THREE.Group();
  scene.add(holder);
  let car: THREE.Group | null = null;
  let raf = 0;
  let alive = true;

  const fit = () => {
    const w = canvas.clientWidth || 300;
    const h = canvas.clientHeight || 200;
    if (canvas.width !== Math.round(w * Math.min(2, devicePixelRatio)) || canvas.height !== Math.round(h * Math.min(2, devicePixelRatio))) {
      renderer.setPixelRatio(Math.min(2, devicePixelRatio));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  };
  const frame = (t: number) => {
    if (!alive) return;
    fit();
    holder.rotation.y = t / 2400;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    set(carId, look) {
      if (car) holder.remove(car);
      car = buildCar(carById(carId), look).group;
      holder.add(car);
    },
    stop() {
      alive = false;
      cancelAnimationFrame(raf);
      renderer.dispose();
    },
  };
}
