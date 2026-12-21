import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { BallCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { PHYSICS, TOY, TOY_TYPE_MAP, type ToyTypeKey } from '../config/gameConfig'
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

/** Sparkle colours by rarity: they match the album's card borders (styles.css .clw-r-*). Common toys don't sparkle. */
const SPARKLE: Partial<Record<string, { colors: string[]; count: number; size: number }>> = {
  rare: { colors: ['#2fb4ff', '#6fd0ff'], count: 3, size: 0.3 },
  visitor: { colors: ['#2ee88a', '#6dffb0'], count: 4, size: 0.32 },
  ultra: { colors: ['#ff3fb8', '#b45cff', '#ff7ad6'], count: 5, size: 0.36 },
  legendary: { colors: ['#ffd84a', '#ff8a3d', '#ff5fc8', '#6fd0ff', '#7dff8a', '#ffe14a'], count: 8, size: 0.42 },
}
const MAX_SPARKS = 80

/** A soft four-point star, drawn once. */
function sparkTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.55, 'rgba(255,255,255,0.95)')
  grad.addColorStop(1, 'rgba(255,255,255,0.15)')
  g.fillStyle = grad
  g.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const r = i % 2 === 0 ? 32 : 9
    g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r)
  }
  g.closePath()
  g.fill()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Twinkling coloured sparkles circling every rare, ultra rare, legendary and visitor toy in the machine. */
function Sparkles({ ids }: { ids: number[] }) {
  const types = useGameStore((s) => s.toys.map((toy) => toy.type).join(','))
  const still = useMemo(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_SPARKS * 3), 3))
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_SPARKS * 4), 4))
    const m = new THREE.PointsMaterial({ size: 1, map: sparkTexture(), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: true })
    return { geometry: g, material: m }
  }, [])
  useEffect(() => () => { geometry.dispose(); material.map?.dispose(); material.dispose() }, [geometry, material])
  // One entry per spark: which toy, its colour, and where on its circle it starts.
  const sparks = useMemo(() => {
    const list: { toy: number; color: THREE.Color; phase: number; speed: number; tilt: number }[] = []
    types.split(',').forEach((type, i) => {
      const def = TOY_TYPE_MAP[type as ToyTypeKey]
      const look = def && SPARKLE[def.rarity]
      if (!look) return
      for (let n = 0; n < look.count && list.length < MAX_SPARKS; n++) {
        list.push({ toy: i, color: new THREE.Color(look.colors[n % look.colors.length]), phase: (n / look.count) * Math.PI * 2 + i, speed: 0.8 + (n % 3) * 0.35, tilt: ((n * 37) % 10) / 10 - 0.5 })
      }
    })
    return list
  }, [types])
  const biggest = useMemo(() => Math.max(0.3, ...types.split(',').map((t) => SPARKLE[TOY_TYPE_MAP[t as ToyTypeKey]?.rarity ?? '']?.size ?? 0)), [types])
  useEffect(() => { material.size = biggest }, [material, biggest])

  useFrame(({ clock }) => {
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute
    const col = geometry.getAttribute('color') as THREE.BufferAttribute
    const time = clock.elapsedTime
    for (let k = 0; k < MAX_SPARKS; k++) {
      const s = sparks[k]
      const body = s && toyRegistry.get(ids[s.toy])
      const sc = s ? toyScale.get(ids[s.toy]) ?? 1 : 0
      if (!s || !body || sc < 0.05) {
        pos.setXYZ(k, 0, -60, 0)
        col.setXYZW(k, 0, 0, 0, 0)
        continue
      }
      const t = body.translation()
      const def = TOY_TYPE_MAP[useGameStore.getState().toys[s.toy]?.type ?? 'kiwi']
      const r = TOY.radius * def.scale * 1.25 * sc
      const a = still ? s.phase : s.phase + time * s.speed
      pos.setXYZ(k, t.x + Math.cos(a) * r, t.y + s.tilt * r + Math.sin(a * 1.7) * r * 0.35, t.z + Math.sin(a) * r)
      // Twinkle: the spark fades in and out (alpha in the colour's fourth number).
      const glow = still ? 0.9 : 0.25 + 0.75 * Math.max(0, Math.sin(time * 3.1 * s.speed + s.phase * 2))
      col.setXYZW(k, s.color.r, s.color.g, s.color.b, glow * sc)
    }
    pos.needsUpdate = true
    col.needsUpdate = true
  })

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />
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
      <Sparkles ids={ids} />
    </>
  )
}
