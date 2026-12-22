/** From Toot Together by Pratik Pakhale (github.com/pratikpakhale/toottogether, MIT: shared/toot/LICENSE.txt), changed for the hub. */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ITEM_SIZES, whirlpoolSwirl } from '../../../../shared/toot/obstacles'
import { type BakedCourse, type BakedItem, pointAt } from '../../../../shared/toot/track'
import { audio } from '../audio'
import { BUFF_CODE, frame, type PlayerSnap, RAFT_STATE, type RaftStateCode, SEAT_COLORS } from '../frame'
import { fx } from './Fx'
import { Hippo, type HippoHandle } from './Hippo'
import { PALETTE } from './materials'
import { RaftHull } from './RaftHull'
import { HIPPO_SCALE, SEAT_R, SEAT_Y } from './raftKit'
import { BlobShadow } from './shadow'

const BACK_R = SEAT_R + 0.66 * HIPPO_SCALE
const PUFF_RATE = 30
const tagPos = new THREE.Vector3()
const SEATS = [0, 1] as const
const TOOT_COLORS = SEAT_COLORS.map((c) => '#' + new THREE.Color(PALETTE.toot).lerp(new THREE.Color(c), 0.3).getHexString())
/** How long a raft takes to go down a whirlpool's drain (s), and when the whirlpool burps after. */
const SINK = 0.9
const BURP_AT = 1.25

/** Where a whirlpool's drain is, how far it reaches and which way it turns. */
interface Drain {
  x: number
  z: number
  reach: number
  swirl: number
}

function drainOf(item: BakedItem): Drain | null {
  const def = item.def
  if (def.kind !== 'whirlpool') return null
  return { x: item.x - item.hz * def.d, z: item.z + item.hx * def.d, reach: def.r ?? ITEM_SIZES.whirlpool, swirl: Math.sign(whirlpoolSwirl(def)) }
}

/** The whirlpool whose pull reaches furthest over (x, z), and how hard (0–1), if any. */
function pullAt(drains: Drain[], x: number, z: number) {
  let best: { drain: Drain; pull: number } | null = null
  for (const drain of drains) {
    const pull = 1 - Math.hypot(x - drain.x, z - drain.z) / drain.reach
    if (pull > 0 && (!best || pull > best.pull)) best = { drain, pull }
  }
  return best
}

/** Soot that rolls off chili fire. */
const SMOKE = '#5e4a46'

/** The push arrow under each hippo, shared by every raft. */
const arrowGeo = (() => {
  const arrow = new THREE.Shape()
  arrow.moveTo(0, 0.55)
  arrow.lineTo(0.5, -0.05)
  arrow.lineTo(0.18, -0.05)
  arrow.lineTo(0.18, -0.5)
  arrow.lineTo(-0.18, -0.5)
  arrow.lineTo(-0.18, -0.05)
  arrow.lineTo(-0.5, -0.05)
  arrow.closePath()
  return new THREE.ShapeGeometry(arrow).rotateX(-Math.PI / 2)
})()

const KEYS = ['blue', 'orange']

