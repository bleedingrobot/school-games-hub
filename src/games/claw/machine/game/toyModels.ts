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

const UP: V3 = [0, 0, 0]
const FORWARD: V3 = [Math.PI / 2, 0, 0]
const legs = (s: Sculpt, tint: string, y = -0.15, r = 0.022, len = 0.04, xs = [-0.06, 0.06], zs = [-0.06, 0.06]) => {
  for (const x of xs) for (const z of zs) s.stick(tint, [x, y, z], r, len)
}

function tui(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#26324a', [0, -0.01, -0.01], [0.14, 0.15, 0.15])
  s.ball('#2d3b58', [0, 0.1, 0.08], 0.08)
  s.oval('#3d6b5a', [0, 0.02, 0.0], [0.145, 0.1, 0.13])
  s.cone('#1a1a1f', [0, 0.09, 0.17], 0.018, 0.07, FORWARD)
  s.eyes(0.042, 0.12, 0.13, 0.015)
  s.ball('#ffffff', [-0.018, 0.04, 0.15], 0.025).ball('#ffffff', [0.018, 0.04, 0.15], 0.025)
  s.oval('#1f2a40', [0, -0.03, -0.18], [0.05, 0.025, 0.07])
  for (const x of [-0.05, 0.05]) s.stick('#2a2a30', [x, -0.15, 0.02], 0.014, 0.04)
  return s.done()
}

function tuatara(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#7c8f52', [0, -0.04, -0.02], [0.12, 0.09, 0.17])
  s.oval('#8da05e', [0, 0.0, 0.15], [0.08, 0.07, 0.08])
  s.eyes(0.05, 0.04, 0.2, 0.016)
  s.stick('#6d7f45', [0, -0.06, -0.2], 0.035, 0.1, [Math.PI / 2 + 0.2, 0, 0])
  for (let i = 0; i < 6; i++) s.cone('#d6c46a', [0, 0.05 - i * 0.004, 0.12 - i * 0.055], 0.018, 0.05, UP)
  legs(s, '#6d7f45', -0.12, 0.024, 0.03, [-0.1, 0.1], [-0.07, 0.07])
  return s.done()
}

function fish(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#ff8a2a', [0, 0, 0.01], [0.09, 0.13, 0.16])
  for (const z of [0.07, -0.04]) s.oval('#ffffff', [0, 0, z], [0.092, 0.12, 0.025])
  s.cone('#ff7a1a', [0, 0, -0.19], 0.09, 0.1, [-Math.PI / 2, 0, 0])
  s.oval('#ff9a3a', [0, 0.13, 0], [0.02, 0.04, 0.06])
  s.eyes(0.06, 0.04, 0.12, 0.02)
  return s.done()
}

function crab(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#e2402f', [0, -0.03, 0], [0.16, 0.09, 0.13])
  for (const x of [-1, 1]) {
    s.stick('#e2402f', [x * 0.04, 0.07, 0.07], 0.012, 0.05)
    s.ball('#1b1420', [x * 0.04, 0.11, 0.07], 0.02)
    s.stick('#d33626', [x * 0.15, 0.0, 0.1], 0.02, 0.06, [0.6, 0, x * 0.6])
    s.oval('#ef5a45', [x * 0.17, 0.05, 0.16], [0.05, 0.04, 0.04])
    for (const z of [-0.06, 0.0, 0.06]) s.stick('#c9301f', [x * 0.17, -0.09, z], 0.012, 0.06, [0, 0, x * 0.8])
  }
  s.oval('#ff7a6a', [0, -0.04, 0.12], [0.05, 0.012, 0.02])
  return s.done()
}

function seal(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#6f6a66', [0, -0.03, -0.04], [0.12, 0.12, 0.17])
  s.ball('#7d7873', [0, 0.08, 0.1], 0.08)
  s.oval('#a19a92', [0, 0.06, 0.17], [0.04, 0.03, 0.03])
  s.ball('#1b1420', [0, 0.08, 0.2], 0.014)
  s.eyes(0.035, 0.12, 0.155, 0.016)
  for (const x of [-1, 1]) s.oval('#5e5955', [x * 0.12, -0.12, 0.05], [0.04, 0.015, 0.07], [0, x * 0.4, 0])
  s.oval('#5e5955', [0, -0.12, -0.2], [0.08, 0.015, 0.04])
  return s.done()
}

