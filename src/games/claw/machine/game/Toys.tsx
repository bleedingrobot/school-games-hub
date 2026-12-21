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
    </>
  )
}
