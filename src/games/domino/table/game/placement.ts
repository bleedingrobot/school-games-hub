/*
 * Build-mode placement rules: grid snapping, overlap/support checks and candidate resolution.
 * Pure functions only — no three.js, React or DOM.
 */

import { PIECES, isDomino, isPlaceable, pieceFootprint, pieceHeightRange, pieceSupports } from './pieces'
import type { Footprint, LevelDef, PieceKind, PlaceableKind, PlacedPiece, PlacementProblem } from './types'

export const GRID = 1
export const ROTATE_STEP = Math.PI / 12
export const EPS = 0.05

export function snap(v: number): number {
  return Math.round(v / GRID) * GRID
}

/** Snap to ROTATE_STEP, normalised to (-π, π]. */
export function snapAngle(a: number): number {
  const stepped = Math.round(a / ROTATE_STEP) * ROTATE_STEP
  return normalizeAngle(stepped)
}

function normalizeAngle(a: number): number {
  let r = a % (2 * Math.PI)
  if (r <= -Math.PI) r += 2 * Math.PI
  if (r > Math.PI) r -= 2 * Math.PI
  return r
}

export function footprintCorners(f: Footprint): [number, number][] {
  const c = Math.cos(f.rotY)
  const s = Math.sin(f.rotY)
  // Local +X maps to world (c, -s); local +Z maps to world (s, c) — matches rotateXZ in pieces.ts.
  const corners: [number, number][] = []
  for (const lx of [-f.hx, f.hx]) {
    for (const lz of [-f.hz, f.hz]) {
      const wx = f.cx + lx * c + lz * s
      const wz = f.cz - lx * s + lz * c
      corners.push([wx, wz])
    }
  }
  // Order as a proper quad ring: (-,-), (+,-), (+,+), (-,+)
  return [corners[0], corners[1], corners[3], corners[2]]
}

function edgeAxes(f: Footprint): [number, number][] {
  const c = Math.cos(f.rotY)
  const s = Math.sin(f.rotY)
  // Local +X axis and local +Z axis in world space.
  return [
    [c, -s],
    [s, c],
  ]
}

function projectOntoAxis(corners: [number, number][], axis: [number, number]): [number, number] {
  let min = Infinity
  let max = -Infinity
  for (const [x, z] of corners) {
    const p = x * axis[0] + z * axis[1]
    if (p < min) min = p
    if (p > max) max = p
  }
  return [min, max]
}

/** 2D oriented-rectangle overlap (SAT), shrunk by eps: touching is allowed. */
export function footprintsOverlap(a: Footprint, b: Footprint, eps = EPS): boolean {
  const cornersA = footprintCorners(a)
  const cornersB = footprintCorners(b)
  const axes = [...edgeAxes(a), ...edgeAxes(b)]
  for (const axis of axes) {
    const [aMin, aMax] = projectOntoAxis(cornersA, axis)
    const [bMin, bMax] = projectOntoAxis(cornersB, axis)
    // Gap between the intervals on this axis (negative = overlap amount).
    if (aMax - eps <= bMin || bMax - eps <= aMin) return false
  }
  return true
}

export function pointInFootprint(x: number, z: number, f: Footprint): boolean {
  const c = Math.cos(f.rotY)
  const s = Math.sin(f.rotY)
  const dx = x - f.cx
  const dz = z - f.cz
  // Inverse-rotate the point into the footprint's local frame.
  const lx = dx * c - dz * s
  const lz = dx * s + dz * c
  return lx >= -f.hx && lx <= f.hx && lz >= -f.hz && lz <= f.hz
}

/**
 * Volumes a piece occupies: pieces with supports occupy one box per support, y in [piece.y, support.y];
 * pieces without supports occupy their halfExtents box, y in [piece.y, piece.y + 2*hy].
 */
