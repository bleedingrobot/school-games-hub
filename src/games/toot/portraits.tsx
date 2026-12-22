/** Little pictures of the hippos in their hats, drawn once with the game's own models. */
import { createRoot, extend, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Seat } from '../../../shared/duo/types'
import { HATS } from '../../../shared/toot/save'
import { BUFF_CODE, SEAT_COLORS } from './frame'
import { Hippo, type HippoHandle } from './scene/Hippo'

const SIZE = 220
export type Portraits = Map<string, string>
export const portraitKey = (seat: Seat, hat: number) => `${seat}:${hat}`
let made: Promise<Portraits> | null = null

function Studio({ done }: { done: (all: Portraits) => void }) {
  const { gl, scene, camera } = useThree()
  const hippos = useRef<(HippoHandle | null)[]>([])
  useLayoutEffect(() => {
    const all: Portraits = new Map()
    camera.position.set(3.5, 1.6, 1.3)
    camera.lookAt(0, 1.02, 0)
    camera.updateMatrixWorld()
    const root = scene.children.filter((o) => o.name.startsWith('seat'))
    for (const seat of [0, 1] as const) {
      root.forEach((o, i) => void (o.visible = i === seat))
      for (let hat = 0; hat < HATS.length; hat++) {
        const h = hippos.current[seat]
        h?.wear(hat)
        h?.pose({ t: 1, walk: 0, tooting: false, exhausted: false, burst: 0, strain: 0, buff: BUFF_CODE.none, celebrate: false, dizzy: 0 })
        gl.render(scene, camera)
        all.set(portraitKey(seat, hat), gl.domElement.toDataURL('image/png'))
      }
    }
    done(all)
  }, [gl, scene, camera, done])
  return (
    <>
      <hemisphereLight args={['#ffffff', '#c8b8a8', 1.9]} />
      <directionalLight position={[5, 6, 3]} intensity={2} color="#fff4dd" />
      {([0, 1] as const).map((seat) => (
        <group key={seat} name={`seat${seat}`}>
          <Hippo ref={(h) => void (hippos.current[seat] = h)} color={SEAT_COLORS[seat]} seat={seat} />
        </group>
      ))}
    </>
  )
}

function make(): Promise<Portraits> {
  return new Promise((ok) => {
    void (async () => {
      extend({ Group: THREE.Group, Mesh: THREE.Mesh, HemisphereLight: THREE.HemisphereLight, DirectionalLight: THREE.DirectionalLight })
      const canvas = document.createElement('canvas')
      const root = createRoot(canvas)
      try {
        await root.configure({ frameloop: 'never', dpr: 1, flat: true, size: { width: SIZE, height: SIZE, top: 0, left: 0 }, gl: { alpha: true, antialias: true, preserveDrawingBuffer: true }, camera: { fov: 30, near: 0.1, far: 30 } })
        root.render(<Studio done={(all) => {
          ok(all)
          setTimeout(() => root.unmount(), 0)
        }} />)
      } catch {
        // No 3D here: only the words.
        ok(new Map())
      }
    })()
  })
}

/** Every hippo's picture by `portraitKey`, or an empty list while they are drawn. */
export function usePortraits(): Portraits {
  const [all, setAll] = useState<Portraits>(() => new Map())
  useEffect(() => {
    let live = true
    made ??= make()
    void made.then((m) => live && setAll(m))
    return () => void (live = false)
  }, [])
  return all
}
