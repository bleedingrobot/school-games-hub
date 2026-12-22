/*
 * Theme-aware three.js materials for scene parts: one hook that builds the full MaterialKey set for
 * the current chapter (and quality tier), memoised and disposed on change, plus small canvas
 * textures (procedural wood grain, domino pip faces) shared across every piece that needs them.
 */

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { ChapterId, MaterialKey } from '../game/types'
import type { DominoSet, Face } from '../sets'
import type { ChapterTheme } from './themes'
import { THEMES } from './themes'

// -------------------------------------------------------------------------------------------
// Procedural textures

let woodTexture: THREE.CanvasTexture | null = null

/** 512² tileable wood-grain texture: base tone + noisy horizontal stripes. Built once, shared. */
export function woodGrainTexture(): THREE.CanvasTexture {
  if (woodTexture) return woodTexture
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    woodTexture = new THREE.CanvasTexture(canvas)
    return woodTexture
  }
  ctx.fillStyle = '#9c6a3f'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 220; i++) {
    const y = Math.random() * size
    const h = 0.6 + Math.random() * 2.6
    const dark = Math.random() > 0.5
    ctx.fillStyle = dark ? `rgba(60,32,14,${0.05 + Math.random() * 0.14})` : `rgba(230,190,140,${0.04 + Math.random() * 0.1})`
    ctx.fillRect(0, y, size, h)
  }
  // Faint long grain waves.
  for (let i = 0; i < 8; i++) {
    const y0 = (i / 8) * size + Math.random() * 20
    ctx.strokeStyle = `rgba(50,26,10,${0.05 + Math.random() * 0.08})`
    ctx.lineWidth = 1 + Math.random() * 2
    ctx.beginPath()
    ctx.moveTo(0, y0)
    for (let x = 0; x <= size; x += 32) {
      ctx.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 6 + (Math.random() - 0.5) * 4)
    }
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1.5, 1.5)
  tex.colorSpace = THREE.SRGBColorSpace
  woodTexture = tex
  return tex
}

const pipTextureCache = new Map<string, THREE.CanvasTexture>()

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const bigint = parseInt(clean, 16)
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255]
}

/** Two big pictures, one in each half, squashed so they come out the right shape on a tall domino. */
function drawFace(ctx: CanvasRenderingContext2D, face: Exclude<Face, 'pips'>, ink: string): void {
  ctx.fillStyle = ctx.strokeStyle = ink
  ctx.lineCap = ctx.lineJoin = 'round'
  for (const y of [168, 344]) {
    ctx.save()
    ctx.translate(256, y)
    ctx.scale(2, 1)
    ctx.beginPath()
    if (face === 'stars') {
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 27 : 62, a = (i * Math.PI) / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) }
      ctx.closePath()
      ctx.fill()
    } else if (face === 'hearts') {
      ctx.moveTo(0, 54)
      ctx.bezierCurveTo(-88, -4, -52, -74, 0, -30)
      ctx.bezierCurveTo(52, -74, 88, -4, 0, 54)
      ctx.fill()
    } else if (face === 'paws') {
      ctx.ellipse(0, 24, 34, 27, 0, 0, 7)
      ctx.fill()
      for (const [x, py] of [[-42, -8], [-16, -38], [16, -38], [42, -8]]) { ctx.beginPath(); ctx.ellipse(x, py, 12, 16, 0, 0, 7); ctx.fill() }
    } else if (face === 'flakes') {
      ctx.lineWidth = 8
      for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.moveTo(0, 0); ctx.lineTo(0, -56); ctx.moveTo(-15, -52); ctx.lineTo(0, -34); ctx.lineTo(15, -52) }
      ctx.stroke()
    } else {
      ctx.lineWidth = 13
      for (let a = 0; a < 15; a += 0.2) ctx.lineTo(Math.cos(a) * a * 3.7, Math.sin(a) * a * 3.7)
      ctx.stroke()
    }
    ctx.restore()
  }
}

/**
 * A realistic ivory-domino face texture in the given pip colour, cached per colour: an engraved
 * divider groove, a small brass spinner at the centre, and two pip groups (six over three) drawn
 * as drilled, slightly concave dots. 512² with the face inset in a central rect so it reads
 * correctly when mapped onto a plane 1.5× the domino's side (see dominoPipTexture callers).
 */