export function occupiedBoxes(piece: PlacedPiece): { footprint: Footprint; y0: number; y1: number }[] {
  const supports = pieceSupports(piece)
  if (supports.length > 0) {
    return supports.map((s) => ({ footprint: s.footprint, y0: piece.y, y1: s.y }))
  }
  const [y0, y1] = pieceHeightRange(piece)
  return [{ footprint: pieceFootprint(piece), y0, y1 }]
}

function tableRectContains(x: number, z: number, table: LevelDef['table']): boolean {
  return x >= -table.width / 2 && x <= table.width / 2 && z >= -table.depth / 2 && z <= table.depth / 2
}

/**
 * Height of the highest support under a footprint: samples centre, 4 corners, 4 edge midpoints; the
 * table (y=0) supports points inside the table rect; other pieces via pieceSupports(). Returns null
 * if the centre sample has no support at all.
 */
export function supportHeight(f: Footprint, table: LevelDef['table'], others: PlacedPiece[]): number | null {
  // Touching the side of something is not standing on it.
  const corners = footprintCorners({ ...f, hx: f.hx - 0.1, hz: f.hz - 0.1 })
  const edgeMids: [number, number][] = []
  for (let i = 0; i < 4; i++) {
    const a = corners[i]
    const b = corners[(i + 1) % 4]
    edgeMids.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
  }
  const samples: [number, number][] = [[f.cx, f.cz], ...corners, ...edgeMids]

  const supportTops = others.flatMap((p) => pieceSupports(p))

  function heightAt(x: number, z: number): number | null {
    let best: number | null = null
    if (tableRectContains(x, z, table)) best = 0
    for (const s of supportTops) {
      if (pointInFootprint(x, z, s.footprint)) {
        if (best === null || s.y > best) best = s.y
      }
    }
    return best
  }

  const centreHeight = heightAt(samples[0][0], samples[0][1])
  if (centreHeight === null) return null

  let highest = centreHeight
  for (let i = 1; i < samples.length; i++) {
    const h = heightAt(samples[i][0], samples[i][1])
    if (h !== null && h > highest) highest = h
  }
  return highest
}

export function remaining(level: LevelDef, placed: PlacedPiece[], kind: PlaceableKind): number {
  const cap = level.inventory[kind]
  if (cap === undefined || cap === -1) return Infinity
  const used = placed.filter((p) => p.kind === kind).length
  return cap - used
}

export interface Candidate {
  piece: PlacedPiece
  ok: boolean
  problem?: PlacementProblem
}

/**
 * Snap x/z/rotY, compute y via supportHeight over (fixtures + placed, excluding ignoreId), validate:
 * offTable if any footprint corner is outside the table rect; noSupport if supportHeight null;
 * overlap if any occupiedBoxes pair overlaps in XZ (footprintsOverlap) AND their y ranges overlap by
 * more than EPS; inventory if placing a NEW piece (ignoreId undefined) with remaining <= 0.
 */
export function resolveCandidate(...args: Parameters<typeof resolveAt>): Candidate {
  const found = resolveAt(...args)
  const [level, placed, kind, x, z, rotY, id, ignoreId, options] = args
  // A piece put down half on a step slides to the nearest flat spot, so stairs and ramps end up snug against the shelf.
  if (options?.snap === false || kind === 'bridge' || found.problem === 'inventory' || (found.ok && isFlat(level, placed.filter((p) => p.id !== ignoreId), found.piece))) return found
  for (let r = 1; r <= (kind === 'stairs' || kind === 'ramp' ? 5 : 2); r++) for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
    const near = resolveAt(level, placed, kind, x + dx, z + dz, rotY, id, ignoreId, options)
    if (near.ok && isFlat(level, placed.filter((p) => p.id !== ignoreId), near.piece)) return near
  }
  return found
}

