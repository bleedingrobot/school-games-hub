import { useEffect, useState } from 'react'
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
  legendaryIn,
  machineToys,
  nextVisit,
  toyDef,
  visitorOn,
  type MachineId,
  type ToyDef,
} from '../../../../../shared/claw/config'

type Page = MachineId | 'visitors'

const PAGES: readonly { id: Page; name: string; emoji: string; toys: ToyDef[] }[] = [
  ...MACHINES.map((m) => ({ id: m.id, name: m.name, emoji: m.emoji, toys: machineToys(m.id) })),
  { id: 'visitors', name: 'Visitors', emoji: '🎟️', toys: VISITORS },
]

/** "11 Jan" from YYYY-MM-DD. */
const shortDay = (day: string) =>
  new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))

/**
 * The Toy Book: a page for each machine and one for the visitors. Won toys are in full colour with how many; missing ones
 * are faded with when to look for them. It opens at the toy just won, or else at the machine being played.
 */
export function ToyBook() {
  const progress = useGameStore((s) => s.progress)
  const machine = useGameStore((s) => s.machine)
  const justWon = useGameStore((s) => (s.status === 'RESULT' ? s.resultInfo?.wonType : undefined))
  const closeOverlay = useGameStore((s) => s.closeOverlay)
  const t = useT()
  const [page, setPage] = useState<Page>(justWon ? toyDef(justWon).machine ?? 'visitors' : machine)
  const album = progress.collection as Partial<Record<string, number>>
  const got = (toy: ToyDef) => (album[toy.key] ?? 0) > 0
  const won = TOYS.filter(got).length
  const kinds = everydayKinds(album)
  const today = nzToday()
  const visitor = visitorOn(today)
  const here = PAGES.find((p) => p.id === page) ?? PAGES[0]
  const lock = MACHINES.find((m) => m.id === page && kinds < m.unlock)
  const missing = here.toys.filter((toy) => !got(toy)).length

  const close = () => {
    sound.play('click')
    closeOverlay()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeOverlay()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeOverlay])

  /** When a missing toy can be won. */
  const hint = (toy: ToyDef): string => {
    if (toy.rarity === 'visitor') return toy.key === visitor.toy.key ? 'Here this week!' : `Comes ${shortDay(nextVisit(toy.key, today))}`
    if (lock) return 'Machine locked'
    if (toy.rarity === 'legendary' && toy.machine) return legendaryIn(toy.machine, today) ? 'Could be in today!' : 'Not in today'
    return 'Still to win'
  }

  return (
    <div className="clg-cover clg-cover--soft clw-book-cover" onClick={close}>
      <div className="clg-card clw-book" role="dialog" aria-modal="true" aria-labelledby="clw-book-title" onClick={(e) => e.stopPropagation()}>
        <div className="clw-book-head">
          <h2 id="clw-book-title">📖 {t.album.title}</h2>
          <b>{won} of {TOYS.length} toys</b>
          <button type="button" className="clg-hbtn clg-hbtn--main" onClick={close} autoFocus>Close</button>
        </div>
        <div className="clw-book-bar" aria-hidden="true"><span style={{ width: `${(won / TOYS.length) * 100}%` }} /></div>
        <div className="clw-book-tabs" role="tablist" aria-label="Pages">
          {PAGES.map((p) => {
            const have = p.toys.filter(got).length
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === page}
                aria-label={`${p.name}: ${have} of ${p.toys.length}`}
                onClick={() => {
                  sound.play('click')
                  setPage(p.id)
                }}
              >
                <span aria-hidden="true">{p.emoji}</span>
                <small>{have === p.toys.length ? '✓ All' : `${have}/${p.toys.length}`}</small>
              </button>
            )
          })}
        </div>
        <div role="tabpanel" aria-label={here.name}>
          <div className="clw-book-page">
            <h3>{here.name}</h3>
            <span>{missing === 0 ? 'Page complete!' : `${missing} missing`}</span>
          </div>
          {lock && <p className="clw-book-note">🔒 Win {lock.unlock} different toys to open this machine. You have {kinds}. Legendary toys and visitors don’t count.</p>}
          {page === 'visitors' && <p className="clw-book-note">A new visitor comes to every machine each Monday.</p>}
          <ul className="clw-book-grid">
            {here.toys.map((toy) => {
              const n = album[toy.key] ?? 0
              return (
                <li key={toy.key} className={`clw-book-toy clw-b-${toy.rarity}${n > 0 ? '' : ' clw-b-missing'}`}>
                  <span className="clw-book-pic">
                    <ToyPicture toy={toy.key} size={72} />
                    {n > 0 && <i>{toy.key === justWon && n === 1 ? 'NEW' : `×${n}`}</i>}
                  </span>
                  <b>{toy.name}</b>
                  <small>{RARITY_WORD[toy.rarity]} · ⭐{toy.stars}</small>
                  <em>{n > 0 ? '✓ Won' : hint(toy)}</em>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
