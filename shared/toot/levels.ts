/** Toot Together's 24 levels and Wild River, put together from stretches of river (rivers.ts and the ones here). */
import { createRng } from './math'
import { RIVERS } from './rivers'
import { type BakedCourse, bakeCourse, type ItemDef, type PieceDef, type ThemeId } from './track'

/** Stretches made for the hub: gentler ones, and a few that only two hippos would enjoy. */
const HUB: Record<string, PieceDef[]> = {
  float: [
    { len: 24, width: 13, flow: 2.2, items: [{ kind: 'boost', at: 12 }] },
    { len: 28, turn: 25, width: 13 },
    { len: 24, turn: -25, width: 13, items: [{ kind: 'rock', at: 12, d: 0 }] },
    { len: 18, width: 13, items: [{ kind: 'pickup', at: 9, d: 0, item: 'beans' }] },
  ],
  rocks: [
    { len: 22, width: 14, flow: 2 },
    { len: 30, width: 14, items: [{ kind: 'rock', at: 4, d: -3.4 }, { kind: 'rock', at: 15, d: 3.2 }, { kind: 'rock', at: 26, d: -2.8 }] },
    { len: 28, turn: 40, width: 13, items: [{ kind: 'boost', at: 14 }] },
    { len: 22, turn: -30, width: 13, items: [{ kind: 'mine', at: 11, d: 0 }] },
  ],
  pinball: [
    { len: 20, width: 15, flow: 2.2 },
    { len: 34, width: 16, items: [{ kind: 'bumper', at: 4, d: 0 }, { kind: 'bumper', at: 14, d: -4 }, { kind: 'bumper', at: 14, d: 4 }, { kind: 'bumper', at: 24, d: 0 }] },
    { len: 26, turn: -35, width: 13, items: [{ kind: 'pickup', at: 13, d: 0, item: 'chili' }] },
    { len: 22, width: 13, items: [{ kind: 'mace', at: 12, amp: 3.6, period: 5 }] },
  ],
  weeds: [
    { len: 22, width: 13, flow: 2.2 },
    { len: 24, width: 13, items: [{ kind: 'kelp', at: 4, len: 14, d: -3, w: 7 }] },
    { len: 28, turn: 35, width: 14, items: [{ kind: 'whirlpool', at: 14, d: -3, pull: 9 }] },
    { len: 24, turn: -20, width: 13, items: [{ kind: 'kelp', at: 4, len: 14, d: 3, w: 7 }, { kind: 'pickup', at: 20, d: 2.5, item: 'beans' }] },
  ],
  doors: [
    { len: 22, width: 13, flow: 2 },
    { len: 26, width: 13, items: [{ kind: 'fence', at: 13, gap: 7, amp: 2, period: 6 }] },
    { len: 26, turn: 35, width: 12, items: [{ kind: 'boost', at: 6 }] },
    { len: 26, width: 13, items: [{ kind: 'fence', at: 14, gap: 6.5, amp: 2.4, period: 6, phase: 0.4 }] },
  ],
  skate: [
    { len: 22, width: 13, flow: 2 },
    { len: 30, turn: 30, width: 13, ice: true, items: [{ kind: 'rock', at: 16, d: 0 }] },
    { len: 26, turn: -45, width: 13, ice: true, items: [{ kind: 'pickup', at: 13, d: -2.5, item: 'chili' }] },
    { len: 24, width: 13, items: [{ kind: 'sweeper', at: 12, side: 1, len: 6.5, swing: 70, period: 4.6 }] },
  ],
  embers: [
    { len: 22, width: 13, flow: 2.2 },
    { len: 28, width: 13, items: [{ kind: 'flame', at: 8, side: 1, period: 4, len: 7 }, { kind: 'flame', at: 21, side: -1, period: 4, len: 7, phase: 0.5 }] },
    { len: 28, turn: -40, width: 13, items: [{ kind: 'geyser', at: 14, d: 0, period: 4.4 }] },
    { len: 20, width: 13, items: [{ kind: 'pickup', at: 10, d: 0, item: 'prune' }] },
  ],
  sluice: [
    { len: 22, width: 12, flow: 2 },
    { len: 24, width: 12, items: [{ kind: 'gate', at: 12, period: 5, open: 0.5 }] },
    { len: 28, turn: 40, width: 13, items: [{ kind: 'slider', at: 14, len: 4.5, amp: 3, period: 4.8 }] },
    { len: 24, width: 12, items: [{ kind: 'gate', at: 12, period: 5, open: 0.5, phase: 0.4 }] },
  ],
}

