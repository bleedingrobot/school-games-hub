import { useGameStore } from '../store/gameStore'
import { sound } from '../audio/soundManager'
import { useT } from '../i18n'
import { ToyPicture } from '../game/ToyPicture'
import { nzToday } from '../config/gameConfig'
import {
  MACHINES,
  RARITY_WORD,
  TOYS,
  VISITORS,
  everydayKinds,
  machineToys,
  visitorOn,
  type ToyDef,
} from '../../../../../shared/claw/config'

const RARITY_CLASS = {
  common: 'clw-r-common',
  rare: 'clw-r-rare',
  ultra: 'clw-r-ultra',
  legendary: 'clw-r-legendary',
  visitor: 'clw-r-visitor',
} as const

/** The toy album: every machine's toys (a locked machine shows what opens it), then the visitors. */
export function AlbumPanel() {
  const progress = useGameStore((s) => s.progress)
  const closeOverlay = useGameStore((s) => s.closeOverlay)
  const t = useT()
  const A = t.album
  const album = progress.collection as Partial<Record<string, number>>
  const kinds = everydayKinds(album)
  const owned = (k: string) => (album[k] ?? 0) > 0
  const have = Object.keys(album).filter(owned).length
  const visitor = visitorOn(nzToday())

  const cell = (toy: ToyDef) => {
    const count = album[toy.key] ?? 0
    const got = count > 0
    const secret = !got && (toy.rarity === 'legendary' || toy.rarity === 'visitor')
    return (
      <div key={toy.key} className={`clw-album-cell ${RARITY_CLASS[toy.rarity]}${got ? '' : ' clw-locked'}`}>
        <span className={`clw-album-icon${got && toy.rarity !== 'common' ? ` clw-sparkle clw-sp-${toy.rarity}` : ''}`}>{got ? <ToyPicture toy={toy.key} /> : '❓'}</span>
        <b>{secret ? '???' : toy.name}</b>
        <i>{RARITY_WORD[toy.rarity]} · ⭐{toy.stars}</i>
        <em>{got ? `×${count}` : A.notOwned}</em>
      </div>
    )
  }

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
        <p className="clw-album-stars">
          ⭐ {progress.stars} · 🧸 {have} of {TOYS.length}
        </p>
        {MACHINES.map((m) => {
          const open = kinds >= m.unlock
          return (
            <section key={m.id} className="clw-album-machine">
              <h3>
                {m.emoji} {m.name}
                {!open && <small> 🔒 Opens when you have {m.unlock} different toys ({kinds} now)</small>}
              </h3>
              <div className="clw-album-grid">{machineToys(m.id).map(cell)}</div>
            </section>
          )
        })}
        <section className="clw-album-machine">
          <h3>
            🎟️ Visitors
            <small>
              {' '}
              This week: {visitor.toy.name}, {visitor.daysLeft === 1 ? 'last day today!' : `leaves in ${visitor.daysLeft} days`}
            </small>
          </h3>
          <div className="clw-album-grid">{VISITORS.map(cell)}</div>
        </section>
      </div>
    </div>
  )
}
