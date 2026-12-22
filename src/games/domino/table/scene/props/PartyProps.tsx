/* Birthday Party dressing (Games Hub): a cake with candles, presents, balloons and bunting round the table. */
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { ROOM_FLOOR_Y as FLOOR } from './Room'

const paint = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.8 })
const C = { pink: paint('#ff7ab8'), blue: paint('#4aa8ff'), yellow: paint('#ffd23f'), green: paint('#5fd068'), purple: paint('#a77bff'), red: paint('#ff5d5d'), white: paint('#fff7fb'), sponge: paint('#f2b36b'), flame: new THREE.MeshBasicMaterial({ color: '#ffcf4a' }) }
const BRIGHT = [C.pink, C.blue, C.yellow, C.green, C.purple, C.red]

function Cake({ at }: { at: [number, number, number] }) {
  return (
    <group position={at}>
      <mesh material={C.white} position={[0, 0.6, 0]} receiveShadow><cylinderGeometry args={[25, 25, 1.2, 40]} /></mesh>
      <mesh material={C.pink} position={[0, 8, 0]} castShadow><cylinderGeometry args={[21, 21, 14, 40]} /></mesh>
      <mesh material={C.white} position={[0, 15.4, 0]}><cylinderGeometry args={[21.6, 21.6, 2, 40]} /></mesh>
      <mesh material={C.sponge} position={[0, 21, 0]} castShadow><cylinderGeometry args={[14, 14, 10, 36]} /></mesh>
      <mesh material={C.white} position={[0, 26.6, 0]}><cylinderGeometry args={[14.6, 14.6, 1.8, 36]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <mesh key={i} material={BRIGHT[i % 6]} position={[Math.cos(a) * 19.5, 17, Math.sin(a) * 19.5]}><sphereGeometry args={[1.6, 12, 10]} /></mesh> })}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <group key={i} position={[Math.cos(a) * 9, 27, Math.sin(a) * 9]}>
            <mesh material={BRIGHT[i]} position={[0, 3.5, 0]}><cylinderGeometry args={[0.8, 0.8, 7, 10]} /></mesh>
            <mesh material={C.flame} position={[0, 8.6, 0]} scale={[1, 1.7, 1]}><sphereGeometry args={[0.9, 10, 8]} /></mesh>
          </group>
        )
      })}
    </group>
  )
}

function Present({ at, size, box, ribbon, turn = 0 }: { at: [number, number, number]; size: number; box: THREE.Material; ribbon: THREE.Material; turn?: number }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <mesh material={box} position={[0, size / 2, 0]} castShadow receiveShadow><boxGeometry args={[size, size, size]} /></mesh>
      <mesh material={ribbon} position={[0, size / 2, 0]}><boxGeometry args={[size * 1.02, size * 1.02, size * 0.18]} /></mesh>
      <mesh material={ribbon} position={[0, size / 2, 0]}><boxGeometry args={[size * 0.18, size * 1.02, size * 1.02]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={ribbon} position={[s * size * 0.17, size * 1.1, 0]} rotation={[0, 0, s * -0.6]}><torusGeometry args={[size * 0.15, size * 0.045, 8, 16]} /></mesh>)}
    </group>
  )
}

export function PartyProps({ width, depth }: { width: number; depth: number }) {
  const balloons = useRef<THREE.Group>(null)
  const spots = useMemo(() => Array.from({ length: 14 }, (_, i) => { const a = -1.25 + (i / 13) * 2.5; return { x: Math.sin(a) * 430, z: -Math.cos(a) * 430, y: 60 + ((i * 47) % 100), m: BRIGHT[i % 6] } }), [])
  useFrame(({ clock }) => balloons.current?.children.forEach((b, i) => { b.position.y = spots[i].y + Math.sin(clock.elapsedTime * 0.8 + i) * 6 }))
  const back = -depth / 2 - 8
  return (
    <group>
      <Cake at={[width * 0.12, FLOOR + 40, back - 60]} />
      <mesh material={C.purple} position={[width * 0.12, FLOOR + 20, back - 60]}><cylinderGeometry args={[34, 34, 40, 32]} /></mesh>
      <Present at={[-width / 2 - 45, FLOOR, back - 30]} size={48} box={C.blue} ribbon={C.yellow} turn={0.3} />
      <Present at={[-width / 2 - 6, FLOOR, back - 66]} size={34} box={C.green} ribbon={C.white} turn={-0.4} />
      <Present at={[-width / 2 - 45, FLOOR + 48, back - 30]} size={24} box={C.red} ribbon={C.white} turn={0.9} />
      <Present at={[width / 2 + 50, FLOOR, back - 20]} size={52} box={C.yellow} ribbon={C.pink} turn={-0.25} />
      <Present at={[width / 2 + 52, FLOOR + 52, back - 20]} size={28} box={C.purple} ribbon={C.yellow} turn={0.4} />
      <group ref={balloons}>
        {spots.map((s, i) => (
          <group key={i} position={[s.x, s.y, s.z]}>
            <mesh material={s.m} scale={[1, 1.2, 1]}><sphereGeometry args={[21, 20, 16]} /></mesh>
            <mesh material={C.white} position={[0, -70, 0]}><cylinderGeometry args={[0.4, 0.4, 90, 5]} /></mesh>
          </group>
        ))}
      </group>
      {Array.from({ length: 26 }, (_, i) => { const a = -1.4 + (i / 25) * 2.8; return <mesh key={i} material={BRIGHT[i % 6]} position={[Math.sin(a) * 760, 210 - Math.sin((i % 13) / 12 * Math.PI) * 34, -Math.cos(a) * 760]} rotation={[Math.PI, -a, 0]} scale={[1, 1, 0.15]}><coneGeometry args={[26, 44, 3]} /></mesh> })}
    </group>
  )
}
