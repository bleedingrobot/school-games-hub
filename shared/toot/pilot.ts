/**
 * The computer partner, after the original's autopilot: it tries lanes across the river at a few speeds, looks a few seconds
 * ahead at where everything will be, and takes the first that stays clear. With a pupil on board it leans the way they push.
 */
import { RAFT_RADIUS, SPIKE_REACH } from './constants'
import type { Course } from './levels'
import { angleDiff, clamp, rightOffset } from './math'
import { collideItem, geyserState, ITEM_SIZES, shipRun } from './obstacles'
import { pushOf, type Raft, type World } from './raft'
import { type BakedCourse, type BakedItem, EDGE_CODE, nearestSampleAt, pointAt } from './track'

const DODGE = new Set(['mine', 'rock', 'piston', 'bumper', 'spinner', 'whirlpool'])
const TIMED = new Set(['mine', 'spinner', 'mace', 'slider', 'crusher', 'piston', 'whirlpool', 'sweeper', 'flame', 'fence', 'gate', 'lightning', 'geyser', 'tentacle', 'twister', 'ship'])

/** How far up and down river a hazard reaches from where it stands. */
function reachAlong(item: BakedItem) {
  if (item.def.kind === 'sweeper') return item.def.len + 3
  if (item.def.kind === 'ship') return shipRun(item.def) / 2 + ITEM_SIZES.shipLen / 2 + 1
  return 6
}

const LOOK = 3.2
const STEP = 0.1
const SAFETY = 0.35
const ACCEL = 6
const LANE_GAIN = 2.2
const LANE_SPEED = 4
const lateral = (offset: number) => clamp(LANE_GAIN * offset, -LANE_SPEED, LANE_SPEED)
const approach = (v: number, to: number) => v + clamp(to - v, -ACCEL * STEP, ACCEL * STEP)
/** Cruising first, then faster to beat a closing gap, then slower, waiting and backing off. */
const SPEEDS = [1, 1.5, 0.6, 0.3, 0, -0.5]
/** A duck a long way across the river: slower first. */
const HUNT = [0.3, 0.6, 1, 0, 1.5, -0.5]

export interface Plan { d: number; speed: number }

function offEdge(c: BakedCourse, s: number, d: number, safety: number) {
  const i = nearestSampleAt(c, s)
  const edge = d > 0 ? c.right[i] : c.left[i]
  if (edge === EDGE_CODE.spikes) return Math.abs(d) > c.hw[i] - RAFT_RADIUS - SPIKE_REACH - safety
  if (edge === EDGE_CODE.open) return Math.abs(d) > c.hw[i] - RAFT_RADIUS * 0.3 - safety - 0.5
  return false
}

function blocks(item: BakedItem, t: number, x: number, z: number, safety: number) {
  const def = item.def
  if (def.kind !== 'geyser') return collideItem(item, t, x, z, RAFT_RADIUS + safety)?.type === 'kill'
  const st = geyserState(def, t)
  if (!st.warn && st.blast <= 0) return false
  const dx = x - item.x
  const dz = z - item.z
  return Math.hypot(dx * item.hx + dz * item.hz, rightOffset(dx, dz, item.hx, item.hz) - def.d) < (def.r ?? ITEM_SIZES.geyser) + RAFT_RADIUS + safety
}

/** Seconds the raft stays clear steering to lane `d` at `speed`. */
function clearFor(c: BakedCourse, t: number, raft: Raft, timed: BakedItem[], fromD: number, d: number, along: number, across: number, speed: number, safety: number) {
  let s = raft.s
  let lane = fromD
  let v = along
  let w = across
  for (let ahead = 0; ahead <= LOOK; ahead += STEP) {
    if (offEdge(c, s, lane, safety)) return ahead
    const pt = pointAt(c, s, lane)
    for (const item of timed) {
      if (Math.abs(item.s - s) > reachAlong(item) + RAFT_RADIUS) continue
      if (blocks(item, t + ahead, pt.x, pt.z, safety)) return ahead
    }
    v = approach(v, speed)
    w = approach(w, lateral(d - lane))
    s += v * STEP
    lane += w * STEP
  }
  return LOOK
}

const across = (c: BakedCourse, raft: Raft) => rightOffset(raft.x - c.x[raft.i], raft.z - c.z[raft.i], c.hx[raft.i], c.hz[raft.i])
const cruiseOn = (c: BakedCourse, raft: Raft) => (c.ice[raft.i] ? 3.4 : 5)

