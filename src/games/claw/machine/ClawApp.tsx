/**
 * The claw machine (from neciszhang's MIT claw3d, App.tsx). Changes for Games Hub: English only, no photo mode, share card,
 * save files, performance panel or GLB models (the claw and toys are made in code), coins come from the server through
 * `bridge` (store/gameStore.ts), and the hub's own parts sit inside it through `HubPartsContext` (hubParts.tsx).
 */
import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { RENDER } from './config/gameConfig'
import { Scene } from './game/Scene'
import { useGameStore } from './store/gameStore'
import { detectWebGL } from './utils/capabilities'
import { useKeyboard } from './hooks/useKeyboard'
import { sound } from './audio/soundManager'
import { HUD } from './ui/HUD'
import { Joystick } from './ui/Joystick'
import { StartButton } from './ui/StartButton'
import { Tutorial } from './ui/Tutorial'
import {
  CompletedScreen,
  ConfirmRestart,
  ErrorScreen,
  HelpModal,
  PauseMenu,
  ResultModal,
  UnsupportedScreen,
} from './ui/Modals'
import { ConfirmClear, HistoryDrawer, SettingsPanel } from './ui/SettingsPanel'
import { SkipButton } from './ui/SkipButton'
import { AlbumPanel } from './ui/AlbumPanel'
import './styles.css'

export default function ClawApp() {
  const status = useGameStore((s) => s.status)
  const overlay = useGameStore((s) => s.overlay)
  const quality = useGameStore((s) => s.settings.quality)
  const setUnsupported = useGameStore((s) => s.setUnsupported)
  const setStatus = useGameStore((s) => s.setStatus)
  const fatalError = useGameStore((s) => s.fatalError)
  const leftHanded = useGameStore((s) => s.settings.leftHanded)
  const [canvasKey] = useState(0)

  useKeyboard()

  // BOOT: environment detection (FR-001)
  useEffect(() => {
    if (useGameStore.getState().status !== 'BOOT') return
    const { ok, reason } = detectWebGL()
    if (!ok) setUnsupported(reason ?? 'noWebgl')
    else setStatus('LOADING')
  }, [setUnsupported, setStatus])

  // Coin sound: played uniformly when entering COIN state
  useEffect(() => {
    if (status === 'COIN') {
      sound.play('coin')
      sound.vibrate(30)
    }
  }, [status])

  // Auto-pause + mute when the tab goes to the background
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        sound.stopMusic()
        const st = useGameStore.getState()
        if (st.status === 'READY' || st.status === 'MOVING' || st.status === 'CAMERA_SNAP') st.pause()
      } else {
        sound.syncMusic()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      sound.stopMusic()
    }
  }, [])

  if (status === 'UNSUPPORTED') return <UnsupportedScreen />

  const inGame = !['BOOT', 'LOADING', 'ERROR', 'UNSUPPORTED'].includes(status)

  return (
    <div className="clw-app-root">
      {status !== 'BOOT' && status !== 'ERROR' && (
        <Canvas
          key={canvasKey}
          className="clw-game-canvas"
          shadows={quality === 'high' ? 'percentage' : false}
          dpr={quality === 'high' ? Math.min(window.devicePixelRatio, RENDER.maxDpr) : RENDER.lowDpr}
          camera={{
            position: [0, 1.7, RENDER.cameraRadius],
            fov: 45,
            near: 0.1,
            far: 60,
          }}
          gl={{ toneMappingExposure: 1.35, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
              fatalError('contextLost')
            })
          }}
        >
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      )}

      {inGame && (
        <div className={`clw-ui-layer${leftHanded ? ' clw-swap-hands' : ''}`}>
          <HUD />
          <Joystick />
          <StartButton />
          <SkipButton />
        </div>
      )}

      {status === 'ERROR' && <ErrorScreen />}
      {status === 'TUTORIAL' && <Tutorial />}
      {status === 'RESULT' && overlay === 'none' && <ResultModal />}
      {status === 'PAUSED' && <PauseMenu />}
      {status === 'COMPLETED' && overlay === 'none' && <CompletedScreen />}
      {overlay === 'settings' && <SettingsPanel />}
      {overlay === 'help' && <HelpModal />}
      {overlay === 'history' && <HistoryDrawer />}
      {overlay === 'confirmRestart' && <ConfirmRestart />}
      {overlay === 'confirmClear' && <ConfirmClear />}
      {overlay === 'album' && <AlbumPanel />}
    </div>
  )
}