function octopus(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#b04fd0', [0, 0.05, -0.01], [0.13, 0.14, 0.13])
  s.eyes(0.045, 0.04, 0.12, 0.02)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    s.stick(i % 2 ? '#a043c2' : '#b85ad6', [Math.cos(a) * 0.1, -0.1, Math.sin(a) * 0.1], 0.025, 0.07, [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5])
  }
  for (const x of [-1, 1]) s.ball('#f2a0d0', [x * 0.08, 0.0, 0.11], 0.015)
  return s.done()
}

function turtle(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#3d7a4a', [0, 0.0, -0.01], [0.15, 0.09, 0.16])
  for (const [x, z] of [[0, 0], [0.07, 0.06], [-0.07, 0.06], [0.07, -0.07], [-0.07, -0.07]] as const) s.oval('#5c9e5a', [x, 0.07, z], [0.045, 0.02, 0.045])
  s.oval('#c7d98e', [0, -0.06, 0], [0.13, 0.03, 0.14])
  s.ball('#9cc072', [0, 0.0, 0.19], 0.065)
  s.eyes(0.035, 0.03, 0.24, 0.014)
  for (const x of [-1, 1]) for (const z of [0.1, -0.1]) s.oval('#9cc072', [x * 0.15, -0.05, z], [0.06, 0.018, 0.035], [0, x * (z > 0 ? -0.5 : 0.5), 0])
  return s.done()
}

function dolphin(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#8c99a6', [0, 0, -0.02], [0.1, 0.11, 0.18])
  s.oval('#f4f4f2', [0, -0.04, 0.02], [0.08, 0.07, 0.15])
  s.oval('#2c2f36', [0, 0.04, 0.1], [0.09, 0.07, 0.06])
  s.cone('#8c99a6', [0, -0.01, 0.2], 0.035, 0.07, FORWARD)
  s.ball('#2c2f36', [0, 0.12, -0.02], 0.045)
  s.eyes(0.06, 0.04, 0.14, 0.014)
  s.oval('#2c2f36', [0, 0.0, -0.21], [0.09, 0.015, 0.04])
  for (const x of [-1, 1]) s.oval('#2c2f36', [x * 0.1, -0.05, 0.04], [0.05, 0.012, 0.03], [0, 0, x * 0.4])
  return s.done()
}

function orca(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#1d1d24', [0, 0, -0.02], [0.13, 0.13, 0.18])
  s.oval('#f6f6f4', [0, -0.07, 0.03], [0.1, 0.06, 0.14])
  for (const x of [-1, 1]) s.oval('#f6f6f4', [x * 0.08, 0.06, 0.1], [0.035, 0.022, 0.03])
  s.cone('#1d1d24', [0, 0.16, -0.04], 0.035, 0.1, UP)
  s.eyes(0.08, 0.03, 0.12, 0.012)
  s.oval('#1d1d24', [0, -0.01, -0.21], [0.1, 0.015, 0.04])
  for (const x of [-1, 1]) s.oval('#1d1d24', [x * 0.12, -0.06, 0.04], [0.06, 0.015, 0.035], [0, 0, x * 0.4])
  return s.done()
}

function whale(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#6fa8ff', [0, 0, -0.02], [0.15, 0.13, 0.18])
  s.oval('#e8f2ff', [0, -0.07, 0.05], [0.12, 0.06, 0.13])
  s.eyes(0.08, 0.02, 0.14, 0.016)
  s.oval('#8fbfff', [0, 0.03, -0.2], [0.11, 0.015, 0.05])
  for (const x of [-1, 1]) s.oval('#8fbfff', [x * 0.14, -0.05, 0.05], [0.06, 0.015, 0.035], [0, 0, x * 0.4])
  for (let i = 0; i < 3; i++) s.ball('#ffffff', [(i - 1) * 0.03, 0.16 + (i % 2) * 0.03, 0.02], 0.018)
  s.ball('#fff6c2', [0, 0.15, 0.12], 0.03)
  return s.done()
}

