import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { BallCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { PHYSICS, TOY, TOY_TYPE_MAP, type Rarity, type ToyTypeKey } from '../config/gameConfig'
import { toyBodies, useGameStore } from '../store/gameStore'
import { toyGeometry } from './toyModels'

/** Grab controller manipulates toy rigid bodies directly through this registry */
export const toyRegistry = new Map<number, RapierRigidBody>()
/** Per-toy visual scale driven by the collect animation; consumed by ToyInstances */
const toyScale = new Map<number, number>()

const COLLECT_DELAY = 1500
const COLLECT_DURATION = 800

const _p = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _m = new THREE.Matrix4()
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0)

/** Physics + game logic only; rendering is done by ToyInstances in a single pass per submesh */
function ToyBody({ id, spawn, type }: { id: number; spawn: [number, number]; type: ToyTypeKey }) {
  const def = TOY_TYPE_MAP[type]
  const status = useGameStore((s) => s.toys.find((t) => t.id === id)?.status)
  const [gone, setGone] = useState(false)
  const bodyRef = useRef<RapierRigidBody | null>(null)
  const collect = useRef<{ start: number; fromY: number } | null>(null)

  useEffect(() => {
    toyScale.set(id, 1)
    return () => {
      toyScale.delete(id)
    }
  }, [id])

  // Delay briefly after a toy falls into the exit, then play the collect animation (recycle to prevent pile-up)
  useEffect(() => {
    if (status !== 'out') return
    const timer = window.setTimeout(() => {
      const body = bodyRef.current
      if (!body) return
      body.setBodyType(2, true) // KinematicPositionBased
      collect.current = { start: performance.now(), fromY: body.translation().y }
    }, COLLECT_DELAY)
    return () => window.clearTimeout(timer)
  }, [status])

  useFrame(() => {
    const c = collect.current
    const body = bodyRef.current
    if (!c || !body || gone) return
    const t = (performance.now() - c.start) / COLLECT_DURATION
    if (t >= 1) {
      // Immediately disable colliders (sensor + clear collision groups, no physics step needed), then park the rigid body off-screen
      for (let i = 0; i < body.numColliders(); i++) {
        const collider = body.collider(i)
        collider.setSensor(true)
        collider.setCollisionGroups(0)
      }
      body.wakeUp()
      body.setNextKinematicTranslation({ x: 30 + id * 2, y: -60, z: 30 })
      toyScale.set(id, 0)
      setGone(true)
      return
    }
    body.wakeUp()
    const pos = body.translation()
    body.setNextKinematicTranslation({
      x: pos.x,
      y: c.fromY + t * 0.45,
      z: pos.z,
    })
    toyScale.set(id, Math.max(0.01, 1 - t * t))
  })

  return (
    <RigidBody
      ref={(body) => {
        if (!body) return
        bodyRef.current = body
        toyRegistry.set(id, body)
        toyBodies.set(id, body)
        return () => {
          bodyRef.current = null
          toyRegistry.delete(id)
          toyBodies.delete(id)
        }
      }}
      colliders={false}
      position={[spawn[0], PHYSICS.floorY + TOY.radius + 0.35 + (id % 5) * 0.16, spawn[1]]}
      userData={{ toyId: id }}
      linearDamping={0.4}
      angularDamping={0.6}
    >
      <BallCollider args={[TOY.radius * def.scale]} density={def.density} />
    </RigidBody>
  )
}

/**
 * All toys rendered with instancedMesh: one mesh per toy kind (each made in code, ./toyModels.ts), every toy has a slot
 * in each, and the slots of other kinds are scaled to nothing. Sleeping toys keep their matrices (no re-upload).
 */
