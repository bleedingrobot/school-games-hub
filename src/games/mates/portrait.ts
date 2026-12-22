/** Little pictures of the robots in their hats, drawn once each with the game's own models. */
import * as THREE from 'three';
import type { Seat } from '../../../shared/duo/types';
import { F } from '../../../shared/mates/duo';
import { Robot } from './robot';

const kept = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

/** A picture's address, or '' where 3D drawing isn't there. */
export function portrait(seat: Seat, hat: number): string {
  const key = `${seat}:${hat}`;
  const had = kept.get(key);
  if (had !== undefined) return had;
  let url = '';
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(260, 260, false);
    }
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight('#fff4dd', 2.6);
    sun.position.set(-3, 5, -5);
    scene.add(sun, new THREE.HemisphereLight('#ffffff', '#c8b8a8', 1.9));
    const robot = new Robot(seat);
    robot.wear(hat);
    robot.pose({ speed: 0, vy: 0, f: F.ground, dt: 0.016, t: 1, cheer: false });
    robot.root.rotation.y = seat === 0 ? 0.35 : -0.35;
    scene.add(robot.root);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
    camera.position.set(0, 1.5, -4.5);
    camera.lookAt(0, 1.12, 0);
    renderer.render(scene, camera);
    url = renderer.domElement.toDataURL('image/png');
    robot.close();
  } catch {
    // No picture, only the words.
  }
  kept.set(key, url);
  return url;
}

/** Gives the drawing back once the pictures aren't on the screen (a page may only have a few). */
export function closePortraits() {
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
}
