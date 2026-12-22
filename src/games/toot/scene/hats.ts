/** The hippos' hats, in the order of HATS (shared/toot/save.ts). Each sits on the head with its rim at y = 0, facing +x. */
import * as THREE from 'three'
import { blob, merge, paint, tint } from './sculpt'

const cyl = (top: number, bottom: number, h: number, seg = 20) => new THREE.CylinderGeometry(top, bottom, h, seg)
const ball = (r: number) => blob(14, 10).scale(r, r, r)
const ring = (r: number, thick: number) => new THREE.TorusGeometry(r, thick, 8, 24).rotateX(Math.PI / 2)
const cone = (r: number, h: number, colours: [string, string], turns: number) => {
  const g = new THREE.ConeGeometry(r, h, 24, 12)
  const [a, b] = colours.map((c) => new THREE.Color(c))
  return paint(g, (p, _n, out) => out.copy(Math.sin(Math.atan2(p.z, p.x) + (p.y / h) * turns) > 0 ? a : b)).translate(0, h / 2, 0)
}

const MAKE: (() => THREE.BufferGeometry[])[] = [
  () => [cone(0.2, 0.46, ['#ff5a8a', '#ffe14d'], 14), tint(ball(0.07), '#ffffff').translate(0, 0.47, 0)],
  () => [tint(blob(18, 12).scale(0.3, 0.24, 0.29), '#e8443a').translate(0, 0.02, 0), tint(blob(16, 8).scale(0.24, 0.03, 0.22), '#c22f27').translate(0.3, 0.02, 0), tint(ball(0.04), '#ffffff').translate(0, 0.26, 0)],
  () => [...Array.from({ length: 6 }, (_, i) => tint(blob(10, 8).scale(0.12, 0.05, 0.09), '#ff8ad0').translate(0.15, 0, 0).rotateY((i * Math.PI) / 3).translate(0, 0.09, 0)), tint(ball(0.09), '#ffd23f').translate(0, 0.1, 0)],
  () => [tint(blob(18, 12).scale(0.29, 0.2, 0.28), '#4aa8ff').translate(0, 0.02, 0), tint(cyl(0.02, 0.02, 0.16), '#f4ead8').translate(0, 0.28, 0), ...[0, 1].map((i) => tint(blob(12, 6).scale(0.2, 0.02, 0.06), i ? '#ff5a4f' : '#ffd23f').translate(0.18, 0, 0).rotateY(i * Math.PI + 0.5).translate(0, 0.36, 0))],
  () => [tint(cyl(0.46, 0.5, 0.04, 28), '#f3cf7a').translate(0, 0.03, 0), tint(blob(18, 12).scale(0.27, 0.24, 0.27), '#f7dc97').translate(0, 0.06, 0), tint(ring(0.27, 0.035), '#ff5a4f').translate(0, 0.08, 0)],
  () => [tint(cyl(0.24, 0.23, 0.22), '#ffffff').translate(0, 0.11, 0), ...Array.from({ length: 5 }, (_, i) => tint(ball(0.16), '#ffffff').translate(0.16, 0, 0).rotateY((i * Math.PI * 2) / 5).translate(0, 0.32, 0)), tint(ball(0.18), '#ffffff').translate(0, 0.36, 0)],
  () => [tint(blob(20, 12).scale(0.3, 0.2, 0.3), '#2b2236').translate(0, 0.05, 0), tint(blob(20, 10).scale(0.13, 0.24, 0.44), '#2b2236').translate(0.16, 0.1, 0), tint(ball(0.07), '#ffffff').translate(0.29, 0.16, 0), tint(blob(8, 6).scale(0.03, 0.03, 0.14), '#ffffff').translate(0.29, 0.07, 0)],
  () => [tint(blob(18, 12).scale(0.31, 0.26, 0.3), '#8d95a5').translate(0, 0.02, 0), tint(ring(0.31, 0.04), '#c9a13b').translate(0, 0.03, 0), ...[-1, 1].map((s) => tint(new THREE.ConeGeometry(0.075, 0.36, 12), '#fff4dc').rotateX(s * 0.55).translate(0, 0.24, s * 0.36))],
  () => [tint(cyl(0.42, 0.45, 0.035, 28), '#4b2f9e').translate(0, 0.02, 0), cone(0.27, 0.66, ['#5b3bc0', '#4b2f9e'], 6), tint(ring(0.26, 0.03), '#ffcf3f').translate(0, 0.06, 0), tint(ball(0.05), '#ffe14d').translate(0.2, 0.22, 0.05)],
  () => [tint(cyl(0.29, 0.26, 0.17, 24), '#ffc400').translate(0, 0.09, 0), ...Array.from({ length: 6 }, (_, i) => tint(new THREE.ConeGeometry(0.075, 0.17, 10), '#ffc400').translate(0.25, 0.24, 0).rotateY((i * Math.PI) / 3)), ...Array.from({ length: 6 }, (_, i) => tint(ball(0.035), i % 2 ? '#ff4d6d' : '#4aa8ff').translate(0.28, 0.1, 0).rotateY((i * Math.PI) / 3 + 0.5))],
]
const made = new Map<number, THREE.BufferGeometry>()
/** A hat's shape (1 is the first hat), or null for none. Built once each. */
export function hatGeo(n: number): THREE.BufferGeometry | null {
  const make = MAKE[n - 1]
  if (!make) return null
  let g = made.get(n)
  if (!g) made.set(n, (g = merge(make())))
  return g
}