function egg(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#f6efd6', [0, -0.02, 0], [0.13, 0.16, 0.13])
  for (const [x, y, z] of [[0.08, 0.04, 0.08], [-0.09, -0.05, 0.07], [0.02, 0.1, -0.1], [-0.06, 0.06, -0.08], [0.1, -0.07, -0.05]] as const) s.oval('#7ec46a', [x, y, z], [0.03, 0.03, 0.03])
  s.oval('#59a84a', [0, 0.12, 0.04], [0.06, 0.05, 0.06])
  s.eyes(0.025, 0.14, 0.09, 0.012)
  return s.done()
}

function stego(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#6bbf6a', [0, -0.02, -0.02], [0.12, 0.11, 0.17])
  s.ball('#7acb78', [0, 0.0, 0.17], 0.065)
  s.eyes(0.035, 0.03, 0.22, 0.014)
  for (let i = 0; i < 5; i++) s.oval(i % 2 ? '#f0a03a' : '#f5b84a', [0, 0.11 - Math.abs(i - 2) * 0.012, 0.1 - i * 0.05], [0.012, 0.05, 0.035])
  s.stick('#6bbf6a', [0, -0.05, -0.2], 0.03, 0.08, [Math.PI / 2 + 0.3, 0, 0])
  legs(s, '#5aa858', -0.13, 0.03, 0.03)
  return s.done()
}

function tricera(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#4f9bd6', [0, -0.03, -0.03], [0.13, 0.11, 0.16])
  s.ball('#5ca8e0', [0, 0.02, 0.14], 0.075)
  s.oval('#f3b04a', [0, 0.08, 0.1], [0.11, 0.09, 0.02], [-0.3, 0, 0])
  for (const x of [-1, 1]) s.cone('#fff4d6', [x * 0.035, 0.08, 0.2], 0.014, 0.08, [Math.PI / 2 - 0.5, 0, 0])
  s.cone('#fff4d6', [0, 0.0, 0.22], 0.012, 0.05, [Math.PI / 2 - 0.3, 0, 0])
  s.eyes(0.04, 0.04, 0.19, 0.014)
  legs(s, '#4589c0', -0.13, 0.03, 0.03)
  return s.done()
}

function ptero(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#e07a5a', [0, 0, 0], [0.08, 0.09, 0.12])
  s.ball('#e8896a', [0, 0.07, 0.1], 0.06)
  s.cone('#f3c16a', [0, 0.06, 0.19], 0.02, 0.1, FORWARD)
  s.cone('#e8896a', [0, 0.13, 0.04], 0.02, 0.09, [-0.9, 0, 0])
  s.eyes(0.035, 0.09, 0.14, 0.013)
  for (const x of [-1, 1]) s.oval('#f2a07e', [x * 0.15, 0.02, -0.01], [0.11, 0.012, 0.08], [0, 0, x * 0.25])
  return s.done()
}

function longneck(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#a77ad8', [0, -0.05, -0.05], [0.12, 0.09, 0.14])
  s.stick('#b48ae0', [0, 0.05, 0.08], 0.035, 0.12, [0.6, 0, 0])
  s.ball('#b48ae0', [0, 0.14, 0.15], 0.05)
  s.eyes(0.03, 0.15, 0.19, 0.012)
  s.stick('#a77ad8', [0, -0.07, -0.2], 0.03, 0.08, [Math.PI / 2 + 0.2, 0, 0])
  for (let i = 0; i < 4; i++) s.ball('#cfb3f0', [0.05, -0.0 - i * 0.01, -0.1 + i * 0.05], 0.02)
  legs(s, '#9469c4', -0.14, 0.03, 0.03)
  return s.done()
}

function raptor(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#f0c64a', [0, -0.02, -0.03], [0.1, 0.11, 0.14])
  s.oval('#f5d469', [0, 0.08, 0.12], [0.06, 0.055, 0.08])
  for (let i = 0; i < 4; i++) s.oval('#d08a2a', [0, 0.1 - i * 0.03, -0.02 - i * 0.03], [0.07, 0.01, 0.015])
  s.eyes(0.035, 0.11, 0.16, 0.013)
  s.stick('#f0c64a', [0, -0.03, -0.2], 0.03, 0.1, [Math.PI / 2 + 0.3, 0, 0])
  for (const x of [-1, 1]) s.stick('#e0b23a', [x * 0.08, 0.0, 0.08], 0.013, 0.04, [0.8, 0, 0])
  for (const x of [-0.05, 0.05]) s.stick('#e0b23a', [x, -0.14, 0.0], 0.025, 0.04)
  return s.done()
}

