import { minimapLayout } from '../game/MinimapRenderer'
import { CLAW } from '../config/gameConfig'
import { toyRegistry } from '../game/Toys'
import { remainingToys, useGameStore } from '../store/gameStore'
import { sound } from '../audio/soundManager'
import { useT } from '../i18n'
import { refs } from '../store/refs'
import { useEffect, useRef, useState } from 'react'
import { useHubParts } from '../hubParts'
import { ToyPicture } from '../game/ToyPicture'

export function HUD() {
  const status = useGameStore((s) => s.status)
  const attempts = useGameStore((s) => s.attempts)
  const toys = useGameStore((s) => s.toys)
  const successes = useGameStore((s) => s.successes)
  const coins = useGameStore((s) => s.coins)
  const settings = useGameStore((s) => s.settings)
  const pause = useGameStore((s) => s.pause)
  const openOverlay = useGameStore((s) => s.openOverlay)
  const stars = useGameStore((s) => s.progress.stars)
  const shakeUsed = useGameStore((s) => s.shakeUsed)
  const shakeMachine = useGameStore((s) => s.shakeMachine)
  const slipFlash = useGameStore((s) => s.slipFlash)
  const clearSlipFlash = useGameStore((s) => s.clearSlipFlash)
  const resultInfo = useGameStore((s) => s.resultInfo)
  const attempts2 = useGameStore((s) => s.attempts)
  const t = useT()
  const caught = toys.filter((toy) => toy.status === 'out').map((toy) => toy.type)
  const hub = useHubParts()
  const [mm, setMap] = useState(() => minimapLayout(window.innerWidth))
  const [menuOpen, setMenuOpen] = useState(false)
  const nextView = useRef(-1)

  // Slip callout: show the reason for ~1.6s right at the moment of slipping
  useEffect(() => {
    if (!slipFlash) return
    const id = window.setTimeout(clearSlipFlash, 1600)
    return () => window.clearTimeout(id)
  }, [slipFlash, clearSlipFlash])

  useEffect(() => {
    const onResize = () => setMap(minimapLayout(window.innerWidth))
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [])

  const canPause = status === 'READY' || status === 'MOVING' || status === 'UNPAID'

  return (
    <>
      <div className="clw-hud-top">
        <div className="clw-hud-left" aria-live="polite">
          <span className="clw-hud-chip clw-coin-chip" aria-label={t.hud.coins(coins)}><b>🪙</b> {coins}</span>
          <button
            className="clw-hud-chip clw-star-chip"
            aria-label={t.album.title}
            onClick={() => {
              sound.play('click')
              openOverlay('album')
            }}
          >
            ★ {stars}
          </button>
          <span className="clw-hud-chip clw-stock">{t.hud.left(remainingToys(toys))}</span>
          <div className="clw-round-info">
            <strong>{settings.aimAssist && status === 'READY' ? 'Tap a toy' : t.status[status] ?? status}</strong>
            {t.hud.grabs(attempts)} · {t.hud.wins(successes)}
            <div className="clw-key-guide">Arrow keys to move · Space to play</div>
          </div>
          {successes > 0 && (
            <div className="clw-collection-bar" aria-label={t.hud.wins(successes)}>
              {caught.slice(0, 8).map((type, i) => (
                <span key={i} className="clw-collect-dog" aria-hidden>
                  <ToyPicture toy={type} size={22} />
                </span>
              ))}
              {caught.length > 8 && <span className="clw-collect-more">+{caught.length - 8}</span>}
            </div>
          )}
        </div>
        <div className="clw-hud-right">
          {hub.topButtons}
          <button
            className="clw-icon-btn"
            aria-label={t.hud.view}
            onClick={() => {
              sound.play('click')
              nextView.current = (nextView.current + 1) % 3
              refs.viewRequest = nextView.current
            }}
          >
            ◈<i className="clw-btn-label">{t.hud.view}</i>
          </button>
          <button
            className="clw-icon-btn"
            aria-label={t.hud.shake}
            disabled={shakeUsed || !(status === 'READY' || status === 'MOVING' || status === 'UNPAID')}
            onClick={() => {
              sound.play('close')
              sound.vibrate([30, 30, 30])
              shakeMachine()
            }}
          >
            ↔<i className="clw-btn-label">{t.hud.shake}</i>
          </button>
          <button
            className="clw-icon-btn"
            data-role="pause"
            aria-label={t.hud.pause}
            disabled={!canPause || status === 'UNPAID'}
            onClick={() => {
              sound.play('click')
              pause()
            }}
          >
            Ⅱ<i className="clw-btn-label">{t.hud.pause}</i>
          </button>
          <button
            className="clw-icon-btn"
            aria-label={t.hud.more}
            aria-expanded={menuOpen}
            onClick={() => {
              sound.play('click')
              setMenuOpen((v) => !v)
            }}
          >
            ⋯<i className="clw-btn-label">{t.hud.more}</i>
          </button>
          {menuOpen && (
            <div className="clw-hud-menu" role="menu">
              <button role="menuitem" onClick={() => { sound.play('click'); setMenuOpen(false); openOverlay('album') }}>
                📔 {t.album.title}
              </button>
              <button role="menuitem" onClick={() => { sound.play('click'); setMenuOpen(false); openOverlay('history') }}>
                🕘 {t.hud.history}
              </button>
              <button role="menuitem" onClick={() => { sound.play('click'); setMenuOpen(false); openOverlay('help') }}>
                ❓ {t.hud.help}
              </button>
              <button
                role="menuitem"
                data-role="settings"
                disabled={!canPause}
                onClick={() => { sound.play('click'); setMenuOpen(false); openOverlay('settings') }}
              >
                ⚙️ {t.hud.settings}
              </button>
            </div>
          )}
        </div>
      </div>
      {slipFlash && (
        <div className="clw-slip-flash" role="status">
          {t.result.slipFlash[slipFlash.reason]}
        </div>
      )}
      {resultInfo?.result === 'success' && (
        <div key={attempts2} className="clw-coin-fly" aria-hidden>
          🪙
        </div>
      )}
      {settings.minimap && (
        <div
          className="clw-minimap-frame"
          onPointerDown={e => {
            const st = useGameStore.getState()
            if (st.overlay !== 'none' || e.button !== 0) return
            if (st.status === 'UNPAID') return st.askCoin()
            if (st.status !== 'READY' && st.status !== 'MOVING') return
            const box = e.currentTarget.getBoundingClientRect()
            const x = ((e.clientX-box.left)/box.width-.5)*2.1
            const z = ((e.clientY-box.top)/box.height-.5)*2.1
            const c = Math.cos(refs.cameraAzimuth), s = Math.sin(refs.cameraAzimuth)
            const wx = x*c+z*s, wz = z*c-x*s
            let target = { x: wx, z: wz }
            if (st.settings.aimAssist) {
              let nearest = .16
              for (const toy of st.toys) {
                if (toy.status !== 'inBox') continue
                const p = toyRegistry.get(toy.id)?.translation()
                if (!p) continue
                const distance = Math.hypot(p.x-wx, p.z-wz)
                if (distance < nearest) {
                  target = p
                  nearest = distance
                }
              }
            }
            refs.dropOnArrival = false
            refs.destination = {
              x: Math.max(CLAW.boundsX[0], Math.min(CLAW.boundsX[1], target.x)),
              z: Math.max(CLAW.boundsZ[0], Math.min(CLAW.boundsZ[1], target.z)),
            }
            sound.play('click')
          }}
          aria-label={t.hud.minimapAria}
          style={{ width: mm.size, height: mm.size, top: mm.top, right: mm.right }}
        >
          <span>TAP TO AIM</span>
        </div>
      )}
    </>
  )
}
