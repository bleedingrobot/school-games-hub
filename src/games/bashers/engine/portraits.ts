/** A picture of each hero in each colour for the cards, drawn once from the same 3D models the fights use. */
import * as THREE from 'three';
import { buildHero } from './heroModel';
import type { HeroId } from './heroes';

const done = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;
let idle = 0;

export function portrait(hero: HeroId, colour: number): string {
  const key = `${hero}-${colour}`;
  const kept = done.get(key);
  if (kept) return kept;
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      renderer.setSize(320, 320, false);
    }
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#ffffff', '#a99cff', 1.7));
    const sun = new THREE.DirectionalLight('#fff4d6', 2.2);
    sun.position.set(-3, 6, 7);
    scene.add(sun);
    const m = buildHero(hero, colour);
    const cape = m.cape.geometry.attributes.position;
    for (let i = 0; i < cape.count; i++) {
      const row = Math.floor(i / 5) / 6;
      cape.setXYZ(i, ((i % 5) / 4 - 0.5) * (0.5 + row * 0.6) + row * 0.12, -row * 0.68, -row * 0.35);
    }
    m.cape.geometry.computeVertexNormals();
    m.hands[0].position.set(0.47, 0.72, 0.3);
    m.hands[1].position.set(-0.47, 0.6, 0.25);
    m.feet[0].position.set(0.19, 0.1, 0.08);
    m.feet[1].position.set(-0.19, 0.1, 0);
    m.cape.position.set(0, 0.74, -0.27);
    m.lean.rotation.y = 0.45;
    scene.add(m.root);
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    camera.position.set(0, 1.15, 4.5);
    camera.lookAt(0, 0.86, 0);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    m.dispose();
    done.set(key, url);
    // Nothing more to draw for a while: give the graphics back.
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer = null;
    }, 1500);
    return url;
  } catch {
    return '';
  }
}
