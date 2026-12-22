/*
 * A short way to write levels: say where the fixed things stand and how the solution is drawn, in plain numbers, and the dominoes,
 * the tray and the camera are worked out. Directions are in degrees: 0 points right (+X), 90 towards the player (+Z).
 * After changing any level run `node scripts/domino-play.mjs`: it plays them all.
 */
import { PIECES, isDomino, isPlaceable } from '../pieces'
import { planRow, posesAlongPath, resolveCandidate, settleHeights } from '../placement'
import type { ChapterId, FixtureKind, LevelDef, PieceKind, PlaceableKind, PlacedPiece } from '../types'

export type Pt = [number, number]
type Fix = Omit<PlacedPiece, 'id' | 'y'> & { y?: number }
export type Step = { row: PlaceableKind; path: Pt[] } | { put: PlaceableKind; x: number; z: number; dir: number }

const rad = (dir: number): number => (-dir * Math.PI) / 180
export const fix = (kind: FixtureKind | PlaceableKind, x: number, z: number, dir = 0): Fix => ({ kind, x, z, rotY: rad(dir), locked: true })
export const row = (path: Pt[], kind: PlaceableKind = 'domino'): Step => ({ row: kind, path })
export const put = (kind: PlaceableKind, x: number, z: number, dir = 0): Step => ({ put: kind, x, z, dir })

/** A smooth line through the points (Catmull-Rom), a point about every centimetre. */
export function curve(points: Pt[]): Pt[] {
  if (points.length < 3) return points
  const out: Pt[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] ?? p2
    const n = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])))
    for (let k = 0; k < n; k++) {
      const t = k / n
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t)) as Pt)
    }
  }
  out.push(points[points.length - 1])
  return out
}

/** Things go down in order, each on whatever is under it. */
function stand(fixtures: Fix[]): PlacedPiece[] {
  const out: PlacedPiece[] = []
  fixtures.forEach((f, i) => {
    let y = f.y ?? 0
    if (f.y === undefined) for (const under of out) for (const s of PIECES[under.kind].supports) {
      const dx = f.x - under.x, dz = f.z - under.z, c = Math.cos(under.rotY), n = Math.sin(under.rotY)
      if (Math.abs(dx * c - dz * n - s.cx) <= s.hx && Math.abs(dx * n + dz * c - s.cz) <= s.hz) y = Math.max(y, under.y + s.y)
    }
    out.push({ ...f, y, id: `f${i}-${f.kind}`, locked: true })
  })
  return out
}

/** The steps as a pupil's finger would lay them. */
export function lay(level: LevelDef, steps: Step[]): PlacedPiece[] {
  const free: LevelDef = { ...level, inventory: {} }
  let placed: PlacedPiece[] = []
  for (const s of steps) {
    if ('row' in s) placed = [...placed, ...planRow(free, placed, s.row, curve(s.path), placed.length + 1).filter((c) => c.ok).map((c) => c.piece)]
    else {
      const c = resolveCandidate(free, placed, s.put, s.x, s.z, rad(s.dir), `p${placed.length + 1}`, undefined, { snap: false })
      if (c.ok) placed = [...placed, c.piece]
    }
    placed = settleHeights(free, placed)
  }
  return placed
}

export interface Plan {
  name: string
  hint: string
  size: [number, number]
  fixed: Fix[]
  solve: Step[]
  /** Extra pieces on top of the usual quarter more dominoes. */
  spare?: Partial<Record<PlaceableKind, number>>
  gravity?: number
  look?: Partial<LevelDef['camera']>
}

const cache = new WeakMap<Plan, LevelDef>()

/** Worked out when a level is first opened, not when the game loads. */
export function makeLevel(plan: Plan, id: number, chapter: ChapterId): LevelDef {
  const had = cache.get(plan)
  if (had) return had
  const [width, depth] = plan.size
  const level: LevelDef = {
    id, chapter, name: plan.name, hint: plan.hint, table: { width, depth }, fixtures: stand(plan.fixed), inventory: {}, solution: [], gravity: plan.gravity,
    camera: { target: [0, 3, 2], distance: Math.max(width * 1.1, depth * 1.7) + 20, yaw: 0, pitch: 0.85, ...plan.look },
  }
  level.solution = lay(level, plan.solve)
  const count: Partial<Record<PieceKind, number>> = {}
  for (const p of level.solution) count[p.kind] = (count[p.kind] ?? 0) + 1
  for (const [kind, n] of Object.entries(count) as [PieceKind, number][]) if (isPlaceable(kind)) level.inventory[kind] = kind === 'domino' ? Math.ceil(n * 1.25) + 2 : isDomino(kind) ? Math.ceil(n * 1.2) : n
  for (const [kind, n] of Object.entries(plan.spare ?? {}) as [PlaceableKind, number][]) level.inventory[kind] = (level.inventory[kind] ?? 0) + n
  cache.set(plan, level)
  return level
}

export { posesAlongPath }
