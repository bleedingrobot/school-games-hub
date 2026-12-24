/**
 * Toot Together's rules for the live match room (docs/game-guide/12-two-player-live.md): two hippos share one raft. The room
 * moves the raft; each device says which way its hippo wants to go and when it toots. Seat 0 can only push right, seat 1 only
 * left, and both can push forward and back.
 */
import { BREAK, breakBoost, type BreakRules, breakComputer, breakTick, breakWon, newBreak, type QuestionBreak } from '../duo/break'
import type { DuoBoost, DuoRules, Seat } from '../duo/types'
import { RESPAWN_AHEAD_OF_CHECKPOINT, RESPAWN_GRACE } from './constants'
import { type Course, courseFor, LEVELS, metres, starsFor, WILD } from './levels'
import { clamp, rightOffset, wrapAngle } from './math'
import { follow, type Plan, plan } from './pilot'
import { emit, EV, type Ev, type Hippo, newHippo, newRaft, placeRaft, RAFT, random, rimOf, step, type World } from './raft'

/** Two questions each: one right is a bubble, both right two. */
export const TOOT_BREAK: BreakRules = { ...BREAK, worth: [0, 1, 2] }
/** With the computer the break's clock runs five times slower, so the time to read an answer is five times shorter on it. */
const ALONE_BREAK: BreakRules = { ...TOOT_BREAK, settle: { right: 200, wrong: 460 } }
export const MAX_SHIELDS = 6
/** After this many pops between two checkpoints the pupils may float past. */
export const POPS_TO_FLOAT = 3
/** Wild River's clock: what it starts with, and what each right answer adds. */
const WILD_MS = 45_000
export const WILD_RIGHT_MS = 4000
/** A stretch adds the time it takes at this speed, m/s: faster and faster. */
const wildSpeed = (stretch: number) => Math.min(8.5, 4.6 + stretch * 0.28)
/** A question break every this many checkpoints in Wild River. */
const WILD_BREAK = 3
/** The computer minds a hippo this long while its pupil answers for more bubbles. */
const MIND_MS = 40_000
/** Or once its pupil has done nothing for this long, so nobody is stuck with a sleeping hippo. */
const QUIET_MS = 7000
/** Tooting this long and getting nowhere (wedged behind a rock): the river lifts the raft back and across for a moment. */
const STUCK_MS = 5000
const EDDY_MS = 1800
const READY_MS = 1600
const GOOD = 0.75
const PLAN_MS = 100
export const HATS_N = 11

export interface Pick { lv: number; hat: number; say: boolean }

interface Seated {
  bot: boolean
  /** ms left of the computer minding this hippo while its pupil answers. */
  mind: number
  /** ms since its pupil last did anything. */
  quiet: number
  hat: number
  /** Its pupil has pressed something this go (no stars for only watching). */
  did?: boolean
}

export interface TootState extends World {
  lv: number
  seed: number
  q: QuestionBreak | null
  /** Question breaks played. */
  breaks: number
  /** ms until off we go, after a break. */
  ready: number
  /** ms since the start line, -1 before it. */
  run: number
  seats: [Seated, Seated]
  plan: Plan
  planIn: number
  /** Pops since the last checkpoint. */
  here: number
  /** Wild River: ms left. */
  left: number
  /** Wedged: where, for how long (ms), and what is left of the river's push. */
  stuck: { at: number; ms: number; eddy: number }
  syncs: number
  far: number
  done: number
}

const num = (v: unknown, lo: number, hi: number, or = 0) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : or)
const whole = (v: unknown, lo: number, hi: number, or = 0) => Math.round(num(v, lo, hi, or))
const newQuestions = (s: TootState) => newBreak([s.seats[0].bot ? GOOD : null, s.seats[1].bot ? GOOD : null])
export const mayFloat = (s: TootState) => s.here >= POPS_TO_FLOAT && s.lv !== WILD && !s.done
const driven = (s: TootState, seat: Seat) => s.seats[seat].bot || s.seats[seat].mind > 0 || s.seats[seat].quiet > QUIET_MS
/** The checkpoint of a level that has its second question break. */
const breakAt = (c: Course) => Math.floor(c.checkpoints.length / 2)

function calm(h: Hippo) {
  h.want = h.toot = h.burst = false
  h.walk = 0
}

function comeBack(s: TootState, c: Course, at = s.raft.cp >= 0 ? c.checkpoints[s.raft.cp] + RESPAWN_AHEAD_OF_CHECKPOINT : c.spawnS) {
  placeRaft(s, c, at, RESPAWN_GRACE)
  s.snacks = s.snacks.map(() => 0)
  for (const h of s.hippos) Object.assign(h, { stam: 1, exh: false, buff: 0, syncTo: 0, syncCd: 0 })
  s.planIn = 0
  emit(s, EV.respawn)
}