function trex(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#3f8f4a', [0, -0.03, -0.03], [0.13, 0.13, 0.15])
  s.oval('#4aa055', [0, 0.1, 0.1], [0.09, 0.07, 0.11])
  s.oval('#f6efd6', [0, 0.06, 0.18], [0.07, 0.012, 0.04])
  s.oval('#e8e8d8', [0, -0.04, 0.09], [0.08, 0.09, 0.05])
  s.eyes(0.05, 0.14, 0.16, 0.015)
  s.stick('#3f8f4a', [0, -0.05, -0.2], 0.04, 0.08, [Math.PI / 2 + 0.3, 0, 0])
  for (const x of [-1, 1]) s.stick('#357a3e', [x * 0.1, 0.0, 0.1], 0.012, 0.03, [0.9, 0, 0])
  for (const x of [-0.06, 0.06]) s.stick('#357a3e', [x, -0.15, 0.0], 0.03, 0.04)
  return s.done()
}

function dragon(): THREE.BufferGeometry {
  const s = new Sculpt()
  const rainbow = ['#ff5a5a', '#ffa23a', '#ffe14a', '#5ad16a', '#4aa8ff', '#9a6aff']
  s.oval('#ff7ab8', [0, -0.03, -0.02], [0.12, 0.12, 0.15])
  s.ball('#ff8cc4', [0, 0.1, 0.11], 0.07)
  s.oval('#ffd6ea', [0, 0.07, 0.18], [0.045, 0.035, 0.03])
  s.eyes(0.04, 0.13, 0.16, 0.015)
  for (const x of [-1, 1]) s.cone('#fff4c2', [x * 0.035, 0.18, 0.08], 0.014, 0.05, [-0.4, 0, x * -0.3])
  for (let i = 0; i < 6; i++) s.cone(rainbow[i], [0, 0.12 - i * 0.01, 0.04 - i * 0.045], 0.018, 0.05, [-0.3, 0, 0])
  for (const x of [-1, 1]) s.oval(x < 0 ? '#9ad6ff' : '#ffe48a', [x * 0.15, 0.06, -0.04], [0.1, 0.012, 0.07], [0, 0, x * 0.5])
  s.stick('#ff7ab8', [0, -0.06, -0.2], 0.03, 0.08, [Math.PI / 2 + 0.3, 0, 0])
  for (const x of [-0.06, 0.06]) s.stick('#e8609e', [x, -0.15, 0.03], 0.025, 0.03)
  return s.done()
}

function star(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#ffd23a', [0, 0, 0], [0.09, 0.09, 0.07])
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2
    s.cone('#ffd23a', [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], 0.055, 0.1, [0, 0, a - Math.PI / 2])
  }
  s.eyes(0.03, 0.02, 0.065, 0.014)
  s.ball('#f2a0b0', [-0.055, -0.015, 0.06], 0.012).ball('#f2a0b0', [0.055, -0.015, 0.06], 0.012)
  return s.done()
}

function planet(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.ball('#f08a5a', [0, 0, 0], 0.13)
  s.oval('#e06a3a', [0, 0.05, 0], [0.131, 0.025, 0.131])
  s.oval('#ffb07a', [0, -0.05, 0], [0.131, 0.02, 0.131])
  s.add(new THREE.TorusGeometry(0.18, 0.018, 8, 32), '#ffe08a', [0, 0, 0], [Math.PI / 2 - 0.35, 0, 0.2])
  s.eyes(0.04, 0.02, 0.12, 0.015)
  return s.done()
}

function alien(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#7ee07a', [0, -0.03, 0], [0.12, 0.14, 0.12])
  s.ball('#1b1420', [0, 0.04, 0.11], 0.035)
  s.ball('#ffffff', [-0.01, 0.055, 0.14], 0.01)
  for (const x of [-1, 1]) {
    s.stick('#6ad066', [x * 0.05, 0.14, 0], 0.01, 0.06, [0, 0, x * -0.4])
    s.ball('#ffde4a', [x * 0.07, 0.19, 0], 0.022)
    s.stick('#6ad066', [x * 0.12, -0.04, 0.04], 0.02, 0.05, [0, 0, x * 0.9])
  }
  s.oval('#5cbf58', [0, -0.03, 0.115], [0.03, 0.01, 0.01])
  for (const x of [-0.05, 0.05]) s.stick('#5cbf58', [x, -0.16, 0], 0.022, 0.03)
  return s.done()
}

