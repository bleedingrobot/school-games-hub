/**
 * School Games Hub: touch controls for phones and iPads. A stick on the left (drag from anywhere in its
 * corner) moves the wobbler; Jump (hold for a full jump), Dive and back-to-checkpoint buttons sit on the right.
 * Dragging anywhere else on the game still turns the camera (input.ts). The controls show on touch screens
 * and as soon as anyone touches the game.
 */

import type { InputSource } from "./input"
import { query } from "./ui-template"

/** How far the knob can travel from the middle of the stick, as a share of the stick's width. */
const KNOB_TRAVEL = 0.38

export function attachTouch(root: HTMLElement, input: InputSource): () => void {
  const stick = query<HTMLElement>(root, "#stick")
  const knob = query<HTMLElement>(root, "#stick-knob")
  const jump = query<HTMLButtonElement>(root, "#t-jump")
  const dive = query<HTMLButtonElement>(root, "#t-dive")
  const back = query<HTMLButtonElement>(root, "#t-respawn")
  let stickPointer: number | null = null

  const showTouch = (): void => document.documentElement.classList.add("wr-touch")
  if (globalThis.matchMedia("(pointer: coarse)").matches) showTouch()
  const onAnyTouch = (): void => showTouch()
  globalThis.addEventListener("touchstart", onAnyTouch, { passive: true })

  const moveKnob = (event: PointerEvent): void => {
    const box = stick.getBoundingClientRect()
    const reach = box.width * KNOB_TRAVEL
    let dx = event.clientX - (box.left + box.width / 2)
    let dy = event.clientY - (box.top + box.height / 2)
    const length = Math.hypot(dx, dy)
    if (length > reach) {
      dx = (dx / length) * reach
      dy = (dy / length) * reach
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`
    // A small dead zone in the middle, then full speed by about 60% of the way out.
    const x = dx / reach
    const y = dy / reach
    const strength = Math.min(1, Math.max(0, (Math.hypot(x, y) - 0.1) / 0.5))
    const angle = Math.atan2(y, x)
    input.setStick(Math.cos(angle) * strength, Math.sin(angle) * strength)
  }
  const endStick = (event: PointerEvent): void => {
    if (event.pointerId !== stickPointer) return
    stickPointer = null
    knob.style.transform = ""
    input.setStick(0, 0)
  }
  stick.addEventListener("pointerdown", (event) => {
    event.preventDefault()
    stickPointer = event.pointerId
    stick.setPointerCapture(event.pointerId)
    moveKnob(event)
  })
  stick.addEventListener("pointermove", (event) => {
    if (event.pointerId === stickPointer) moveKnob(event)
  })
  stick.addEventListener("pointerup", endStick)
  stick.addEventListener("pointercancel", endStick)

  const hold = (button: HTMLButtonElement, down: () => void, up?: () => void): void => {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault()
      button.setPointerCapture(event.pointerId)
      button.classList.add("tbtn--down")
      down()
    })
    const release = (): void => {
      button.classList.remove("tbtn--down")
      up?.()
    }
    button.addEventListener("pointerup", release)
    button.addEventListener("pointercancel", release)
    button.addEventListener("contextmenu", (event) => event.preventDefault())
  }
  hold(jump, () => input.touchJump(true), () => input.touchJump(false))
  hold(dive, () => input.touchDive())
  hold(back, () => input.touchRespawn())

  return () => globalThis.removeEventListener("touchstart", onAnyTouch)
}
