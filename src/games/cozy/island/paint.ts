/**
 * The painted island (James, 18 Dec 2026 NZ: "could we paint the island and the things on it?"). The island's shapes
 * stay the same; painted seamless tiles (docs/cozy-paint-art/config.json, painted on James's PC) are laid over them in
 * the shader, so there are no UVs to make and the batched meshes stay as they are:
 *
 * - The ground mixes painted grass and painted sand by where each is, seen from above (one look-up each).
 * - Everything else (trees, rocks, the cottage, the dock …) gets its tile from three sides ("triplanar"), picked by the
 *   material's palette colour.
 *
 * The painting only adds brushwork: each tile is divided by its own average colour, so the palette colours (and the
 * seasons, which recolour the materials) still decide the colour. Each tile is used as soon as its file exists; until then
 * the island looks as it always did. Three look-ups a pixel at most, 512 px tiles: light enough for iPads.
 */
const FILES = import.meta.glob('../art/paint/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const url = (name: string): string | undefined => FILES[`../art/paint/${name}.webp`];

/** Which painted tile each palette colour wears, how big one tile is (world units) and how strongly it shows. */
export type PaintKind = 'grass' | 'sand' | 'foliage' | 'pine' | 'bark' | 'wood' | 'roof' | 'wall' | 'stone' | 'soil';
const LOOK: Record<Exclude<PaintKind, 'grass' | 'sand'>, { size: number; strength: number }> = {
  foliage: { size: 1.6, strength: 0.9 },
  pine: { size: 1.4, strength: 0.85 },
  bark: { size: 0.7, strength: 0.8 },
  wood: { size: 1.2, strength: 0.75 },
  roof: { size: 1.4, strength: 0.8 },
  wall: { size: 1.6, strength: 0.55 },
  stone: { size: 1.1, strength: 0.85 },
  soil: { size: 1.2, strength: 0.8 },
};
const GROUND = { grass: { size: 4.5, strength: 0.95 }, sand: { size: 3.5, strength: 0.8 } };

/* eslint-disable @typescript-eslint/no-explicit-any */
type Three = any;

interface Tile { texture: any; average: any }

function loadTile(THREE: Three, name: PaintKind, anisotropy: number): Tile | null {
  const u = url(name);
  if (!u) return null;
  const average = new THREE.Vector3(1, 1, 1);
  const texture = new THREE.TextureLoader().load(u, (t: any) => {
    // The tile's own average colour (in linear light, like the shader sees it), so the painting adds brushwork only.
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 16;
      const g = c.getContext('2d');
      if (!g) return;
      g.drawImage(t.image, 0, 0, 16, 16);
      const d = g.getImageData(0, 0, 16, 16).data;
      const sum = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += (d[i + k] / 255) ** 2.2;
      const n = d.length / 4;
      average.set(Math.max(0.02, sum[0] / n), Math.max(0.02, sum[1] / n), Math.max(0.02, sum[2] / n));
    } catch {
      /* keep 1,1,1 */
    }
  });
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  return { texture, average };
}

const VERT_DECL = 'varying vec3 vPaintPos;\nvarying vec3 vPaintNrm;\n';
const VERT_BODY = `
  vPaintPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vPaintNrm = normalize(mat3(modelMatrix) * objectNormal);
`;

