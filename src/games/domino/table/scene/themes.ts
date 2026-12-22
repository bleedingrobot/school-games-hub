/*
 * Chapter visual themes: the colour palette, table dressing, room and lighting that give each of
 * the five rooms a distinct, warm diorama look.
 * Consumed by materials.ts (part materials), Diorama.tsx (table, room and lighting) and PiecesView.
 */

import type { ChapterId } from '../game/types'

export interface ChapterTheme {
  fog: { color: string; near: number; far: number }
  table: {
    /** Primary slab colour (walnut / brushed steel / plastic frame). */
    color: string
    roughness: number
    metalness: number
    kind: 'feltInset' | 'metalBench' | 'playmat' | 'cloth' | 'regolith'
    /** Secondary tone: felt inset / pegboard backdrop / second playmat check colour. */
    insetColor: string
    insetRoughness: number
  }
  tableEdge: string
  /** The room around the table: wall gradient (top / bottom), floor and baseboard. */
  room: { wall: string; wallBottom: string; floor: string; trim: string }
  /** Moulded-plastic piece colour (ramps, cups). */
  accent: string
  ambient: string
  hemisphere: { sky: string; ground: string }
  keyLight: { color: string; intensity: number }
}

export const THEMES: Record<ChapterId, ChapterTheme> = {
  desk: {
    fog: { color: '#7d5638', near: 1400, far: 3200 },
    table: {
      color: '#4b2c1a',
      roughness: 0.3,
      metalness: 0.05,
      kind: 'feltInset',
      insetColor: '#2f8a63',
      insetRoughness: 0.95,
    },
    tableEdge: '#3b2114',
    room: { wall: '#c99a6b', wallBottom: '#7d5638', floor: '#6a4527', trim: '#f0dcc0' },
    accent: '#e8590c',
    ambient: '#ffe9cf',
    hemisphere: { sky: '#fff0d8', ground: '#8a6644' },
    keyLight: { color: '#ffe2b8', intensity: 2.8 },
  },
  workshop: {
    fog: { color: '#4c6a86', near: 1400, far: 3200 },
    table: {
      color: '#6f767c',
      roughness: 0.55,
      metalness: 0.55,
      kind: 'metalBench',
      insetColor: '#b58e5f',
      insetRoughness: 0.85,
    },
    tableEdge: '#4c5157',
    room: { wall: '#8fb6d6', wallBottom: '#54789a', floor: '#6d7681', trim: '#f2c14e' },
    accent: '#e8590c',
    ambient: '#eaf4ff',
    hemisphere: { sky: '#e6f2ff', ground: '#6b7783' },
    keyLight: { color: '#eef3ff', intensity: 2.4 },
  },
  playroom: {
    fog: { color: '#e9bfcd', near: 1400, far: 3200 },
    table: {
      color: '#eeb4c8',
      roughness: 0.25,
      metalness: 0,
      kind: 'playmat',
      insetColor: '#a3d2ee',
      insetRoughness: 0.5,
    },
    tableEdge: '#d97a9c',
    room: { wall: '#ebbfcf', wallBottom: '#c9a0b3', floor: '#c8b49a', trim: '#fff4e0' },
    accent: '#ff6b6b',
    ambient: '#ffe9ef',
    hemisphere: { sky: '#ffe3ec', ground: '#9fc9e3' },
    keyLight: { color: '#fff6e0', intensity: 2.2 },
  },
  party: {
    fog: { color: '#b58cf0', near: 1400, far: 3200 },
    table: { color: '#fff3fa', roughness: 0.8, metalness: 0, kind: 'cloth', insetColor: '#ffd7ec', insetRoughness: 0.9 },
    tableEdge: '#ff7ab8',
    room: { wall: '#b9a2ff', wallBottom: '#8a6de0', floor: '#ffcf8a', trim: '#ffffff' },
    accent: '#3fb8ff',
    ambient: '#fff0ff',
    hemisphere: { sky: '#fff3ff', ground: '#d9a6e8' },
    keyLight: { color: '#fff4de', intensity: 2.3 },
  },
  moon: {
    fog: { color: '#141a3c', near: 1600, far: 3600 },
    table: { color: '#c3c8d8', roughness: 1, metalness: 0, kind: 'regolith', insetColor: '#a4aabf', insetRoughness: 1 },
    tableEdge: '#7f86a3',
    room: { wall: '#1c2560', wallBottom: '#3a4aa0', floor: '#8d94ad', trim: '#aab2cf' },
    accent: '#ff7a3d',
    ambient: '#cfdcff',
    hemisphere: { sky: '#dfe7ff', ground: '#5f6a99' },
    keyLight: { color: '#ffffff', intensity: 2.7 },
  },
}
