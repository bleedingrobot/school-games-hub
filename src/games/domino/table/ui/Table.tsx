/**
 * One table: lay the pieces, press GO, watch, and see how it went. Used for every level and for the Topple Party. It keeps what's
 * on the table; everything that counts (stars, bests, questions) belongs to DominoGame.
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { speak } from '../../../../speech'
import { editorReducer, initialEditor } from '../game/editor'
import { settleHeights, remaining } from '../game/placement'
import { PIECES, PLACEABLE_KINDS, isDomino } from '../game/pieces'
import type { EditorAction, EditorState, LevelDef, PlacedPiece, QualityTier, RunResult, Vec3 } from '../game/types'
import { audio } from '../audio'
import { GameCanvas } from '../scene/GameCanvas'
import { TRAY_DROP_ATTR, type CameraCommand, type PlayMode, type RunEvent, type ViewInsets } from '../scene/sceneApi'
import type { DominoSet } from '../sets'
import type { Stars } from '../save'
import { VOICE_FOLDER } from '../../words'
import { Glyph, PieceIcon, StarPic } from './icons'

export interface TableProps {
  level: LevelDef
  set: DominoSet
  stars: Stars
  /** Misses in a row on this level: after a few, the Magic hand is offered in gold. */
  misses: number
  best: number
  start: PlacedPiece[]
  /** Something covers the table (a question, the guide): keys do nothing. */
  covered: boolean
  soundOn: boolean
  onSound: (on: boolean) => void
  onBack: () => void
  onRunEnd: (run: RunResult) => void
  /** Leaving, or GO: what's on the table now (the party keeps it). */
  onLayout: (placed: PlacedPiece[]) => void
  askHand: () => Promise<boolean>
  /** Topple Party: 20 more dominoes. Null once they've been won this visit. */
  askExtra: (() => Promise<boolean>) | null
  /** The card after a win, drawn by DominoGame. `again` puts the table back as it was built. */
  result: (run: RunResult, again: () => void) => React.ReactNode
}

const QUALITY_KEY = 'domino-look'
const NO_HINTS: PlacedPiece[] = []

function firstLook(): QualityTier {
  try {
    const kept = sessionStorage.getItem(QUALITY_KEY)
    if (kept === 'low' || kept === 'medium' || kept === 'high') return kept
  } catch { /* no storage: look again */ }
  return 'medium'
}

