/**
 * Harvest Hollow's painted ground (docs/HOLLOW-ART-PLAN.md, "painted farm"): tiled painted grass, a soft-edged dirt path,
 * a tilled soil field under the plots, worn dirt yards under the buildings and a painted countryside ring around the farm.
 * Each painting is used as soon as its file exists; until then the plain colours stand in, so the farm never breaks.
 */
import * as THREE from 'three';

const PAINT = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const paintUrl = (name: string): string | undefined => PAINT[`./art/paint/${name}.webp`];

const loader = new THREE.TextureLoader();

/** A painted texture that repeats every `size` units, or null when it isn't painted yet. */
function tile(name: string, repeatX: number, repeatY: number, anisotropy: number): THREE.Texture | null {
  const u = paintUrl(name);
  if (!u) return null;
  const t = loader.load(u);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = anisotropy;
  return t;
}

/** A soft-edged mask: white in the middle fading to clear at the edges (round or a rounded box), drawn once. */
function softMask(round: boolean, edge = 0.22): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(128, 128);
  // A little wobble on the edge so it looks brushed, not cut.
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const u = (x + 0.5) / 128 * 2 - 1;
      const v = (y + 0.5) / 128 * 2 - 1;
      const wobble = 0.04 * Math.sin(u * 9 + v * 4) + 0.03 * Math.sin(v * 11 - u * 3);
      const d = round ? Math.hypot(u, v) : Math.max(Math.abs(u) ** 6 + Math.abs(v) ** 6, 0) ** (1 / 6);
      const a = Math.min(1, Math.max(0, (1 + wobble - d) / edge));
      const i = (y * 128 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(a * 255);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}

function flat(w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, turn = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = turn;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
}

export interface Ground {
  /** The grass the taps land on. */
  grass: THREE.Mesh;
  /** Everything else (path, field, yards, the countryside ring). */
  extras: THREE.Object3D[];
  /** Fit the soil field to this many rows of plots (it grows as plots are bought). */
  fieldRows: (rows: number) => void;
}

/**
 * `yards`: [x, z, radius] spots of worn dirt under buildings. `field`: the first row's middle [x, z], the field's width,
 * the gap between rows and the most rows.
 */
export function buildGround(anisotropy: number, field: [number, number, number, number, number], yards: [number, number, number][]): Ground {
  const grassTex = tile('ground/grass', 48, 48, anisotropy);
  const grass = new THREE.Mesh(
    new THREE.CircleGeometry(90, 48),
    new THREE.MeshLambertMaterial(grassTex ? { map: grassTex, color: '#dcefc4' } : { color: '#7cbf4e' }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;

  const extras: THREE.Object3D[] = [];
  const box = softMask(false);
  const round = softMask(true);
  const dirt = (w: number, h: number, name: string, colour: string, size: number, mask: THREE.Texture | null) => {
    const map = tile(name, w / size, h / size, anisotropy);
    return new THREE.MeshLambertMaterial({
      ...(map ? { map } : { color: colour }),
      ...(mask ? { alphaMap: mask, transparent: true } : {}),
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
  };

  // The path along the front of the farmhouse and barn, with soft edges.
  extras.push(flat(44, 4.2, dirt(44, 4.2, 'ground/path', '#d9c08f', 4, box), 0, 0.012, -7));
  // Worn dirt yards under the buildings.
  for (const [x, z, r] of yards) extras.push(flat(r * 2, r * 2, dirt(r * 2, r * 2, 'ground/path', '#cdb27f', 4, round), x, 0.008, z));
  // The tilled field under the plots.
  const [fx, fz, fw, gap, most] = field;
  const fd = most * gap + 1.6;
  const soil = flat(fw, fd, dirt(fw, fd, 'ground/soil', '#8a6243', 3.5, box), fx, 0.016, fz);
  extras.push(soil);
  const fieldRows = (rows: number) => {
    const n = Math.max(1, Math.min(most, rows));
    soil.scale.y = (n * gap + 1.6) / fd;
    soil.position.z = fz + ((n - 1) * gap) / 2;
  };
  fieldRows(1);

  // The painted countryside all round, far out (mirrored so its ends meet).
  const sky = paintUrl('sky/horizon');
  if (sky) {
    const t = loader.load(sky);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.MirroredRepeatWrapping;
    t.repeat.set(4, 1);
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(88, 88, 44, 64, 1, true),
      new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }),
    );
    ring.position.y = 14;
    extras.push(ring);
  }
  return { grass, extras, fieldRows };
}

/** True once the ground is painted (the scene then keeps its fog light so the painting shows). */
export const groundPainted = (): boolean => !!paintUrl('ground/grass');

const spriteMats = new Map<string, THREE.SpriteMaterial>();
let shadowTex: THREE.CanvasTexture | null | undefined;

/**
 * A painted tree (docs/hollow-art/config.json, folder trees) standing at its foot, `height` units tall, with a soft shadow
 * under it; null until that painting exists (the 3D model stands in).
 */
export function paintedTree(name: string, height: number): THREE.Object3D | null {
  const u = paintUrl(`trees/${name}`);
  if (!u) return null;
  let mat = spriteMats.get(name);
  if (!mat) {
    const t = loader.load(u, (tex) => {
      const img = tex.image as { width: number; height: number };
      for (const s of sprites.get(name) ?? []) s.scale.set((s.userData.h * img.width) / img.height, s.userData.h, 1);
    });
    t.colorSpace = THREE.SRGBColorSpace;
    mat = new THREE.SpriteMaterial({ map: t, alphaTest: 0.4, fog: true });
    spriteMats.set(name, mat);
  }
  const g = new THREE.Group();
  const s = new THREE.Sprite(mat);
  s.center.set(0.5, 0.02);
  s.userData.h = height;
  const img = mat.map?.image as { width: number; height: number } | undefined;
  s.scale.set(img?.width ? (height * img.width) / img.height : height, height, 1);
  s.raycast = () => {};
  sprites.set(name, [...(sprites.get(name) ?? []), s]);
  g.add(s);
  if (shadowTex === undefined) shadowTex = softMask(true, 0.9);
  if (shadowTex) {
    const sh = flat(height * 0.7, height * 0.45, new THREE.MeshBasicMaterial({ color: '#203a10', alphaMap: shadowTex, transparent: true, opacity: 0.35, depthWrite: false }), 0.4, 0.02, 0.2);
    sh.raycast = () => {};
    g.add(sh);
  }
  return g;
}
const sprites = new Map<string, THREE.Sprite[]>();
