import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Hub change: Kenney's tiling 64 px textures repainted at 512 px in a storybook style (docs/citty-paint-art/config.json,
 * src/games/citty/art/paint/<name>.webp). Any texture painted is swapped in as the models load; the rest stay Kenney's.
 */
const PAINTED = import.meta.glob('../art/paint/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const paintedFor = (url: string): string | null => {
  const m = /Textures\/([A-Za-z]+)\.png$/.exec(url);
  return m ? PAINTED[`../art/paint/${m[1]}.webp`] ?? null : null;
};

export type ModelKey =
  | 'floor'
  | 'floor-flat'
  | 'wood-floor'
  | 'water'
  | 'wall-door'
  | 'wall-paint-door'
  | 'wall-paint-window'
  | 'wall-fortified'
  | 'wall-fortified-door'
  | 'wall-fortified-window'
  | 'wall-fortified-gate'
  | 'wall-flat-gate'
  | 'wall-gate'
  | 'wall-low'
  | 'wall-pane'
  | 'wall-pane-window'
  | 'wall-pane-paint'
  | 'wall-pane-paint-window'
  | 'wall-pane-wood'
  | 'wall-pane-wood-window'
  | 'wall-pane-painted-wood'
  | 'wall-pane-painted-wood-window'
  | 'roof'
  | 'roof-high-side'
  | 'roof-high-side-corner'
  | 'battlement'
  | 'tower-base'
  | 'tower'
  | 'tower-top'
  | 'tower-paint-base'
  | 'tower-paint'
  | 'column'
  | 'column-damaged'
  | 'column-paint-damaged'
  | 'overhang'
  | 'overhang-round'
  | 'overhang-round-railing'
  | 'structure'
  | 'tree-large'
  | 'tree-shrub'
  | 'fence'
  | 'fence-wood'
  | 'detail-barrel'
  | 'barrels'
  | 'detail-crate'
  | 'detail-crate-small'
  | 'pulley-crate'
  | 'cloud';

const RF = 'citty/kenney/retro-fantasy';

const MODEL_PATHS: Record<ModelKey, string> = {
  floor: `${RF}/floor.glb`,
  'floor-flat': `${RF}/floor-flat.glb`,
  'wood-floor': `${RF}/wood-floor.glb`,
  water: `${RF}/water.glb`,
  'wall-door': `${RF}/wall-door.glb`,
  'wall-paint-door': `${RF}/wall-paint-door.glb`,
  'wall-paint-window': `${RF}/wall-paint-window.glb`,
  'wall-fortified': `${RF}/wall-fortified.glb`,
  'wall-fortified-door': `${RF}/wall-fortified-door.glb`,
  'wall-fortified-window': `${RF}/wall-fortified-window.glb`,
  'wall-fortified-gate': `${RF}/wall-fortified-gate.glb`,
  'wall-flat-gate': `${RF}/wall-flat-gate.glb`,
  'wall-gate': `${RF}/wall-gate.glb`,
  'wall-low': `${RF}/wall-low.glb`,
  'wall-pane': `${RF}/wall-pane.glb`,
  'wall-pane-window': `${RF}/wall-pane-window.glb`,
  'wall-pane-paint': `${RF}/wall-pane-paint.glb`,
  'wall-pane-paint-window': `${RF}/wall-pane-paint-window.glb`,
  'wall-pane-wood': `${RF}/wall-pane-wood.glb`,
  'wall-pane-wood-window': `${RF}/wall-pane-wood-window.glb`,
  'wall-pane-painted-wood': `${RF}/wall-pane-painted-wood.glb`,
  'wall-pane-painted-wood-window': `${RF}/wall-pane-painted-wood-window.glb`,
  roof: `${RF}/roof.glb`,
  'roof-high-side': `${RF}/roof-high-side.glb`,
  'roof-high-side-corner': `${RF}/roof-high-side-corner.glb`,
  battlement: `${RF}/battlement.glb`,
  'tower-base': `${RF}/tower-base.glb`,
  tower: `${RF}/tower.glb`,
  'tower-top': `${RF}/tower-top.glb`,
  'tower-paint-base': `${RF}/tower-paint-base.glb`,
  'tower-paint': `${RF}/tower-paint.glb`,
  column: `${RF}/column.glb`,
  'column-damaged': `${RF}/column-damaged.glb`,
  'column-paint-damaged': `${RF}/column-paint-damaged.glb`,
  overhang: `${RF}/overhang.glb`,
  'overhang-round': `${RF}/overhang-round.glb`,
  'overhang-round-railing': `${RF}/overhang-round-railing.glb`,
  structure: `${RF}/structure.glb`,
  'tree-large': `${RF}/tree-large.glb`,
  'tree-shrub': `${RF}/tree-shrub.glb`,
  fence: `${RF}/fence.glb`,
  'fence-wood': `${RF}/fence-wood.glb`,
  'detail-barrel': `${RF}/detail-barrel.glb`,
  barrels: `${RF}/barrels.glb`,
  'detail-crate': `${RF}/detail-crate.glb`,
  'detail-crate-small': `${RF}/detail-crate-small.glb`,
  'pulley-crate': `${RF}/pulley-crate.glb`,
  cloud: 'citty/kenney/platformer/cloud.glb',
};

