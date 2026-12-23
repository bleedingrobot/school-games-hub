/**
 * DOM overlay: every screen in DESIGN.md section 8.
 * The renderer owns the canvas; this owns everything drawn on top of it.
 *
 * School Games Hub: no name box, room code or lobby (the online mode is gone); the start screen has the
 * colour row with locked colours, Hub and Goals buttons; the HUD has the Turbo start and Bounce shield
 * buttons and the touch controls; the finish card has the Time bonus offer.
 */

import { RUNNER_COLORS } from "../shared/course"
import type { RaceResult } from "./race-results"
import type { Screen } from "./ui-template"
import { escapeHtml, formatTime, query, SCREENS, TEMPLATE } from "./ui-template"

export { formatTime, MissingElementError } from "./ui-template"

export type UiHandlers = {
  onPlaySolo(colorIndex: number): void
  /** A locked colour was tapped; resolves true if it is now unlocked. */
  onUnlockColor(colorIndex: number): Promise<boolean>
  onRestart(): void
  onBackToMenu(): void
  onToggleSound(muted: boolean): void
  onHub(): void
  onGoals(): void
  onTurbo(): void
  onShield(): void
  onBonus(): void
  onBonusSkip(): void
}

export class Ui {
  readonly canvas: HTMLCanvasElement
  private readonly root: HTMLElement
  private readonly handlers: UiHandlers
  private colorIndex = 0
  private unlocked: ReadonlySet<number> = new Set([0, 1])
  private hintTimer: ReturnType<typeof globalThis.setTimeout> | null = null

  constructor(root: HTMLElement, handlers: UiHandlers) {
    this.root = root
    this.handlers = handlers
    root.innerHTML = TEMPLATE
    this.canvas = query<HTMLCanvasElement>(root, "#stage")
    this.buildColorRow()
    this.wire()
  }

  get selectedColor(): number {
    return this.colorIndex
  }

  /** Which colours the pupil has; the chosen one is kept if it is still theirs. */
  setColors(unlocked: ReadonlySet<number>, chosen: number): void {
    this.unlocked = unlocked
    this.colorIndex = unlocked.has(chosen) ? chosen : 0
    this.paintColorRow()
  }

  private buildColorRow(): void {
    const row = query<HTMLDivElement>(this.root, "#color-row")
    RUNNER_COLORS.forEach((color, index) => {
      const swatch = document.createElement("button")
      swatch.type = "button"
      swatch.className = "swatch"
      swatch.dataset.index = String(index)
      swatch.style.setProperty("--swatch", color)
      swatch.addEventListener("click", () => void this.pick(index))
      row.append(swatch)
    })
    this.paintColorRow()
  }

  private async pick(index: number): Promise<void> {
    if (!this.unlocked.has(index)) {
      const won = await this.handlers.onUnlockColor(index)
      if (!won) return
    }
    this.colorIndex = index
    this.paintColorRow()
  }

  private paintColorRow(): void {
    for (const swatch of this.root.querySelectorAll<HTMLButtonElement>(".swatch")) {
      const index = Number(swatch.dataset.index)
      const locked = !this.unlocked.has(index)
      swatch.classList.toggle("swatch--locked", locked)
      swatch.setAttribute("aria-pressed", String(index === this.colorIndex))
      swatch.setAttribute("aria-label", locked ? `Colour ${index + 1}, locked: answer a maths question to unlock` : `Colour ${index + 1}`)
      swatch.textContent = locked ? "🔒" : ""
    }
  }

  private wire(): void {
    const click = (selector: string, run: () => void): void =>
      query<HTMLButtonElement>(this.root, selector).addEventListener("click", run)
    click("#play-solo", () => this.handlers.onPlaySolo(this.colorIndex))
    click("#restart-btn", () => this.handlers.onRestart())
    click("#menu-btn", () => this.handlers.onBackToMenu())
    click("#menu-hud", () => this.handlers.onBackToMenu())
    click("#error-reload", () => globalThis.location.reload())
    click("#hub-btn", () => this.handlers.onHub())
    click("#goals-btn", () => this.handlers.onGoals())
    click("#turbo-btn", () => this.handlers.onTurbo())
    click("#shield-btn", () => this.handlers.onShield())
    click("#bonus-btn", () => this.handlers.onBonus())
    click("#bonus-skip", () => this.handlers.onBonusSkip())
    click("#sound-toggle", () => {
      const sound = query<HTMLButtonElement>(this.root, "#sound-toggle")
      const muted = sound.getAttribute("aria-pressed") !== "true"
      this.setSound(!muted)
      this.handlers.onToggleSound(muted)
    })
  }

  setSound(on: boolean): void {
    const sound = query<HTMLButtonElement>(this.root, "#sound-toggle")
    sound.setAttribute("aria-pressed", String(!on))
    sound.textContent = on ? "Sound on" : "Sound off"
  }

  show(screen: Screen): void {
    for (const name of SCREENS) {
      const section = query<HTMLElement>(this.root, `[data-screen="${name}"]`)
      section.hidden = name !== screen
    }
    if (screen === "hud") this.resetControlsHint()
  }

  /** The HUD and the countdown overlay live together; the countdown can be shown over it. */
  private resetControlsHint(): void {
    const hint = query<HTMLElement>(this.root, "#controls-hint")
    hint.classList.remove("controls-hint--faded")
    if (this.hintTimer !== null) globalThis.clearTimeout(this.hintTimer)
    this.hintTimer = globalThis.setTimeout(() => hint.classList.add("controls-hint--faded"), 6000)
  }

