/* Moon Base dressing (Games Hub): stars, the Earth, domes, a lander and moon rocks round the table. */
import { useMemo } from 'react'
import * as THREE from 'three'
import { ROOM_CEILING_Y, ROOM_FLOOR_Y as FLOOR } from './Room'

const rock = new THREE.MeshStandardMaterial({ color: '#9aa1ba', roughness: 1, flatShading: true })
const white = new THREE.MeshPhysicalMaterial({ color: '#f1f4ff', roughness: 0.35, clearcoat: 0.6 })
const orange = new THREE.MeshPhysicalMaterial({ color: '#ff7a3d', roughness: 0.4, clearcoat: 0.6 })
const glass = new THREE.MeshBasicMaterial({ color: '#ffe59a' })
const gold = new THREE.MeshStandardMaterial({ color: '#ffc93c', metalness: 0.7, roughness: 0.35 })

function earthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#2f8be8'
    ctx.fillRect(0, 0, 512, 256)
    let seed = 11
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (const [colour, n, size] of [['#59b85a', 34, 34], ['rgba(255,255,255,.75)', 40, 26]] as const) for (let i = 0; i < n; i++) {
      ctx.fillStyle = colour
      ctx.beginPath()
      ctx.ellipse(r() * 512, 20 + r() * 216, 8 + r() * size, 4 + r() * size * 0.45, r() * 0.6, 0, 7)
      ctx.fill()
    }
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 512, 14)
    ctx.fillRect(0, 242, 512, 14)
  }
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Dome({ at, size }: { at: [number, number, number]; size: number }) {
  return (
    <group position={at}>
      <mesh material={white}><sphereGeometry args={[size, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={orange} position={[0, size * 0.08, 0]}><cylinderGeometry args={[size * 1.03, size * 1.03, size * 0.16, 28]} /></mesh>
      {[-0.5, 0, 0.5].map((a) => <mesh key={a} material={glass} position={[Math.sin(a) * size * 0.88, size * 0.48, Math.cos(a) * size * 0.88]}><sphereGeometry args={[size * 0.13, 12, 10]} /></mesh>)}
    </group>
  )
}

export function MoonProps({ width, depth }: { width: number; depth: number }) {
  const earth = useMemo(earthTexture, [])
  const sky = useMemo(() => {
    let seed = 5
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const at = new Float32Array(500 * 3)
    for (let i = 0; i < 500; i++) { const a = r() * Math.PI * 2; at.set([Math.sin(a) * 770, -20 + r() * (ROOM_CEILING_Y - 20), Math.cos(a) * 770], i * 3) }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(at, 3))
  }, [])
  const back = -depth / 2 - 8
  return (
    <group>
      <points geometry={sky}><pointsMaterial color="#ffffff" size={5} fog={false} /></points>
      <mesh position={[250, 190, -640]} rotation={[0.3, 0.6, 0.2]}><sphereGeometry args={[95, 40, 28]} /><meshBasicMaterial map={earth} fog={false} /></mesh>
      <Dome at={[-300, FLOOR, -360]} size={110} />
      <Dome at={[-130, FLOOR, -430]} size={70} />
      <group position={[width / 2 + 90, FLOOR, back - 90]}>
        <mesh material={gold} position={[0, 44, 0]}><cylinderGeometry args={[30, 34, 24, 8]} /></mesh>
        <mesh material={white} position={[0, 72, 0]}><sphereGeometry args={[27, 20, 16]} /></mesh>
        <mesh material={glass} position={[-14, 76, 21]}><sphereGeometry args={[8, 14, 12]} /></mesh>
        {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * Math.PI) / 2 + 0.6, 0]}><mesh material={white} position={[36, 18, 0]} rotation={[0, 0, 0.45]}><cylinderGeometry args={[2, 2, 42, 8]} /></mesh><mesh material={gold} position={[45, 1.5, 0]}><cylinderGeometry args={[8, 8, 3, 14]} /></mesh></group>)}
      </group>
      {[[-width / 2 - 40, 24, back - 20], [-width / 2 - 70, 34, 30], [width / 2 + 60, 20, 60], [width * 0.1, 26, back - 90], [-60, 16, back - 60]].map(([x, s, z], i) => (
        <mesh key={i} material={rock} position={[x, FLOOR + s * 0.4, z]} rotation={[i, i * 2, 0]}><dodecahedronGeometry args={[s, 0]} /></mesh>
      ))}
    </group>
  )
}
