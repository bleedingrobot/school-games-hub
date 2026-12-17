/**
 * The painted distance (James, 18 Dec 2026 NZ, on the Sunset view: "can we paint something better for this?").
 * The flat grey pyramid mountains are swapped for painted cut-outs (docs/cozy-sky-art/config.json, painted on James's PC):
 *
 * - A ring of distant mountains and hills far out, and a nearer, sparser ring of little islands. They stand on the sea
 *   (their flat bottom edge sits just under the water line) and take the scene fog, so they go hazy, golden at sunset
 *   and dark at night along with everything else.
 * - A few painted clouds hung inside the sky dome (it follows the camera), tinted by the sky colours each frame.
 *
 * Until a picture exists the old pyramids stay (`hasBackdrop()` is false), so nothing breaks before the art lands.
 * Flat planes with one texture each: a handful of draw calls, fine for iPads.
 */
const FILES = import.meta.glob('../art/sky/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const url = (name: string): string | undefined => FILES[`../art/sky/${name}.webp`];

/* eslint-disable @typescript-eslint/no-explicit-any */
type Three = any;

export function hasBackdrop(): boolean {
  return !!(url('mountains') || url('hills'));
}

interface Piece { name: string; angle: number; radius: number; height: number; order: number }

/** Deterministic 0..1 noise so the ring is the same on every visit. */
function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function buildBackdrop(THREE: Three, world: any): void {
  const loader = new THREE.TextureLoader();
  const textures: Record<string, any> = {};
  const texture = (name: string) => {
    if (!textures[name]) {
      const t = loader.load(url(name)!, (loaded: any) => {
        // size each plane by the picture's own shape once it has loaded
        for (const mesh of [...meshes, ...clouds]) {
          if (mesh.userData.picture === name) {
            mesh.scale.x = mesh.scale.y * (loaded.image.width / Math.max(1, loaded.image.height));
          }
        }
      });
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      textures[name] = t;
    }
    return textures[name];
  };
  const meshes: any[] = [];
  const clouds: any[] = [];
  // how much of each picture's bottom to sink under the sea (the hills keep a strip of painted shore)
  const SINK: Record<string, number> = { mountains: 0.03, hills: 0.17, islands: 0.1 };

  // far ring: mountains and hills all the way round, overlapping a little so there are no gaps
  const far = ['mountains', 'hills'].filter((n) => url(n));
  const pieces: Piece[] = [];
  const farCount = 11;
  for (let k = 0; k < farCount; k++) {
    pieces.push({
      name: far[k % far.length],
      angle: (k / farCount) * Math.PI * 2 + (rand(k) - 0.5) * 0.12,
      radius: 128 + rand(k + 50) * 12,
      height: 13 + rand(k + 90) * 6,
      order: 0,
    });
  }
  // near ring: a few little islands in the gaps
  if (url('islands')) {
    const nearCount = 5;
    for (let k = 0; k < nearCount; k++) {
      pieces.push({
        name: 'islands',
        angle: ((k + 0.5) / nearCount) * Math.PI * 2 + (rand(k + 200) - 0.5) * 0.5,
        radius: 100 + rand(k + 300) * 8,
        height: 4.5 + rand(k + 400) * 1.5,
        order: 1,
      });
    }
  }

  const geometry = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  for (const piece of pieces) {
    const material = new THREE.MeshBasicMaterial({
      map: texture(piece.name), transparent: true, alphaTest: 0.04, depthWrite: false, fog: true,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.picture = piece.name;
    mesh.userData.noOcclude = true;
    const base = -1.2 - piece.height * (SINK[piece.name] ?? 0);
    mesh.position.set(Math.cos(piece.angle) * piece.radius, base, Math.sin(piece.angle) * piece.radius);
    mesh.scale.set(piece.height * 2.4, piece.height, 1);
    mesh.lookAt(0, base, 0);
    // a random mirror so repeats look different
    if (rand(piece.angle * 10) > 0.5) mesh.scale.x *= -1;
    mesh.renderOrder = -0.8 + piece.order * 0.05;  // far ring first, then the islands, before the island itself
    world.scene.add(mesh);
    meshes.push(mesh);
  }
  // keep the mirror when the loader resizes a plane
  for (const mesh of [...meshes, ...clouds]) mesh.userData.mirror = mesh.userData.mirror ?? Math.sign(mesh.scale.x);
  const resize = () => {
    for (const mesh of [...meshes, ...clouds]) mesh.scale.x = Math.abs(mesh.scale.x) * (mesh.userData.mirror ?? 1);
  };

  // clouds inside the sky dome (it follows the camera)
  const cloudNames = ['cloud-big', 'cloud-long'].filter((n) => url(n));
  if (cloudNames.length) {
    const count = 9;
    for (let k = 0; k < count; k++) {
      const name = cloudNames[k % cloudNames.length];
      const material = new THREE.MeshBasicMaterial({
        map: texture(name), transparent: true, depthWrite: false, fog: false, opacity: 0.9,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
      mesh.userData.picture = name;
      const angle = (k / count) * Math.PI * 2 + rand(k + 600) * 0.4;
      const lift = THREE.MathUtils.degToRad(5 + rand(k + 700) * 10);
      const distance = 320;
      mesh.position.set(Math.cos(angle) * Math.cos(lift) * distance, Math.sin(lift) * distance, Math.sin(angle) * Math.cos(lift) * distance);
      const size = 55 + rand(k + 800) * 45;
      mesh.scale.set(size * 1.8, size, 1);
      mesh.lookAt(0, 0, 0);
      mesh.renderOrder = -0.9;
      world.sky.add(mesh);
      clouds.push(mesh);
    }
  }

  const dim = new THREE.Color();
  world.backdrop = {
    meshes,
    /** Called from the daylight update: dim at night, take the sky's colours on the clouds, thin out in rain. */
    update(key: any, rain: number) {
      resize();
      const night = key.night;
      dim.setRGB(1, 1, 1).multiplyScalar(1 - 0.72 * night);
      for (const mesh of meshes) mesh.material.color.copy(dim);
      for (const cloud of clouds) {
        cloud.material.color.copy(key.mid).lerp(new THREE.Color(1, 1, 1), 0.55).multiplyScalar(1 - 0.7 * night);
        cloud.material.opacity = 0.9 * (1 - 0.5 * rain) * (1 - 0.6 * night);
      }
    },
  };
}
