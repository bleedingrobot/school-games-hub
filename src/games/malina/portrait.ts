/** Little pictures of the heroes and their tools, and of the towers, drawn once each with the game's own models. */
import * as THREE from 'three';
import type { TowerKind } from '../../../shared/malina/config';
import type { Seat } from '../../../shared/duo/types';
import { headHeight, heroShape, toolShape, towerBase, towerHead } from './models';

const kept = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

function snap(key: string, make: (scene: THREE.Group) => void, at: [number, number, number], look: number): string {
  const had = kept.get(key);
  if (had !== undefined) return had;
  let url = '';
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(260, 260, false);
    }
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight('#fff4dd', 2.3);
    sun.position.set(-3, 6, 5);
    const group = new THREE.Group();
    scene.add(sun, new THREE.HemisphereLight('#ffffff', '#c8b8a8', 1.9), group);
    make(group);
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    camera.position.set(...at);
    camera.lookAt(0, look, 0);
    renderer.render(scene, camera);
    url = renderer.domElement.toDataURL('image/png');
    group.traverse((x) => x instanceof THREE.Mesh && x.geometry.dispose());
  } catch {
    // No picture, only the words.
  }
  kept.set(key, url);
  return url;
}
const paint = () => new THREE.MeshLambertMaterial({ vertexColors: true });

/** A hero holding a tool, or '' where 3D drawing isn't there. */
export const portrait = (seat: Seat, tool: number) => snap(`h${seat}${tool}`, (g) => {
  const arm = new THREE.Mesh(toolShape(tool, seat), paint());
  arm.position.set(0.36, 0.74, 0.05);
  arm.rotation.set(0.25, 0, -0.12);
  g.add(new THREE.Mesh(heroShape(seat), paint()), arm);
  g.rotation.y = seat === 0 ? 0.35 : -0.35;
}, [0, 1.6, 5], 0.93);

export const towerPicture = (k: TowerKind, l = 1) => snap(`t${k}${l}`, (g) => {
  const head = new THREE.Mesh(towerHead(k, l), paint());
  head.position.y = headHeight(l);
  g.add(new THREE.Mesh(towerBase(k, l), paint()), head);
  g.rotation.y = 0.5;
}, [0, 2.6, 6], 1.05);

/** Gives the drawing back once the pictures aren't on the screen (a page may only have a few). */
export function closePortraits() {
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
}
