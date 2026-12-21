import { create } from 'zustand'
import {
  CLAW,
  DIFFICULTY,
  STORAGE_KEYS,
  TIMING,
  TOY,
  TOY_TYPE_MAP,
  nzToday,
  rollToyType,
  type Difficulty,
  type MachineId,
  type Quality,
  type ToyTypeKey,
} from '../config/gameConfig'
import { storageGet, storageRemove, storageSet } from './persistence'
import { gameRandom } from '../utils/gameRandom'
import { emitMagicText } from '../game/magicTextEvents'
import { clearMovementInput, refs, resetRoundRefs } from './refs'

export type GameStatus =
  | 'BOOT'
  | 'UNSUPPORTED'
  | 'LOADING'
  | 'TUTORIAL'
  | 'COIN'
  | 'UNPAID'
  | 'READY'
  | 'MOVING'
  | 'CAMERA_SNAP'
  | 'GRABBING'
  | 'RESULT'
  | 'PAUSED'
  | 'RESETTING'
  | 'COMPLETED'
  | 'ERROR'

/** Stars and the toy album, as the server keeps them (the hub copies them in). */
export interface Progress {
  stars: number
  collection: Partial<Record<ToyTypeKey, number>>
}

/** What the machine asks of the hub around it (src/games/claw/ClawGame.tsx sets it). */
export interface ClawBridge {
  /** Spend one play coin on the server: the coins left, or null (out of coins or no answer; the hub says why). */
  spend(): Promise<number | null>
  /** A toy dropped into the prize hole this go. */
  caught(type: ToyTypeKey): void
}
export const bridge: { current: ClawBridge | null } = { current: null }

export type SlipReason = 'eccentric' | 'fastMove' | 'weakGrip'

/** 'hub': the hub's own pop-up (a maths question, How to play) is open over the machine. */
export type Overlay = 'none' | 'settings' | 'help' | 'history' | 'confirmRestart' | 'confirmClear' | 'album' | 'hub'

export interface ToyMeta {
  id: number
  status: 'inBox' | 'held' | 'out'
  spawn: [number, number]
  type: ToyTypeKey
}

export interface Settings {
  music: boolean
  sfx: boolean
  vibration: boolean
  minimap: boolean
  quality: Quality
  difficulty: Difficulty
  /** Aim assist: projection ring under the claw with a catchable hint */
  aimAssist: boolean
  /** Auto cinematic camera (coin close-up / carry follow); off = fully manual */
  autoCamera: boolean
  /** Left-handed layout: joystick on the right, start button on the left */
  leftHanded: boolean
  /** Joystick re-centers to wherever the finger lands (mobile) */
  joystickFollow: boolean
  /** Slow the claw near a catchable toy for precise aiming */
  precisionSlow: boolean
  /** World-space handwritten messages spoken by the machine */
  magicText: boolean
}

export interface RoundRecord {
  result: 'success' | 'fail'
  timeMs: number
  at: number
}

export interface Stats {
  attempts: number
  successes: number
  fastestTime: number | null
  recent: RoundRecord[]
}

const defaultSettings: Settings = {
  // The original's synth tune stays off: Games Hub music comes from its own tracks.
  music: false,
  sfx: true,
  vibration: true,
  minimap: true,
  quality: 'high',
  difficulty: 'normal',
  aimAssist: true,
  autoCamera: true,
  leftHanded: false,
  joystickFollow: false,
  precisionSlow: true,
  magicText: true,
}

const defaultStats: Stats = { attempts: 0, successes: 0, fastestTime: null, recent: [] }

const MACHINE_KEY = 'claw.machine.v1'
const savedMachine = (): MachineId => {
  const m = storageGet<string>(MACHINE_KEY, 'bush')
  return m === 'ocean' || m === 'dino' || m === 'space' ? m : 'bush'
}

function buildToys(difficulty: Difficulty, machine: MachineId): ToyMeta[] {
  const day = nzToday()
  return DIFFICULTY[difficulty].layout.slice(0, TOY.count).map((spawn, i) => ({
    id: i,
    status: 'inBox' as const,
    spawn,
    type: rollToyType(machine, day, gameRandom.next).key,
  }))
}

