/**
 * Game — the shell that binds simulation, scene and race state together.
 *
 * The simulation is the same pure code the unit tests exercise: `stepRunner` against a
 * `WorldSnapshot` built from the course. Rendering only ever reads simulation state.
 * The race lifecycle (solo/party starts, restarts, phase reactions) lives in
 * `race-director.ts`; this class is construction, wiring, the fixed-step pump
 * and rendering.
 */

import { RUNNER_COLORS, SUNRISE_SCRAMBLE } from "../shared/course"
import { createWorldSnapshot } from "../shared/world"
import { AudioKit } from "./audio"
import { createOrbit, updateOrbit } from "./camera-math"
import { CameraRig } from "./camera-rig"
import { CourseView } from "./course-view"
import { runCrowdPass } from "./crowd-pass"
import { installDebugApi } from "./debug-api"
import { Effects } from "./effects"
import { FrameLoop } from "./frame-loop"
import { InputSource } from "./input"
import { LocalRunner } from "./local-runner"
import { NpcPack } from "./npc-pack"
import { RaceClock } from "./race-clock"
import { RaceDirector } from "./race-director"
import type { FeedbackPorts } from "./race-feedback"
import { applyEvents } from "./race-feedback"
import { localFinisherId, placementLabel, rankFinishers, recordBest, recordFinish } from "./race-results"
import type { SceneKit } from "./scene-kit"
import { createSceneKit } from "./scene-kit"
import * as THREE from "three"
import { askHub, inHub, onHub, readKey, saveKey, sendHub, takeTurn, turnsAllowed, turnsLeft } from "./hub"
import { attachTouch } from "./touch"
import { Ui } from "./ui"

/** School Games Hub maths moments (docs/WOBBLE-PLAN.md): what a right answer wins. */
const TURBO_SEC = 5
const TURBO_BOOST = 1.35
const SHIELD_SEC = 10
const TIME_BONUS_MS = 3000
/** Colours the pupil starts with; the rest need one right answer each (shared/wobble/config.ts COLOURS_TO_UNLOCK). */
const FREE_COLOURS = [0, 1]

/** The Time bonus opens by itself after a race at most this often (James, 23 Dec 2026). */
const AUTO_OFFER_GAP_MS = 120_000

export class Game {
  private readonly ui: Ui
  private readonly kit: SceneKit
  private readonly camera: CameraRig
  private readonly effects = new Effects()
  private readonly audio = new AudioKit()
  private readonly input = new InputSource()
  private readonly course = SUNRISE_SCRAMBLE
  private readonly courseView: CourseView
  private readonly npcs: NpcPack
  private readonly clock = new RaceClock()
  private readonly runner: LocalRunner
  private readonly director: RaceDirector
  private readonly loop: FrameLoop
  private readonly reducedMotion: boolean

  private orbit = createOrbit(SUNRISE_SCRAMBLE.spawnYaw)

