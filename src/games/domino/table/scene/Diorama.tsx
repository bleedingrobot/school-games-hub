/*
 * The tabletop diorama itself: table slab + playable surface, the room around it, the chapter's
 * dressing props, and its lighting rig. No game state: purely themed by `chapter` and tuned by
 * `quality`.
 */

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { THEMES } from './themes'
import { woodGrainTexture } from './materials'
import { Room } from './props/Room'
import { DeskProps } from './props/DeskProps'
import { WorkshopProps } from './props/WorkshopProps'
import { PlayroomProps } from './props/PlayroomProps'
import { MoonProps } from './props/MoonProps'
import { PartyProps } from './props/PartyProps'
import type { ChapterId, LevelDef, QualityTier } from '../game/types'

export interface DioramaProps {
  level: LevelDef
  chapter: ChapterId
  quality: QualityTier
}

const TABLE_BORDER = 8
const TABLE_THICKNESS = 4
const SHADOW_MARGIN = 20

export function Diorama({ level, chapter, quality }: DioramaProps) {
  const theme = THEMES[chapter]
  const { width, depth } = level.table
  const mapSize = quality === 'high' ? 2048 : quality === 'medium' ? 1024 : 512
  const halfW = width / 2 + SHADOW_MARGIN
  const halfD = depth / 2 + SHADOW_MARGIN

  return (
    <group>
      <color attach="background" args={[theme.fog.color]} />
      <fog attach="fog" args={[theme.fog.color, theme.fog.near, theme.fog.far]} />

      <Room colors={theme.room} />
      <Table width={width} depth={depth} theme={theme} chapter={chapter} />
      {chapter === 'desk' && <DeskProps width={width} depth={depth} />}
      {chapter === 'workshop' && <WorkshopProps width={width} depth={depth} />}
      {chapter === 'party' && <PartyProps width={width} depth={depth} />}
      {chapter === 'moon' && <MoonProps width={width} depth={depth} />}
      {chapter === 'playroom' && <PlayroomProps width={width} depth={depth} />}

      <hemisphereLight args={[theme.hemisphere.sky, theme.hemisphere.ground, 1.3]} />
      <ambientLight color={theme.ambient} intensity={0.2} />
      <directionalLight
        color={theme.keyLight.color}
        intensity={theme.keyLight.intensity}
        position={[halfW * 0.5 + 30, 150, halfD * 0.6 + 40]}
        castShadow
        shadow-mapSize={[mapSize, mapSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-halfW, halfW, halfD, -halfD, 1, 600]} />
      </directionalLight>
      <directionalLight color="#dfe9ff" intensity={0.35} position={[-halfW * 0.6, 90, -halfD * 0.4]} />

      <Shine theme={theme} />
    </group>
  )
}

/** What shiny things reflect: a small made-up studio of three lights, drawn once. */
function Shine({ theme }: { theme: (typeof THEMES)[ChapterId] }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene)
  useEffect(() => {
    const studio = new THREE.Scene()
    studio.background = new THREE.Color(theme.room.wall).multiplyScalar(0.55)
    const light = (color: string, power: number, at: [number, number, number], size: [number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
      m.position.set(...at)
      m.lookAt(0, 0, 0)
      studio.add(m)
    }
    light(theme.keyLight.color, 5, [0, 7, -8], [12, 6])
    light('#ffffff', 4, [-8, 6, 5], [4, 4])
    light('#ffffff', 2.5, [8, 5, 6], [3, 6])
    light(theme.hemisphere.ground, 0.8, [0, -6, 0], [20, 20])
    const maker = new THREE.PMREMGenerator(gl), map = maker.fromScene(studio, 0.04)
    scene.environment = map.texture
    scene.environmentIntensity = 0.75
    return () => {
      scene.environment = null
      map.dispose()
      maker.dispose()
      studio.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } })
    }
  }, [gl, scene, theme])
  return null
}