function resolveAt(
  level: LevelDef,
  placed: PlacedPiece[],
  kind: PlaceableKind,
  x: number,
  z: number,
  rotY: number,
  id: string,
  ignoreId?: string,
  options?: { snap?: boolean },
): Candidate {
  const doSnap = options?.snap ?? true
  const sx = doSnap ? snap(x) : x
  const sz = doSnap ? snap(z) : z
  const srotY = doSnap ? snapAngle(rotY) : rotY

  const others = [...level.fixtures, ...placed].filter((p) => p.id !== ignoreId)

  const footprint = pieceFootprint({ kind, x: sx, z: sz, rotY: srotY })
  const offTable = footprintCorners(footprint).some(
    ([cx, cz]) => !tableRectContains(cx, cz, level.table),
  )

  const supportY = supportHeight(footprint, level.table, others)

  const piece: PlacedPiece = { id, kind, x: sx, y: supportY ?? 0, z: sz, rotY: srotY }

  let problem: PlacementProblem | undefined
  if (offTable) {
    problem = 'offTable'
  } else if (supportY === null) {
    problem = 'noSupport'
  } else {
    const myBoxes = occupiedBoxes(piece)
    let overlap = false
    for (const other of others) {
      const otherBoxes = occupiedBoxes(other)
      for (const mine of myBoxes) {
        for (const theirs of otherBoxes) {
          if (!footprintsOverlap(mine.footprint, theirs.footprint)) continue
          const yOverlap = Math.min(mine.y1, theirs.y1) - Math.max(mine.y0, theirs.y0)
          if (yOverlap > EPS) {
            overlap = true
            break
          }
        }
        if (overlap) break
      }
      if (overlap) break
    }
    if (overlap) {
      problem = 'overlap'
    } else if (ignoreId === undefined && remaining(level, placed, kind) <= 0) {
      problem = 'inventory'
    }
  }

  return { piece, ok: problem === undefined, problem }
}