const flipItem = (i: ItemDef): ItemDef => {
  const o = { ...i } as Record<string, unknown> & { kind: string }
  if (typeof o.d === 'number') o.d = -o.d
  if (typeof o.side === 'number') o.side = -o.side
  if (typeof o.push === 'number') o.push = -o.push
  if (o.kind === 'whirlpool') o.swirl = -((o.swirl as number | undefined) ?? 5)
  if (o.kind === 'spinner') o.speed = -(o.speed as number)
  return o as unknown as ItemDef
}
/** The same stretch in a mirror. */
const flip = (p: PieceDef): PieceDef => ({ ...p, ...(p.turn ? { turn: -p.turn } : {}), left: p.right, right: p.left, items: p.items?.map(flipItem) })

/** `lazy1`, or `-lazy1` for its mirror image. */
export function stretch(name: string): PieceDef[] {
  const id = name.replace('-', '')
  const at = /^([a-z]+)(\d)$/.exec(id)
  const pieces: PieceDef[] = at ? RIVERS[at[1] as keyof typeof RIVERS][+at[2]] : HUB[id]
  return name.startsWith('-') ? pieces.map(flip) : pieces
}
export const STRETCHES: readonly string[] = [...Object.entries(RIVERS).flatMap(([k, l]) => l.map((_, i) => `${k}${i}`)), ...Object.keys(HUB)]

export interface TootLevel {
  name: string
  theme: ThemeId
  river: string
  parts: string[]
  /** Seconds for the clock star. */
  par: number
  /** Where the golden ducks float: metres down river, metres right of the middle. */
  ducks: [number, number][]
}

