/** The overlay markup and the small pure helpers the UI renders with. */

export const SCREENS = ["start", "hud", "finish", "error"] as const
export type Screen = (typeof SCREENS)[number]

export class MissingElementError extends Error {
  constructor(selector: string) {
    super(`Required UI element is missing: ${selector}`)
    this.name = "MissingElementError"
  }
}

export function query<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector)
  if (element === null) throw new MissingElementError(selector)
  return element
}

/** Stopwatch format used across the HUD and the results table. */
export const formatTime = (milliseconds: number): string => {
  const clamped = Math.max(0, milliseconds)
  const minutes = Math.floor(clamped / 60000)
  const seconds = Math.floor((clamped % 60000) / 1000)
  const millis = Math.floor(clamped % 1000)
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`
}

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;"
      case "<":
        return "&lt;"
      case ">":
        return "&gt;"
      case '"':
        return "&quot;"
      default:
        return "&#39;"
    }
  })

export const TEMPLATE = /* html */ `
<canvas id="stage" aria-label="Wobble Rush 3D game view"></canvas>

<section class="screen screen--start" data-screen="start">
  <div class="panel panel--start">
    <h1 class="logo"><span class="logo__wobble">Wobble</span><span class="logo__rush">Rush</span><span class="logo__three">3D</span></h1>
    <p class="tagline">Bounce, dive and wobble your way to the finish gate.</p>
    <p class="best" id="best-line"></p>
    <p class="best turns" id="turns-line"></p>
    <fieldset class="colors">
      <legend class="field__label">Your wobbler</legend>
      <div id="color-row" class="colors__row"></div>
      <p class="colors__note">New colours need one maths answer each.</p>
    </fieldset>
    <div class="actions">
      <button id="play-solo" class="btn btn--primary btn--big" type="button">Race!</button>
    </div>
    <div class="actions actions--small">
      <button id="hub-btn" class="btn btn--ghost" type="button"><span aria-hidden="true">⌂</span> Hub</button>
      <button id="goals-btn" class="btn btn--ghost" type="button"><span aria-hidden="true">🏆</span> Goals</button>
      <button id="sound-toggle" class="btn btn--ghost sound" type="button" aria-pressed="false">Sound on</button>
    </div>
    <p class="hint hint--keys"><kbd>WASD</kbd> move · <kbd>Space</kbd> jump · <kbd>Shift</kbd> dive · <kbd>R</kbd> back to checkpoint · drag to look around</p>
    <p class="credit">Based on Wobble Rush 3D by YeonGyu Kim, MIT licence.</p>
  </div>
</section>

<section class="screen screen--hud" data-screen="hud" hidden>
  <div class="hud">
    <button id="menu-hud" class="hud__menu" type="button" aria-label="Back to the menu">✕</button>
    <div class="hud__timer" id="timer">00:00.000</div>
    <div class="hud__pips" id="pips" aria-label="checkpoints"></div>
    <div class="hud__place" id="place"></div>
  </div>
  <div class="powers" id="powers"></div>
  <div class="moments">
    <button id="turbo-btn" class="moment moment--gold" type="button" hidden>⚡ Turbo start!</button>
    <button id="shield-btn" class="moment moment--gold" type="button" hidden>🛡️ Bounce shield</button>
  </div>
  <div class="controls-hint" id="controls-hint"><kbd>WASD</kbd> move <kbd>Space</kbd> jump <kbd>Shift</kbd> dive <kbd>R</kbd> back to checkpoint</div>
  <div class="touch" id="touch" aria-hidden="true">
    <div class="stick" id="stick"><div class="stick__knob" id="stick-knob"></div></div>
    <div class="touch__btns">
      <button class="tbtn tbtn--back" id="t-respawn" type="button">↺</button>
      <button class="tbtn tbtn--dive" id="t-dive" type="button">Dive</button>
      <button class="tbtn tbtn--jump" id="t-jump" type="button">Jump</button>
    </div>
  </div>
  <div class="countdown" id="countdown" hidden></div>
</section>

<section class="screen screen--finish" data-screen="finish" hidden>
  <div class="panel panel--finish">
    <h2 class="panel__title" id="finish-title">Finished!</h2>
    <p class="finish-time" id="finish-time">00:00.000</p>
    <p class="medal" id="medal"></p>
    <p class="finish-note" id="finish-note"></p>
    <div class="bonus" id="bonus-offer" hidden>
      <button id="bonus-btn" class="bonus__btn" type="button">⏱️ Time bonus!<small>Answer right to take 3 seconds off</small></button>
      <button id="bonus-skip" class="bonus__skip" type="button">No thanks</button>
    </div>
    <ol id="results" class="results"></ol>
    <div class="actions">
      <button id="restart-btn" class="btn btn--primary" type="button">Race again</button>
      <button id="menu-btn" class="btn btn--ghost" type="button">Back to menu</button>
    </div>
  </div>
</section>

<section class="screen screen--error" data-screen="error" hidden>
  <div class="panel panel--error">
    <h2 class="panel__title">Something went wrong</h2>
    <p class="error-message" id="error-message"></p>
    <button id="error-reload" class="btn btn--primary" type="button">Reload</button>
  </div>
</section>

<div class="live" id="live" aria-live="polite"></div>
`
