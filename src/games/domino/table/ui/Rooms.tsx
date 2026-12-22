/** The menu: five rooms of levels, the Topple Party, and the pupil's domino sets. */
import { useEffect, useRef, type ReactNode } from 'react'
import { CHAPTERS, LEVEL_COUNT, PER_ROOM, levelName, roomOf } from '../game/levels'
import { isDone, levelState, nextLevel, type Save } from '../save'
import { SETS, type DominoSet } from '../sets'
import { StarPic } from './icons'

const PAINTINGS = import.meta.glob<string>('../../art/rooms/*.webp', { eager: true, query: '?url', import: 'default' })
const painting = (room: string) => PAINTINGS[`../../art/rooms/${room}.webp`]
const back = (room: string) => (painting(room) ? { backgroundImage: `linear-gradient(180deg, rgba(20,14,48,.15), rgba(20,14,48,.55)), url(${painting(room)})` } : undefined)

export function Rooms({ save, today, perDay, soundOn, onSound, onLevel, onParty, onSets, onGoals, maths, fullScreen }: {
  save: Save; today: string; perDay: number | null; soundOn: boolean; onSound: (on: boolean) => void
  onLevel: (n: number) => void; onParty: () => void; onSets: () => void; onGoals: () => void; maths: ReactNode; fullScreen: ReactNode
}) {
  const next = nextLevel(save), state = next ? levelState(save, next, today, perDay) : null
  const here = useRef<HTMLElement>(null)
  const at = next ? roomOf(next) : save.room
  useEffect(() => { if (at > 0) here.current?.scrollIntoView?.({ block: 'center' }) }, [at])
  const canWin = SETS.some((s) => !save.sets.includes(s.id) && save.sum >= s.stars)
  return (
    <div className="dmt-rooms">
      <header className="dmt-head">
        <a className="dmt-hbtn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
        <h1 className="dmt-logo">Domino Topple</h1>
        <div className="dmt-head__right">
          <span className="dmt-visit" aria-label={`${save.sum} of ${LEVEL_COUNT * 3} stars`}><StarPic on size={20} /> {save.sum}</span>
          {maths}
          {fullScreen}
          <button type="button" className="dmt-hbtn dmt-hbtn--round" onClick={() => onSound(!soundOn)} aria-label={soundOn ? 'Sound off' : 'Sound on'} aria-pressed={soundOn}>{soundOn ? '🔊' : '🔇'}</button>
        </div>
      </header>
      <div className="dmt-scroll">
        <div className="dmt-big">
          {next !== null && state === 'open'
            ? <button type="button" className="dmt-bigbtn dmt-bigbtn--play" onClick={() => onLevel(next)}>▶ Play<small>{next}. {levelName(next)}</small></button>
            : <p className="dmt-bigbtn dmt-bigbtn--wait">{next === null ? 'Every level done!' : 'New levels tomorrow!'}<small>{next === null ? 'Go back for the stars you missed.' : 'Play any level again, or have a party.'}</small></p>}
          <button type="button" className="dmt-bigbtn dmt-bigbtn--party" onClick={onParty}>🎉 Topple Party<small>{save.party ? `Your best: ${save.party} toppled` : 'Build anything, topple the lot'}</small></button>
          <button type="button" className={`dmt-bigbtn dmt-bigbtn--sets${canWin ? ' dmt-bigbtn--shout' : ''}`} onClick={onSets}>🎨 My dominoes<small>{canWin ? 'A new set is ready to win!' : `${save.sets.length} of ${SETS.length} sets`}</small></button>
          <button type="button" className="dmt-bigbtn dmt-bigbtn--goals" onClick={onGoals}>🏆 Goals<small>and how to play</small></button>
        </div>
        {CHAPTERS.map((room, r) => {
          const first = r * PER_ROOM + 1, open = r === 0 || isDone(save, first - 1)
          return (
            <section key={room.id} ref={r === at ? here : undefined} className={`dmt-room dmt-room--${room.id}${open ? '' : ' dmt-room--shut'}`} style={back(room.id)}>
              <h2>{room.name}</h2>
              <p>{open ? room.tagline : `Finish ${CHAPTERS[r - 1].name.replace(/^The /, 'the ')} to open this room.`}</p>
              <div className="dmt-levels">
                {Array.from({ length: PER_ROOM }, (_, i) => {
                  const n = first + i, s = levelState(save, n, today, perDay), stars = save.stars[n] ?? [0, 0, 0]
                  const can = s === 'done' || s === 'open'
                  return (
                    <button key={n} type="button" className={`dmt-level dmt-level--${s}`} disabled={!can} onClick={() => onLevel(n)}
                      aria-label={`Level ${n}, ${levelName(n)}${s === 'done' ? `, ${stars[0] + stars[1] + stars[2]} stars` : s === 'open' ? ', ready to play' : s === 'tomorrow' ? ', opens tomorrow' : ', locked'}`}>
                      <b>{can ? n : s === 'tomorrow' ? '🌙' : '🔒'}</b>
                      <span className="dmt-level__stars" aria-hidden="true">{s === 'done' ? stars.map((x, k) => <StarPic key={k} on={x === 1} size={15} />) : s === 'open' ? 'Play' : s === 'tomorrow' ? 'Tomorrow' : n}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

/** Five little dominoes in the set's colours. */
function SetPicture({ set }: { set: DominoSet }) {
  return (
    <svg viewBox="0 0 100 52" width="100%" height="58" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${8 + i * 18} 6) rotate(${i < 2 ? 0 : (i - 1) * 7} 7 40)`}>
          <rect width="13" height="38" rx="2.500" fill={set.body[i % set.body.length]} stroke="rgba(0,0,0,.35)" strokeWidth=".8" />
          <circle cx="6.500" cy="10" r="2.400" fill={set.ink} /><path d="M2 19h9" stroke={set.ink} strokeWidth="1.200" /><circle cx="4" cy="26" r="1.800" fill={set.ink} /><circle cx="9" cy="32" r="1.800" fill={set.ink} />
        </g>
      ))}
    </svg>
  )
}

export function Sets({ save, onPick, onWin, onClose }: { save: Save; onPick: (id: string) => void; onWin: (id: string) => Promise<void>; onClose: () => void }) {
  return (
    <div className="dmt-cover dmt-cover--soft" onClick={onClose}>
      <div className="dmt-card dmt-sets" role="dialog" aria-modal="true" aria-labelledby="dmt-sets-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="dmt-sets-title">My dominoes</h2>
        <p>You have {save.sum} stars. Stars open new sets, and one right answer wins them.</p>
        <ul className="dmt-setlist">
          {SETS.map((s) => {
            const mine = save.sets.includes(s.id), can = save.sum >= s.stars
            return (
              <li key={s.id}>
                <button type="button" className={`dmt-set${save.set === s.id ? ' dmt-set--on' : ''}${!mine && can ? ' dmt-set--win' : ''}`} disabled={!mine && !can} onClick={() => (mine ? onPick(s.id) : void onWin(s.id))}>
                  <SetPicture set={s} />
                  <b>{s.name}</b>
                  <small>{save.set === s.id ? 'Using now' : mine ? 'Use this set' : can ? 'Win it!' : `${s.stars} stars`}</small>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="dmt-card__btns"><button type="button" className="dmt-hbtn dmt-hbtn--main" autoFocus onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
