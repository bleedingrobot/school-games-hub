/** The game's pictures for buttons: a small painted picture for each piece, and plain line pictures for the rest. */
import type { ReactNode } from 'react'
import type { PlaceableKind } from '../game/types'

const pic = (children: ReactNode, size: number) => <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">{children}</svg>
const domino = (x: number, y: number, w: number, h: number, fill: string) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={w * 0.2} fill={fill} stroke="#00000030" />
    <path d={`M${x + 1.5} ${y + h / 2}h${w - 3}`} stroke="#fff" strokeWidth="1.5" />
    <circle cx={x + w / 2} cy={y + h / 4} r={w * 0.14} fill="#fff" />
    <circle cx={x + w * 0.3} cy={y + h * 0.68} r={w * 0.12} fill="#fff" />
    <circle cx={x + w * 0.7} cy={y + h * 0.82} r={w * 0.12} fill="#fff" />
  </g>
)

const PICTURES: Record<PlaceableKind, ReactNode> = {
  domino: <>{domino(4, 12, 9, 20, '#ff5d5d')}{domino(15.5, 12, 9, 20, '#ffb02e')}{domino(27, 12, 9, 20, '#4aa8ff')}</>,
  tallDomino: domino(13.5, 4, 13, 32, '#9b72ff'),
  giant: domino(9, 1.5, 22, 37, '#ff5fa2'),
  ramp: <path d="M4 33h32L4 12z" fill="#e2a25b" stroke="#8f5a22" strokeWidth="1.5" strokeLinejoin="round" />,
  stairs: <path d="M4 34V10h11v8h11v8h10v8z" fill="#c98645" stroke="#8f5a22" strokeWidth="1.5" strokeLinejoin="round" />,
  lever: <><path d="M20 22l7 12H13z" fill="#8b95a7" /><rect x="2" y="17" width="36" height="5" rx="2.5" fill="#e2a25b" stroke="#8f5a22" strokeWidth="1.2" transform="rotate(-14 20 20)" /></>,
  marble: <><circle cx="20" cy="20" r="14" fill="#e9f7ff" stroke="#6aa9d6" strokeWidth="1.5" /><path d="M9 14q10 12 22 2M8 25q12-10 24 2" stroke="#2f8cff" strokeWidth="4" fill="none" /><circle cx="15" cy="13" r="3" fill="#fff" /></>,
  bridge: <><rect x="1" y="13" width="38" height="6" rx="2" fill="#e2a25b" stroke="#8f5a22" strokeWidth="1.2" /><path d="M4 19v14h7V19zM29 19v14h7V19z" fill="#8b95a7" /></>,
  spring: <><path d="M11 32l18-5-18-5 18-5" stroke="#e03131" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x="7" y="8" width="26" height="6" rx="3" fill="#ffc93c" /><rect x="6" y="33" width="28" height="4" rx="2" fill="#8b95a7" /></>,
  cannon: <><rect x="8" y="11" width="28" height="13" rx="6" fill="#2f8cff" transform="rotate(-12 20 18)" /><circle cx="17" cy="28" r="8" fill="#ffc93c" stroke="#a97a00" strokeWidth="1.5" /><circle cx="17" cy="28" r="2.5" fill="#a97a00" /><circle cx="6" cy="22" r="4" fill="#e03131" /></>,
  tower: <g fill="#e2a25b" stroke="#8f5a22" strokeWidth="1.4"><path d="M2 26h12v11H2zM14 26h12v11H14zM26 26h12v11H26zM8 15h12v11H8zM20 15h12v11H20zM14 4h12v11H14z" /></g>,
}
export const PieceIcon = ({ kind, size = 34 }: { kind: PlaceableKind; size?: number }) => pic(PICTURES[kind], size)

const LINES = {
  left: 'M4 9h9a6 6 0 1 1-6 6M4 9l4-4M4 9l4 4',
  right: 'M20 9h-9a6 6 0 1 0 6 6M20 9l-4-4M20 9l-4 4',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  top: 'M4 8l8-4 8 4-8 4zM12 12v8M8.5 17l3.5 3.5 3.5-3.5',
  fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  hand: 'M8 13V6a1.8 1.8 0 0 1 3.6 0v5V4a1.8 1.8 0 0 1 3.6 0v7V6a1.8 1.8 0 0 1 3.6 0v8a7 7 0 0 1-7 7c-3 0-4.500-1.500-6-4l-2.300-4a1.700 1.700 0 0 1 2.900-1.800z',
  play: 'M6 4l14 8-14 8z',
  stop: 'M6 6h12v12H6z',
} as const
export function Glyph({ name, size = 24 }: { name: keyof typeof LINES; size?: number }) {
  const solid = name === 'play' || name === 'stop'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={solid ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={LINES[name]} />
    </svg>
  )
}
export function StarPic({ on, size = 24 }: { on: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.500l2.900 6.400 7 .7-5.300 4.800 1.600 6.900-6.200-3.600-6.200 3.600 1.600-6.900-5.300-4.800 7-.7z" fill={on ? '#ffcc33' : 'rgba(120,130,160,.28)'} stroke={on ? '#c9861a' : 'rgba(90,100,130,.55)'} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}