  constructor(root: HTMLElement) {
    this.reducedMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
    this.ui = new Ui(root, {
      onPlaySolo: (colorIndex) => {
        if (!takeTurn()) return this.paintTurns() // today's races are used up
        saveKey("colour", String(colorIndex))
        this.director.startSolo(colorIndex)
        this.paintTurns()
      },
      onUnlockColor: (colorIndex) => this.unlockColor(colorIndex),
      onRestart: () => {
        if (!takeTurn()) return this.backToMenu() // today's races are used up
        this.director.restart()
        this.paintTurns()
      },
      onBackToMenu: () => this.backToMenu(),
      onToggleSound: (muted) => {
        this.audio.setMuted(muted)
        sendHub({ type: "sound", on: !muted })
      },
      onHub: () => sendHub({ type: "home" }),
      onGoals: () => sendHub({ type: "goals" }),
      onTurbo: () => void this.moment("turbo"),
      onShield: () => void this.moment("shield"),
      onBonus: () => void this.moment("bonus"),
      onBonusSkip: () => {
        this.bonusUsed = true
        this.ui.hideBonus()
      },
    })

    this.kit = createSceneKit(this.ui.canvas)
    this.camera = new CameraRig(this.kit.camera)
    this.courseView = new CourseView(this.course)
    this.npcs = new NpcPack(this.kit.scene, this.course)
    this.runner = new LocalRunner(this.kit.scene, this.course, RUNNER_COLORS[0] ?? "#FF7A5C")
    this.director = new RaceDirector({
      ui: this.ui,
      audio: this.audio,
      clock: this.clock,
      camera: this.camera,
      runner: this.runner,
      npcs: this.npcs,
      course: this.course,
      onRunnersReset: () => {
        this.orbit = createOrbit(this.course.spawnYaw)
      },
      onRaceStart: () => this.raceStarted(),
    })
    this.kit.scene.add(this.courseView.group, this.effects.group, this.bubble)

    // School Games Hub: the pupil's colours and best time, the hub's pause and sound, touch controls.
    this.loadColours()
    this.ui.setBest(this.bestMs())
    onHub({
      turns: () => this.paintTurns(),
      pause: (on) => {
        this.paused = on
        if (on) this.input.release()
      },
      sound: (on) => {
        this.audio.setMuted(!on)
        this.ui.setSound(on)
      },
    })
    this.detachTouch = attachTouch(root, this.input)

    globalThis.addEventListener("resize", () => this.kit.resize())
    this.input.attach(this.ui.canvas)
    this.ui.show("start")
    this.camera.snapTo(this.course.spawn, this.course.spawnYaw)
    // For our own play-testing only (?debug): anyone could turn its autopilot on and win.
    if (/[?&]debug\b/.test(location.search)) installDebugApi({
      state: () => ({
        phase: this.clock.phase,
        raceMs: this.clock.raceMs,
        worldTimeSec: this.clock.worldTimeSec,
        checkpoint: this.runner.sim.checkpoint,
        position: { ...this.runner.sim.position },
        npcs: this.npcs.size,
        npcProgress: this.npcs.progress(),
      }),
      autopilot: (enabled) => this.runner.setAutopilot(enabled),
    })

    this.loop = new FrameLoop(
      (dt) => this.stepSimulation(dt),
      (dt, nowMs) => this.render(dt, nowMs),
    )
    this.loop.start()
    sendHub({ type: "ready" })
  }

  // ---------------------------------------------------------------- School Games Hub

