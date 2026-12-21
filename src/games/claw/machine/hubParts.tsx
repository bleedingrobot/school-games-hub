/**
 * What the hub screen (src/games/claw/ClawGame.tsx) puts inside the machine's own screens: the double-stars offer on the
 * result card, a Super grip button beside DROP, and what to do when the coins run out (a coin top-up question).
 */
import { createContext, useContext, type ReactNode } from 'react'

export interface HubParts {
  resultExtra?: ReactNode
  /** While the double-stars offer is up, the result card's own buttons wait (the offer has its own small skip). */
  holdResultButtons?: boolean
  startExtra?: ReactNode
  /** The hub's own ⌂ Hub, sound and How to play buttons, at the start of the machine's top-right row. */
  topButtons?: ReactNode
  outOfCoins: () => void
}

export const HubPartsContext = createContext<HubParts>({ outOfCoins: () => {} })

export const useHubParts = (): HubParts => useContext(HubPartsContext)