export function RaftView({ course }: { course: BakedCourse }) {
  const root = useRef<THREE.Group>(null!)
  const tilt = useRef<THREE.Group>(null!)
  const raftBody = useRef<THREE.Group>(null!)
  const shadow = useRef<THREE.Group>(null!)
  const bubble = useRef<THREE.Mesh>(null!)
  const hippos = useRef<(HippoHandle | null)[]>([])
  const holders = useRef<(THREE.Group | null)[]>([])
  const arrows = useRef<(THREE.Group | null)[]>([])
  const wishes = useRef<(THREE.Group | null)[]>([])
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const arrowMats = useMemo(() => [...SEAT_COLORS, ...SEAT_COLORS].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.6, depthWrite: false })), [])
  const bubbleMat = useMemo(() => bubbleMaterial(), [])
  const state = useRef({ emit: [0, 0], tooting: [false, false], wake: 0, tiltX: 0, tiltZ: 0, gurgle: 0, slurped: false, burped: false, shields: 0, blow: 0 })
  const drains = useMemo(() => course.items.flatMap((item) => drainOf(item) ?? []), [course])

  useEffect(
    () => () => {
      arrowMats.forEach((m) => m.dispose())
      bubbleMat.dispose()
      audio.stopAllToots()
    },
    [arrowMats, bubbleMat],
  )
  // The raft and crew cast sun shadows (drawn only where the renderer has shadows on).
  useEffect(() => {
    root.current.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o !== bubble.current) o.castShadow = true
    })
  }, [])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const v = frame.view
    root.current.visible = shadow.current.visible = !!v
    if (!v) return
    const r = v.rafts[0]
    const t = clock.elapsedTime
    const st = state.current

    const caught = pullAt(drains, r.x, r.z)
    // Down the drain: the raft spirals in, spinning ever faster, and sinks.
    const sucked = r.st === RAFT_STATE.popped && frame.deathCause === 'whirlpool' && caught ? caught.drain : null
    const sink = sucked ? Math.min(1, r.stT / SINK) ** 2 : 0
    if (sucked) {
      const turn = sucked.swirl * r.stT * r.stT * 14
      const ox = (r.x - sucked.x) * (1 - sink)
      const oz = (r.z - sucked.z) * (1 - sink)
      const c = Math.cos(turn)
      const s = Math.sin(turn)
      root.current.position.set(sucked.x + ox * c - oz * s, r.y - 2.2 * sink, sucked.z + ox * s + oz * c)
      root.current.rotation.y = -r.a - sucked.swirl * r.stT * r.stT * 25
      if (r.stT >= SINK && !st.slurped) {
        st.slurped = true
        fx.bubbles(sucked.x, r.y, sucked.z, 16)
        fx.ring(sucked.x, r.y, sucked.z, 2.5, '#ffffff', 0.6)
      }
      if (r.stT >= BURP_AT && !st.burped) {
        st.burped = true
        fx.burp(sucked.x, r.y, sucked.z)
      }
    } else {
      st.slurped = st.burped = false
      root.current.position.set(r.x, r.y, r.z)
      root.current.rotation.y = -r.a
    }
    // Caught in a whirlpool, the crew goes dizzy and the raft rocks.
    const pull = r.st === RAFT_STATE.float && caught ? caught.pull : 0
    const dizzy = sucked ? 1 : THREE.MathUtils.clamp((pull - 0.1) / 0.5, 0, 1)

    let tx = 0
    let tz = 0
    for (const p of v.players) {
      if (!isTooting(p, r.st)) continue
      tx += Math.cos(p.rim + Math.PI)
      tz += Math.sin(p.rim + Math.PI)
    }
    st.tiltX = THREE.MathUtils.damp(st.tiltX, tz * 0.05, 6, dt)
    st.tiltZ = THREE.MathUtils.damp(st.tiltZ, -tx * 0.05, 6, dt)
    tilt.current.rotation.set(st.tiltX + Math.sin(t * 1.7) * 0.02 + Math.sin(t * 8) * 0.08 * pull, 0, st.tiltZ + Math.cos(t * 1.3) * 0.02 + Math.cos(t * 8) * 0.08 * pull)
    tilt.current.position.y = Math.sin(t * 2.1) * 0.04

    let raftScale = 1
    if (sucked) raftScale = r.stT < SINK ? 1 - 0.6 * sink : 0
    else if (r.st === RAFT_STATE.popped) raftScale = r.stT < 0.1 ? 1 + r.stT * 3 : 0
    else if (r.st === RAFT_STATE.float && r.stT < 0.45 && v.phase !== 'pond') raftScale = elasticOut(r.stT / 0.45)
    raftBody.current.scale.setScalar(Math.max(0.0001, raftScale))
    raftBody.current.visible = raftScale > 0.001

    // The bubbles round the raft: thicker the more there are, blown up as one is won, shivering as one takes a hit.
    if (v.shields > st.shields) st.blow = 1
    st.shields = v.shields
    st.blow = Math.max(0, st.blow - dt * 2)
    const hit = Math.max(0, 1 - (v.t - frame.hitAt) / 1.4)
    const show = r.st === RAFT_STATE.float && (v.shields > 0 || hit > 0 || (r.safe && v.phase === 'racing'))
    bubble.current.visible = show
    if (show) {
      const wob = 0.02 + hit * 0.12
      bubble.current.scale.set(2.5 + Math.sin(t * 3) * wob + st.blow * 0.4, 2.15 + Math.sin(t * 3.7 + 1) * wob + hit * 0.2, 2.5 + Math.cos(t * 3.3) * wob + st.blow * 0.4)
      bubbleMat.uniforms.uAmount.value = Math.min(1, 0.3 + v.shields * 0.12 + hit * 0.8 + st.blow * 0.5) * (r.safe && !v.shields && !frame.calm ? 0.6 + Math.sin(t * 14) * 0.4 : 1)
      bubbleMat.uniforms.uTime.value = t
    }

    shadow.current.position.set(r.x, pointAt(course, r.s).y, r.z)
    shadow.current.visible = r.st === RAFT_STATE.float

    const speed = Math.hypot(r.vx, r.vz)
    st.wake -= dt
    if (r.st === RAFT_STATE.float && speed > 1.2 && st.wake <= 0) {
      st.wake = THREE.MathUtils.clamp(0.5 - speed * 0.04, 0.14, 0.4)
      fx.ring(r.x - (r.vx / speed) * 1.2, r.y, r.z - (r.vz / speed) * 1.2, 2.2, '#ffffff', 1.2)
    }
    audio.setWater(Math.min(1, speed / 9 + (course.slope[r.i] > 0.05 ? 0.6 : 0)))
    st.gurgle -= dt
    if (pull > 0.15 && st.gurgle <= 0) {
      st.gurgle = 0.45 + Math.random() * 0.4
      audio.gurgle(pull)
    }

    const heading = Math.atan2(course.hz[r.i], course.hx[r.i])
    const spots: { el: HTMLElement; x: number; y: number }[] = []
    for (const seat of SEATS) {
      const p = v.players[seat]
      const holder = holders.current[seat]
      const hippo = hippos.current[seat]
      if (!holder || !hippo) continue
      const tooting = isTooting(p, r.st)
      const ca = Math.cos(p.rim)
      const sa = Math.sin(p.rim)
      holder.visible = true
      holder.scale.setScalar(1)
      if (sucked) {
        // Slurped like noodles: drawn in to the middle and stretched tall, arms flailing as they go under.
        holder.position.set(ca * SEAT_R * (1 - 0.6 * sink), SEAT_Y + sink * 0.6, sa * SEAT_R * (1 - 0.6 * sink))
        holder.rotation.set(0, -(p.rim + Math.PI), 0)
        holder.scale.set(1 - 0.45 * sink, 1 + 1.3 * sink, 1 - 0.45 * sink)
        holder.visible = r.stT < SINK + 0.1
      } else if (r.st === RAFT_STATE.popped) {
        const k = r.stT
        const out = SEAT_R + k * 4.5
        const y = SEAT_Y + 7 * k - 12 * k * k
        holder.position.set(ca * out, Math.max(-2, y), sa * out)
        holder.rotation.set(k * 9 * (seat ? 1 : -1), -(p.rim + Math.PI), k * 6)
        holder.visible = y > -1.6
      } else {
        holder.position.set(ca * SEAT_R, SEAT_Y, sa * SEAT_R)
        holder.rotation.set(0, -(p.rim + Math.PI), r.st === RAFT_STATE.falling ? Math.sin(t * 20 + seat) * 0.4 : 0)
      }
      hippo.wear(p.hat)
      hippo.pose({
        t, walk: p.walk, tooting, exhausted: p.exh === 1 || p.who === 3, burst: Math.max(0, 1 - p.burstAgo / 0.35), strain: tooting ? 1 : 0, buff: p.buff, celebrate: v.phase === 'finished', dizzy,
      })

      const tag = frame.tagEls[seat]
      if (tag) {
        const showTag = r.st !== RAFT_STATE.popped && v.phase !== 'finished'
        tag.style.display = showTag ? 'block' : 'none'
        if (showTag) {
          const words = `${p.who === 2 ? '✏️ ' : p.who === 3 ? '💤 ' : p.buff ? ['', '🫘 ', '🌶️ ', '🟣 '][p.buff] : p.exh ? '😮‍💨 ' : ''}${frame.names[seat]}`
          if (tag.textContent !== words) tag.textContent = words
          holder.getWorldPosition(tagPos)
          tagPos.y += 2.05
          tagPos.project(camera)
          spots.push({ el: tag, x: ((tagPos.x + 1) / 2) * size.width, y: ((1 - tagPos.y) / 2) * size.height })
        }
      }

      const alpha = r.a + p.rim
      const ox = Math.cos(alpha)
      const oz = Math.sin(alpha)
      if (!tooting) audio.tootOff(KEYS[seat])
      else if (!audio.isTooting(KEYS[seat])) audio.tootOn(KEYS[seat], seat, { pan: seat ? 0.3 : -0.3, kind: p.buff === BUFF_CODE.chili ? 'chili' : 'normal', gain: seat === frame.me ? 1 : 0.7 })

      const started = tooting && !st.tooting[seat]
      st.tooting[seat] = tooting
      if (tooting) {
        st.emit[seat] += dt * PUFF_RATE * (p.buff === BUFF_CODE.beans ? 1.5 : 1)
        const bx = r.x + ox * BACK_R
        const by = r.y + SEAT_Y + 0.62 * HIPPO_SCALE
        const bz = r.z + oz * BACK_R
        if (started && !p.sync && p.buff !== BUFF_CODE.chili) fx.tootStart(bx, by, bz, ox, oz, TOOT_COLORS[seat], r.vx, r.vz)
        while (st.emit[seat] >= 1) {
          st.emit[seat] -= 1
          if (p.sync) fx.rainbowToot(bx, by, bz, ox, oz)
          else if (p.buff === BUFF_CODE.chili) {
            fx.flame(bx, by, bz, ox, oz, r.vx, r.vz)
            if (Math.random() < 0.25) fx.toot(bx, by, bz, ox, oz, SMOKE, 1, r.vx, r.vz)
          } else fx.toot(bx, by, bz, ox, oz, TOOT_COLORS[seat], p.buff === BUFF_CODE.beans ? 1.35 : 1, r.vx, r.vz)
        }
      }

      // Which way each hippo pushes. Mine is brighter.
      const arrow = arrows.current[seat]
      const playing = r.st === RAFT_STATE.float && v.phase !== 'finished'
      if (arrow) {
        arrow.visible = playing
        const push = alpha + Math.PI
        arrow.position.set(r.x + Math.cos(push) * 2.45, r.y + 0.08, r.z + Math.sin(push) * 2.45)
        arrow.rotation.y = -push - Math.PI / 2
        arrow.scale.setScalar((seat === frame.me ? 1 : 0.75) * (tooting ? 1.15 + Math.sin(t * 25) * 0.08 : 1))
        arrowMats[seat].opacity = (tooting ? 0.95 : p.exh ? 0.25 : 0.55) * (seat === frame.me ? 1 : 0.7)
      }
      // Someone wants to go the way only the other one can push: a hopping arrow in their colour asks for it.
      const wish = wishes.current[seat]
      if (wish) {
        const go = seat === frame.me ? frame.go : p.go
        const asks = playing && go !== null && p.who === 0 && Math.sin(go) * (seat ? 1 : -1) > 0.45
        wish.visible = asks
        if (asks) {
          const way = heading + go
          const far = 3.5 + Math.abs(Math.sin(t * 6)) * 0.5
          wish.position.set(r.x + Math.cos(way) * far, r.y + 0.12, r.z + Math.sin(way) * far)
          wish.rotation.y = -way - Math.PI / 2
          wish.scale.setScalar(1.5)
          arrowMats[seat + 2].opacity = 0.95
        }
      }
    }
    // Two names side by side at the back don't cover each other.
    if (spots.length === 2 && Math.abs(spots[0].y - spots[1].y) < 28) {
      const [a, b] = spots[0].x < spots[1].x ? spots : [spots[1], spots[0]]
      const over = (a.el.offsetWidth + b.el.offsetWidth) / 2 + 4 - (b.x - a.x)
      if (over > 0) {
        a.x -= over / 2
        b.x += over / 2
      }
    }
    for (const s of spots) s.el.style.transform = `translate(-50%, -50%) translate(${s.x}px, ${s.y}px)`
  })

  return (
    <>
      <group ref={root} visible={false}>
        <group ref={tilt}>
          <group ref={raftBody}>
            <RaftHull />
          </group>
          {SEATS.map((seat) => (
            <group key={seat} ref={(g) => void (holders.current[seat] = g)}>
              <group scale={HIPPO_SCALE}>
                <Hippo ref={(h) => void (hippos.current[seat] = h)} color={SEAT_COLORS[seat]} seat={seat} />
              </group>
            </group>
          ))}
        </group>
        <mesh ref={bubble} position={[0, 0.55, 0]} material={bubbleMat} renderOrder={4}>
          <sphereGeometry args={[1, 36, 22]} />
        </mesh>
      </group>
      <group ref={shadow}>
        <BlobShadow size={4.6} opacity={0.32} />
      </group>
      {[...SEATS, ...SEATS].map((seat, i) => (
        <group key={i} ref={(g) => void ((i < 2 ? arrows : wishes).current[seat] = g)} visible={false}>
          <mesh geometry={arrowGeo} material={arrowMats[i]} renderOrder={3} />
        </group>
      ))}
    </>
  )
}

