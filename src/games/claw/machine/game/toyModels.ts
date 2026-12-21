/**
 * The machine's plush toys, made in code for Games Hub (the original's dog model had no source listed). Each toy is a
 * handful of spheres, cones and capsules baked into one vertex-coloured geometry (the same way the cabinet is built in
 * PuppyCabinet.tsx), centred on its ball collider: about TOY.radius (0.175) across at scale 1, facing +z.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { ToyTypeKey } from '../config/gameConfig'

type V3 = [number, number, number]

class Sculpt {
  private parts: THREE.BufferGeometry[] = []

  add(g: THREE.BufferGeometry, tint: string, at: V3, rot: V3 = [0, 0, 0]): this {
    const geo = g.index ? g.toNonIndexed() : g
    for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal') geo.deleteAttribute(name)
    const color = new THREE.Color(tint)
    const attr = new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3)
    for (let i = 0; i < attr.count; i++) attr.setXYZ(i, color.r, color.g, color.b)
    geo.setAttribute('color', attr)
    geo.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...at)
    this.parts.push(geo)
    return this
  }

  /** An egg shape: a sphere stretched to these half-sizes. */
  oval(tint: string, at: V3, size: V3, rot?: V3): this {
    return this.add(new THREE.SphereGeometry(1, 20, 14).scale(...size), tint, at, rot)
  }

  ball(tint: string, at: V3, r: number): this {
    return this.oval(tint, at, [r, r, r])
  }

  /** A cone pointing along +y before `rot` turns it. */
  cone(tint: string, at: V3, r: number, len: number, rot: V3): this {
    return this.add(new THREE.ConeGeometry(r, len, 12), tint, at, rot)
  }

  stick(tint: string, at: V3, r: number, len: number, rot: V3 = [0, 0, 0]): this {
    return this.add(new THREE.CapsuleGeometry(r, len, 4, 8), tint, at, rot)
  }

  /** Two shiny eyes, mirrored left and right. */
  eyes(x: number, y: number, z: number, r = 0.022): this {
    for (const s of [-1, 1]) {
      this.ball('#1b1420', [s * x, y, z], r)
      this.ball('#ffffff', [s * x - 0.006, y + 0.008, z + r * 0.75], r * 0.35)
    }
    return this
  }

  done(): THREE.BufferGeometry {
    const g = mergeGeometries(this.parts)
    g.computeBoundingSphere()
    return g
  }
}

const FORWARD_DOWN: V3 = [Math.PI / 2 + 0.35, 0, 0]

function kiwi(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#8a5a33', [0, -0.01, -0.01], [0.16, 0.14, 0.17])
  s.oval('#a06c3f', [0, 0.05, 0.1], [0.09, 0.085, 0.09])
  s.cone('#c9a77c', [0, 0.02, 0.24], 0.016, 0.16, [Math.PI / 2 + 0.18, 0, 0])
  s.eyes(0.045, 0.08, 0.17, 0.018)
  for (const x of [-0.06, 0.06]) s.stick('#d9a35b', [x, -0.15, 0.02], 0.018, 0.04)
  s.oval('#d9a35b', [-0.06, -0.18, 0.05], [0.04, 0.012, 0.05]).oval('#d9a35b', [0.06, -0.18, 0.05], [0.04, 0.012, 0.05])
  return s.done()
}

function sheep(): THREE.BufferGeometry {
  const s = new Sculpt()
  const wool = '#fbf6ea'
  s.oval(wool, [0, 0, -0.02], [0.13, 0.12, 0.13])
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    s.ball(i % 2 ? '#f3ecdc' : wool, [Math.cos(a) * 0.1, 0.03 + Math.sin(a * 2) * 0.02, Math.sin(a) * 0.1 - 0.02], 0.075)
  }
  s.ball(wool, [0, 0.12, -0.02], 0.08)
  s.oval('#4a4048', [0, 0.04, 0.13], [0.065, 0.075, 0.06])
  for (const x of [-1, 1]) s.oval('#4a4048', [x * 0.08, 0.08, 0.11], [0.035, 0.015, 0.02], [0, 0, x * -0.4])
  s.ball(wool, [0, 0.11, 0.12], 0.04)
  s.eyes(0.025, 0.06, 0.18, 0.012)
  s.ball('#f2a0b0', [0, 0.01, 0.19], 0.012)
  for (const x of [-0.06, 0.06]) for (const z of [-0.06, 0.06]) s.stick('#4a4048', [x, -0.13, z], 0.022, 0.03)
  return s.done()
}