function distance(a: [number, number], b: [number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

/**
 * Poses every `spacing` along the polyline (arc length), starting at the first point. rotY aligns
 * the piece's local +X with the path tangent: rotY = atan2(-tz, tx). Points closer than 0.5 cm are
 * merged.
 */
export function posesAlongPath(points: [number, number][], spacing: number): { x: number; z: number; rotY: number }[] {
  if (points.length === 0) return []
  const line = measure(points)
  const poses = []
  for (let at = 0; at <= line.length + 1e-9; at += spacing) poses.push(line.pose(at))
  return poses
}

/** A polyline you can ask for the pose any distance along it. */
function measure(points: [number, number][]): { length: number; pose: (at: number) => { x: number; z: number; rotY: number } } {
  const merged: [number, number][] = [points[0]]
  for (let i = 1; i < points.length; i++) {
    if (distance(merged[merged.length - 1], points[i]) >= 0.5) merged.push(points[i])
  }

  if (merged.length === 1) {
    return { length: 0, pose: () => ({ x: merged[0][0], z: merged[0][1], rotY: 0 }) }
  }

  // Precompute cumulative arc length.
  const cumLen: number[] = [0]
  for (let i = 1; i < merged.length; i++) {
    cumLen.push(cumLen[i - 1] + distance(merged[i - 1], merged[i]))
  }
  const totalLen = cumLen[cumLen.length - 1]

  function pointAt(targetLen: number): { pt: [number, number]; tangent: [number, number] } {
    if (targetLen <= 0) {
      const a = merged[0]
      const b = merged[1]
      const d = distance(a, b) || 1
      return { pt: a, tangent: [(b[0] - a[0]) / d, (b[1] - a[1]) / d] }
    }
    for (let i = 1; i < cumLen.length; i++) {
      if (targetLen <= cumLen[i] || i === cumLen.length - 1) {
        const segStart = merged[i - 1]
        const segEnd = merged[i]
        const segLen = cumLen[i] - cumLen[i - 1]
        const t = segLen > 0 ? (targetLen - cumLen[i - 1]) / segLen : 0
        const x = segStart[0] + (segEnd[0] - segStart[0]) * t
        const z = segStart[1] + (segEnd[1] - segStart[1]) * t
        const d = segLen || 1
        const tangent: [number, number] = [(segEnd[0] - segStart[0]) / d, (segEnd[1] - segStart[1]) / d]
        return { pt: [x, z], tangent }
      }
    }
    const a = merged[merged.length - 2]
    const b = merged[merged.length - 1]
    const d = distance(a, b) || 1
    return { pt: b, tangent: [(b[0] - a[0]) / d, (b[1] - a[1]) / d] }
  }

  return {
    length: totalLen,
    pose: (at) => {
      const { pt, tangent } = pointAt(at)
      return { x: pt[0], z: pt[1], rotY: Math.atan2(-tangent[1], tangent[0]) }
    },
  }
}

/** Recompute y for every placed piece in order (2 passes) against fixtures + other placed pieces. */
export function settleHeights(level: LevelDef, placed: PlacedPiece[]): PlacedPiece[] {
  let result = placed
  for (let pass = 0; pass < 2; pass++) {
    const next: PlacedPiece[] = []
    for (let i = 0; i < result.length; i++) {
      const piece = result[i]
      const others = [...level.fixtures, ...next, ...result.slice(i + 1)]
      const footprint = pieceFootprint(piece)
      const y = supportHeight(footprint, level.table, others)
      next.push(y === null ? piece : { ...piece, y })
    }
    result = next
  }
  return result
}

/**
 * Validate a whole layout (used by level tests): every placed piece valid against fixtures + the
 * pieces before it, inventory respected. Returns the first problem or null.
 */
export function validateLayout(
  level: LevelDef,
  placed: PlacedPiece[],
): { id: string; problem: PlacementProblem } | null {
  for (let i = 0; i < placed.length; i++) {
    const piece = placed[i]
    if (!isPlaceable(piece.kind)) continue
    const before = placed.slice(0, i)
    const candidate = resolveCandidate(
      level,
      before,
      piece.kind,
      piece.x,
      piece.z,
      piece.rotY,
      piece.id,
      undefined,
      { snap: false },
    )
    if (!candidate.ok) return { id: piece.id, problem: candidate.problem! }
  }
  return null
}

// ---------------------------------------------------------------------------------------------
// Rows (Games Hub): a finger never starts or stops quite where it should, so a row drawn from close to the start piece or the
// end of another row joins on, one drawn up to the goal reaches it, and wobbles are smoothed out.

/** How far in front of a start piece the first domino stands (its thickness is added). */
const NOSE: Partial<Record<PieceKind, number>> = { pendulum: 2.65, car: 7.4, marbleRamp: 21 }
const GOALS: PieceKind[] = ['bell', 'flag', 'cup', 'castle', 'rocket', 'cannon', 'marble', 'tower']
const JOIN = 10

type Point = [number, number]
const spacingOf = (kind: PieceKind): number => PIECES[kind].pathSpacing ?? 6

function smooth(points: Point[]): Point[] {
  const even = posesAlongPath(points, 1).map((p): Point => [p.x, p.z])
  if (even.length < 4) return points
  const out = even.map((_, i): Point => {
    const w = Math.min(3, i, even.length - 1 - i)
    let x = 0, z = 0
    for (let k = i - w; k <= i + w; k++) { x += even[k][0]; z += even[k][1] }
    return [x / (2 * w + 1), z / (2 * w + 1)]
  })
  out.push(points[points.length - 1])
  return out
}

/** Moves the start of a line onto a spot, easing back to where it was drawn over the first 30 cm or so. */
function pull(points: Point[], spot: Point): Point[] {
  const dx = spot[0] - points[0][0], dz = spot[1] - points[0][1]
  const line = posesAlongPath(points, 1), over = Math.max(1, Math.min(32, line.length - 1))
  const out = line.map((p, i): Point => { const k = Math.max(0, 1 - i / over), e = k * k * (3 - 2 * k); return [p.x + dx * e, p.z + dz * e] })
  const end = points[points.length - 1]
  if (line.length > 1) out.push(end)
  return out
}

/** Every piece a drawn row would place, in order. The preview and the editor both use this, so what you see is what you get. */
export function planRow(level: LevelDef, placed: PlacedPiece[], tool: PlaceableKind, raw: Point[], firstId: number): Candidate[] {
  const spacing = spacingOf(tool), half = PIECES[tool].halfExtents[0]
  let points = smooth(raw)
  const start = points[0], end = points[points.length - 1]

  // Where the row starts: in front of a start piece, or one gap on from the end of a row.
  let from: Point | null = null, skipFirst = 0, best = JOIN + 2
  for (const f of level.fixtures) {
    const nose = NOSE[f.kind]
    if (nose === undefined) continue
    const at: Point = [f.x + Math.cos(f.rotY) * (nose + half), f.z - Math.sin(f.rotY) * (nose + half)]
    const d = Math.min(distance(at, start), distance([f.x, f.z], start))
    if (d < best) { best = d; from = at; skipFirst = 0 }
  }
  for (const p of placed) {
    if (!isDomino(p.kind)) continue
    // The end of a row pulls harder than its middle.
    const ahead: Point = [p.x + Math.cos(p.rotY) * spacingOf(p.kind), p.z - Math.sin(p.rotY) * spacingOf(p.kind)]
    const isEnd = !placed.some((q) => q !== p && isDomino(q.kind) && distance([q.x, q.z], ahead) < spacingOf(p.kind) * 0.7)
    const d = distance([p.x, p.z], start) - (isEnd ? 4 : 0)
    if (d < best) { best = d; from = [p.x, p.z]; skipFirst = (spacingOf(p.kind) + spacing) / 2 }
  }
  if (from) points = pull(points, from)

  // Where it ends: up against the goal, or the start of another row.
  let to: Point | null = null
  best = Infinity
  for (const f of [...level.fixtures, ...placed]) {
    const reach = GOALS.includes(f.kind) ? Math.max(...PIECES[f.kind].halfExtents.filter((_, i) => i !== 1)) + JOIN : isDomino(f.kind) ? JOIN - 2 : 0
    const d = distance([f.x, f.z], end)
    if (d < reach && d < best && (!from || distance([f.x, f.z], from) > spacing * 1.5)) { best = d; to = [f.x, f.z] }
  }
  if (to) points = pull([...points].reverse(), to).reverse()

  const out: Candidate[] = []
  let now = placed, id = firstId
  const line = measure(points)
  for (let at = skipFirst; at <= line.length + 1e-9; at += spacing) {
    let c: Candidate | null = null, used = at
    // Half on a step is no way to stand: shuffle along a little to where the ground is flat.
    for (const nudge of [0, -0.6, 0.6, -1.2, 1.2, -1.8, 1.8]) {
      const pose = line.pose(at + nudge)
      const now1 = resolveCandidate(level, now, tool, pose.x, pose.z, pose.rotY, `p${id}`, undefined, { snap: false })
      const flat = now1.ok && isFlat(level, now, now1.piece)
      if (!c || flat) { c = now1; used = at + nudge }
      if (flat || now1.problem === 'offTable' || now1.problem === 'inventory') break
    }
    if (!c || c.problem === 'overlap') continue
    if (c.ok) { now = [...now, c.piece]; id++; at = used }
    out.push(c)
    if (c.problem === 'inventory') break
  }
  return out
}

function isFlat(level: LevelDef, placed: PlacedPiece[], piece: PlacedPiece): boolean {
  const whole = pieceFootprint(piece), f = { ...whole, hx: whole.hx - 0.1, hz: whole.hz - 0.1 }
  const tops = [...level.fixtures, ...placed].flatMap((p) => pieceSupports(p))
  return footprintCorners(f).every(([x, z]) => {
    let y = 0
    for (const s of tops) if (s.y > y && pointInFootprint(x, z, s.footprint)) y = s.y
    return Math.abs(y - piece.y) < 0.05
  })
}
