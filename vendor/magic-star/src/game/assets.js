import * as THREE from 'three';

// Shared geometries and materials. Everything in the game is built from these few
// primitives, so a whole level costs only a handful of GPU buffers.

let gradientMap = null;
function toonGradient() {
  if (gradientMap) return gradientMap;
  const data = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  gradientMap = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradientMap.minFilter = THREE.NearestFilter;
  gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.needsUpdate = true;
  return gradientMap;
}

const materials = new Map();
export function toon(color, { emissive = 0x000000, emissiveIntensity = 0, transparent = false, opacity = 1 } = {}) {
  const key = `${color}|${emissive}|${emissiveIntensity}|${transparent}|${opacity}`;
  if (!materials.has(key)) {
    materials.set(
      key,
      new THREE.MeshToonMaterial({
        color,
        gradientMap: toonGradient(),
        emissive,
        emissiveIntensity,
        transparent,
        opacity,
      }),
    );
  }
  return materials.get(key);
}

function makeStarShape(outer = 0.5, inner = 0.22, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(0.5, 20, 14),
  sphereLow: new THREE.SphereGeometry(0.5, 10, 8),
  cone: new THREE.ConeGeometry(0.5, 1, 14),
  cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
  capsule: new THREE.CapsuleGeometry(0.5, 1, 6, 14),
  torus: new THREE.TorusGeometry(0.5, 0.08, 10, 36),
  ring: new THREE.TorusGeometry(1.2, 0.16, 12, 48),
  octa: new THREE.OctahedronGeometry(0.5, 0),
  ico: new THREE.IcosahedronGeometry(0.5, 0),
  star: (() => {
    const g = new THREE.ExtrudeGeometry(makeStarShape(), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    g.center();
    return g;
  })(),
  smallStar: (() => {
    const g = new THREE.ExtrudeGeometry(makeStarShape(0.5, 0.24), { depth: 0.15, bevelEnabled: false });
    g.center();
    return g;
  })(),
  coin: (() => {
    const g = new THREE.CylinderGeometry(0.32, 0.32, 0.09, 24);
    g.rotateX(Math.PI / 2);
    return g;
  })(),
};

// Builds a mesh from shared geometry and a cached material.
export function part(geo, color, { pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0], shadow = true, mat = null } = {}) {
  const mesh = new THREE.Mesh(geo, mat || toon(color));
  mesh.position.set(...pos);
  mesh.scale.set(...scale);
  mesh.rotation.set(...rot);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  return mesh;
}

// Vertical gradient used as the sky background.
export function skyTexture(top, bottom) {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
