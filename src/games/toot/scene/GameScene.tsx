/** The 3D river on the screen (from Toot Together by Pratik Pakhale, MIT: shared/toot/LICENSE.txt, changed for the hub). */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { Course } from '../../../../shared/toot/levels'
import type { Ev } from '../../../../shared/toot/raft'
import { audio } from '../audio'
import { frame, type River } from '../frame'
import { CameraRig } from './CameraRig'
import { Decor } from './Decor'
import { Environment } from './Environment'
import { fx, FxLayer } from './Fx'
import { Gates } from './Gates'
import { Obstacles } from './Obstacles'
import { RaftView } from './Raft'
import { Track } from './Track'

/** Once a device has shown it is slow it stays on the light look. */
let light = false
const coarse = () => window.matchMedia?.('(pointer: coarse)').matches ?? false

/** Moves the picture on, before anything is drawn, and passes the raft's news out. */
function Driver({ river, onNews, onSlow }: { river: River; onNews: (e: Ev) => void; onSlow: (() => void) | null }) {
  const pace = useRef({ frames: 0, secs: 0, skip: 1.5 })
  useFrame((_, dt) => {
    const { view, news } = river.look(performance.now() / 1000, Math.min(dt, 0.1))
    frame.view = view
    for (const e of news) onNews(e)
    audio.update()
    const p = pace.current
    if (!onSlow || document.hidden || dt > 0.5) return
    if (p.skip > 0) {
      p.skip -= dt
      return
    }
    p.frames++
    p.secs += dt
    if (p.secs < 3) return
    if (p.frames / p.secs < 36) onSlow()
    p.frames = p.secs = 0
  })
  return null
}

/** For tests: `?debug` puts the drawing on the window, and `&still` leaves the drawing to them. */
function Debug() {
  const state = useThree()
  useEffect(() => {
    Object.assign(window, { __tootScene: state })
  }, [state])
  return null
}

export function GameScene({ course, river, onNews }: { course: Course; river: River; onNews: (e: Ev) => void }) {
  const [low, setLow] = useState(light)
  const [query] = useState(() => new URLSearchParams(window.location.search))
  const debug = query.has('debug')
  useEffect(() => () => fx.clear(), [course])
  return (
    <Canvas
      key={low ? 'low' : 'high'} className="tog-canvas" flat shadows={low ? false : 'percentage'} dpr={low ? [0.75, 1] : [1, coarse() ? 1.5 : 2]} frameloop={debug && query.has('still') ? 'never' : 'always'}
      gl={{ antialias: !low, powerPreference: 'high-performance', stencil: false }} camera={{ fov: 55, near: 0.2, far: 1400, position: [0, 8, -12] }}
    >
      {debug && <Debug />}
      <Driver
        river={river} onNews={onNews} onSlow={low ? null : () => {
          light = true
          setLow(true)
        }}
      />
      <Environment course={course} shadows={!low} />
      <Track course={course} />
      <Decor course={course} detail={!low} />
      <Gates course={course} />
      <Obstacles course={course} />
      <RaftView course={course} />
      <FxLayer />
      <CameraRig course={course} />
    </Canvas>
  )
}