function unstick(s: TootState, c: Course, ms: number) {
  const { raft, stuck } = s
  if (raft.st !== RAFT.float || s.done) {
    stuck.ms = stuck.eddy = 0
    return
  }
  if (stuck.eddy > 0) {
    stuck.eddy -= ms
    const { hx, hz } = c
    const i = raft.i
    const side = rightOffset(raft.x - c.x[i], raft.z - c.z[i], hx[i], hz[i]) > 0 ? -1 : 1
    const back = stuck.eddy > EDDY_MS / 2 ? -3 : 0
    raft.vx += (back * hx[i] - side * 4 * hz[i] - raft.vx) * 0.3
    raft.vz += (back * hz[i] + side * 4 * hx[i] - raft.vz) * 0.3
    return
  }
  if (Math.abs(raft.s - stuck.at) > 2) {
    stuck.at = raft.s
    stuck.ms = 0
  } else if (s.hippos.some((h, seat) => h.want && !s.seats[seat].bot)) stuck.ms += ms
  if (stuck.ms < STUCK_MS) return
  stuck.ms = 0
  stuck.eddy = EDDY_MS
  emit(s, EV.nudge)
}

/**
 * Level 1 only: a pupil doing what the first tip says (point up the river and toot) could be pinned on a bank behind a rock,
 * as a computer partner can only push to one side. The river carries them gently over to the computer's clear lane.
 */
function guide(s: TootState, c: Course) {
  const { raft, plan: to } = s
  if (s.lv !== 1 || raft.st !== RAFT.float || s.done || !(driven(s, 0) || driven(s, 1))) return
  if (!s.hippos.some((h, seat) => !driven(s, seat as Seat) && h.want && h.go !== null && Math.cos(h.go) > 0.95)) return
  const hx = c.hx[raft.i]
  const hz = c.hz[raft.i]
  const off = rightOffset(raft.x - c.x[raft.i], raft.z - c.z[raft.i], hx, hz)
  const push = (clamp(to.d - off, -2, 2) - (raft.vz * hx - raft.vx * hz)) * 0.15
  raft.vx -= hz * push
  raft.vz += hx * push
}

function progress(s: TootState, c: Course) {
  const raft = s.raft
  if (raft.st !== RAFT.float) return
  if (s.run < 0 && raft.s >= c.startS) {
    s.run = 0
    emit(s, EV.start)
  }
  s.far = Math.max(s.far, metres(c, Math.min(raft.s, c.finishS)))
  while (raft.cp + 1 < c.checkpoints.length && raft.s >= c.checkpoints[raft.cp + 1]) {
    raft.cp++
    s.here = 0
    if (s.lv === WILD) s.left += (((c.checkpoints[raft.cp + 1] ?? c.finishS) - c.checkpoints[raft.cp]) / wildSpeed(raft.cp + 1)) * 1000
    emit(s, EV.checkpoint, raft.cp)
    if (s.lv === WILD ? raft.cp % WILD_BREAK === WILD_BREAK - 1 : raft.cp === breakAt(c)) {
      s.q = newQuestions(s)
      s.hippos.forEach(calm)
      for (const seat of s.seats) seat.mind = seat.quiet = 0
    }
  }
  if (raft.s >= c.finishS && !s.done) finish(s)
}

function finish(s: TootState) {
  s.done = 1
  s.q = null
  s.raft.grace = 99
  emit(s, EV.finish)
}

