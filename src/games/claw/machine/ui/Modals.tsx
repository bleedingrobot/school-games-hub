import { remainingToys, useGameStore } from '../store/gameStore'
import { sound } from '../audio/soundManager'
import { useT } from '../i18n'
import { refs } from '../store/refs'
import { GRIP, TOY_TYPE_MAP } from '../config/gameConfig'
import { useHubParts } from '../hubParts'

export function ResultModal() {
  const resultInfo = useGameStore((s) => s.resultInfo)
  const successes = useGameStore((s) => s.successes)
  const toys = useGameStore((s) => s.toys)
  const coins = useGameStore((s) => s.coins)
  const playAgain = useGameStore((s) => s.playAgain)
  const closeResult = useGameStore((s) => s.closeResult)
  const openOverlay = useGameStore((s) => s.openOverlay)
  const paying = useGameStore((s) => s.paying)
  const hub = useHubParts()
  const t = useT()
  if (!resultInfo) return null
  const ok = resultInfo.result === 'success'
  const remaining = remainingToys(toys)

  return (
    <div className="clw-modal-backdrop clw-see-through" role="dialog" aria-modal="true" aria-label={t.result.aria}>
      <div className={`clw-modal clw-result-card ${ok ? 'clw-success' : 'clw-fail'}`}>
        {!(ok && hub.holdResultButtons) && <button
          className="clw-modal-close"
          aria-label="close"
          onClick={() => {
            sound.play('click')
            closeResult()
          }}
        >
          ✕
        </button>}
        {resultInfo.wonType && <div className={`clw-prize-ticket clw-ticket-${TOY_TYPE_MAP[resultInfo.wonType].rarity}`}>
          <span>{t.album.rarity[TOY_TYPE_MAP[resultInfo.wonType].rarity]}</span>
          <strong>{t.album.toys[resultInfo.wonType]}</strong>
          <b>★ +{resultInfo.earnedStars}</b>
        </div>}
        <h2>{ok ? t.result.successTitle : t.result.failTitle}</h2>
        <p>
          {ok
            ? t.result.successBody(t.result.seconds((resultInfo.timeMs / 1000).toFixed(1)), successes, remaining)
            : resultInfo.slipped
              ? t.result.slipReasons[resultInfo.slipReason ?? 'weakGrip']
              : resultInfo.bounced
                ? t.result.bounced
                : t.result.failBody}
        </p>
        {ok && hub.resultExtra}
        {!ok && refs.slipStreak >= GRIP.pityAfter && (
          <p className="clw-hint-text">{t.result.pityReady}</p>
        )}
        {coins === 0 && remaining > 0 && <p className="clw-hint-text">{t.result.noCoins}</p>}
        {resultInfo.wonType && !hub.holdResultButtons && <button
          className="clw-btn clw-see-book"
          onClick={() => {
            sound.play('click')
            openOverlay('album')
          }}
        >
          📖 See my Toy Book
        </button>}
        {!(ok && hub.holdResultButtons) && <div className="clw-btn-row">
          <button
            className="clw-btn"
            onClick={() => {
              sound.play('click')
              openOverlay('confirmRestart')
            }}
          >
            {t.result.restart}
          </button>
          <button
            className="clw-btn clw-primary"
            autoFocus
            disabled={paying}
            onClick={() => {
              sound.play('click')
              if (remaining > 0 && coins === 0) hub.outOfCoins()
              else playAgain()
            }}
          >
            {remaining > 0 ? (coins === 0 ? t.result.getCoins : t.result.playAgain) : t.result.viewSummary}
          </button>
        </div>}
      </div>
    </div>
  )
}

