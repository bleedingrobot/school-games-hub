/** Little pictures of the cars with both drivers in, drawn once each with the game's own models. */
import * as THREE from 'three';
import { CarModel } from './cars';

const kept = new Map<number, string>();
let renderer: THREE.WebGLRenderer | null = null;

/** A picture's address, or '' where 3D drawing isn't there. */
export function portrait(car: number): string {
  const had = kept.get(car);
  if (had !== undefined) return had;
  let url = '';
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(440, 330, false);
    }
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight('#fff4dd', 2.6);
    sun.position.set(4, 7, 6);
    scene.add(sun, new THREE.HemisphereLight('#ffffff', '#c8b8a8', 1.9));
    const model = new CarModel(car);
    model.pose({ dt: 0.016, t: 1, steer: 0.3, speed: 0, wheel: 0, drift: false, cheer: false, air: false });
    model.root.rotation.y = 0.62;
    scene.add(model.root);
    const camera = new THREE.PerspectiveCamera(24, 4 / 3, 0.1, 40);
    camera.position.set(0, 3, 9.4);
    camera.lookAt(0, 1.2, 0);
    renderer.render(scene, camera);
    url = renderer.domElement.toDataURL('image/png');
    model.close();
  } catch {
    // No picture, only the words.
  }
  kept.set(car, url);
  return url;
}

/** Gives the drawing back once the pictures aren't on the screen (a page may only have a few). */
export function closePortraits() {
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
}
