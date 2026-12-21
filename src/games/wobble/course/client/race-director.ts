/**
 * RaceDirector — owns the race lifecycle: starting a run against the AI racers,
 * returning to the menu and restarting. Holds the local player's chosen colour.
 * (School Games Hub: the online party mode is gone, so every race is solo.)
 */

import { RACE } from "../shared/constants"
import { RUNNER_COLORS } from "../shared/course"
import type { CourseDefinition } from "../shared/types"
import { asCheckpointIndex } from "../shared/types"
import type { AudioKit } from "./audio"
import type { CameraRig } from "./camera-rig"
import type { LocalRunner } from "./local-runner"
import type { NpcPack } from "./npc-pack"
import type { RaceClock } from "./race-clock"
import type { Ui } from "./ui"

const SOLO_NPC_COUNT = 4

export type RaceDirectorPorts = {
  readonly ui: Ui
  readonly audio: AudioKit
  readonly clock: RaceClock
  readonly camera: CameraRig
  readonly runner: LocalRunner
  readonly npcs: NpcPack
  readonly course: CourseDefinition
  /** Lets the owner re-aim camera state whenever the runners reset. */
  readonly onRunnersReset: () => void
  /** A new race is about to count down. */
  readonly onRaceStart: () => void
}

export class RaceDirector {
  private readonly selfName = "You"
  private colorIndex = 0

  constructor(private readonly ports: RaceDirectorPorts) {}

  get playerName(): string {
    return this.selfName
  }

  get currentColorIndex(): number {
    return this.colorIndex
  }

  startSolo(colorIndex: number): void {
    const { audio } = this.ports
    audio.unlock()
    audio.play("click")
    this.applyColor(colorIndex)
    this.restart()
  }

  backToMenu(): void {
    const { clock, audio, ui } = this.ports
    clock.idle()
    audio.stopMusic()
    this.resetRunners()
    ui.show("start")
  }

  restart(): void {
    this.ports.npcs.spawn(Math.floor(Math.random() * 1_000_000), SOLO_NPC_COUNT)
    this.beginRace()
  }

  private beginRace(): void {
    const { clock, ui, camera, audio, course } = this.ports
    this.resetRunners()
    clock.beginCountdown(RACE.countdownSec)
    ui.show("hud")
    ui.setTimer(0)
    ui.setCheckpoints(0, course.checkpoints.length - 1)
    ui.setPlace("")
    camera.snapTo(course.spawn, course.spawnYaw)
    audio.startMusic()
    this.ports.onRaceStart()
  }

  private resetRunners(): void {
    const { runner, npcs, course } = this.ports
    const start = course.checkpoints[0]?.index ?? asCheckpointIndex(0)
    runner.reset(start)
    npcs.reset(start)
    this.ports.onRunnersReset()
  }

  private applyColor(colorIndex: number): void {
    this.colorIndex = colorIndex
    this.ports.runner.setColor(RUNNER_COLORS[colorIndex % RUNNER_COLORS.length] ?? "#FF7A5C")
  }
}