export function getResourceDir(url: string): string {
  const slash = url.lastIndexOf('/');
  return slash >= 0 ? url.slice(0, slash + 1) : '';
}

async function fetchWithTimeoutRetry(url: string, attempts = 3, timeoutMs = 8000): Promise<ArrayBuffer> {
  let lastErr: unknown = null;
  for (let i = 0; i < attempts; i++) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const fetchUrl = i === 0 ? url : `${url}?retry=${i}`;
      const res = await fetch(fetchUrl, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.arrayBuffer();
    } catch (err) {
      lastErr = err;
    } finally {
      window.clearTimeout(timer);
    }
  }
  throw lastErr;
}

export class AssetLibrary {
  private readonly templates = new Map<ModelKey, THREE.Group>();

  async loadAll(
    onProgress?: (loaded: number, total: number) => void,
    maxAnisotropy = 4,
  ): Promise<void> {
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => paintedFor(url) ?? url);
    const loader = new GLTFLoader(manager);
    const entries = Object.entries(MODEL_PATHS) as [ModelKey, string][];
    const total = entries.length;
    let loaded = 0;
    let cursor = 0;

    const base = import.meta.env.BASE_URL;
    const concurrency = 6;

    const worker = async (): Promise<void> => {
      while (cursor < entries.length) {
        const idx = cursor++;
        const [key, relativePath] = entries[idx];
        const url = `${base}${relativePath}`;
        try {
          const buffer = await fetchWithTimeoutRetry(url, 3, 8000);
          const resourceDir = getResourceDir(url);
          const gltf = await loader.parseAsync(buffer, resourceDir);
          const isRetro = relativePath.startsWith(RF);
          const isThinWall = key.startsWith('wall-pane') || key === 'wall-flat-gate';
          const thickenedPosAttrs = new WeakSet<
            THREE.BufferAttribute | THREE.InterleavedBufferAttribute
          >();

          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;

              if (isThinWall && obj.geometry instanceof THREE.BufferGeometry) {
                const posAttr = obj.geometry.getAttribute('position');
                const normAttr = obj.geometry.getAttribute('normal');
                if (posAttr && normAttr && !thickenedPosAttrs.has(posAttr)) {
                  thickenedPosAttrs.add(posAttr);
                  for (let i = 0; i < posAttr.count; i++) {
                    if (normAttr.getZ(i) < -0.5) {
                      posAttr.setZ(i, posAttr.getZ(i) - 0.025);
                    }
                  }
                  posAttr.needsUpdate = true;
                }
                obj.geometry.computeBoundingBox();
                obj.geometry.computeBoundingSphere();
              }

              const materials = Array.isArray(obj.material)
                ? obj.material
                : [obj.material];
              for (const mat of materials) {
                if (mat instanceof THREE.MeshStandardMaterial) {
                  mat.roughness = isRetro ? 0.9 : Math.max(mat.roughness, 0.78);
                  mat.metalness = isRetro ? 0.0 : Math.min(mat.metalness, 0.1);
                  if (key === 'fence') {
                    mat.side = THREE.DoubleSide;
                    mat.alphaTest = 0.35;
                  }
                  if (key === 'cloud') {
                    mat.color.setHex(0x283252);
                    mat.roughness = 1.0;
                  }
                  if (mat.map) {
                    mat.map.colorSpace = THREE.SRGBColorSpace;
                    mat.map.anisotropy = Math.min(8, maxAnisotropy);
                    if (isRetro && !((mat.map.image as { width?: number } | null)?.width! > 64)) {
                      mat.map.magFilter = THREE.NearestFilter;
                      mat.map.minFilter = THREE.LinearMipmapLinearFilter;
                      mat.map.needsUpdate = true;
                    }
                  }
                }
              }
            }
          });
          this.templates.set(key, gltf.scene);
        } catch (err) {
          console.warn(`Asset fallback for ${key}:`, err);
          this.templates.set(key, new THREE.Group());
        }
        loaded += 1;
        onProgress?.(loaded, total);
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
  }

  clone(key: ModelKey): THREE.Group {
    const template = this.templates.get(key);
    if (!template) {
      throw new Error(`Model not loaded: ${key}`);
    }
    return template.clone(true);
  }
}
