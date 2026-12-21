import { useEffect, useState } from 'react'
import { remainingToys, useGameStore } from '../store/gameStore'
import { sound } from '../audio/soundManager'
import { useT } from '../i18n'
import { useHubParts } from '../hubParts'

export function StartButton() {
  const status = useGameStore((s) => s.status)
  const toys = useGameStore((s) => s.toys)
  const coins = useGameStore((s) => s.coins)
  const paying = useGameStore((s) => s.paying)
  const startGrab = useGameStore((s) => s.startGrab)
  const insertCoin = useGameStore((s) => s.insertCoin)
  const coinHint = useGameStore((s) => s.coinHint)
  const hub = useHubParts()
  const t = useT()
  const [hintOn, setHintOn] = useState(false)

  // Touched the joystick without a coin: pulse the button and show a hint bubble
  useEffect(() => {
    if (coinHint === 0) return
    setHintOn(true)
    const id = window.setTimeout(() => setHintOn(false), 1600)
    return () => window.clearTimeout(id)
  }, [coinHint])

  const grabbing = status === 'GRABBING'
  const unpaid = status === 'UNPAID'
  const broke = unpaid && coins <= 0
  const enabled = unpaid
    ? !paying && remainingToys(toys) > 0
    : (status === 'READY' || status === 'MOVING') && remainingToys(toys) > 0

  return (
    <>
      {hintOn && unpaid && (
        <div className="clw-coin-hint" role="status">
          {t.start.insertFirst}
        </div>
      )}
      {(status === 'READY' || status === 'MOVING') && hub.startExtra && <div className="clw-grip-slot">{hub.startExtra}</div>}
      <button
        className={`clw-start-btn${grabbing ? ' clw-grabbing' : ''}${hintOn && unpaid ? ' clw-attention' : ''}`}
        disabled={!enabled}
        aria-label={unpaid ? t.start.insert : t.start.aria}
        aria-disabled={!enabled}
        onClick={() => {
          sound.unlock()
          if (unpaid) {
            sound.play('click')
            if (broke) hub.outOfCoins()
            else insertCoin()
            return
          }
          if (startGrab()) {
            sound.play('click')
            sound.play('descend')
            sound.vibrate(40)
          }
        }}
      >
        {grabbing ? t.start.grabbing : broke ? 'COINS' : unpaid ? 'COIN' : 'DROP'}
        {!grabbing && <small>{broke ? 'GET MORE' : unpaid ? 'PUT IN 1' : 'GRAB!'}</small>}
      </button>
    </>
  )
}