const rules: DuoRules<TootState> = {
  id: 'toot',
  tickMs: 50,
  maxMessage: 120,
  readPick(raw, _seat, setup): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const from = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>
    return { lv: whole(r.lv ?? from.lv, 0, LEVELS.length, 1), hat: whole(r.hat, 0, HATS_N - 1), say: r.say === true }
  },
  start({ seed, picks, bots }) {
    const [a, b] = picks as [Pick, Pick]
    // The first seat says which level, or the other one if the first has gone.
    const lv = b.say && (!a.say || bots[0]) ? b.lv : a.lv
    const c = courseFor(lv, seed)
    const s: TootState = {
      lv, seed, t: 0, q: null, breaks: 0, ready: 0, run: -1, raft: newRaft(), hippos: [newHippo(), newHippo()], snacks: c.snacks.map(() => 0), ducks: c.ducks.map(() => 0), shields: 0,
      random: seed >>> 0, ev: [], evN: 0, seats: [{ bot: bots[0], mind: 0, quiet: 0, hat: a.hat }, { bot: bots[1], mind: 0, quiet: 0, hat: b.hat }], plan: { d: 0, speed: 1 }, planIn: 0, here: 0,
      left: lv === WILD ? WILD_MS : 0, stuck: { at: 0, ms: 0, eddy: 0 }, syncs: 0, far: 0, done: 0,
    }
    placeRaft(s, c, c.spawnS, 0)
    s.q = newQuestions(s)
    return s
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object' || s.done || s.seats[seat].bot) return
    const m = raw as Record<string, unknown>
    if (m.k === 'float') {
      if (s.q || !mayFloat(s)) return
      const c = courseFor(s.lv, s.seed)
      const next = c.checkpoints[s.raft.cp + 1]
      s.here = 0
      emit(s, EV.float, seat)
      comeBack(s, c, next === undefined ? c.finishS - 14 : next - 4)
      return
    }
    if (m.k === 'ask') {
      s.seats[seat].mind = m.on === true && !s.q ? MIND_MS : 0
      calm(s.hippos[seat])
      s.hippos[seat].go = null
      return
    }
    if (s.q || s.seats[seat].mind > 0) return
    const h = s.hippos[seat]
    if (typeof m.g === 'number' || m.f === 1 || m.b === 1) {
      s.seats[seat].quiet = 0
      s.seats[seat].did = true
    }
    else if (s.seats[seat].quiet > QUIET_MS) return
    h.go = typeof m.g === 'number' && Number.isFinite(m.g) ? wrapAngle(clamp(m.g, -700, 700) / 100) : null
    h.want = m.f === 1
    if (m.b === 1) h.burst = true
  },
  boost(s, seat, b: DuoBoost) {
    if (s.done) return
    if (s.q) {
      if (!s.seats[seat].bot) breakBoost(s.q, seat, b, s.seats[0].bot || s.seats[1].bot ? ALONE_BREAK : TOOT_BREAK)
    } else if (b.right && s.shields < MAX_SHIELDS) {
      s.shields++
      emit(s, EV.more, seat)
    }
  },
  computer(s, seat, on) {
    if (s.q) breakComputer(s.q, seat, on ? GOOD : null)
    s.seats[seat].bot = on
    s.seats[seat].mind = s.seats[seat].quiet = 0
    s.planIn = 0
    calm(s.hippos[seat])
    if (!on) s.hippos[seat].go = null
  },
  tick(s, ms) {
    s.ev = s.ev.filter((e) => s.t - e[1] < 1200)
    if (s.q) {
      // The computer doesn't keep a pupil waiting once they have done theirs.
      for (const me of [0, 1] as const) {
        const c = s.q.computer[me]
        const pupil = me === 0 ? 1 : 0
        if (c && !s.q.computer[pupil] && s.q.answered[pupil] >= TOOT_BREAK.each) c.at = Math.min(c.at, s.q.ms + 80)
      }
      // Nobody is waiting when the mate is the computer, so the stop's clock runs slowly and a pupil has time to think.
      const alone = s.q.computer.some((c, me) => c && !s.q?.computer[me ? 0 : 1])
      if (!breakTick(s.q, alone ? ms / 5 : ms, () => random(s), TOOT_BREAK)) return
      if (s.lv === WILD) s.left += (s.q.right[0] + s.q.right[1]) * WILD_RIGHT_MS
      s.shields = Math.min(MAX_SHIELDS, s.shields + breakWon(s.q, 0, TOOT_BREAK) + breakWon(s.q, 1, TOOT_BREAK))
      s.q = null
      s.breaks++
      s.ready = READY_MS
      return
    }
    if (s.ready > 0) {
      s.ready -= ms
      return
    }
    const c = courseFor(s.lv, s.seed)
    for (const seat of s.seats) {
      seat.mind = Math.max(0, seat.mind - ms)
      seat.quiet += ms
    }
    if (driven(s, 0) || driven(s, 1)) {
      s.planIn -= ms
      if (s.planIn <= 0) {
        s.planIn = PLAN_MS
        const pupil = s.hippos.find((h, i) => !driven(s, i as Seat) && h.want && h.go !== null)
        s.plan = plan(s, c, pupil?.go ?? null, driven(s, 0) && driven(s, 1), s.here)
      }
    }
    unstick(s, c, ms)
    guide(s, c)
    const steps = Math.max(1, Math.round((ms * 60) / 1000))
    const dt = ms / steps / 1000
    for (let k = 0; k < steps && !s.q; k++) {
      for (const seat of [0, 1] as const) if (driven(s, seat)) follow(s, c, seat, s.done ? { d: 0, speed: 0 } : s.plan)
      const pops = s.raft.pops
      const synced = s.hippos[0].syncTo
      const { back } = step(s, c, dt)
      if (s.hippos[0].syncTo > synced) s.syncs++
      if (s.done) {
        s.done += dt * 1000
        continue
      }
      if (s.run >= 0) {
        s.run += dt * 1000
        if (s.lv === WILD) {
          s.left -= dt * 1000
          if (s.left <= 0) {
            finish(s)
            continue
          }
        }
      }
      if (s.raft.pops > pops) s.here++
      if (back) comeBack(s, c)
      progress(s, c)
    }
  },
  view: (s, seat) => viewOf(s, seat),
  over(s) {
    if (s.done < 2600) return null
    const more = { syncs: Math.min(s.syncs, 200) }
    if (s.lv === WILD) return { winner: null, add: [{ wilds: 1, ...more }, { wilds: 1, ...more }], best: [{ wild: s.far }, { wild: s.far }] }
    const ducks = s.ducks.reduce((n, d) => n + d, 0)
    const stars = starsFor(s.lv, ducks, s.run / 1000)
    const add = { levels: 1, ducks, stars, ...more, ...(s.lv % 3 === 0 ? { big: 1 } : {}), ...(s.raft.pops === 0 ? { clean: 1 } : {}) }
    // A level finished while its pupil pressed nothing at all doesn't count for them.
    const did = s.seats.map((p) => p.did || p.bot)
    const none = { levels: 0, ducks: 0, stars: 0 }
    return { winner: null, add: [did[0] ? add : none, did[1] ? { ...add } : { ...none }], best: [{ level: did[0] ? s.lv : 0 }, { level: did[1] ? s.lv : 0 }] }
  },
}
export default rules