function Table({ width, depth, theme, chapter }: { width: number; depth: number; theme: (typeof THEMES)[ChapterId]; chapter: ChapterId }) {
  const slabGeometry = useMemo(
    () => new RoundedBoxGeometry(width + TABLE_BORDER * 2, TABLE_THICKNESS, depth + TABLE_BORDER * 2, 3, 1.4),
    [width, depth],
  )
  useEffect(() => () => slabGeometry.dispose(), [slabGeometry])

  const wood = useMemo(() => (chapter === 'desk' ? woodGrainTexture() : null), [chapter])
  const surfaceTexture = useMemo(
    () => (chapter === 'playroom' ? buildCheckerTexture(theme.table.color, theme.table.insetColor) : chapter === 'party' ? buildDotsTexture() : chapter === 'moon' ? buildCraterTexture() : null),
    [chapter, theme],
  )
  useEffect(() => () => surfaceTexture?.dispose(), [surfaceTexture])

  return (
    <group>
      <mesh geometry={slabGeometry} position={[0, -TABLE_THICKNESS / 2 - 0.2, 0]} receiveShadow castShadow>
        {theme.table.kind === 'metalBench' ? (
          <meshStandardMaterial color={theme.tableEdge} metalness={theme.table.metalness} roughness={0.4} />
        ) : wood ? (
          <meshPhysicalMaterial map={wood} color="#5a3018" roughness={0.35} clearcoat={0.7} clearcoatRoughness={0.25} />
        ) : (
          <meshPhysicalMaterial color={theme.tableEdge} roughness={0.4} clearcoat={0.5} clearcoatRoughness={0.3} />
        )}
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow userData={{ support: true }}>
        <planeGeometry args={[width, depth]} />
        {chapter === 'playroom' ? (
          <meshPhysicalMaterial map={surfaceTexture} roughness={theme.table.roughness} clearcoat={0.9} clearcoatRoughness={0.2} />
        ) : surfaceTexture ? (
          <meshStandardMaterial map={surfaceTexture} roughness={theme.table.roughness} />
        ) : chapter === 'desk' ? (
          <meshStandardMaterial color={theme.table.insetColor} roughness={theme.table.insetRoughness} />
        ) : (
          <meshStandardMaterial color={theme.table.color} metalness={theme.table.metalness} roughness={theme.table.roughness} />
        )}
      </mesh>
    </group>
  )
}

function paint(size: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** A party tablecloth: pale with bright confetti dots. */
function buildDotsTexture(): THREE.CanvasTexture {
  return paint(1024, (ctx) => {
    ctx.fillStyle = '#ffe3f1'
    ctx.fillRect(0, 0, 1024, 1024)
    const colours = ['#ff9cc8', '#8fd3ff', '#ffd76b', '#a5e6a1', '#c9b0ff']
    for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) {
      ctx.fillStyle = colours[(x * 3 + y * 2) % 5]
      ctx.beginPath()
      ctx.ellipse(x * 64 + (y % 2) * 32 + 16, y * 102 + 51, 9, 15, 0, 0, 7)
      ctx.fill()
    }
  })
}

/** Moon dust with soft craters (the same ones every time). */
function buildCraterTexture(): THREE.CanvasTexture {
  let seed = 7
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return paint(1024, (ctx) => {
    ctx.fillStyle = '#c6cbdb'
    ctx.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 900; i++) { ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(70,78,110,.1)'; ctx.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 3 + r() * 7) }
    for (let i = 0; i < 26; i++) {
      const x = r() * 1024, y = r() * 1024, s = 12 + r() * r() * 70
      const shade = ctx.createRadialGradient(x, y, s * 0.2, x, y, s)
      shade.addColorStop(0, 'rgba(110,118,150,.55)')
      shade.addColorStop(0.78, 'rgba(130,138,168,.4)')
      shade.addColorStop(0.86, 'rgba(240,244,255,.75)')
      shade.addColorStop(1, 'rgba(240,244,255,0)')
      ctx.fillStyle = shade
      ctx.beginPath()
      ctx.ellipse(x, y, s, s * 1.5, 0, 0, 7)
      ctx.fill()
    }
  })
}

function buildCheckerTexture(colorA: string, colorB: string): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const cells = 8
    const cellSize = size / cells
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? colorA : colorB
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize)
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