interface GameStore {
  status: GameStatus
  statusBeforePause: GameStatus
  cameraDirection: 0 | 1 | 2 | 3
  toys: ToyMeta[]
  /** Which machine (level) is in front of the pupil; the hub checks it is open before calling setMachine. */
  machine: MachineId
  setMachine: (m: MachineId) => void
  attempts: number
  successes: number
  coins: number
  /** A coin is being paid for on the server. */
  paying: boolean
  coinHint: number
  slipFlash: { reason: SlipReason; at: number } | null
  progress: Progress
  resultInfo: {
    result: 'success' | 'fail'
    timeMs: number
    bounced?: boolean
    slipped?: boolean
    slipReason?: SlipReason | null
    wonType?: ToyTypeKey
    earnedStars: number
  } | null
  overlay: Overlay
  loadError: string | null
  resetNonce: number
  tutorialDone: boolean
  tutorialStep: number
  settings: Settings
  stats: Stats
  unsupportedReason: string | null
  errorMessage: string | null

  setStatus: (s: GameStatus) => void
  setUnsupported: (reason: string) => void
  setLoadError: (msg: string | null) => void
  finishLoading: () => void
  setTutorialStep: (n: number) => void
  finishTutorial: () => void
  setCameraDirection: (d: 0 | 1 | 2 | 3) => void
  startGrab: () => boolean
  /** Pay one coin (on the server), then the coin goes in. */
  insertCoin: () => void
  /** The coin animation, once paid. */
  beginCoin: () => void
  setCoins: (coins: number) => void
  /** Back to a fresh machine each time the game is opened (the store outlives the screen). */
  resetForVisit: () => void
  setProgress: (p: Progress) => void
  finishRound: (result: 'success' | 'fail', timeMs: number, bounced?: boolean, slipped?: boolean, slipReason?: SlipReason | null, wonToyId?: number) => void
  setToyStatus: (id: number, status: ToyMeta['status']) => void
  playAgain: () => void
  closeResult: () => void
  restartGame: () => void
  finishReset: () => void
  askCoin: () => void
  /** One machine shake per game: nudges all toys with random impulses */
  shakeUsed: boolean
  shakeMachine: () => void
  flashSlip: (reason: SlipReason) => void
  clearSlipFlash: () => void
  pause: () => void
  resume: () => void
  openOverlay: (o: Overlay) => void
  closeOverlay: () => void
  updateSettings: (patch: Partial<Settings>) => void
  clearStats: () => void
  fatalError: (msg: string) => void
  retryFromError: () => void
}

const defaultProgress: Progress = { stars: 0, collection: {} }

/** Late-bound toy body registry (set by Toys.tsx) to avoid a circular import */
export const toyBodies = new Map<number, { wakeUp: () => void; applyImpulse: (v: { x: number; y: number; z: number }, wake: boolean) => void }>()

