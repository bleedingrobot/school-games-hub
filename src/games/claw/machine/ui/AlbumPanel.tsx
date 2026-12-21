import { useGameStore } from '../store/gameStore'
import { TOY_TYPES } from '../config/gameConfig'
import { sound } from '../audio/soundManager'
import { useT } from '../i18n'

const RARITY_CLASS = { common: 'clw-r-common', rare: 'clw-r-rare', hidden: 'clw-r-hidden' } as const
import { ToyPicture } from '../game/ToyPicture'

/** Collection album: toy catalogue with rarity, owned counts, stars, and achievements */
export function AlbumPanel() {
  const progress = useGameStore((s) => s.progress)
  const closeOverlay = useGameStore((s) => s.closeOverlay)
  const t = useT()
  const A = t.album

  return (
    <div className="clw-modal-backdrop" role="dialog" aria-modal="true" aria-label={A.title}>
      <div className="clw-modal clw-album-card">
        <button
          className="clw-modal-close"
          aria-label="close"
          onClick={() => {
            sound.play('click')
            closeOverlay()
          }}
        >
          ✕
        </button>
        <h2>{A.title}</h2>
        <p className="clw-album-stars">⭐ {progress.stars}</p>
        <div className="clw-album-grid">
          {TOY_TYPES.map((toy) => {
            const count = progress.collection[toy.key] ?? 0
            const owned = count > 0
            return (
              <div key={toy.key} className={`clw-album-cell ${RARITY_CLASS[toy.rarity]}${owned ? '' : ' clw-locked'}`}>
                <span className="clw-album-icon">
                  {owned ? <ToyPicture toy={toy.key} /> : '❓'}
                </span>
                <b>{owned || toy.rarity !== 'hidden' ? A.toys[toy.key] : '???'}</b>
                <i>{A.rarity[toy.rarity]}</i>
                <em>{owned ? `×${count}` : A.notOwned}</em>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