  /** The races-left line (null = no limit, no line); when none are left, the race buttons wait for tomorrow. */
  setTurns(text: string | null, done: boolean): void {
    const line = query<HTMLElement>(this.root, "#turns-line")
    line.textContent = text ?? ""
    line.classList.toggle("is-done", done)
    query<HTMLButtonElement>(this.root, "#play-solo").disabled = done
    query<HTMLButtonElement>(this.root, "#restart-btn").disabled = done
  }

  setBest(ms: number | null): void {
    const medal = ms === null ? null : medalFor(ms)
    query<HTMLElement>(this.root, "#best-line").textContent =
      ms === null ? "" : `Your best time: ${formatTime(ms)}${medal ? ` ${medal.emoji}` : ""}`
  }

  setTimer(milliseconds: number): void {
    query<HTMLElement>(this.root, "#timer").textContent = formatTime(milliseconds)
  }

  setCheckpoints(current: number, total: number): void {
    const pips = query<HTMLElement>(this.root, "#pips")
    if (pips.childElementCount !== total) {
      pips.replaceChildren()
      for (let index = 0; index < total; index += 1) {
        const pip = document.createElement("span")
        pip.className = "pip"
        pips.append(pip)
      }
    }
    pips.querySelectorAll(".pip").forEach((pip, index) => {
      pip.classList.toggle("pip--on", index < current)
    })
  }

  setPlace(text: string): void {
    query<HTMLElement>(this.root, "#place").textContent = text
  }

  /** Shows or hides the Turbo start and Bounce shield buttons. */
  setMoments(turbo: boolean, shield: boolean): void {
    query<HTMLElement>(this.root, "#turbo-btn").hidden = !turbo
    query<HTMLElement>(this.root, "#shield-btn").hidden = !shield
  }

  /** The powers that are on, with seconds left ("⚡ Turbo 4"). */
  setPowers(text: string): void {
    const el = query<HTMLElement>(this.root, "#powers")
    if (el.textContent !== text) el.textContent = text
  }

  setCountdown(value: string | null): void {
    const element = query<HTMLElement>(this.root, "#countdown")
    if (value === null) {
      element.hidden = true
      return
    }
    element.hidden = false
    if (element.textContent === value) return
    element.textContent = value
    element.classList.remove("countdown--pop")
    void element.offsetWidth
    element.classList.add("countdown--pop")
    this.announce(value)
  }

  showFinish(timeMs: number, note: string, results: readonly RaceResult[], bonus: boolean): void {
    query<HTMLElement>(this.root, "#finish-time").textContent = formatTime(timeMs)
    query<HTMLElement>(this.root, "#finish-note").textContent = note
    query<HTMLElement>(this.root, "#bonus-offer").hidden = !bonus
    const medal = medalFor(timeMs)
    const next = MEDALS.slice().reverse().find((m) => timeMs > m.underMs)
    query<HTMLElement>(this.root, "#medal").textContent = medal
      ? `${medal.emoji} ${medal.name} medal!${medal.name === "Gold" ? "" : ` ${next ? `${next.name} is under ${next.underMs / 1000} s.` : ""}`}`
      : `Finish under ${MEDALS[2].underMs / 1000} s for a bronze medal.`
    const list = query<HTMLElement>(this.root, "#results")
    list.replaceChildren()
    for (const result of results) {
      const item = document.createElement("li")
      item.className = `results__row${result.name === "You" ? " results__row--you" : ""}`
      item.innerHTML = `<span class="results__place">${result.place}</span><span class="results__name">${escapeHtml(result.name)}</span><span class="results__time">${result.timeMs === null ? "—" : formatTime(result.timeMs)}</span>`
      list.append(item)
    }
    const you = results.find((r) => r.name === "You")
    query<HTMLElement>(this.root, "#finish-title").textContent =
      you?.place === 1 ? "You won!" : you ? `Finished ${ordinal(you.place)}!` : "Finished!"
    this.show("finish")
    list.querySelector(".results__row--you")?.scrollIntoView({ block: "nearest" })
    this.announce(`Finished in ${formatTime(timeMs)}`)
  }

  /** True while the finish card shows the Time bonus button. */
  bonusWaiting(): boolean {
    return !query<HTMLElement>(this.root, '[data-screen="finish"]').hidden && !query<HTMLElement>(this.root, "#bonus-offer").hidden
  }

  showBonus(): void {
    query<HTMLElement>(this.root, "#bonus-offer").hidden = false
  }

  hideBonus(): void {
    query<HTMLElement>(this.root, "#bonus-offer").hidden = true
  }

  showError(message: string): void {
    query<HTMLElement>(this.root, "#error-message").textContent = message
    this.show("error")
  }

  announce(message: string): void {
    query<HTMLElement>(this.root, "#live").textContent = message
  }
}

/** School Games Hub: medal times for the Sunrise Scramble (the AI's best line runs it in about 21 s). */
export const MEDALS = [
  { name: "Gold", emoji: "🥇", underMs: 25_000 },
  { name: "Silver", emoji: "🥈", underMs: 32_000 },
  { name: "Bronze", emoji: "🥉", underMs: 45_000 },
] as const

export const medalFor = (ms: number): (typeof MEDALS)[number] | null => MEDALS.find((m) => ms <= m.underMs) ?? null

const ordinal = (n: number): string => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`