const lv = (name: string, parts: string, par: number, ducks: [number, number][]) => ({ name, parts: parts.split(' '), par, ducks })
const RIVER_LIST: { river: string; theme: ThemeId; levels: ReturnType<typeof lv>[] }[] = [
  { river: 'Lazy River', theme: 'meadow', levels: [
    lv('First Toots', 'float lazy0', 65, [[98, 4.4], [159, -3.9], [199, 3.9]]),
    lv('Bumper Bend', '-lazy0 rocks pinball', 90, [[104, -3.9], [205, 4.8], [305, -5.9]]),
    lv('Windmill Water', 'lazy1 lazy2 lazy3', 95, [[120, 3.4], [203, -5.9], [333, 3.9]]),
  ] },
  { river: 'Bayou Bends', theme: 'bayou', levels: [
    lv('Weedy Wander', 'weeds bayou0 -rocks', 95, [[106, -4.9], [184, 3.9], [286, -4.8]]),
    lv('Whirlpool Wood', 'doors bayou1 -lazy2', 90, [[134, 4.4], [205, -4.9], [317, 3]]),
    lv('Gator Gates', 'bayou2 -weeds bayou3', 110, [[84, -3.9], [206, 4.9], [310, -5.9]]),
  ] },
  { river: 'Volcano Peak', theme: 'volcano', levels: [
    lv('Warm Rocks', 'embers volcano0 -pinball', 95, [[110, 4.4], [232, -2.6], [336, 4.4]]),
    lv('Geyser Gulch', 'volcano1 volcano2 -embers', 110, [[142, -4.1], [271, 3.9], [337, -4.4]]),
    lv('Crusher Corridor', 'volcano3 volcano4 volcano5', 120, [[122, 2.5], [193, -1.7], [389, 1.9]]),
  ] },
  { river: 'Frostbite Falls', theme: 'glacier', levels: [
    lv('Slip and Slide', 'skate frost0 -doors', 100, [[72, -4.4], [209, 3.9], [273, -4.4]]),
    lv('Swinging Booms', 'frost1 frost2 -skate', 115, [[116, 3.9], [217, -2.5], [317, 4.4]]),
    lv('The Frozen Falls', 'frost3 -frost0 frost4', 100, [[96, -4.8], [213, 3], [277, -3.9]]),
  ] },
  { river: 'Sunken Temple', theme: 'temple', levels: [
    lv('Temple Steps', 'sluice temple0 -embers', 90, [[120, 3.9], [204, -3.4], [260, 4.4]]),
    lv('Fire Traps', 'temple1 -sluice temple2', 90, [[68, -3.4], [182, 3.9], [294, -4.3]]),
    lv('Secret Chamber', 'temple3 -temple0 temple4', 100, [[142, 3.5], [213, -3.4], [305, 2.9]]),
  ] },
  { river: 'Canyon Run', theme: 'canyon', levels: [
    lv('Red Rock Rapids', 'canyon0 canyon1 canyon2', 125, [[100, -2.9], [295, 1.8], [387, -5.4]]),
    lv('The Big Drop', 'canyon3 -canyon0 canyon4', 135, [[126, 4.9], [283, -2.9], [411, 3]]),
    lv('Edge of the World', 'canyon5 -canyon2 canyon6', 135, [[114, -2.8], [233, 5.4], [485, -4.3]]),
  ] },
  { river: "Dragon's Gullet", theme: 'volcano', levels: [
    lv("Dragon's Tongue", 'dragon0 dragon1 -volcano1', 110, [[92, 4], [242, -4.9], [366, 4.1]]),
    lv('Burning Rapids', 'dragon2 dragon3 -dragon0', 115, [[90, -2.1], [225, 2.5], [339, -4.3]]),
    lv("Dragon's Belly", 'dragon4 -dragon1 dragon5', 140, [[68, 4.4], [251, -4.9], [325, 2]]),
  ] },
  { river: "Kraken's Wake", theme: 'storm', levels: [
    lv('Storm Warning', 'kraken0 kraken1 -bayou1', 115, [[130, -3.9], [239, 3.9], [397, -4.9]]),
    lv('Ghost Ships', 'kraken2 kraken3 -kraken0', 140, [[128, 3], [319, -3], [425, 3]]),
    lv("The Kraken's Wake", 'kraken4 -kraken2 kraken5', 145, [[162, -4.9], [309, 5.4], [495, -4.3]]),
  ] },
]
export const LEVELS: readonly TootLevel[] = RIVER_LIST.flatMap((r) => r.levels.map((l) => ({ ...l, river: r.river, theme: r.theme })))
export const DUCKS = 3

/** Level 0 is Wild River: stretches picked by the match's seed, harder and harder, further than anyone will get. */
export const WILD = 0
const WILD_PARTS = 24
const WILD_THEMES: ThemeId[] = ['meadow', 'bayou', 'canyon', 'glacier', 'temple', 'volcano', 'storm']
const WILD_TIERS: string[][] = [
  ['float', 'lazy0', 'rocks', 'pinball', 'weeds'],
  ['lazy1', 'lazy2', 'lazy3', 'doors', 'skate', 'embers', 'sluice', 'bayou0'],
  ['bayou1', 'bayou2', 'bayou3', 'volcano0', 'volcano1', 'volcano2', 'frost0', 'frost1', 'temple0', 'canyon0', 'canyon1', 'canyon2'],
  ['volcano3', 'volcano4', 'volcano5', 'frost2', 'frost3', 'frost4', 'temple1', 'temple2', 'temple3', 'canyon3', 'canyon4', 'canyon5', 'canyon6', 'dragon0', 'dragon2', 'kraken0'],
  ['temple4', 'dragon1', 'dragon3', 'dragon4', 'dragon5', 'kraken1', 'kraken2', 'kraken3', 'kraken4', 'kraken5'],
]
/** Where each tier starts, by stretch. */
const WILD_FROM = [0, 2, 5, 9, 14]