export const useGameStore = create<GameStore>((set, get) => ({
  status: 'BOOT',
  statusBeforePause: 'READY',
  cameraDirection: 0,
  machine: savedMachine(),
  toys: buildToys(storageGet(STORAGE_KEYS.settings, defaultSettings).difficulty, savedMachine()),
  attempts: 0,
  successes: 0,
  coins: 0,
  paying: false,
  coinHint: 0,
  shakeUsed: false,
  slipFlash: null,
  progress: defaultProgress,
  resultInfo: null,
  overlay: 'none',
  loadError: null,
  resetNonce: 0,
  tutorialDone: storageGet(STORAGE_KEYS.tutorial, { done: false }).done,
  tutorialStep: 0,
  settings: storageGet(STORAGE_KEYS.settings, defaultSettings),
  stats: storageGet(STORAGE_KEYS.stats, defaultStats),
  unsupportedReason: null,
  errorMessage: null,

  setStatus: (s) => set({ status: s }),
  setUnsupported: (reason) => set({ status: 'UNSUPPORTED', unsupportedReason: reason }),
  setLoadError: (msg) => set({ loadError: msg }),

  finishLoading: () => {
    // Inline controls guide the first round. Settings can replay the full tutorial.
    set({ status: 'UNPAID', tutorialStep: 0, loadError: null })
  },

  setTutorialStep: (n) => set({ tutorialStep: n }),
  finishTutorial: () => {
    storageSet(STORAGE_KEYS.tutorial, { done: true })
    set({ tutorialDone: true, status: 'UNPAID' })
  },

  insertCoin: () => {
    const st = get()
    if (st.paying || st.status !== 'UNPAID' || remainingToys(st.toys) === 0) return
    set({ paying: true })
    const pay = bridge.current?.spend() ?? Promise.resolve(null)
    void pay.then((left) => {
      set({ paying: false })
      if (left == null || get().status !== 'UNPAID') return
      set({ coins: left })
      get().beginCoin()
    })
  },

  /** The paid coin flies in; controls unlock when it finishes */
  beginCoin: () => {
    refs.coinStart = performance.now()
    // Consecutive plays get a shortened coin animation
    refs.coinDuration = get().attempts > 0 ? TIMING.coinFastDuration : TIMING.coinDuration
    refs.skipAnim = false
    set({ status: 'COIN' })
    emitMagicText('coin')
  },

  setCoins: (coins) => set({ coins }),
  resetForVisit: () => {
    clearMovementInput()
    resetRoundRefs()
    refs.superGrip = false
    refs.slipStreak = 0
    refs.clawPos.x = CLAW.homeX
    refs.clawPos.y = CLAW.restY
    refs.clawPos.z = CLAW.homeZ
    set((st) => ({
      status: 'BOOT',
      overlay: 'none',
      resultInfo: null,
      paying: false,
      toys: buildToys(st.settings.difficulty, st.machine),
      attempts: 0,
      successes: 0,
      shakeUsed: false,
      resetNonce: st.resetNonce + 1,
    }))
  },
  setProgress: (progress) => set({ progress }),
  setMachine: (machine) => {
    storageSet(MACHINE_KEY, machine)
    set({ machine })
    // Not resetForVisit: its BOOT state remounts the canvas, and the old WebGL context's loss reads as a crash.
    get().restartGame()
  },

  setCameraDirection: (d) => set({ cameraDirection: d }),

  startGrab: () => {
    const { status, overlay } = get()
    if (overlay !== 'none') return false
    if (status !== 'READY' && status !== 'MOVING') return false
    if (refs.destination) {
      refs.dropOnArrival = true
      return false
    }
    clearMovementInput()
    resetRoundRefs()
    refs.grabPhase = 'descend'
    refs.phaseStart = performance.now()
    refs.roundStartedAt = performance.now()
    set({ status: 'GRABBING' })
    return true
  },

  finishRound: (result, timeMs, bounced, slipped, slipReason, wonToyId) => {
    const { stats, attempts, successes, toys, progress } = get()
    refs.superGrip = false
    const record: RoundRecord = { result, timeMs, at: Date.now() }
    const nextStats: Stats = {
      attempts: stats.attempts + 1,
      successes: stats.successes + (result === 'success' ? 1 : 0),
      fastestTime:
        result === 'success'
          ? stats.fastestTime == null
            ? timeMs
            : Math.min(stats.fastestTime, timeMs)
          : stats.fastestTime,
      recent: [record, ...stats.recent].slice(0, 10),
    }
    storageSet(STORAGE_KEYS.stats, nextStats)
    // Collection & stars shown straight away; the server's own count replaces them when it answers
    let nextProgress = progress
    const wonType = result === 'success' && wonToyId != null ? toys.find((t) => t.id === wonToyId)?.type : undefined
    if (wonType) {
      const def = TOY_TYPE_MAP[wonType]
      const collection = { ...progress.collection, [wonType]: (progress.collection[wonType] ?? 0) + 1 }
      nextProgress = { stars: progress.stars + def.stars, collection }
      bridge.current?.caught(wonType)
    }
    set({
      status: 'RESULT',
      resultInfo: {
        result, timeMs, bounced, slipped, slipReason, wonType,
        earnedStars: nextProgress.stars - progress.stars,
      },
      attempts: attempts + 1,
      successes: successes + (result === 'success' ? 1 : 0),
      stats: nextStats,
      progress: nextProgress,
    })
  },

  setToyStatus: (id, status) =>
    set((st) => ({ toys: st.toys.map((t) => (t.id === id ? { ...t, status } : t)) })),

  playAgain: () => {
    const { toys } = get()
    const remaining = toys.filter((t) => t.status === 'inBox').length
    if (remaining === 0) {
      set({ resultInfo: null, status: 'COMPLETED' })
      return
    }
    set({ resultInfo: null, status: 'UNPAID' })
    get().insertCoin()
  },

  /** Close the result modal without paying: enter the unpaid state; pressing 'Insert' resumes play */
  closeResult: () => set({ resultInfo: null, status: 'UNPAID' }),

  restartGame: () => {
    const { settings } = get()
    clearMovementInput()
    resetRoundRefs()
    set((st) => ({
      status: 'RESETTING',
      overlay: 'none',
      resultInfo: null,
      toys: buildToys(settings.difficulty, get().machine),
      attempts: 0,
      successes: 0,
      shakeUsed: false,
      resetNonce: st.resetNonce + 1,
    }))
  },

  shakeMachine: () => {
    const { shakeUsed, status, toys } = get()
    if (shakeUsed) return
    if (status !== 'READY' && status !== 'MOVING' && status !== 'UNPAID') return
    refs.shakeAt = performance.now()
    for (const toy of toys) {
      if (toy.status !== 'inBox') continue
      const body = toyBodies.get(toy.id)
      if (!body) continue
      body.wakeUp()
      body.applyImpulse(
        {
          x: (gameRandom.next() - 0.5) * 0.02,
          y: gameRandom.next() * 0.025,
          z: (gameRandom.next() - 0.5) * 0.02,
        },
        true,
      )
    }
    set({ shakeUsed: true })
  },

  /** Instant on-screen callout at the moment the toy slips */
  flashSlip: (reason) => set({ slipFlash: { reason, at: Date.now() } }),
  clearSlipFlash: () => set({ slipFlash: null }),

  /** Joystick touched without a coin: remind the player to insert one (throttled to 1.5s) */
  askCoin: () => {
    const now = Date.now()
    if (now - get().coinHint > 1500) set({ coinHint: now })
  },

  finishReset: () => {
    if (get().status === 'RESETTING') set({ status: 'UNPAID' })
  },

  pause: () => {
    const { status } = get()
    if (status !== 'READY' && status !== 'MOVING') return
    clearMovementInput()
    set({ status: 'PAUSED', statusBeforePause: status })
  },

  resume: () => {
    if (get().status === 'PAUSED') set({ status: 'READY', overlay: 'none' })
  },

  openOverlay: (o) => {
    clearMovementInput()
    set({ overlay: o })
  },
  closeOverlay: () => set({ overlay: 'none' }),

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch }
    storageSet(STORAGE_KEYS.settings, next)
    set({ settings: next })
  },

  clearStats: () => {
    storageRemove(STORAGE_KEYS.stats)
    set({ stats: defaultStats, overlay: 'none' })
  },

  fatalError: (msg) => {
    clearMovementInput()
    set({ status: 'ERROR', errorMessage: msg })
  },

  retryFromError: () =>
    set((st) => ({ status: 'LOADING', errorMessage: null, resetNonce: st.resetNonce + 1 })),
}))

export function remainingToys(toys: ToyMeta[]): number {
  return toys.filter((t) => t.status === 'inBox').length
}

// Expose the store for automated tests/debugging (dev only)
if (import.meta.env.DEV) {
  ;(window as unknown as { __gameStore?: typeof useGameStore }).__gameStore = useGameStore
}