export function dominoPipTexture(pipColor: string, face: Face = 'pips'): THREE.CanvasTexture {
  const key = face + pipColor
  const cached = pipTextureCache.get(key)
  if (cached) return cached
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const tex = new THREE.CanvasTexture(canvas)
  if (!ctx) {
    pipTextureCache.set(key, tex)
    return tex
  }
  ctx.clearRect(0, 0, size, size)

  const faceX0 = 86
  const faceY0 = 86
  const faceX1 = 426
  const faceY1 = 426
  const w = faceX1 - faceX0
  const h = faceY1 - faceY0
  const midY = (faceY0 + faceY1) / 2
  const [pr, pg, pb] = hexToRgb(pipColor)

  if (face !== 'pips') {
    drawFace(ctx, face, pipColor)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    tex.needsUpdate = true
    pipTextureCache.set(key, tex)
    return tex
  }

  // Engraved divider: a dark groove line with a lighter highlight just below it.
  ctx.strokeStyle = `rgba(${pr},${pg},${pb},0.75)`
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(faceX0, midY)
  ctx.lineTo(faceX1, midY)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(faceX0, midY + 3.5)
  ctx.lineTo(faceX1, midY + 3.5)
  ctx.stroke()

  // Brass spinner at the exact centre.
  const cx0 = size / 2
  const cy0 = size / 2
  ctx.fillStyle = '#c9a24a'
  ctx.beginPath()
  ctx.arc(cx0, cy0, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#8a6a2a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx0, cy0, 7, 0, Math.PI * 2)
  ctx.stroke()

  // Each pip: a radial gradient (opaque at centre, pipColor@0.85 at the rim) plus a small
  // upper-left highlight arc, so it reads as a drilled, slightly concave dot.
  const pip = (cx: number, cy: number, r: number) => {
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    gradient.addColorStop(0, pipColor)
    gradient.addColorStop(1, `rgba(${pr},${pg},${pb},0.85)`)
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, r - 1, Math.PI * 1.05, Math.PI * 1.55)
    ctx.stroke()
  }

  const pipRadius = 13
  // Top half: six pips, two columns × three rows.
  for (const x of [faceX0 + 0.32 * w, faceX0 + 0.68 * w]) {
    for (const y of [faceY0 + 0.12 * h, faceY0 + 0.25 * h, faceY0 + 0.38 * h]) pip(x, y, pipRadius)
  }
  // Bottom half: three pips along a diagonal.
  for (const [x, y] of [
    [faceX0 + 0.3 * w, faceY0 + 0.62 * h],
    [faceX0 + 0.5 * w, faceY0 + 0.75 * h],
    [faceX0 + 0.7 * w, faceY0 + 0.88 * h],
  ] as const) {
    pip(x, y, pipRadius)
  }

  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  pipTextureCache.set(key, tex)
  return tex
}

// -------------------------------------------------------------------------------------------
// Material set

let swirl: THREE.CanvasTexture | null = null
/** A glass marble's coloured swirls. */
function swirlTexture(): THREE.CanvasTexture {
  if (swirl) return swirl
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#e9f7ff'
    ctx.fillRect(0, 0, 256, 128)
    ;['#2f8cff', '#23c4a8', '#ff5fa2', '#ffc93c'].forEach((c, i) => {
      ctx.strokeStyle = c
      ctx.lineWidth = 13
      ctx.beginPath()
      for (let y = -8; y <= 136; y += 4) ctx.lineTo(28 + i * 64 + Math.sin(y / 20 + i) * 22, y)
      ctx.stroke()
    })
  }
  swirl = new THREE.CanvasTexture(canvas)
  swirl.colorSpace = THREE.SRGBColorSpace
  return swirl
}

function dominoMaterial(set: DominoSet): THREE.Material {
  // Per-instance colour carries the body colour, so the base stays white (see PiecesView's setColorAt).
  const metal = set.metal ?? 0
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff', clearcoat: 1, clearcoatRoughness: 0.12, roughness: 0.32 - metal * 0.15, metalness: metal,
    emissive: set.glow ? set.body[0] : '#000000', emissiveIntensity: set.glow ? set.glow * 0.4 : 0, envMapIntensity: 1.1,
  })
}

function buildMaterials(theme: ChapterTheme, set: DominoSet): Record<MaterialKey, THREE.Material> {
  const wood = woodGrainTexture()

  // (The original used see-through glass, which draws the whole scene twice: too much for a school iPad.)
  const marble = new THREE.MeshPhysicalMaterial({ map: swirlTexture(), roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 })

  return {
    domino: dominoMaterial(set),
    dominoTall: dominoMaterial(set),
    wood: new THREE.MeshStandardMaterial({ map: wood, color: '#ffd9a8', roughness: 0.6, metalness: 0 }),
    woodDark: new THREE.MeshStandardMaterial({ map: wood, color: '#a8703f', roughness: 0.65, metalness: 0 }),
    metal: new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.35, metalness: 0.9 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#2b2f3a', roughness: 0.45, metalness: 0.3 }),
    marble,
    brass: new THREE.MeshStandardMaterial({ color: '#ffc53d', roughness: 0.32, metalness: 0.45 }),
    cloth: new THREE.MeshStandardMaterial({ color: theme.table.insetColor, roughness: 0.95, metalness: 0 }),
    plastic: new THREE.MeshPhysicalMaterial({ color: theme.accent, clearcoat: 1, clearcoatRoughness: 0.15, roughness: 0.3, metalness: 0 }),
    spring: new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.75, metalness: 0 }),
    star: new THREE.MeshStandardMaterial({
      color: '#e8c04a',
      emissive: '#ffcc33',
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.85,
    }),
    goal: new THREE.MeshStandardMaterial({
      color: '#e03131',
      emissive: '#ff4d4d',
      emissiveIntensity: 0,
      roughness: 0.4,
      metalness: 0.05,
    }),
  }
}

/** Every material for a room and the pupil's domino set, kept until either changes. */
export function useThemeMaterials(chapter: ChapterId, set: DominoSet): Record<MaterialKey, THREE.Material> {
  const theme = THEMES[chapter]
  const materials = useMemo(() => buildMaterials(theme, set), [theme, set])
  useEffect(() => {
    return () => {
      for (const material of Object.values(materials)) material.dispose()
    }
  }, [materials])
  return materials
}