// ------------------------------------------------------------------ what is sent

/** Raft: x, y, z in cm, facing in thousandths, speeds in cm/s, spin in hundredths, state, how long (hundredths), place on the river, cm down it, pops, checkpoint, still safe. */
export type RaftSent = [number, number, number, number, number, number, number, number, number, number, number, number, number, number]
/** Hippo: where on the rim (thousandths), walking, tooting, puff (%), out of puff, snack, snack left (tenths), in sync, tenths since a burst, where it wants to go (hundredths, 999 for nowhere), computer (1), minded while answering (2) or asleep (3), hat. */
export type HippoSent = [number, number, number, number, number, number, number, number, number, number, number, number]

export interface TootView {
  lv: number
  sd: number
  t: number
  r: RaftSent
  h: [HippoSent, HippoSent]
  /** Bubbles, ducks got (a bit each), snacks away (a bit each). */
  b: number
  k: number
  n: number
  /** ms since the start line, -1 before. */
  u: number
  e?: Ev[]
  q?: { ms: number; ans: [number, number]; won: [number, number] }
  /** Counting in after a break. */
  go?: number
  /** Wild River: ms left and metres. */
  w?: [number, number]
  fl?: 1
  end?: 1
}

const cm = (v: number) => Math.round(v * 100)
const bitsOf = (list: number[], on: (v: number) => boolean) => list.reduce((n, v, i) => (on(v) && i < 30 ? n | (1 << i) : n), 0)

export function viewOf(s: TootState, _seat: Seat): TootView {
  const r = s.raft
  const now = s.t / 1000
  const hippo = (seat: Seat): HippoSent => {
    const h = s.hippos[seat]
    return [
      Math.round(rimOf(seat, h.p) * 1000), h.walk, h.toot ? 1 : 0, Math.round(h.stam * 100), h.exh ? 1 : 0, h.buff, h.buff ? Math.round(Math.max(0, h.buffTo - now) * 10) : 0, now < h.syncTo ? 1 : 0,
      Math.min(99, Math.round((now - h.burstAt) * 10)), h.go === null ? 999 : Math.round(h.go * 100), s.seats[seat].bot ? 1 : s.seats[seat].mind > 0 ? 2 : s.seats[seat].quiet > QUIET_MS ? 3 : 0, s.seats[seat].hat,
    ]
  }
  return {
    lv: s.lv, sd: s.seed, t: Math.round(s.t),
    r: [cm(r.x), cm(r.y), cm(r.z), Math.round(r.a * 1000), cm(r.vx), cm(r.vz), cm(r.av), r.st, Math.min(999, cm(r.stT)), r.i, cm(r.s), r.pops, r.cp, r.grace > 0 ? 1 : 0],
    h: [hippo(0), hippo(1)], b: s.shields, k: bitsOf(s.ducks, (d) => d > 0), n: bitsOf(s.snacks, (at) => at > s.t), u: s.run < 0 ? -1 : Math.round(s.run),
    ...(s.ev.length ? { e: s.ev } : {}),
    ...(s.q ? { q: { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered, won: [breakWon(s.q, 0, TOOT_BREAK), breakWon(s.q, 1, TOOT_BREAK)] as [number, number] } } : {}),
    ...(s.ready > 0 ? { go: Math.ceil(s.ready / 100) * 100 } : {}), ...(s.lv === WILD ? { w: [Math.max(0, Math.round(s.left / 100) * 100), s.far] as [number, number] } : {}), ...(mayFloat(s) ? { fl: 1 as const } : {}), ...(s.done ? { end: 1 as const } : {}),
  }
}