/** Lays a painted tile on a palette material (trees, rocks, the cottage …). */
function paintMaterial(material: any, tile: Tile, size: number, strength: number, kind: string) {
  material.flatShading = false;  // soft painted shapes instead of hard facets
  material.onBeforeCompile = (shader: any) => {
    shader.uniforms.uPaint = { value: tile.texture };
    shader.uniforms.uPaintAvg = { value: tile.average };
    shader.uniforms.uPaintScale = { value: 1 / size };
    shader.uniforms.uPaintStrength = { value: strength };
    shader.vertexShader = VERT_DECL + shader.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>${VERT_BODY}`);
    shader.fragmentShader = `${VERT_DECL}uniform sampler2D uPaint;\nuniform vec3 uPaintAvg;\nuniform float uPaintScale;\nuniform float uPaintStrength;\n`
      + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 w = pow(abs(normalize(vPaintNrm)), vec3(4.0));
    w /= (w.x + w.y + w.z);
    vec3 p = vPaintPos * uPaintScale;
    vec3 t = texture2D(uPaint, p.zy).rgb * w.x + texture2D(uPaint, p.xz).rgb * w.y + texture2D(uPaint, p.xy).rgb * w.z;
    diffuseColor.rgb *= mix(vec3(1.0), clamp(t / uPaintAvg, 0.0, 2.2), uPaintStrength);
  }`);
  };
  material.customProgramCacheKey = () => `cozy-paint-${kind}`;
  material.needsUpdate = true;
}

/** Lays painted grass and sand on the ground: `paintGrass` (0 sand … 1 grass) is a vertex attribute set by the world. */
function paintGround(material: any, grass: Tile, sand: Tile) {
  material.flatShading = false;
  material.onBeforeCompile = (shader: any) => {
    Object.assign(shader.uniforms, {
      uGrass: { value: grass.texture }, uGrassAvg: { value: grass.average },
      uSand: { value: sand.texture }, uSandAvg: { value: sand.average },
    });
    shader.vertexShader = `attribute float paintGrass;\nvarying float vPaintGrass;\n${VERT_DECL}`
      + shader.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>${VERT_BODY}  vPaintGrass = paintGrass;\n`);
    shader.fragmentShader = `varying float vPaintGrass;\n${VERT_DECL}uniform sampler2D uGrass;\nuniform vec3 uGrassAvg;\nuniform sampler2D uSand;\nuniform vec3 uSandAvg;\n`
      + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 g = texture2D(uGrass, vPaintPos.xz * ${(1 / GROUND.grass.size).toFixed(4)}).rgb / uGrassAvg;
    vec3 s = texture2D(uSand, vPaintPos.xz * ${(1 / GROUND.sand.size).toFixed(4)}).rgb / uSandAvg;
    vec3 gm = mix(vec3(1.0), clamp(g, 0.0, 2.2), ${GROUND.grass.strength.toFixed(2)});
    vec3 sm = mix(vec3(1.0), clamp(s, 0.0, 2.2), ${GROUND.sand.strength.toFixed(2)});
    diffuseColor.rgb *= mix(sm, gm, smoothstep(0.15, 0.85, vPaintGrass));
  }`);
  };
  material.customProgramCacheKey = () => 'cozy-paint-ground';
  material.needsUpdate = true;
}

/** True when the ground tiles are painted (the world then smooths the ground and its colours). */
export const groundPainted = (): boolean => !!(url('grass') && url('sand'));

/**
 * Paints the island once it is built. `materials` are the world's palette materials keyed by their colour + options
 * (the world's material cache), `kinds` maps a palette colour to its tile.
 */
export function paintIsland(THREE: Three, renderer: any, terrain: any, materials: Map<string, any>, kinds: Record<string, PaintKind>) {
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const tiles = new Map<PaintKind, Tile | null>();
  const tileOf = (k: PaintKind) => {
    if (!tiles.has(k)) tiles.set(k, loadTile(THREE, k, anisotropy));
    return tiles.get(k) ?? null;
  };
  const grass = tileOf('grass');
  const sand = tileOf('sand');
  if (grass && sand && terrain) paintGround(terrain.material, grass, sand);
  for (const [key, mat] of materials) {
    const colour = key.slice(0, 7).toUpperCase();
    const kind = kinds[colour];
    if (!kind || kind === 'grass' || kind === 'sand' || mat.transparent) continue;
    const tile = tileOf(kind);
    if (tile) paintMaterial(mat, tile, LOOK[kind].size, LOOK[kind].strength, kind);
  }
}
