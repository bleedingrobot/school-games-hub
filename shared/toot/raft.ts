/** How the raft and its two hippos move: one small step at a time, on plain JSON (docs/TOOT-PLAN.md). */
import * as C from './constants'
import { angleDiff, clamp, wrapAngle } from './math'
import { collideItem, FIELD_KINDS, fieldAt, fieldSpan, type KillCause } from './obstacles'
import type { Course } from './levels'
import { EDGE_CODE, pointAt, queryTrack, type TrackQuery } from './track'

export const RAFT = { float: 0, popped: 1, falling: 2 } as const
export const BUFFS = ['none', 'beans', 'chili', 'prune'] as const
export const CAUSES: readonly KillCause[] = ['spikes', 'spinner', 'mace', 'crusher', 'slider', 'mine', 'piston', 'whirlpool', 'sweeper', 'flame', 'fence', 'gate', 'lightning', 'tentacle', 'twister', 'ship', 'fall', 'reset']

/** Things that happened, as sent to the devices: `[number, ms, what, a, b]`. */
export const EV = { pop: 1, shield: 2, respawn: 3, checkpoint: 4, start: 5, bump: 6, bounce: 7, boost: 8, burst: 9, sync: 10, snack: 11, duck: 12, tired: 13, finish: 14, float: 15, big: 16, more: 17, nudge: 18 } as const
export type Ev = [n: number, t: number, what: number, a: number, b: number]

export interface Raft {
  x: number; y: number; z: number
  vx: number; vy: number; vz: number
  a: number; av: number
  st: 0 | 1 | 2
  stT: number
  grace: number
  i: number
  s: number
  /** Last checkpoint passed, -1 for none. */
  cp: number
  pops: number
  bounceCd: number; boostCd: number; bumpCd: number
}

export interface Hippo {
  /** Which way it pushes, 0.3 (forward) round to π - 0.3 (back), on its own side of the raft. */
  p: number
  walk: -1 | 0 | 1
  /** Where its pupil wants the raft to go, from the river's heading (right is positive), or null. */
  go: number | null
  want: boolean
  burst: boolean
  toot: boolean
  since: number
  wobble: number
  stam: number
  exh: boolean
  rest: number
  buff: 0 | 1 | 2 | 3
  buffTo: number
  flip: number
  prune: boolean
  syncTo: number
  syncCd: number
  burstAt: number
  toots: number
  /** Rested long enough before this toot for it to count towards a Toot Sync. */
  fresh: boolean
}

export interface World {
  /** Milliseconds of play. */
  t: number
  raft: Raft
  hippos: [Hippo, Hippo]
  /** When each snack is back. */
  snacks: number[]
  ducks: number[]
  shields: number
  random: number
  ev: Ev[]
  evN: number
}

export const newHippo = (): Hippo => ({
  p: END, walk: 0, go: null, want: false, burst: false, toot: false, since: -9, wobble: 0, stam: 1, exh: false, rest: 0, buff: 0, buffTo: 0, flip: 0, prune: false, syncTo: 0, syncCd: 0, burstAt: -9, toots: 0, fresh: false,
})
export const newRaft = (): Raft => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, av: 0, st: 0, stT: 0, grace: 0, i: 0, s: 0, cp: -1, pops: 0, bounceCd: 0, boostCd: 0, bumpCd: 0 })