function rocket(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.add(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 18), '#f4f4f6', [0, -0.02, 0])
  s.cone('#e5383b', [0, 0.14, 0], 0.08, 0.12, UP)
  s.ball('#5ab8ff', [0, 0.02, 0.075], 0.035)
  s.add(new THREE.TorusGeometry(0.036, 0.008, 6, 18), '#c9ccd4', [0, 0.02, 0.08])
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    s.oval('#e5383b', [Math.cos(a) * 0.09, -0.1, Math.sin(a) * 0.09], [0.012, 0.05, 0.04], [0, -a, 0])
  }
  s.cone('#ffb02a', [0, -0.16, 0], 0.05, 0.06, [Math.PI, 0, 0])
  return s.done()
}

function robot(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.add(new THREE.BoxGeometry(0.2, 0.15, 0.15), '#9fb4c8', [0, -0.05, 0])
  s.add(new THREE.BoxGeometry(0.16, 0.11, 0.13), '#b8cadb', [0, 0.09, 0.01])
  s.add(new THREE.BoxGeometry(0.12, 0.05, 0.01), '#2a3340', [0, 0.09, 0.08])
  for (const x of [-1, 1]) s.ball('#6af0ff', [x * 0.03, 0.09, 0.087], 0.014)
  s.stick('#7a8ea2', [0, 0.17, 0], 0.008, 0.04)
  s.ball('#ff5a5a', [0, 0.2, 0], 0.018)
  s.ball('#ffd23a', [0, -0.03, 0.077], 0.02)
  for (const x of [-1, 1]) s.stick('#7a8ea2', [x * 0.13, -0.05, 0], 0.022, 0.06)
  for (const x of [-0.05, 0.05]) s.stick('#7a8ea2', [x, -0.15, 0], 0.025, 0.03)
  return s.done()
}

function bunny(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#eef0ff', [0, -0.04, -0.01], [0.13, 0.12, 0.13])
  s.ball('#f4f5ff', [0, 0.08, 0.06], 0.075)
  for (const x of [-1, 1]) {
    s.oval('#eef0ff', [x * 0.035, 0.19, 0.03], [0.022, 0.07, 0.02], [0, 0, x * -0.15])
    s.oval('#f6b8d6', [x * 0.035, 0.19, 0.045], [0.012, 0.05, 0.008], [0, 0, x * -0.15])
  }
  s.eyes(0.03, 0.1, 0.125, 0.013)
  s.ball('#f6a0c0', [0, 0.07, 0.14], 0.012)
  s.ball('#ffffff', [0, -0.03, -0.14], 0.035)
  s.add(new THREE.SphereGeometry(0.03, 12, 8, 0, Math.PI), '#ffe58a', [0.06, 0.13, 0.1])
  for (const x of [-0.05, 0.05]) s.oval('#e2e4f6', [x, -0.15, 0.06], [0.035, 0.015, 0.05])
  return s.done()
}

function ufo(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#b8c4d4', [0, -0.03, 0], [0.19, 0.05, 0.19])
  s.oval('#8ff0ff', [0, 0.04, 0], [0.09, 0.08, 0.09])
  s.ball('#7ee07a', [0, 0.04, 0.0], 0.045)
  s.eyes(0.015, 0.05, 0.04, 0.009)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    s.ball(i % 2 ? '#ffd23a' : '#ff6ad5', [Math.cos(a) * 0.17, -0.03, Math.sin(a) * 0.17], 0.018)
  }
  s.oval('#9aa8ba', [0, -0.08, 0], [0.08, 0.02, 0.08])
  return s.done()
}