/** `lean`: which way the pupil on board pushes, from the river's heading, or null. `alone`: no pupil, so go for the ducks. `pops`: how
 * often this bit has popped the raft already: more careful each time. */
export function plan(w: World, c: Course, lean: number | null, alone: boolean, pops: number): Plan {
  const raft = w.raft
  const i = raft.i
  const curD = across(c, raft)
  const cruise = cruiseOn(c, raft)
  const edge = Math.max(0, c.hw[i] - 2.3)
  // A pupil who only points down the river leaves the steering to the computer.
  let want = lean === null || Math.abs(Math.sin(lean)) < 0.3 ? 0 : clamp(curD + Math.sin(lean) * 3.5, -edge, edge)
  let nearest = Infinity
  for (const item of c.items) {
    if (!DODGE.has(item.def.kind)) continue
    const ahead = item.s - raft.s
    if (ahead < -2 || ahead > 14 || ahead >= nearest) continue
    nearest = ahead
    const itemD = 'd' in item.def && typeof item.def.d === 'number' ? item.def.d : 0
    let away = itemD >= 0 ? -1 : 1
    const spiky = (side: number) => (side > 0 ? c.right[item.index] : c.left[item.index]) === EDGE_CODE.spikes
    if (Math.abs(itemD) < 1.5) {
      if (spiky(away) && !spiky(-away)) away = -away
      else if (lean !== null && Math.abs(Math.sin(lean)) > 0.4 && !spiky(Math.sign(Math.sin(lean)))) away = Math.sign(Math.sin(lean))
    }
    want = Math.abs(itemD) < 3 ? away * (item.hw - 2.3) : away * 1.5
  }
  const safety = SAFETY + Math.min(pops, 3) * 0.15
  let hunt = false
  c.ducks.forEach((k, n) => {
    const item = c.items[k]
    if (pops > 0 || w.ducks[n] || item.def.kind !== 'duck') return
    const ahead = item.s - raft.s
    if (ahead < -0.5 || ahead > 15) return
    const off = item.def.d - curD
    if (alone || Math.abs(off) < 2 || (lean !== null && Math.sign(Math.sin(lean)) === Math.sign(off) && Math.abs(Math.sin(lean)) > 0.3)) {
      want = item.def.d
      hunt = Math.abs(off) > ahead * 0.5
    }
  })

  const timed = c.items.filter((item) => {
    if (!TIMED.has(item.def.kind)) return false
    const ahead = item.s - raft.s
    return ahead > -reachAlong(item) - RAFT_RADIUS && ahead < cruise * 1.5 * LOOK + reachAlong(item)
  })
  const lanes = [want, 0, curD]
  for (let k = 1; k <= 4; k++) lanes.push((edge * k) / 4, (-edge * k) / 4)
  lanes.sort((a, b) => Math.abs(a - want) - Math.abs(b - want))
  const along = raft.vx * c.hx[i] + raft.vz * c.hz[i]
  const side = raft.vz * c.hx[i] - raft.vx * c.hz[i]
  let best: Plan = { d: curD, speed: 0 }
  let most = -1
  for (const speed of hunt ? HUNT : SPEEDS) {
    for (const d of lanes) {
      const clear = clearFor(c, w.t / 1000, raft, timed, curD, d, along, side, speed * cruise, safety)
      if (clear >= LOOK) return { d, speed }
      if (clear > most) {
        most = clear
        best = { d, speed }
      }
    }
  }
  return best
}

/** Moves a computer hippo to follow the plan. */
export function follow(w: World, c: Course, seat: 0 | 1, to: Plan) {
  const raft = w.raft
  const h = w.hippos[seat]
  const i = raft.i
  const side = lateral(to.d - across(c, raft))
  // The error in the raft's speed, along and across the river.
  const ex = to.speed * cruiseOn(c, raft) - (raft.vx * c.hx[i] + raft.vz * c.hz[i])
  const ez = side - (raft.vz * c.hx[i] - raft.vx * c.hz[i])
  h.go = Math.atan2(ez, ex)
  const heading = Math.atan2(c.hz[i], c.hx[i])
  const push = raft.a - heading + pushOf(seat, h.p)
  const off = Math.hypot(ex, ez)
  h.want = off > 0.7 && Math.abs(angleDiff(push, h.go)) < 0.7 && (h.toot || h.stam > 0.12)
}