/** A soap bubble: clear in the middle, bright at its edge, with slow rainbow bands. */
function bubbleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAmount: { value: 0.4 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vP = position;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAmount;
      uniform float uTime;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      void main() {
        float edge = pow(1.0 - abs(dot(vN, vV)), 2.2);
        vec3 bands = 0.5 + 0.5 * cos(6.2832 * (vP.y * 0.8 + edge * 1.3 + uTime * 0.12 + vec3(0.0, 0.33, 0.67)));
        vec3 colour = mix(vec3(0.85, 0.96, 1.0), bands, 0.45);
        float glint = smoothstep(0.965, 0.985, dot(vN, normalize(vec3(-0.35, 0.8, 0.5))));
        gl_FragColor = vec4(mix(colour, vec3(1.0), glint), clamp((edge * 0.95 + 0.05) * uAmount + glint * 0.7, 0.0, 0.9));
        #include <colorspace_fragment>
      }
    `,
  })
}

function isTooting(p: PlayerSnap, raftState: RaftStateCode) {
  if (raftState !== RAFT_STATE.float) return false
  if (p.toot) return true
  // My own starts at once; the match says the same a moment later.
  return p.seat === frame.me && p.who === 0 && frame.toot && p.exh === 0 && p.stam > 0.02
}

function elasticOut(x: number) {
  if (x >= 1) return 1
  return 2 ** (-10 * x) * Math.sin(((x * 10 - 0.75) * (2 * Math.PI)) / 3) + 1
}