function unicorn(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#c9b8ff', [0, -0.04, -0.03], [0.12, 0.11, 0.15])
  s.oval('#d6c8ff', [0, 0.08, 0.1], [0.07, 0.08, 0.08])
  s.oval('#efe8ff', [0, 0.05, 0.17], [0.05, 0.04, 0.03])
  s.cone('#ffe48a', [0, 0.2, 0.12], 0.02, 0.1, [0.3, 0, 0])
  s.eyes(0.04, 0.11, 0.15, 0.014)
  const mane = ['#ff8cc4', '#8fd0ff', '#ffe48a', '#a8f0a0']
  for (let i = 0; i < 4; i++) s.ball(mane[i], [0, 0.15 - i * 0.04, 0.05 - i * 0.04], 0.035)
  s.oval('#ff8cc4', [0, -0.03, -0.19], [0.03, 0.06, 0.04], [0.6, 0, 0])
  legs(s, '#b5a2f0', -0.14, 0.025, 0.04)
  return s.done()
}

function santa(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#2d2f40', [0, 0, 0], [0.135, 0.165, 0.135])
  s.oval('#f6f4ee', [0, -0.03, 0.07], [0.1, 0.12, 0.08])
  s.cone('#f2a33a', [0, 0.06, 0.16], 0.022, 0.06, FORWARD)
  s.eyes(0.045, 0.09, 0.11, 0.017)
  s.cone('#e5262f', [0.02, 0.22, -0.01], 0.09, 0.13, [0, 0, -0.35])
  s.add(new THREE.TorusGeometry(0.085, 0.022, 8, 20), '#ffffff', [0, 0.155, 0], [Math.PI / 2, 0, 0])
  s.ball('#ffffff', [0.07, 0.27, -0.01], 0.028)
  for (const x of [-1, 1]) s.oval('#262838', [x * 0.135, -0.01, 0], [0.02, 0.09, 0.05], [0, 0, x * 0.35])
  return s.done()
}

function partycat(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#f2a65a', [0, -0.05, -0.01], [0.13, 0.11, 0.13])
  s.ball('#f5b06a', [0, 0.07, 0.05], 0.09)
  for (const x of [-1, 1]) s.cone('#f5b06a', [x * 0.06, 0.15, 0.04], 0.03, 0.06, [0, 0, x * -0.3])
  s.eyes(0.035, 0.08, 0.13, 0.015)
  s.ball('#f28aa0', [0, 0.05, 0.14], 0.012)
  s.cone('#5ab8ff', [-0.02, 0.2, 0.02], 0.04, 0.1, [0, 0, 0.3])
  s.ball('#ffd23a', [-0.045, 0.25, 0.02], 0.016)
  for (let i = 0; i < 3; i++) s.oval('#e08a3a', [0, 0.02 - i * 0.04, -0.13], [0.1, 0.012, 0.02])
  s.stick('#f2a65a', [0.06, -0.02, -0.16], 0.022, 0.1, [-0.6, 0, -0.4])
  return s.done()
}

function icecream(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.cone('#e3b06a', [0, -0.08, 0], 0.09, 0.17, [Math.PI, 0, 0])
  s.ball('#ffb6d2', [0, 0.04, 0], 0.11)
  s.ball('#8fe0c0', [0, 0.14, 0], 0.08)
  s.eyes(0.035, 0.05, 0.1, 0.015)
  s.ball('#e5262f', [0, 0.23, 0], 0.025)
  for (const [x, y, z] of [[0.05, 0.17, 0.05], [-0.06, 0.12, 0.05], [0.02, 0.08, -0.1]] as const) s.oval('#ffe14a', [x, y, z], [0.012, 0.005, 0.005])
  return s.done()
}

function surfdog(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#ffd23a', [0, -0.15, 0], [0.09, 0.015, 0.2])
  s.oval('#c58a5a', [0, -0.05, -0.02], [0.1, 0.09, 0.12])
  s.ball('#d39b6a', [0, 0.07, 0.08], 0.07)
  s.oval('#f0d8b8', [0, 0.05, 0.15], [0.04, 0.03, 0.03])
  s.ball('#2a2228', [0, 0.06, 0.18], 0.013)
  s.eyes(0.03, 0.1, 0.13, 0.013)
  for (const x of [-1, 1]) s.oval('#8a5a3a', [x * 0.07, 0.07, 0.07], [0.02, 0.05, 0.03], [0, 0, x * 0.3])
  s.add(new THREE.BoxGeometry(0.1, 0.02, 0.02), '#2a2a33', [0, 0.1, 0.135])
  return s.done()
}

