import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BallCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { CLAW, DIFFICULTY } from '../config/gameConfig'
import { useGameStore } from '../store/gameStore'
import { refs } from '../store/refs'

const RAIL_Y = 1.97
const WHEEL_R = 0.055

/** How high the claw head sits above the claw's origin, and where each prong hinges. */
const HEAD_Y = 0.5
const HINGE_Y = 0.42
const HINGE_R = 0.075
/** Each prong's upper arm (hinge to knuckle) and its fingertip, so the tip lands on the sensor ring. */
const KNUCKLE = new THREE.Vector3(0.16, -0.18, 0)
const OPEN_ANGLE = 0.0
/** Negative turns the prong in (clockwise in its own frame). */
const CLOSED_ANGLE = -0.42

/**
 * Claw: made in code for Games Hub (the original's GLB claw had no source listed). Three prongs hinge open and closed
 * with refs.closeProgress, the rod stretches with descent, and three sensor rigid bodies follow the prong tips for grab
 * detection (FR-404) on the same ring the original fell back to (CLAW.sensorRing → CLAW.sensorRingClosed).
 */
export function Claw() {
  const group = useRef<THREE.Group>(null)
  const rod = useRef<THREE.Mesh>(null)
  const topBox = useRef<THREE.Group>(null)
  const prongs = useRef<(THREE.Group | null)[]>([null, null, null])
  const crossBar = useRef<THREE.Mesh>(null)
  const wheelL = useRef<THREE.Group>(null)
  const wheelR = useRef<THREE.Group>(null)
  const lastZ = useRef(0)
  const wheelRoll = useRef(0)
  const sensors = useRef<(RapierRigidBody | null)[]>([null, null, null])
  const sensorRadius = useGameStore((s) => DIFFICULTY[s.settings.difficulty].sensorRadius)

  useFrame(() => {
    const g = group.current
    if (!g) return
    const { clawPos, closeProgress } = refs
    g.position.set(clawPos.x, clawPos.y, clawPos.z)
    // Catch jolt: brief decaying jitter right after a successful judge
    const je = performance.now() - refs.clawShakeAt
    if (refs.clawShakeAt > 0 && je < 220) {
      const amp = 0.012 * (1 - je / 220)
      g.position.x += Math.sin(je * 0.16) * amp
      g.position.y += Math.sin(je * 0.23 + 1.3) * amp
    }

    // Prongs swing in about their hinges as the claw closes
    const angle = THREE.MathUtils.lerp(OPEN_ANGLE, CLOSED_ANGLE, THREE.MathUtils.clamp(closeProgress, 0, 1))
    for (const p of prongs.current) if (p) p.rotation.z = angle

    // Rod stretches from the cabinet top to the claw head; the carriage stays fixed at the top and does not descend
    if (rod.current) {
      const topLocal = CLAW.rodTopY - clawPos.y
      const span = Math.max(0.05, topLocal - HEAD_Y)
      rod.current.position.y = HEAD_Y + span / 2
      rod.current.scale.y = span
    }
    if (topBox.current) {
      topBox.current.position.y = CLAW.rodTopY - clawPos.y
    }
    if (crossBar.current) {
      crossBar.current.position.z = clawPos.z
    }
    // Rail wheels: follow the crossbar and roll by displacement
    const dz = clawPos.z - lastZ.current
    lastZ.current = clawPos.z
    wheelRoll.current += dz / WHEEL_R
    for (const w of [wheelL.current, wheelR.current]) {
      if (!w) continue
      w.position.z = clawPos.z
      w.rotation.x = wheelRoll.current
    }

    // Sensors ride the prong tips on a ring that closes in with the prongs
    const ring = THREE.MathUtils.lerp(CLAW.sensorRing, CLAW.sensorRingClosed, closeProgress)
    for (let i = 0; i < 3; i++) {
      const body = sensors.current[i]
      if (!body) continue
      const ang = (i * Math.PI * 2) / 3
      body.setNextKinematicTranslation({
        x: clawPos.x + Math.cos(ang) * ring,
        y: clawPos.y + CLAW.sensorHeight,
        z: clawPos.z + Math.sin(ang) * ring,
      })
    }
  })

  return (
    <>
      {/* Gantry rails: side rails hugging the cabinet top frame + a crossbar that moves with the claw Z */}
      <mesh position={[-0.86, RAIL_Y, 0]}>
        <boxGeometry args={[0.07, 0.07, 1.66]} />
        <meshStandardMaterial color="#c3c9d4" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0.86, RAIL_Y, 0]}>
        <boxGeometry args={[0.07, 0.07, 1.66]} />
        <meshStandardMaterial color="#c3c9d4" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh ref={crossBar} position={[0, RAIL_Y, 0]}>
        <boxGeometry args={[1.79, 0.055, 0.1]} />
        <meshStandardMaterial color="#a9b0bd" metalness={0.7} roughness={0.32} />
      </mesh>
      {/* Walking wheels at both ends of the crossbar, riding on the side rails and rolling with movement */}
      <group ref={wheelL} position={[-0.86, RAIL_Y + 0.07, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.045, 20]} />
          <meshStandardMaterial color="#3c4250" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.052, 12]} />
          <meshStandardMaterial color="#c3c9d4" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
      <group ref={wheelR} position={[0.86, RAIL_Y + 0.07, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.045, 20]} />
          <meshStandardMaterial color="#3c4250" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.052, 12]} />
          <meshStandardMaterial color="#c3c9d4" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
      <group ref={group}>
        <ClawBody prongs={prongs} rod={rod} topBox={topBox} />
      </group>
      {[0, 1, 2].map((i) => (
        <RigidBody
          key={i}
          type="kinematicPosition"
          colliders={false}
          ref={(body) => {
            sensors.current[i] = body
            return () => {
              sensors.current[i] = null
            }
          }}
          position={[Math.cos((i * Math.PI * 2) / 3) * CLAW.sensorRing, CLAW.restY, Math.sin((i * Math.PI * 2) / 3) * CLAW.sensorRing]}
        >
          {/* Solid prong bodies: tip + finger segments physically push toys while closing (ported from the legacy convex-prong feel) */}
          <BallCollider args={[0.055]} />
          <BallCollider args={[0.045]} position={[0, 0.085, 0]} />
          <BallCollider
            args={[sensorRadius]}
            sensor
            onIntersectionEnter={({ other }) => {
              const toyId = (other.rigidBody?.userData as { toyId?: number } | undefined)?.toyId
              if (toyId != null) refs.clawHits[i].add(toyId)
            }}
            onIntersectionExit={({ other }) => {
              const toyId = (other.rigidBody?.userData as { toyId?: number } | undefined)?.toyId
              if (toyId != null) refs.clawHits[i].delete(toyId)
            }}
          />
        </RigidBody>
      ))}
    </>
  )
}