export function random(w: { random: number }) {
  w.random = (w.random + 0x6d2b79f5) >>> 0
  let t = w.random
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export function emit(w: World, what: number, a = 0, b = 0) {
  w.evN++
  w.ev.push([w.evN, Math.round(w.t), what, a, b])
}

// ------------------------------------------------------------------ hippos

/** The nearest a hippo comes to the front and the back of the raft, so the two never bump. */
export const END = C.HIPPO_GAP / 2
/** Seat 0 sits on the left and pushes right, seat 1 the other way about. */
const sideOf = (seat: number) => (seat === 0 ? 1 : -1)
/** Where on the rim it stands, from the raft's front. */
export const rimOf = (seat: number, p: number) => wrapAngle(sideOf(seat) * p + Math.PI)
/** The way it pushes, from the raft's front: straight ahead at one end, straight back at the other. */
export const pushOf = (seat: number, p: number) => (sideOf(seat) * (p - END) * Math.PI) / (Math.PI - 2 * END)

/** Where a hippo should stand to push towards `go`. If only its mate can push that way, it helps by going forward (or back). */
export function standFor(seat: number, go: number) {
  const mine = wrapAngle(go) * sideOf(seat)
  if (mine < 0 && mine > -Math.PI + 0.05) return Math.cos(go) > -0.35 ? END : Math.PI - END
  return END + (Math.abs(mine) * (Math.PI - 2 * END)) / Math.PI
}

/** One step of walking round the rim. A device runs it too for its own hippo, so walking never waits for the room. */
export function walk(p: number, seat: number, go: number | null, dt: number): { p: number; walk: -1 | 0 | 1 } {
  if (go === null) return { p, walk: 0 }
  const diff = standFor(seat, go) - p
  const most = C.WALK_SPEED * dt
  return { p: p + clamp(diff, -most, most), walk: Math.abs(diff) > 0.03 ? ((Math.sign(diff) * sideOf(seat)) as -1 | 1) : 0 }
}

function strength(w: World, h: Hippo) {
  let m = h.buff === 1 ? 1.6 : h.buff === 2 ? 1.25 : 1
  if (w.t / 1000 < h.syncTo) m *= 1 + C.SYNC_BONUS
  return m
}

function stepHippo(w: World, seat: 0 | 1, dt: number) {
  const now = w.t / 1000
  const h = w.hippos[seat]
  const raft = w.raft
  const st = walk(h.p, seat, h.go, dt)
  h.p = st.p
  h.walk = st.walk
  if (h.buff && now >= h.buffTo) h.buff = 0
  let want = h.want
  if (h.buff === 3) {
    if (now >= h.flip) {
      h.prune = !h.prune
      h.flip = now + 0.2 + random(w) * (h.prune ? 0.5 : 0.35)
    }
    want = h.prune
  }
  const free = h.buff >= 2
  const was = h.toot
  h.toot = want && raft.st === RAFT.float && (free || (!h.exh && h.stam > 0))
  if (h.toot) {
    if (!was) {
      h.since = now
      h.wobble = random(w) * 2 - 1
      h.toots++
      h.fresh = h.rest > 0.4
      const o = w.hippos[seat === 0 ? 1 : 0]
      if (now >= h.syncCd && h.fresh && o.fresh && o.toot && now - o.since <= C.SYNC_WINDOW && Math.abs(angleDiff(pushOf(seat, h.p), pushOf(1 - seat, o.p))) <= C.SYNC_ANGLE) {
        for (const g of w.hippos) {
          g.syncTo = now + C.SYNC_DURATION
          g.syncCd = now + 4
        }
        emit(w, EV.sync)
      }
    }
    h.rest = 0
    if (!free) {
      h.stam -= C.STAMINA_DRAIN * dt
      if (h.stam <= 0) {
        h.stam = 0
        h.exh = true
        h.toot = false
        emit(w, EV.tired, seat)
      }
    }
  } else {
    h.rest += dt
    if (h.rest >= C.STAMINA_REGEN_DELAY) h.stam = Math.min(1, h.stam + C.STAMINA_REGEN * dt)
    if (h.exh && h.stam >= C.EXHAUST_RECOVER) h.exh = false
  }
  if (h.burst) {
    h.burst = false
    if (raft.st === RAFT.float && now - h.burstAt >= C.BURST_COOLDOWN && (free || h.stam >= C.BURST_COST)) {
      if (!free) h.stam -= C.BURST_COST
      h.rest = 0
      h.burstAt = now
      const a = raft.a + pushOf(seat, h.p)
      const dv = C.BURST_DV * strength(w, h)
      raft.vx += Math.cos(a) * dv
      raft.vz += Math.sin(a) * dv
      raft.av += (random(w) - 0.5) * 1.6
      emit(w, EV.burst, seat)
    }
  }
}

// ------------------------------------------------------------------ the raft

const q: TrackQuery = { index: 0, s: 0, d: 0 }

export function placeRaft(w: World, c: Course, s: number, grace: number) {
  const pt = pointAt(c, s)
  Object.assign(w.raft, { x: pt.x, y: pt.y, z: pt.z, vx: 0, vy: 0, vz: 0, a: pt.heading, av: 0, st: RAFT.float, stT: 0, grace, s })
  w.raft.i = queryTrack(c, pt.x, pt.z, w.raft.i, q).index
}

/** A hit: a bubble takes it if there is one. True if the raft is gone. */
function hit(w: World, c: Course, cause: KillCause): boolean {
  const raft = w.raft
  const n = CAUSES.indexOf(cause)
  if (w.shields > 0) {
    w.shields--
    emit(w, EV.shield, n)
    if (cause === 'fall') {
      const { vx, vz, s } = raft
      placeRaft(w, c, s, C.SHIELD_GRACE)
      raft.vx = vx * 0.3
      raft.vz = vz * 0.3
    } else {
      raft.grace = C.SHIELD_GRACE
      raft.vx *= 0.5
      raft.vz *= 0.5
    }
    return false
  }
  raft.stT = 0
  raft.pops++
  for (const h of w.hippos) h.toot = false
  if (cause === 'fall') {
    raft.st = RAFT.falling
    raft.vy = 1.5
    raft.av = (random(w) - 0.5) * 4
  } else {
    raft.st = RAFT.popped
    raft.vx = raft.vz = raft.av = 0
  }
  emit(w, EV.pop, n)
  return true
}

function edges(w: World, c: Course) {
  const raft = w.raft
  queryTrack(c, raft.x, raft.z, raft.i, q)
  const i = (raft.i = q.index)
  raft.s = q.s
  const hx = c.hx[i]
  const hz = c.hz[i]
  const lo = C.RAFT_RADIUS + 0.4
  const hi = c.length - C.RAFT_RADIUS - 0.4
  if (q.s < lo || q.s > hi) {
    const dir = q.s < lo ? 1 : -1
    const pen = q.s < lo ? lo - q.s : q.s - hi
    raft.x += hx * pen * dir
    raft.z += hz * pen * dir
    const vn = (raft.vx * hx + raft.vz * hz) * dir
    if (vn < 0) {
      raft.vx -= hx * dir * vn * (1 + C.WALL_RESTITUTION)
      raft.vz -= hz * dir * vn * (1 + C.WALL_RESTITUTION)
    }
  }
  const hw = c.hw[i]
  const side = q.d > 0 ? 1 : -1
  const edge = side > 0 ? c.right[i] : c.left[i]
  const pen = Math.abs(q.d) - (hw - C.RAFT_RADIUS)
  const nx = side * hz
  const nz = -side * hx
  if (edge === EDGE_CODE.spikes && pen > -C.SPIKE_REACH && raft.grace <= 0) {
    if (hit(w, c, 'spikes')) return
    // The bubble bounces off the spikes.
    raft.vx += nx * 4
    raft.vz += nz * 4
  }
  if (pen <= 0) return
  if (edge === EDGE_CODE.open) {
    if (Math.abs(q.d) > hw - C.RAFT_RADIUS * 0.3) hit(w, c, 'fall')
    return
  }
  raft.x += nx * pen
  raft.z += nz * pen
  const vn = raft.vx * nx + raft.vz * nz
  if (vn >= 0) return
  raft.vx -= (1 + C.WALL_RESTITUTION) * vn * nx
  raft.vz -= (1 + C.WALL_RESTITUTION) * vn * nz
  const vt = raft.vx * hx + raft.vz * hz
  raft.av += side * vt * C.WALL_SPIN * Math.min(1.4, 0.35 - vn * 0.3)
  if (-vn > 2 && raft.bumpCd <= 0) {
    emit(w, EV.bump, Math.round(Math.min(1, -vn / 9) * 100))
    raft.bumpCd = 0.2
  }
}

function snack(w: World, c: Course, slot: number) {
  const now = w.t / 1000
  const item = c.items[c.snacks[slot]]
  if (item.def.kind !== 'pickup') return
  w.snacks[slot] = w.t + 22_000
  const toward = Math.atan2(item.z - w.raft.z, item.x - w.raft.x)
  const near = (seat: 0 | 1) => Math.abs(angleDiff(w.raft.a + rimOf(seat, w.hippos[seat].p), toward))
  const seat = near(0) <= near(1) ? 0 : 1
  const h = w.hippos[seat]
  h.buff = BUFFS.indexOf(item.def.item) as 1 | 2 | 3
  h.buffTo = now + C.BUFF_DURATION[item.def.item]
  h.stam = 1
  h.exh = false
  h.prune = false
  h.flip = now + 0.2
  emit(w, EV.snack, seat, h.buff)
}

function touch(w: World, c: Course) {
  const raft = w.raft
  for (let k = 0; k < c.items.length; k++) {
    const item = c.items[k]
    if (Math.abs(item.s - raft.s) > item.hw + 10) continue
    const kind = item.def.kind
    if (FIELD_KINDS.has(kind) && kind !== 'whirlpool' && kind !== 'twister') continue
    const slot = kind === 'pickup' ? c.snacks.indexOf(k) : -1
    if (slot >= 0 && w.snacks[slot] > w.t) continue
    const duck = kind === 'duck' ? c.ducks.indexOf(k) : -1
    if (duck >= 0 && w.ducks[duck]) continue
    const got = collideItem(item, w.t / 1000, raft.x, raft.z, C.RAFT_RADIUS)
    if (!got) continue
    if (got.type === 'kill') {
      if (raft.grace <= 0 && hit(w, c, got.cause)) return
    } else if (got.type === 'pickup') snack(w, c, slot)
    else if (got.type === 'duck') {
      w.ducks[duck] = 1
      emit(w, EV.duck, duck, w.ducks.reduce((n, d) => n + d, 0))
    } else {
      raft.x += got.nx * got.depth
      raft.z += got.nz * got.depth
      const vn = raft.vx * got.nx + raft.vz * got.nz
      if (vn < 0) {
        raft.vx -= (1 + got.restitution) * vn * got.nx
        raft.vz -= (1 + got.restitution) * vn * got.nz
      }
      if (got.bounce) {
        const out = raft.vx * got.nx + raft.vz * got.nz
        if (out < got.minSpeed) {
          raft.vx += got.nx * (got.minSpeed - out)
          raft.vz += got.nz * (got.minSpeed - out)
        }
        raft.av += (random(w) - 0.5) * 3
        if (raft.bounceCd <= 0) {
          emit(w, EV.bounce)
          raft.bounceCd = 0.25
        }
      } else if (vn < -2 && raft.bumpCd <= 0) {
        emit(w, EV.bump, Math.round(Math.min(1, -vn / 9) * 100))
        raft.bumpCd = 0.2
      }
    }
  }
}

function floatOn(w: World, c: Course, dt: number) {
  const raft = w.raft
  const now = w.t / 1000
  let ax = 0
  let az = 0
  let turn = 0
  for (const seat of [0, 1] as const) {
    const h = w.hippos[seat]
    if (!h.toot) continue
    const a = raft.a + pushOf(seat, h.p)
    const push = C.TOOT_ACCEL * strength(w, h)
    ax += Math.cos(a) * push
    az += Math.sin(a) * push
    turn += h.wobble * C.TOOT_SPIN
  }
  queryTrack(c, raft.x, raft.z, raft.i, q)
  const i = q.index
  const ice = c.ice[i] === 1
  const drag = ice ? C.ICE_DRAG : C.WATER_DRAG
  const hx = c.hx[i]
  const hz = c.hz[i]
  ax += drag * (hx * c.flow[i] - raft.vx) + C.SLOPE_GRAVITY * c.slope[i] * hx
  az += drag * (hz * c.flow[i] - raft.vz) + C.SLOPE_GRAVITY * c.slope[i] * hz
  turn += C.KEEL * angleDiff(raft.a, Math.atan2(hz, hx))
  for (const item of c.items) {
    if (!FIELD_KINDS.has(item.def.kind)) continue
    const [from, to] = fieldSpan(item)
    if (q.s < item.s + from - item.hw - 4 || q.s > item.s + to + item.hw + 4) continue
    const f = fieldAt(item, now, raft.x, raft.z, raft.vx, raft.vz)
    if (!f) continue
    ax += f.ax
    az += f.az
    turn += f.spin
    if (item.def.kind === 'boost' && raft.boostCd <= 0) {
      emit(w, EV.boost)
      raft.boostCd = 0.6
    }
  }
  raft.vx += ax * dt
  raft.vz += az * dt
  const speed = Math.hypot(raft.vx, raft.vz)
  if (speed > C.MAX_SPEED) {
    raft.vx *= C.MAX_SPEED / speed
    raft.vz *= C.MAX_SPEED / speed
  }
  raft.av = clamp((raft.av + turn * dt) * Math.exp(-((ice ? C.ICE_ANGULAR_DRAG : C.ANGULAR_DRAG) + 2.5) * dt), -7, 7)
  raft.a = wrapAngle(raft.a + raft.av * dt)
  const mx = raft.vx * dt
  const mz = raft.vz * dt
  const parts = Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.25))
  for (let k = 0; k < parts; k++) {
    raft.x += mx / parts
    raft.z += mz / parts
    edges(w, c)
    if (raft.st === RAFT.float) touch(w, c)
    if (raft.st !== RAFT.float) return
  }
  raft.y = pointAt(c, raft.s).y
}

/** One step of `dt` seconds (about a sixtieth). `back`: the raft has to come back at the last checkpoint. */
export function step(w: World, c: Course, dt: number): { back: boolean } {
  w.t += dt * 1000
  const raft = w.raft
  raft.stT += dt
  raft.grace -= dt
  raft.bounceCd -= dt
  raft.boostCd -= dt
  raft.bumpCd -= dt
  stepHippo(w, 0, dt)
  stepHippo(w, 1, dt)
  if (raft.st === RAFT.popped) return { back: raft.stT >= C.POP_DURATION }
  if (raft.st === RAFT.falling) {
    raft.vy -= C.FALL_GRAVITY * dt
    raft.x += raft.vx * dt
    raft.y += raft.vy * dt
    raft.z += raft.vz * dt
    raft.a += raft.av * dt
    return { back: raft.stT >= C.FALL_DURATION }
  }
  floatOn(w, c, dt)
  return { back: false }
}