function ToyInstances({ ids }: { ids: number[] }) {
  const types = useGameStore((s) => s.toys.map((toy) => toy.type).join(','))
  // Only the kinds in the machine now (a machine holds up to ten toys of its eight kinds and the visitor).
  const kinds = useMemo(
    () => [...new Set(types.split(',').filter(Boolean) as ToyTypeKey[])].map((key) => ({ key, rarity: TOY_TYPE_MAP[key].rarity, geometry: toyGeometry(key) })),
    [types],
  )
  const meshRefs = useRef<(THREE.InstancedMesh | null)[]>([])
  const matrixState = useRef({ initialized: [] as boolean[], hasBody: [] as boolean[], scale: [] as number[] })

  useEffect(() => {
    matrixState.current = { initialized: [], hasBody: [], scale: [] }
  }, [ids, types])

  useFrame(() => {
    const toys = useGameStore.getState().toys
    const cache = matrixState.current
    let changed = false
    for (let i = 0; i < ids.length; i++) {
      const body = toyRegistry.get(ids[i])
      const sc = toyScale.get(ids[i]) ?? 1
      const hasBody = Boolean(body)
      if (
        cache.initialized[i] &&
        cache.hasBody[i] === hasBody &&
        cache.scale[i] === sc &&
        (!body || body.isSleeping())
      ) continue
      const type: ToyTypeKey = toys[i]?.type ?? 'kiwi'
      const show = !!body && sc > 0.001
      if (show) {
        const t = body.translation()
        const r = body.rotation()
        _p.set(t.x, t.y, t.z)
        _q.set(r.x, r.y, r.z, r.w)
        _s.setScalar(sc * TOY_TYPE_MAP[type].scale)
        _m.compose(_p, _q, _s)
      }
      for (let k = 0; k < kinds.length; k++) {
        const im = meshRefs.current[k]
        if (!im) continue
        im.setMatrixAt(i, show && kinds[k].key === type ? _m : ZERO)
      }
      cache.initialized[i] = true
      cache.hasBody[i] = hasBody
      cache.scale[i] = sc
      changed = true
    }
    if (changed) {
      for (const im of meshRefs.current) {
        if (im) im.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <>
      {kinds.map((k, n) => (
        <instancedMesh
          key={k.key}
          dispose={null}
          ref={(el) => {
            meshRefs.current[n] = el
          }}
          args={[k.geometry, undefined, ids.length]}
          castShadow
          frustumCulled={false}
        >
          {k.key === 'kakapo' ? (
            <meshStandardMaterial vertexColors metalness={0.55} roughness={0.3} emissive="#6b4a00" emissiveIntensity={0.35} />
          ) : k.rarity === 'legendary' ? (
            <meshStandardMaterial vertexColors metalness={0.35} roughness={0.3} emissive="#ffffff" emissiveIntensity={0.18} />
          ) : k.rarity === 'ultra' ? (
            <meshStandardMaterial vertexColors metalness={0.2} roughness={0.4} emissive="#ffffff" emissiveIntensity={0.06} />
          ) : (
            <meshStandardMaterial vertexColors roughness={0.65} />
          )}
        </instancedMesh>
      ))}
    </>
  )
}

/**
 * Rare toys sparkle in the machine, and the sparkle's colour says how rare: rare = blue, visitor = mint green,
 * ultra rare = pink, legendary = every colour of the rainbow. Rarer toys get more sparkles. One Points object for all
 * toys; each sparkle circles its toy and twinkles (additive blending, so a darker colour is a fainter sparkle).
 */
const SPARKLE: Partial<Record<Rarity, { count: number; color: string | null }>> = {
  rare: { count: 6, color: '#58c8ff' },
  visitor: { count: 8, color: '#5dffb0' },
  ultra: { count: 10, color: '#ff5fd2' },
  legendary: { count: 16, color: null },
}
const SPARKLE_MAX = 16

let sparkleTexture: THREE.Texture | null = null
function sparkleMap() {
  if (sparkleTexture || typeof document === 'undefined') return sparkleTexture
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  if (!g) return null
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,0.8)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  // a four-pointed star glint on top of the soft dot
  g.fillStyle = 'rgba(255,255,255,0.95)'
  g.beginPath()
  g.moveTo(32, 2); g.lineTo(36, 28); g.lineTo(62, 32); g.lineTo(36, 36)
  g.lineTo(32, 62); g.lineTo(28, 36); g.lineTo(2, 32); g.lineTo(28, 28)
  g.closePath()
  g.fill()
  sparkleTexture = new THREE.CanvasTexture(c)
  return sparkleTexture
}

const _c = new THREE.Color()

function RaritySparkles({ ids }: { ids: number[] }) {
  const n = ids.length * SPARKLE_MAX
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    return g
  }, [n])
  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const toys = useGameStore.getState().toys
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute
    const col = geometry.getAttribute('color') as THREE.BufferAttribute
    for (let i = 0; i < ids.length; i++) {
      const toy = toys[i]
      const body = toyRegistry.get(ids[i])
      const def = toy ? TOY_TYPE_MAP[toy.type] : undefined
      const look = def ? SPARKLE[def.rarity] : undefined
      const shown = !!body && !!look && toy?.status !== 'out'
      const t = shown ? body.translation() : undefined
      const radius = def ? TOY.radius * def.scale : TOY.radius
      for (let k = 0; k < SPARKLE_MAX; k++) {
        const j = i * SPARKLE_MAX + k
        if (!shown || !t || !look || k >= look.count) {
          pos.setXYZ(j, 0, -100, 0)
          col.setXYZ(j, 0, 0, 0)
          continue
        }
        // each sparkle has its own orbit (angle, height, speed) from its number, so they never line up
        const seed = j * 12.9898
        const a = (seed % 6.283) + time * (0.6 + ((k * 37) % 10) / 12)
        const h = Math.sin(seed * 1.7 + time * 0.9) * radius * 1.1
        const d = radius * (1.15 + 0.35 * Math.sin(seed + time * 1.3))
        pos.setXYZ(j, t.x + Math.cos(a) * d, t.y + h, t.z + Math.sin(a) * d)
        const twinkle = Math.max(0, Math.sin(time * (3 + (k % 4)) + seed)) ** 2
        if (look.color) _c.set(look.color)
        else _c.setHSL((time * 0.25 + k / look.count) % 1, 1, 0.6)
        _c.multiplyScalar(0.45 + 0.85 * twinkle)
        col.setXYZ(j, _c.r, _c.g, _c.b)
      }
    }
    pos.needsUpdate = true
    col.needsUpdate = true
  })

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={2}>
      <pointsMaterial
        vertexColors
        size={0.26}
        sizeAttenuation
        map={sparkleMap() ?? undefined}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function Toys() {
  const toys = useGameStore((s) => s.toys)
  // Depend on length only: toy ids never change within a game, and an unstable
  // reference would re-create the instancedMeshes (r3f pitfalls: avoid re-mounting)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ids = useMemo(() => toys.map((t) => t.id), [toys.length])
  return (
    <>
      {toys.map((t) => (
        <ToyBody key={t.id} id={t.id} spawn={t.spawn} type={t.type} />
      ))}
      <ToyInstances ids={ids} />
      <RaritySparkles ids={ids} />
    </>
  )
}
