/* The five rooms, eight levels in each, and the Topple Party table. */
import type { ChapterDef, ChapterId, LevelDef, PlaceableKind } from '../types'
import { makeLevel } from './make'
import { PLANS } from './plans'

export const CHAPTERS: ChapterDef[] = [
  { id: 'desk', name: 'The Study', tagline: 'Your first rows, on the big desk.' },
  { id: 'workshop', name: 'The Workshop', tagline: 'Bridges, stairs and seesaws.' },
  { id: 'playroom', name: 'The Playroom', tagline: 'Cars, springs and marbles.' },
  { id: 'party', name: 'Birthday Party', tagline: 'Cannons, castles and cake.' },
  { id: 'moon', name: 'Moon Base', tagline: 'Everything falls slowly up here.' },
]
export const PARTY_HINT = 'Build anything you like, then topple the lot!'
export const PER_ROOM = 8
export const LEVEL_COUNT = PLANS.reduce((n, c) => n + c.plans.length, 0)

/** Level n, counting from 1. */
export function getLevel(n: number): LevelDef {
  const room = Math.floor((n - 1) / PER_ROOM)
  return makeLevel(PLANS[room].plans[(n - 1) % PER_ROOM], n, PLANS[room].chapter)
}
export const levelName = (n: number): string => PLANS[Math.floor((n - 1) / PER_ROOM)].plans[(n - 1) % PER_ROOM].name
export const roomOf = (n: number): number => Math.floor((n - 1) / PER_ROOM)

/** The free table: a hammer, whatever the box holds, and no goal but the biggest topple. */
export function partyLevel(chapter: ChapterId, box: Partial<Record<PlaceableKind, number>>): LevelDef {
  return {
    id: 0, chapter, name: 'Topple Party', hint: PARTY_HINT, party: true, table: { width: 190, depth: 120 },
    fixtures: [{ id: 'f0-pendulum', kind: 'pendulum', x: -84, y: 0, z: 0, rotY: 0, locked: true }],
    inventory: box, camera: { target: [0, 3, 2], distance: 230, yaw: 0, pitch: 0.85 }, solution: [], gravity: chapter === 'moon' ? 420 : undefined,
  }
}
