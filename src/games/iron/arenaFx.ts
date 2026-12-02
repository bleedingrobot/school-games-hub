/**
 * The arena games' extras in the 3D race (docs/IRON-PLAN.md, section 6; shared/iron/arena.ts): in Flag Raid each team's base
 * is a red or blue gate across the road with its flag beside it while it is home, a carried flag flies above its carrier,
 * and every car has a small team marker. Derby and Free-for-all need nothing extra (the HUD keeps their score).
 */
import * as THREE from 'three';
import type { World } from '../../../shared/iron/physics';
import { spotAt, type Track } from '../../../shared/iron/track';

const TEAM_COLOURS = ['#ff3b30', '#2f8dff'] as const;

export interface ArenaFx {
  /** `follow`: the car the camera follows (its marker would fill the screen). */
  draw(w: World, carAt: (k: number) => THREE.Vector3, t: number, follow: number): void;
}

/** The sample nearest a distance along the lap. */
function sampleAt(T: Track, s: number): number {
  let best = 0;
  for (let i = 0; i < T.n; i++) if (Math.abs(T.s[i] - s) < Math.abs(T.s[best] - s)) best = i;
  return best;
}

function makeFlag(colour: string): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 6), new THREE.MeshStandardMaterial({ color: '#d9d9d9', metalness: 0.6, roughness: 0.4 }));
  pole.position.y = 1.6;
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1),
    new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.55, side: THREE.DoubleSide }),
  );
  cloth.position.set(0.8, 2.65, 0);
  g.add(pole, cloth);
  return g;
}

export function createArenaFx(scene: THREE.Scene, w: World): ArenaFx | null {
  const A = w.arena;
  if (!A || A.mode !== 'flag') return null;
  const T = w.track;
  const homes: THREE.Group[] = [];
  const carried: THREE.Group[] = [];
  for (let t = 0; t < 2; t++) {
    const i = sampleAt(T, A.base[t]);
    const half = T.w[i] + 1.2;
    const colour = TEAM_COLOURS[t];
    const mat = new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.35 });
    const heading = Math.atan2(T.dz[i], T.dx[i]);
    // A gate across the road: two posts and a bar.
    for (const side of [-1, 1]) {
      const p = spotAt(T, i, side * half);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), mat);
      post.position.set(p.x, p.y + 3, p.z);
      scene.add(post);
    }
    const mid = spotAt(T, i, 0);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, half * 2 + 0.5), mat);
    bar.position.set(mid.x, mid.y + 6, mid.z);
    bar.rotation.y = -heading;
    scene.add(bar);
    // The flag at home stands beside the road by its gate.
    const home = makeFlag(colour);
    const hp = spotAt(T, i, half + 1.5);
    home.position.set(hp.x, hp.y, hp.z);
    scene.add(home);
    homes.push(home);
    const flying = makeFlag(colour);
    flying.visible = false;
    scene.add(flying);
    carried.push(flying);
  }
  // A small team marker over every car.
  const markers = w.cars.map((_, k) => {
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.6, 4),
      new THREE.MeshBasicMaterial({ color: TEAM_COLOURS[A.team[k]], toneMapped: false }),
    );
    m.rotation.x = Math.PI;
    scene.add(m);
    return m;
  });
  return {
    draw(world, carAt, t, follow) {
      const S = world.arena;
      if (!S) return;
      for (let team = 0; team < 2; team++) {
        const carrier = S.flag[team];
        homes[team].visible = carrier < 0;
        carried[team].visible = carrier >= 0;
        if (carrier >= 0) {
          const p = carAt(carrier);
          carried[team].position.set(p.x, p.y + 1.4, p.z);
          carried[team].rotation.y = t * 3;
        }
      }
      world.cars.forEach((c, k) => {
        const p = carAt(k);
        markers[k].visible = k !== follow && !c.out && c.tow <= 0;
        markers[k].position.set(p.x, p.y + 3.4 + Math.sin(t * 4 + k) * 0.15, p.z);
      });
    },
  };
}