const HEAD: PieceDef[] = [
  { len: 28, width: 20, flow: 0.25, shelf: 10 },
  { len: 12, width: 11, flow: 1.8, shelf: 7 },
]
const TAIL: PieceDef[] = [
  { len: 10, finish: true, width: 16, flow: 1.2 },
  { len: 26, width: 20, flow: 0.15, shelf: 10 },
]
const turnOf = (pieces: PieceDef[]) => pieces.reduce((n, p) => n + (p.turn ?? 0), 0)

function courseOf(parts: readonly string[], theme: ThemeId): BakedCourse {
  const pieces = [...HEAD]
  parts.forEach((name, k) => {
    stretch(name).forEach((p, i) => pieces.push(i ? p : { ...p, flow: p.flow ?? 2, width: p.width ?? 10, ...(k ? { checkpoint: true } : { start: true }) }))
  })
  return bakeCourse({ theme, startHeading: 0, pieces: [...pieces, ...TAIL] })
}

/** Which stretches a Wild River has, each the way round that keeps the river heading much the same way. */
export function wildParts(seed: number): string[] {
  const rng = createRng(seed)
  const parts: string[] = []
  let heading = 0
  for (let k = 0; k < WILD_PARTS; k++) {
    const tier = WILD_FROM.filter((f) => k >= f).length - 1
    const from = WILD_TIERS[k > 20 && rng.next() < 0.4 ? 3 : tier].filter((n) => !parts.slice(-6).some((p) => p.replace('-', '') === n))
    const name = rng.pick(from.length ? from : WILD_TIERS[tier])
    const turn = turnOf(stretch(name))
    const mirror = turn && heading ? Math.sign(turn) === Math.sign(heading) : rng.next() < 0.5
    heading += mirror ? -turn : turn
    parts.push(mirror ? `-${name}` : name)
  }
  return parts
}

export interface Course extends BakedCourse {
  /** Each snack's and each duck's place in `items`. */
  snacks: number[]
  ducks: number[]
}

const baked = new Map<string, Course>()
/** The river of a level, or of a Wild River with this seed. Built once. */
export function courseFor(level: number, seed: number): Course {
  const key = level === WILD ? `w${seed}` : String(level)
  let c = baked.get(key)
  if (!c) {
    const l = LEVELS[level - 1]
    const b = l ? courseOf(l.parts, l.theme) : courseOf(wildParts(seed), WILD_THEMES[(seed >>> 3) % WILD_THEMES.length])
    if (l) for (const [s, d] of l.ducks) b.items.push(place(b, s, { kind: 'duck', at: 0, d }))
    const those = (kind: ItemDef['kind']) => b.items.flatMap((it, i) => (it.def.kind === kind ? [i] : []))
    c = { ...b, snacks: those('pickup'), ducks: those('duck') }
    if (baked.size > 6) baked.clear()
    baked.set(key, c)
  }
  return c
}

function place(b: BakedCourse, s: number, def: ItemDef) {
  let i = 0
  while (i < b.count - 1 && b.s[i] < s) i++
  return { def, index: i, s: b.s[i], x: b.x[i], y: b.y[i], z: b.z[i], hx: b.hx[i], hz: b.hz[i], hw: b.hw[i] }
}

/** Metres of river from the start line. */
export const metres = (c: BakedCourse, s: number) => Math.max(0, Math.round(s - c.startS))
export const starsFor = (level: number, ducks: number, secs: number) => 1 + (ducks >= DUCKS ? 1 : 0) + (secs <= (LEVELS[level - 1]?.par ?? 0) ? 1 : 0)
