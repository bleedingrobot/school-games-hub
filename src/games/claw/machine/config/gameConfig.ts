export type Difficulty = 'easy' | 'normal' | 'hard'
export type Quality = 'high' | 'low'

export const PHYSICS = {
  gravity: [0, -10, 0] as [number, number, number],
  floorY: -0.12,
  wallX: 0.85,
  wallZFront: 0.82,
  wallZBack: -0.83,
  wallTop: 2.05,
  // Exit chute (drop hole at front-right corner of the cabinet)
  hole: { minX: 0.16, maxX: 0.81, minZ: 0.39, maxZ: 0.84 },
  chuteFloorY: -0.58,
  guardWallTop: 0.42,
}

export const CLAW = {
  boundsX: [-0.6, 0.58] as [number, number],
  boundsZ: [-0.63, 0.6] as [number, number],
  restY: 0.95,
  bottomY: 0.0,
  homeX: 0,
  homeZ: 0,
  exitX: 0.49,
  exitZ: 0.58,
  baseMoveSpeed: 1.5,
  minSpeedFactor: 0.25,
  // Rod top snap height (inside the fixed gantry, world coordinates)
  rodTopY: 1.95,
  // Three-prong sensor: radius and height around the claw center (relative to claw group origin)
  sensorRing: 0.2,
  sensorRingClosed: 0.055,
  sensorHeight: 0.07,
}

/** Grip & slip: player actions influence the outcome (aim accuracy, movement speed, difficulty) */
export const GRIP = {
  base: 0.1, // weak-grip probability floor even with a perfect grab
  eccentric: 0.5, // extra slip probability scaled by aim eccentricity (0..1)
  swingThreshold: 0.05, // swing amplitude above which fast movement adds slip hazard
  swingHazard: 4.0, // hazard rate per second per unit of swing above the threshold
  difficultyFactor: { easy: 0.7, normal: 1.0, hard: 1.35 } as Record<Difficulty, number>,
  pityAfter: 2, // after N consecutive slips the grip locks and the next catch holds (payout cycle)
}

export const TIMING = {
  coinDuration: 320,
  descendDuration: 880,
  closeDuration: 480,
  ascendDuration: 1050,
  moveExitDuration: 1150,
  releaseDuration: 360,
  settleDuration: 4000,
  returnDuration: 770,
  failAscendDuration: 520,
  failReturnDuration: 480,
  coinFastDuration: 200,
  cameraSnapDuration: 250,
  phaseTimeoutExtra: 8000,
}

export const RENDER = {
  // 1.5 DPR costs 2.25x the fragments of Smooth mode and was the dominant
  // high-quality GPU bottleneck. 1.25 keeps the scene crisp while cutting
  // high-mode pixel work by about 31%.
  maxDpr: 1.25,
  lowDpr: 1.0,
  minimapMaxSize: 200,
  cameraTarget: [0, 0.53, 0] as [number, number, number],
  cameraRadius: 6.1,
  cameraMinDistance: 3.2,
  cameraMaxDistance: 10,
  cameraPolar: [Math.PI * 0.28, Math.PI * 0.52] as [number, number],
  loadTimeoutMs: 15000,
}

export const TOY = {
  radius: 0.175,
  count: 10,
}

// The toys, their rarity and stars live in shared/claw/config.ts (the server checks catches against the same list).
import { TOYS, machinePool, type MachineId, type Rarity, type ToyKey } from '../../../../../shared/claw/config'
export type { MachineId }
export type { Rarity }
export type ToyTypeKey = ToyKey

export interface ToyTypeDef {
  key: ToyTypeKey
  rarity: Rarity
  scale: number
  density: number
  /** Multiplier applied to the slip chance (heavier / slipperier toys) */
  slipFactor: number
  /** Stars awarded per catch */
  stars: number
  /** Spawn weight */
  weight: number
}

export const TOY_TYPES: ToyTypeDef[] = TOYS.map((t) => ({ ...t }))

export const TOY_TYPE_MAP: Record<ToyTypeKey, ToyTypeDef> = Object.fromEntries(
  TOY_TYPES.map((t) => [t.key, t]),
) as Record<ToyTypeKey, ToyTypeDef>

/** Today's NZ day (YYYY-MM-DD): visitors and legendaries go by it. */
export const nzToday = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

/** Weighted random toy for a machine on a NZ day. */
export function rollToyType(machine: MachineId, day: string, rand: () => number = Math.random): ToyTypeDef {
  const pool = machinePool(machine, day)
  const total = pool.reduce((s, t) => s + t.weight, 0)
  let r = rand() * total
  for (const t of pool) {
    r -= t.weight
    if (r <= 0) return TOY_TYPE_MAP[t.key]
  }
  return TOY_TYPE_MAP[pool[0].key]
}

export interface DifficultyPreset {
  label: string
  speedFactor: number
  sensorRadius: number
  layout: [number, number][]
}

const sparse: [number, number][] = [
  [0, 0.05], [-0.42, -0.1], [0.42, -0.1], [-0.2, -0.45],
  [0.2, -0.45], [0, -0.25], [-0.45, 0.28], [0.35, 0.22],
]
const normal: [number, number][] = [
  [0, 0], [-0.4, 0.15], [0.4, 0.05], [-0.55, -0.25], [0.55, -0.3],
  [-0.2, -0.35], [0.2, -0.5], [0, 0.35], [-0.5, 0.45], [0.45, -0.55],
]
const dense: [number, number][] = [
  [-0.6, 0.45], [-0.62, 0.1], [-0.6, -0.25], [-0.58, -0.58], [-0.25, -0.6],
  [0.15, -0.6], [0.55, -0.58], [0.6, -0.2], [0.28, -0.35], [-0.28, -0.4],
]

export const DIFFICULTY: Record<Difficulty, DifficultyPreset> = {
  easy: { label: 'Easy', speedFactor: 0.8, sensorRadius: 0.085, layout: sparse },
  normal: { label: 'Normal', speedFactor: 1.0, sensorRadius: 0.06, layout: normal },
  hard: { label: 'Hard', speedFactor: 1.2, sensorRadius: 0.042, layout: dense },
}

export const STORAGE_KEYS = {
  settings: 'claw.settings.v1',
  stats: 'claw.stats.v1',
  tutorial: 'claw.tutorialDone.v1',
}
