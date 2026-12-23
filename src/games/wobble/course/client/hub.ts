/**
 * School Games Hub: how Wobble Rush talks to the hub page around it (src/games/wobble/WobbleGame.tsx), by postMessage
 * on the same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and
 * the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { wobble: 1, type: 'ready' }                    the game is up
 *                { wobble: 1, type: 'dirty' }                    its save (localStorage wobble.*) changed
 *                { wobble: 1, type: 'phase', playing }           a race is on (true) or a menu is up (false)
 *                { wobble: 1, type: 'ask', id, kind }            a maths moment the game waits on (turbo, shield, colour, bonus)
 *                { wobble: 1, type: 'home' } / { type: 'goals' } the start screen's Hub and Goals buttons
 *   hub -> game  { wobble: 1, type: 'turns', turns, today }      races allowed today (null = no limit) and today's NZ date
 *                { wobble: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { wobble: 1, type: 'pause', on }                a question or card is up: the game waits
 *                { wobble: 1, type: 'sound', on }                the hub's sound switch
 */

export type MomentKind = "turbo" | "shield" | "colour" | "bonus"

const HUB: Window | null = window.parent !== window ? window.parent : null
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = "wobble."

let nextId = 1
const waiting = new Map<number, (right: boolean | null) => void>()
const handlers: { pause?: (on: boolean) => void; sound?: (on: boolean) => void; turns?: () => void } = {}

export const inHub = (): boolean => HUB !== null

export function sendHub(message: Record<string, unknown>): void {
  if (HUB) HUB.postMessage({ wobble: 1, ...message }, location.origin)
}

/** Ask the hub for a maths moment; resolves true if it was answered right, null if closed with "Not now". Without a hub (the game on its own), false. */
export function askHub(kind: MomentKind): Promise<boolean | null> {
  if (!HUB) return Promise.resolve(false)
  const id = nextId++
  return new Promise((resolve) => {
    waiting.set(id, resolve)
    sendHub({ type: "ask", id, kind })
  })
}

export function onHub(h: { pause?: (on: boolean) => void; sound?: (on: boolean) => void; turns?: () => void }): void {
  Object.assign(handlers, h)
}

window.addEventListener("message", (event: MessageEvent) => {
  const m = event.data as { wobble?: number; type?: string; id?: number; right?: boolean; closed?: boolean; on?: boolean; turns?: unknown; today?: unknown } | null
  if (event.origin !== location.origin || event.source !== HUB || !m || m.wobble !== 1) return
  if (m.type === "answer" && typeof m.id === "number") {
    waiting.get(m.id)?.(m.closed ? null : m.right === true)
    waiting.delete(m.id)
  } else if (m.type === "turns") {
    allowed = typeof m.turns === "number" ? m.turns : null
    if (typeof m.today === "string") today = m.today
    handlers.turns?.()
  } else if (m.type === "pause") handlers.pause?.(m.on === true)
  else if (m.type === "sound") handlers.sound?.(m.on === true)
})

// Races a day (James, 21 Dec 2026): the hub says how many a pupil may start today and today's NZ date; the game counts the
// starts in its own save (wobble.day), so the count follows the pupil. null = no limit (Unlimited today, or no hub).
let allowed: number | null = null
let today = new Date().toISOString().slice(0, 10)
const DAY_KEY = "day"

function used(): number {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_PREFIX + DAY_KEY) ?? "null") as { date?: string; n?: number } | null
    return d && d.date === today && typeof d.n === "number" ? d.n : 0
  } catch {
    return 0
  }
}

/** Races allowed today, or null for no limit. */
export const turnsAllowed = (): number | null => allowed
/** Races left today (Infinity when there's no limit). */
export const turnsLeft = (): number => (allowed === null ? Infinity : Math.max(0, allowed - used()))
/** Uses one of today's races; false (and nothing used) when none are left. */
export function takeTurn(): boolean {
  if (turnsLeft() <= 0) return false
  if (allowed !== null) saveKey(DAY_KEY, JSON.stringify({ date: today, n: used() + 1 }))
  return true
}

/** Reads and writes the game's own keys, telling the hub (soon after) when they change. */
let dirtyTimer = 0
export function saveKey(key: string, value: string): void {
  try {
    localStorage.setItem(SAVE_PREFIX + key, value)
  } catch {
    // Private window: the game just won't remember.
  }
  window.clearTimeout(dirtyTimer)
  dirtyTimer = window.setTimeout(() => sendHub({ type: "dirty" }), 1200)
}

export function readKey(key: string): string | null {
  try {
    return localStorage.getItem(SAVE_PREFIX + key)
  } catch {
    return null
  }
}