  private paused = false
  private turboOffered = false
  private turboPending = false
  private turboLeft = 0
  private shieldOffered = false
  private shieldLeft = 0
  private bonusUsed = false
  private offeredAt = -Infinity
  private finishes = 0
  private asking = false
  private finishMs = 0
  private unlocked = new Set<number>(FREE_COLOURS)
  private readonly detachTouch: () => void
  /** A see-through bubble round the wobbler while the Bounce shield is on. */
  private readonly bubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 24, 16),
    new THREE.MeshBasicMaterial({ color: "#7fe3ff", transparent: true, opacity: 0.28, depthWrite: false }),
  )

  private loadColours(): void {
    try {
      const kept: unknown = JSON.parse(readKey("colours") ?? "[]")
      if (Array.isArray(kept)) for (const n of kept) if (Number.isInteger(n) && n >= 0 && n < 8) this.unlocked.add(n)
    } catch {
      // A broken save: just the free colours.
    }
    this.ui.setColors(this.unlocked, Number(readKey("colour") ?? 0))
  }

  private async unlockColor(index: number): Promise<boolean> {
    if (this.asking) return false
    this.asking = true
    const right = await askHub("colour")
    this.asking = false
    if (!right) return false
    this.unlocked.add(index)
    saveKey("colours", JSON.stringify([...this.unlocked].sort((a, b) => a - b)))
    this.ui.setColors(this.unlocked, index)
    saveKey("colour", String(index))
    this.audio.play("checkpoint")
    return true
  }

  /** The races-left line on the start screen; Race! waits for tomorrow when none are left. */
  private paintTurns(): void {
    const n = turnsAllowed()
    const left = turnsLeft()
    this.ui.setTurns(n === null ? null : left === 0 ? `🌙 That's ${n} races today! Come back tomorrow for more.` : `Races today: ${left} of ${n} left`, left === 0)
  }

  private bestMs(): number | null {
    const n = Number.parseInt(readKey("best") ?? "", 10)
    return Number.isNaN(n) ? null : n
  }

  private raceStarted(): void {
    this.finishes += 1
    this.turboOffered = !inHub()
    this.turboPending = false
    this.turboLeft = 0
    this.shieldOffered = !inHub()
    this.shieldLeft = 0
    this.bonusUsed = !inHub()
    this.bubble.visible = false
    sendHub({ type: "phase", playing: true })
  }

  private backToMenu(): void {
    this.director.backToMenu()
    this.ui.setBest(this.bestMs())
    this.ui.setMoments(false, false)
    this.paintTurns()
    sendHub({ type: "phase", playing: false })
  }

  /** A maths moment: the hub asks a question (the game waits) and says whether it was right. */
  private async moment(kind: "turbo" | "shield" | "bonus"): Promise<void> {
    if (this.asking) return
    if (kind === "turbo") this.turboOffered = true
    if (kind === "shield") this.shieldOffered = true
    if (kind === "bonus") {
      this.bonusUsed = true
      this.ui.hideBonus()
    }
    this.ui.setMoments(false, false)
    this.asking = true
    const race = this.finishes
    const right = await askHub(kind)
    this.asking = false
    if (kind === "bonus" && (race !== this.finishes || this.clock.phase !== "finished")) return
    if (right === null && kind === "bonus") {
      // "Not now": the button stays on the card.
      this.bonusUsed = false
      this.ui.showBonus()
    }
    if (!right) return
    this.audio.play("checkpoint")
    if (kind === "turbo") {
      if (this.clock.phase === "racing") this.turboLeft = TURBO_SEC
      else this.turboPending = true
    } else if (kind === "shield") {
      this.shieldLeft = SHIELD_SEC
    } else {
      this.finishMs = Math.max(0, this.finishMs - TIME_BONUS_MS)
      this.showFinishScreen()
    }
  }

  /** Which moment buttons show, and the powers line, once a step. */
  private updateMoments(dt: number): void {
    const phase = this.clock.phase
    if (phase === "racing") {
      this.turboLeft = Math.max(0, this.turboLeft - dt)
      this.shieldLeft = Math.max(0, this.shieldLeft - dt)
    }
    this.ui.setMoments(
      !this.asking && phase === "countdown" && !this.turboOffered,
      !this.asking && phase === "racing" && !this.shieldOffered,
    )
    const powers = [
      this.turboLeft > 0 || (this.turboPending && phase === "countdown") ? `⚡ Turbo${this.turboLeft > 0 ? ` ${Math.ceil(this.turboLeft)}` : " ready"}` : "",
      this.shieldLeft > 0 ? `🛡️ Shield ${Math.ceil(this.shieldLeft)}` : "",
    ].filter(Boolean).join("   ")
    this.ui.setPowers(phase === "racing" || phase === "countdown" ? powers : "")
    this.bubble.visible = this.shieldLeft > 0 && phase === "racing"
  }

  private get ports(): FeedbackPorts {
    return {
      effects: this.effects,
      audio: this.audio,
      ui: this.ui,
      camera: this.camera,
      runnerColor:
        RUNNER_COLORS[this.director.currentColorIndex % RUNNER_COLORS.length] ?? "#FF7A5C",
      checkpointTotal: this.course.checkpoints.length - 1,
    }
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return
    // Advance the clock first: it owns the world time every obstacle and NPC is
    // sampled at, so the snapshot below must be taken after the step.
    const tick = this.clock.tick(dt, true)
    const world = createWorldSnapshot(this.course, this.clock.worldTimeSec)
    if (this.clock.phase === "countdown" || tick.started) this.ui.setCountdown(tick.label)
    if (tick.started && this.turboPending) {
      this.turboPending = false
      this.turboLeft = TURBO_SEC
    }
    if (tick.started) {
      this.audio.play("go")
      globalThis.setTimeout(() => this.ui.setCountdown(null), 450)
    }
    if (this.clock.phase === "racing") this.ui.setTimer(this.clock.raceMs)

    const locked = this.clock.locked
    const sampled = this.input.sample(this.orbit.yaw, locked)
    const manual = { ...sampled, boost: this.turboLeft > 0 ? TURBO_BOOST : 1, shield: this.shieldLeft > 0 }
    if (!locked || this.runner.autopilotActive) {
      const events = this.runner.step(world, this.clock.worldTimeSec, dt, manual)
      if (applyEvents(events, this.ports, true).finished && this.clock.phase === "racing")
        this.finishRace()
    }

    if (this.input.consumeRespawn() && this.clock.phase === "racing") {
      this.runner.respawn()
      this.effects.respawn(this.runner.sim.position)
      this.audio.play("respawn")
    }

    this.npcs.step(
      { world, timeSec: this.clock.worldTimeSec, dt, locked, raceMs: this.clock.raceMs },
      (npcEvents) => {
        applyEvents(npcEvents, this.ports, false)
      },
    )

    runCrowdPass(this.runner.sim, this.npcs, this.ports)
    this.updateMoments(dt)
  }

  private finishRace(): void {
    this.clock.finish()
    this.effects.finish(this.runner.sim.position)
    this.audio.play("finish")
    this.audio.stopMusic()
    this.finishMs = Math.round(this.clock.raceMs)
    this.turboLeft = 0
    this.shieldLeft = 0
    this.updateMoments(0)
    sendHub({ type: "phase", playing: false })
    const won = this.npcs.finishers(1).every((row) => row.timeMs === null || row.timeMs > this.finishMs)
    recordFinish(won, globalThis.localStorage)
    this.showFinishScreen()
    this.offerByItself()
  }

  /** The Time bonus question opens by itself, at most one every AUTO_OFFER_GAP_MS. */
  private offerByItself(): void {
    const race = this.finishes
    window.setTimeout(() => {
      if (race !== this.finishes || this.clock.phase !== "finished" || this.asking || this.bonusUsed || document.hidden) return
      if (!this.ui.bonusWaiting() || Date.now() - this.offeredAt < AUTO_OFFER_GAP_MS) return
      this.offeredAt = Date.now()
      void this.moment("bonus")
    }, 1000)
  }

  private showFinishScreen(): void {
    const best = recordBest(this.finishMs, globalThis.localStorage)
    const results = rankFinishers([
      { id: localFinisherId(0), name: this.director.playerName, timeMs: this.finishMs },
      ...this.npcs.finishers(1),
    ])
    this.ui.showFinish(this.finishMs, best.note, results, !this.bonusUsed)
  }

  private render(dt: number, _nowMs: number): void {
    this.courseView.update(this.clock.worldTimeSec, this.reducedMotion)
    this.runner.render(dt)
    this.npcs.render(dt)
    this.effects.update(dt)

    const sim = this.runner.sim
    this.orbit = updateOrbit(this.orbit, this.input.takeOrbitDelta(), sim.velocity, dt)
    this.bubble.position.set(sim.position.x, sim.position.y + 0.55, sim.position.z)
    this.camera.update(sim.position, sim.velocity, this.orbit, dt, this.reducedMotion)
    this.kit.sun.position.set(sim.position.x + 28, 46, sim.position.z - 18)
    this.kit.sun.target.position.set(sim.position.x, 0, sim.position.z)
    this.kit.sun.target.updateMatrixWorld()

    if (this.clock.phase === "racing") {
      this.ui.setPlace(
        placementLabel(sim.position.z, this.npcs.progress()),
      )
    }
    this.kit.render()
  }

  dispose(): void {
    this.loop.stop()
    this.input.detach(this.ui.canvas)
    this.detachTouch()
    this.audio.dispose()
    this.effects.dispose()
    this.runner.dispose()
    this.npcs.dispose()
    this.courseView.dispose()
    this.kit.dispose()
  }
}