const STEEL = { color: '#d5dae3', metalness: 0.8, roughness: 0.28 }
const RED = { color: '#ff3d63', metalness: 0.25, roughness: 0.35 }

/** The claw's look: a carriage at the top, a stretchy rod, a round head and three hinged prongs with rubber tips. */
function ClawBody({ prongs, rod, topBox }: {
  prongs: React.RefObject<(THREE.Group | null)[]>
  rod: React.RefObject<THREE.Mesh | null>
  topBox: React.RefObject<THREE.Group | null>
}) {
  // The fingertip, measured from the knuckle, points down and in so that, open, it sits on the sensor ring.
  const tipLen = Math.hypot(CLAW.sensorRing - HINGE_R - KNUCKLE.x, HINGE_Y + KNUCKLE.y - CLAW.sensorHeight)
  const tipAngle = Math.atan2(CLAW.sensorRing - HINGE_R - KNUCKLE.x, HINGE_Y + KNUCKLE.y - CLAW.sensorHeight)
  const armLen = KNUCKLE.length()
  const armAngle = Math.atan2(KNUCKLE.x, -KNUCKLE.y)
  return (
    <>
      <group ref={topBox}>
        <mesh castShadow position={[0, -0.02, 0]}>
          <boxGeometry args={[0.24, 0.09, 0.2]} />
          <meshStandardMaterial {...RED} />
        </mesh>
        <mesh position={[0, -0.075, 0]}>
          <cylinderGeometry args={[0.035, 0.05, 0.04, 16]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      </group>
      <mesh ref={rod} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 1, 10]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh castShadow position={[0, HEAD_Y, 0]}>
        <sphereGeometry args={[0.085, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial {...RED} />
      </mesh>
      <mesh castShadow position={[0, HINGE_Y + 0.04, 0]}>
        <cylinderGeometry args={[0.095, 0.085, 0.08, 24]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, HINGE_Y - 0.01, 0]}>
        <sphereGeometry args={[0.03, 12, 8]} />
        <meshStandardMaterial color="#ffd257" metalness={0.6} roughness={0.3} emissive="#7a5200" emissiveIntensity={0.4} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const ang = (i * Math.PI * 2) / 3
        return (
          // Each prong lives in its own turned frame: +x points out from the claw's middle toward that prong.
          <group key={i} rotation={[0, -ang, 0]}>
            <group position={[HINGE_R, HINGE_Y, 0]} ref={(el) => { prongs.current[i] = el }}>
              <mesh castShadow position={[KNUCKLE.x / 2, KNUCKLE.y / 2, 0]} rotation={[0, 0, armAngle]}>
                <boxGeometry args={[0.028, armLen, 0.03]} />
                <meshStandardMaterial {...STEEL} />
              </mesh>
              <mesh position={[KNUCKLE.x, KNUCKLE.y, 0]}>
                <sphereGeometry args={[0.022, 12, 8]} />
                <meshStandardMaterial {...STEEL} />
              </mesh>
              <group position={[KNUCKLE.x, KNUCKLE.y, 0]} rotation={[0, 0, tipAngle]}>
                <mesh castShadow position={[0, -tipLen / 2, 0]}>
                  <boxGeometry args={[0.024, tipLen, 0.028]} />
                  <meshStandardMaterial {...STEEL} />
                </mesh>
                <mesh position={[-0.012, -tipLen, 0]} rotation={[0, 0, -0.6]}>
                  <capsuleGeometry args={[0.018, 0.03, 4, 8]} />
                  <meshStandardMaterial color="#ff8aa3" roughness={0.7} />
                </mesh>
              </group>
            </group>
          </group>
        )
      })}
    </>
  )
}