function penguin(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#3f6fa8', [0, 0, 0], [0.135, 0.17, 0.135])
  s.oval('#f6f4ee', [0, -0.02, 0.07], [0.1, 0.13, 0.08])
  s.cone('#2c2a33', [0, 0.07, 0.16], 0.022, 0.06, [Math.PI / 2, 0, 0])
  s.eyes(0.045, 0.1, 0.11, 0.017)
  for (const x of [-1, 1]) s.oval('#33608f', [x * 0.135, 0.0, 0.0], [0.02, 0.09, 0.05], [0, 0, x * 0.35])
  for (const x of [-0.05, 0.05]) s.oval('#f2c9d0', [x, -0.165, 0.05], [0.035, 0.012, 0.05])
  return s.done()
}

function pukeko(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#2c3f9e', [0, -0.02, -0.02], [0.14, 0.13, 0.16])
  s.oval('#1c2448', [0, 0.02, -0.06], [0.12, 0.11, 0.12])
  s.ball('#3346b0', [0, 0.1, 0.1], 0.075)
  s.cone('#e5262f', [0, 0.1, 0.2], 0.03, 0.09, [Math.PI / 2, 0, 0])
  s.oval('#e5262f', [0, 0.15, 0.15], [0.025, 0.035, 0.02])
  s.eyes(0.045, 0.125, 0.15, 0.015)
  s.oval('#ffffff', [0, 0.03, -0.17], [0.045, 0.04, 0.03])
  for (const x of [-0.05, 0.05]) s.stick('#e5572f', [x, -0.15, 0.0], 0.016, 0.05)
  return s.done()
}

function kea(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#6b8a3a', [0, -0.01, -0.01], [0.14, 0.15, 0.15])
  s.ball('#7c9a45', [0, 0.1, 0.07], 0.085)
  s.cone('#4b4a4f', [0, 0.06, 0.17], 0.025, 0.08, FORWARD_DOWN)
  s.eyes(0.045, 0.13, 0.13, 0.016)
  for (const x of [-1, 1]) {
    s.oval('#58762e', [x * 0.13, 0.0, -0.01], [0.03, 0.11, 0.09], [0, 0, x * 0.25])
    s.oval('#f07a2a', [x * 0.12, -0.04, 0.01], [0.025, 0.06, 0.05], [0, 0, x * 0.25])
  }
  s.oval('#4d6a27', [0, -0.04, -0.17], [0.05, 0.03, 0.06])
  for (const x of [-0.05, 0.05]) s.stick('#5a5560', [x, -0.15, 0.02], 0.016, 0.04)
  return s.done()
}

function kakapo(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#e8b923', [0, -0.01, -0.01], [0.155, 0.15, 0.155])
  s.oval('#f3cf4a', [0, 0.06, 0.08], [0.11, 0.1, 0.09])
  s.oval('#fff0b0', [0, 0.05, 0.14], [0.08, 0.07, 0.035])
  s.cone('#fff8e0', [0, 0.03, 0.19], 0.022, 0.05, FORWARD_DOWN)
  s.eyes(0.04, 0.08, 0.165, 0.016)
  for (const x of [-1, 1]) s.oval('#d9a414', [x * 0.14, -0.01, -0.01], [0.03, 0.1, 0.1], [0, 0, x * 0.2])
  s.cone('#ffe27a', [0, 0.19, 0.02], 0.025, 0.06, [0, 0, 0])
  for (const x of [-0.05, 0.05]) s.stick('#c99a6a', [x, -0.15, 0.03], 0.018, 0.04)
  return s.done()
}

const MAKERS: Record<ToyTypeKey, () => THREE.BufferGeometry> = { kiwi, sheep, penguin, pukeko, kea, kakapo }
const made = new Map<ToyTypeKey, THREE.BufferGeometry>()

/** One shared geometry per toy kind. */
export function toyGeometry(kind: ToyTypeKey): THREE.BufferGeometry {
  let g = made.get(kind)
  if (!g) {
    g = MAKERS[kind]()
    made.set(kind, g)
  }
  return g
}