function bear(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#b07a4f', [0, -0.05, -0.01], [0.13, 0.11, 0.12])
  s.ball('#bc865a', [0, 0.08, 0.04], 0.085)
  for (const x of [-1, 1]) s.ball('#bc865a', [x * 0.065, 0.15, 0.02], 0.03)
  s.oval('#e8cfae', [0, 0.06, 0.12], [0.04, 0.03, 0.025])
  s.ball('#2a2228', [0, 0.075, 0.14], 0.012)
  s.eyes(0.032, 0.1, 0.11, 0.013)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    s.stick('#e5262f', [-0.06 + Math.cos(a) * 0.025, 0.16 + Math.sin(a) * 0.025, 0.08], 0.005, 0.03, [0, 0, a])
  }
  s.ball('#ffd23a', [-0.06, 0.16, 0.085], 0.01)
  for (const x of [-0.06, 0.06]) s.ball('#a06c43', [x, -0.13, 0.06], 0.035)
  return s.done()
}

function frog(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#5ad16a', [0, -0.05, 0], [0.15, 0.1, 0.13])
  for (const x of [-1, 1]) {
    s.ball('#5ad16a', [x * 0.06, 0.06, 0.05], 0.045)
    s.ball('#1b1420', [x * 0.06, 0.07, 0.09], 0.02)
    s.ball('#ffffff', [x * 0.06 - 0.005, 0.078, 0.105], 0.007)
    s.oval('#4ab85a', [x * 0.12, -0.12, 0.06], [0.05, 0.015, 0.04])
  }
  s.oval('#d8f5a0', [0, -0.07, 0.08], [0.1, 0.05, 0.05])
  s.oval('#2a7a3a', [0, -0.01, 0.125], [0.05, 0.008, 0.01])
  s.add(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 18), '#ffd23a', [0, 0.07, -0.02], [-0.2, 0, 0])
  s.add(new THREE.CylinderGeometry(0.03, 0.035, 0.04, 14), '#ffd23a', [0, 0.09, -0.02], [-0.2, 0, 0])
  return s.done()
}

function pig(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#ffa8b8', [0, -0.03, -0.02], [0.14, 0.12, 0.15])
  s.oval('#ff94a8', [0, 0.0, 0.15], [0.05, 0.04, 0.02])
  for (const x of [-1, 1]) s.ball('#d8607a', [x * 0.018, 0.0, 0.168], 0.01)
  s.eyes(0.045, 0.06, 0.13, 0.014)
  for (const x of [-1, 1]) s.cone('#ff94a8', [x * 0.07, 0.11, 0.06], 0.03, 0.05, [0.3, 0, x * -0.4])
  s.add(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#4ab85a', [0, 0.1, -0.06])
  s.oval('#ff5a6a', [0, 0.105, -0.06], [0.05, 0.01, 0.05])
  legs(s, '#ff94a8', -0.14, 0.025, 0.02)
  return s.done()
}

function snail(): THREE.BufferGeometry {
  const s = new Sculpt()
  s.oval('#f6d98a', [0, -0.12, 0.02], [0.08, 0.04, 0.17])
  s.ball('#f6d98a', [0, -0.03, 0.15], 0.05)
  for (const x of [-1, 1]) {
    s.stick('#f6d98a', [x * 0.025, 0.04, 0.16], 0.008, 0.05, [0.2, 0, x * -0.2])
    s.ball('#1b1420', [x * 0.032, 0.08, 0.17], 0.013)
  }
  const ring = ['#ff5a5a', '#ffa23a', '#ffe14a', '#5ad16a', '#4aa8ff', '#9a6aff']
  for (let i = 0; i < 6; i++) s.add(new THREE.TorusGeometry(0.11 - i * 0.017, 0.022, 8, 24), ring[i], [0, 0.0 + i * 0.004, -0.04], [0, Math.PI / 2, 0])
  s.ball('#9a6aff', [0, 0.02, -0.04], 0.02)
  return s.done()
}

const MAKERS: Record<ToyTypeKey, () => THREE.BufferGeometry> = {
  kiwi, sheep, tui, penguin, pukeko, kea, tuatara, kakapo,
  fish, crab, seal, octopus, turtle, dolphin, orca, whale,
  egg, stego, tricera, ptero, longneck, raptor, trex, dragon,
  star, planet, alien, rocket, robot, bunny, ufo, unicorn,
  santa, partycat, icecream, surfdog, bear, frog, pig, snail,
}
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