export function PauseMenu() {
  const resume = useGameStore((s) => s.resume)
  const openOverlay = useGameStore((s) => s.openOverlay)
  const overlay = useGameStore((s) => s.overlay)
  const t = useT()
  if (overlay !== 'none') return null

  return (
    <div className="clw-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.pause.aria}>
      <div className="clw-modal">
        <h2>{t.pause.title}</h2>
        <div className="clw-menu-list">
          <button className="clw-btn clw-primary" autoFocus onClick={() => { sound.play('click'); resume() }}>
            {t.pause.resume}
          </button>
          <button className="clw-btn" onClick={() => { sound.play('click'); openOverlay('settings') }}>
            {t.pause.settings}
          </button>
          <button className="clw-btn" onClick={() => { sound.play('click'); openOverlay('history') }}>
            {t.pause.history}
          </button>
          <button className="clw-btn" onClick={() => { sound.play('click'); openOverlay('help') }}>
            {t.pause.help}
          </button>
          <button className="clw-btn clw-danger" onClick={() => { sound.play('click'); openOverlay('confirmRestart') }}>
            {t.pause.restart}
          </button>
        </div>
      </div>
    </div>
  )
}

export function CompletedScreen() {
  const attempts = useGameStore((s) => s.attempts)
  const successes = useGameStore((s) => s.successes)
  const stats = useGameStore((s) => s.stats)
  const restartGame = useGameStore((s) => s.restartGame)
  const t = useT()

  return (
    <div className="clw-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.completed.aria}>
      <div className="clw-modal clw-result-card clw-success">
        <div className="clw-result-icon" aria-hidden>🏆</div>
        <h2>{t.completed.title}</h2>
        <p>
          {t.completed.body(
            attempts,
            successes,
            stats.fastestTime != null ? t.result.seconds((stats.fastestTime / 1000).toFixed(1)) : null,
          )}
        </p>
        <button className="clw-btn clw-primary" autoFocus onClick={() => { sound.play('click'); restartGame() }}>
          {t.completed.restart}
        </button>
      </div>
    </div>
  )
}

export function ConfirmRestart() {
  const restartGame = useGameStore((s) => s.restartGame)
  const closeOverlay = useGameStore((s) => s.closeOverlay)
  const t = useT()
  return (
    <div className="clw-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.confirmRestart.aria}>
      <div className="clw-modal">
        <h2>{t.confirmRestart.title}</h2>
        <p>{t.confirmRestart.body}</p>
        <div className="clw-btn-row">
          <button className="clw-btn" autoFocus onClick={() => { sound.play('click'); closeOverlay() }}>
            {t.confirmRestart.cancel}
          </button>
          <button className="clw-btn clw-danger" onClick={() => { sound.play('click'); restartGame() }}>
            {t.confirmRestart.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}

export function HelpModal() {
  const closeOverlay = useGameStore((s) => s.closeOverlay)
  const t = useT()
  return (
    <div className="clw-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.help.aria}>
      <div className="clw-modal clw-help-card">
        <h2>{t.help.title}</h2>
        <ul className="clw-help-list">
          {t.help.items.map(([k, v]) => (
            <li key={k}>
              <b>{k}</b> · {v}
            </li>
          ))}
        </ul>
        <button className="clw-btn clw-primary" autoFocus onClick={() => { sound.play('click'); closeOverlay() }}>
          {t.help.ok}
        </button>
      </div>
    </div>
  )
}

export function ErrorScreen() {
  const errorMessage = useGameStore((s) => s.errorMessage)
  const retryFromError = useGameStore((s) => s.retryFromError)
  const t = useT()
  const msg = errorMessage === 'contextLost' ? t.error.contextLost : errorMessage ?? t.error.unknown
  return (
    <div className="clw-screen error-screen" role="alert">
      <div className="clw-result-icon" aria-hidden>⚠️</div>
      <h2>{t.error.title}</h2>
      <p>{msg}</p>
      <div className="clw-btn-row">
        <button className="clw-btn" onClick={() => window.location.reload()}>{t.error.refresh}</button>
        <button className="clw-btn clw-primary" onClick={retryFromError}>{t.error.retry}</button>
      </div>
    </div>
  )
}

export function UnsupportedScreen() {
  const reason = useGameStore((s) => s.unsupportedReason)
  const t = useT()
  const msg = reason === 'initFail' ? t.unsupported.initFail : t.unsupported.noWebgl
  return (
    <div className="clw-screen error-screen" role="alert">
      <div className="clw-result-icon" aria-hidden>🚫</div>
      <h2>{t.unsupported.title}</h2>
      <p>{msg}</p>
      <p className="clw-hint-text">{t.unsupported.hint}</p>
    </div>
  )
}