export function Table(props: TableProps) {
  const { level, set, stars, misses, best, start, covered, soundOn, onSound, onBack, onRunEnd, onLayout, askHand, askExtra, result } = props
  const [editor, dispatch] = useReducer((s: EditorState, a: EditorAction) => editorReducer(level, s, a), undefined, () => initialEditor(settleHeights(level, start)))
  const [mode, setMode] = useState<PlayMode>('build')
  const [runKey, setRunKey] = useState(0)
  const [slowMo, setSlowMo] = useState(false)
  const [ended, setEnded] = useState<RunResult | null>(null)
  const [stoppedAt, setStoppedAt] = useState<Vec3 | null>(null)
  const [missed, setMissed] = useState(false)
  const [hand, setHand] = useState(false)
  const [count, setCount] = useState(0)
  const [quality, setQuality] = useState<QualityTier>(firstLook)
  const [resetKey, setResetKey] = useState(0)
  const [camera, setCamera] = useState<CameraCommand | null>(null)
  const [insets, setInsets] = useState<ViewInsets>({ top: 0, right: 0, bottom: 0, left: 0 })
  const box = useRef<HTMLDivElement>(null)
  const party = level.party === true
  const building = mode === 'build'
  const calm = useMemo(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  // The Magic hand's shapes still to build: the big things first, then the dominoes.
  const hints = useMemo(() => {
    if (!hand) return NO_HINTS
    const left = level.solution.filter((h) => !editor.placed.some((p) => p.kind === h.kind && Math.hypot(p.x - h.x, p.z - h.z) < 0.3))
    const big = left.filter((h) => !isDomino(h.kind))
    return big.length ? big : left
  }, [hand, level, editor.placed])

  const placedRef = useRef(editor.placed)
  placedRef.current = editor.placed
  const layoutRef = useRef(onLayout)
  layoutRef.current = onLayout
  useEffect(() => () => layoutRef.current(placedRef.current), [])

  useEffect(() => { audio.setMuted(!soundOn) }, [soundOn])
  const had = useRef(editor.placed.length)
  useEffect(() => {
    if (editor.placed.length > had.current) audio.place()
    else if (editor.placed.length < had.current) audio.remove()
    had.current = editor.placed.length
  }, [editor.placed.length])

  // A piece is always ready to lay: the first kind with any left.
  const tray = PLACEABLE_KINDS.filter((k) => (level.inventory[k] ?? 0) !== 0)
  const pickFirst = useCallback(() => {
    const kind = PLACEABLE_KINDS.find((k) => (level.inventory[k] ?? 0) !== 0 && remaining(level, placedRef.current, k) > 0)
    dispatch({ type: 'selectTool', kind: kind ?? null })
  }, [level])
  const firstPick = useRef(false)
  useEffect(() => {
    if (firstPick.current) return
    firstPick.current = true
    pickFirst()
  }, [pickFirst])

  const go = useCallback(() => {
    audio.unlock()
    onLayout(placedRef.current)
    dispatch({ type: 'selectTool', kind: null })
    setEnded(null)
    setStoppedAt(null)
    setMissed(false)
    setCount(0)
    setMode('run')
    setRunKey((k) => k + 1)
  }, [onLayout])
  const build = useCallback(() => {
    setMode('build')
    setEnded(null)
    pickFirst()
  }, [pickFirst])

  const onEnd = useCallback((run: RunResult) => {
    onRunEnd(run)
    if (run.outcome === 'success') {
      setEnded(run)
      setMode('result')
      setHand(false)
      if (!party) audio.success()
      return
    }
    // A miss goes straight back to building, with a mark where the row stopped.
    audio.fail()
    setStoppedAt(run.stoppedAt)
    setMissed(true)
    build()
  }, [build, onRunEnd, party])
  const onEvent = useCallback((e: RunEvent) => { if (e.type === 'toppled') setCount(e.count) }, [])
  const measured = useCallback((tier: QualityTier) => {
    setQuality(tier)
    try { sessionStorage.setItem(QUALITY_KEY, tier) } catch { /* not kept */ }
  }, [])

  // How much of the screen the buttons cover, so the table is framed clear of them.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const top = el.querySelector('.dmt-bar')?.getBoundingClientRect().bottom ?? 0
      const dock = el.querySelector('.dmt-dock')?.getBoundingClientRect()
      const next = { top: Math.round(top), right: 0, bottom: dock ? Math.round(window.innerHeight - dock.top) : 0, left: 0 }
      setInsets((was) => (Math.abs(was.top - next.top) < 3 && Math.abs(was.bottom - next.bottom) < 3 ? was : next))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const c of el.querySelectorAll('.dmt-bar, .dmt-dock')) ro.observe(c)
    return () => ro.disconnect()
  }, [mode])

  const view = (kind: CameraCommand['kind']) => setCamera((c) => ({ kind, seq: (c?.seq ?? 0) + 1 }))
  const tool = editor.tool
  const turns = (tool !== null && !isDomino(tool) && tool !== 'marble' && tool !== 'tower') || editor.selectedId !== null

  useEffect(() => {
    if (covered || mode === 'result') return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) return
      const act = (a: EditorAction) => { e.preventDefault(); dispatch(a) }
      if (e.key === ' ') { e.preventDefault(); if (mode === 'run') build(); else if (placedRef.current.length) go(); return }
      if (mode !== 'build') return
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (step) act({ type: 'nudge', dx: step[0], dz: step[1] })
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') act({ type: e.shiftKey ? 'redo' : 'undo' })
      else if (e.ctrlKey || e.metaKey) return
      else if (e.key === 'Enter') act({ type: 'placeAtGhost' })
      else if (e.key === 'Delete' || e.key === 'Backspace') act({ type: 'removeSelected' })
      else if (e.key.toLowerCase() === 'q') act({ type: 'rotate', steps: -1 })
      else if (e.key.toLowerCase() === 'e') act({ type: 'rotate', steps: 1 })
      else if (/^[1-9]$/.test(e.key) && tray[Number(e.key) - 1]) act({ type: 'selectTool', kind: tray[Number(e.key) - 1] })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [covered, mode, go, build, tray])

  async function callHand() {
    if (!(await askHand())) return
    dispatch({ type: 'clearAll' })
    dispatch({ type: 'selectTool', kind: null })
    setStoppedAt(null)
    setMissed(false)
    setHand(true)
  }

  const canHand = !party && level.solution.length > 0 && !hand
  const line = hand ? (hints.length ? 'Sweep your finger over the glowing shapes to build them.' : 'All done! Press GO.')
    : missed ? (stoppedAt ? 'So close! Fix it by the red ring, then press GO.' : 'Nothing fell! Start your row right by Start.')
    : editor.selectedId ? 'Drag to move it, or use the buttons above it.'
    : tool && !isDomino(tool) ? PIECES[tool].blurb : level.hint
  const ready = editor.placed.length > 0 && (!hand || hints.length === 0)

  return (
    <div className="dmt-table" ref={box}>
      <GameCanvas
        level={level} chapter={level.chapter} mode={mode} editor={editor} dispatch={dispatch} runKey={runKey} slowMo={slowMo} quality={quality}
        reducedMotion={calm} cameraResetKey={resetKey} cameraCommand={camera} viewInsets={insets} onRunEvent={onEvent} onRunEnd={onEnd} onQualityMeasured={measured}
        set={set} hints={hints} stoppedAt={stoppedAt}
      />
      <div className="dmt-bar">
        <button type="button" className="dmt-hbtn" onClick={onBack}><span aria-hidden="true">◀</span> Rooms</button>
        <div className="dmt-name">
          <b>{party ? 'Topple Party' : `${level.id}. ${level.name}`}</b>
          {!party && <span className="dmt-name__stars" aria-label={`${stars[0] + stars[1] + stars[2]} of 3 stars`}>{stars.map((s, i) => <StarPic key={i} on={s === 1} size={18} />)}</span>}
          {party && <span className="dmt-name__best">Best: {best}</span>}
        </div>
        <div className="dmt-bar__right">
          <button type="button" className="dmt-hbtn dmt-hbtn--round" onClick={() => view('orbitRight')} aria-label="Turn the view" title="Turn the view"><Glyph name="right" /></button>
          <button type="button" className="dmt-hbtn dmt-hbtn--round" onClick={() => view('toggleTop')} aria-label="Look from above" title="Look from above"><Glyph name="top" /></button>
          <button type="button" className="dmt-hbtn dmt-hbtn--round" onClick={() => setResetKey((k) => k + 1)} aria-label="See the whole table" title="See the whole table"><Glyph name="fit" /></button>
          <button type="button" className="dmt-hbtn dmt-hbtn--round" onClick={() => onSound(!soundOn)} aria-label={soundOn ? 'Sound off' : 'Sound on'} aria-pressed={soundOn}>{soundOn ? '🔊' : '🔇'}</button>
        </div>
      </div>

      {building && (
        <p className={`dmt-line${missed && !hand ? ' dmt-line--miss' : ''}`} aria-live="polite">
          {line}
          {line === level.hint && <button type="button" className="dmt-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>}
        </p>
      )}
      {party && mode === 'run' && <p className="dmt-count" aria-live="off">{count}</p>}

      {mode !== 'result' && (
        <div className="dmt-dock">
          {building ? (
            <>
              <div className="dmt-tray" role="toolbar" aria-label="Pieces" {...{ [TRAY_DROP_ATTR]: 'true' }}>
                {!hand && tray.map((kind) => {
                  const left = Math.max(0, remaining(level, editor.placed, kind))
                  return (
                    <button key={kind} type="button" className="dmt-piece" disabled={!left} aria-pressed={tool === kind} aria-label={`${PIECES[kind].label}, ${left} left`} onClick={() => { audio.unlock(); audio.click(); dispatch({ type: 'selectTool', kind }) }}>
                      <PieceIcon kind={kind} />
                      <span className="dmt-piece__n">{left}</span>
                      <span className="dmt-piece__word">{PIECES[kind].label}</span>
                    </button>
                  )
                })}
                {!hand && (
                  <button type="button" className="dmt-piece" aria-pressed={tool === null} disabled={!editor.placed.length} onClick={() => dispatch({ type: 'selectTool', kind: null })}>
                    <Glyph name="hand" size={30} /><span className="dmt-piece__word">Move</span>
                  </button>
                )}
              </div>
              <div className="dmt-tools">
                {turns && <button type="button" className="dmt-tool" onClick={() => dispatch({ type: 'rotate', steps: 1 })}><Glyph name="left" /><span>Turn</span></button>}
                <button type="button" className="dmt-tool" disabled={!editor.past.length} onClick={() => dispatch({ type: 'undo' })}><Glyph name="undo" /><span>Undo</span></button>
                <button type="button" className="dmt-tool" disabled={!editor.placed.length} onClick={() => dispatch({ type: 'clearAll' })}><Glyph name="trash" /><span>Clear</span></button>
                {canHand && <button type="button" className={`dmt-tool dmt-tool--gold${misses >= 2 ? ' dmt-tool--shout' : ''}`} onClick={() => void callHand()}><span aria-hidden="true" className="dmt-tool__pic">🪄</span><span>Magic hand</span></button>}
                {askExtra && <button type="button" className="dmt-tool dmt-tool--gold" onClick={() => void askExtra()}><span aria-hidden="true" className="dmt-tool__pic">+20</span><span>Dominoes</span></button>}
              </div>
              <button type="button" className={`dmt-go${ready ? ' dmt-go--ready' : ''}`} disabled={!editor.placed.length} onClick={go}><Glyph name="play" /> GO</button>
            </>
          ) : (
            <>
              <button type="button" className="dmt-tool dmt-tool--wide" aria-pressed={slowMo} onClick={() => setSlowMo((s) => !s)}><span aria-hidden="true" className="dmt-tool__pic">🐌</span><span>Slow motion</span></button>
              <button type="button" className="dmt-go dmt-go--stop" onClick={build}><Glyph name="stop" /> Stop</button>
            </>
          )}
        </div>
      )}
      {mode === 'result' && ended && result(ended, build)}
    </div>
  )
}
