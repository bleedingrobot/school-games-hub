/**
 * Stand-in drawings for the aliens of Planet Numora (docs/plans/monsters-alien-world/PLAN.md section 3), used until
 * James's painted pictures arrive (art/painted.ts swaps them in by file name). Properly weird on purpose: jelly cubes,
 * floating eyeballs, tentacle kites, crystal snails, clouds with teeth. Each family is one body shape plus how many
 * eyes and feelers it has; grown forms get bigger and get more of them.
 */
import type { ReactNode } from 'react';
import { OUTLINE, type Palette } from './parts';

type Shape = 'cube' | 'blob' | 'kite' | 'snail' | 'eyeball' | 'cloud' | 'mushroom' | 'gem';
type Stage = 1 | 2 | 3;

/** EASY TO EDIT: each alien family's body and how many eyes it starts with. */
const LOOK: Record<string, { shape: Shape; eyes: number }> = {
  blorbit: { shape: 'cube', eyes: 1 }, squishle: { shape: 'blob', eyes: 3 }, gloopop: { shape: 'blob', eyes: 2 },
  zappik: { shape: 'gem', eyes: 2 }, kitelash: { shape: 'kite', eyes: 1 }, fizzlit: { shape: 'cloud', eyes: 2 },
  zingle: { shape: 'gem', eyes: 1 }, glintsnail: { shape: 'snail', eyes: 2 }, quartzling: { shape: 'cube', eyes: 2 },
  floatbit: { shape: 'eyeball', eyes: 1 }, squonk: { shape: 'blob', eyes: 1 }, tumblob: { shape: 'cube', eyes: 3 },
  puffpod: { shape: 'mushroom', eyes: 2 }, fungeye: { shape: 'mushroom', eyes: 1 }, mossmop: { shape: 'blob', eyes: 2 },
  eyebob: { shape: 'eyeball', eyes: 1 }, chompuff: { shape: 'cloud', eyes: 3 }, shadoodle: { shape: 'kite', eyes: 2 },
};

/** The drawing a rare alien, space giant or the Star Keeper borrows until it is painted: a family of the same type. */
const BORROW: Record<string, string> = {
  wobbluxe: 'blorbit', gloopling: 'squishle', plasmink: 'kitelash', geodon: 'quartzling', prismite: 'glintsnail', starkeeper: 'zingle',
  orbitoad: 'squonk', sporacorn: 'puffpod', nullowl: 'eyebob', snoozlet: 'chompuff',
};

const body = (c: Palette) => ({ fill: c.main, stroke: c.dark, strokeWidth: 2.6, strokeLinejoin: 'round' as const });

/** A row of alien eyes (one big one in the middle when there is only one). */
function AlienEyes({ x, y, n, r }: { x: number; y: number; n: number; r: number }) {
  const gap = r * 2.4;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ex = x + (i - (n - 1) / 2) * gap;
        const big = n === 1 ? r * 1.5 : r;
        return (
          <g key={i}>
            <circle cx={ex} cy={y} r={big} fill="#fff" stroke={OUTLINE} strokeWidth="1.8" />
            <circle cx={ex + big * 0.2} cy={y + big * 0.1} r={big * 0.5} fill={OUTLINE} />
            <circle cx={ex + big * 0.35} cy={y - big * 0.2} r={big * 0.18} fill="#fff" />
          </g>
        );
      })}
    </>
  );
}

/** Wobbly feelers on top, more as it grows. */
function Feelers({ x, y, n, c }: { x: number; y: number; n: number; c: Palette }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const fx = x + (i - (n - 1) / 2) * 16;
        return (
          <g key={i}>
            <path d={`M${fx} ${y} q${(i % 2 ? 6 : -6)} -10 ${(i % 2 ? 2 : -2)} -18`} stroke={c.dark} strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx={fx + (i % 2 ? 2 : -2)} cy={y - 19} r="4" fill={c.accent} stroke={OUTLINE} strokeWidth="1.5" />
          </g>
        );
      })}
    </>
  );
}

function shapeOf(shape: Shape, s: Stage, c: Palette, eyes: number): ReactNode {
  const g = 1 + (s - 1) * 0.12;
  const n = Math.min(eyes + s - 1, 5);
  switch (shape) {
    case 'cube':
      return (
        <>
          <Feelers x={60} y={50 - s * 3} n={s} c={c} />
          <rect x={60 - 28 * g} y={50 - s * 3} width={56 * g} height={54 + s * 3} rx="12" {...body(c)} opacity="0.92" />
          <rect x={60 - 18 * g} y={58} width={14} height={10} rx="4" fill={c.light} opacity="0.7" />
          <AlienEyes x={60} y={72} n={n} r={6} />
          <path d="M50 90 q10 6 20 0" stroke={OUTLINE} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      );
    case 'blob':
      return (
        <>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${44 + i * 16} 96 l${(i - 1) * 4} 12`} stroke={c.dark} strokeWidth="6" strokeLinecap="round" />
          ))}
          <path d={`M${60 - 32 * g} 96 C${60 - 36 * g} 60 ${60 - 16 * g} ${40 - s * 4} 60 ${40 - s * 4} C${60 + 16 * g} ${40 - s * 4} ${60 + 36 * g} 60 ${60 + 32 * g} 96 Z`} {...body(c)} />
          <AlienEyes x={60} y={66} n={n} r={6} />
          <path d="M48 84 q12 8 24 0" stroke={OUTLINE} strokeWidth="2.4" fill={c.dark} strokeLinecap="round" />
        </>
      );
    case 'kite':
      return (
        <>
          {Array.from({ length: 2 + s }, (_, i) => (
            <path key={i} d={`M${48 + i * (24 / (1 + s))} 84 q${i % 2 ? 8 : -8} 12 0 24`} stroke={c.dark} strokeWidth="4" fill="none" strokeLinecap="round" />
          ))}
          <path d={`M60 ${26 - s * 4} L${60 + 30 * g} 60 L60 88 L${60 - 30 * g} 60 Z`} {...body(c)} />
          <path d={`M60 ${30 - s * 4} L60 84 M${64 - 28 * g} 60 L${56 + 28 * g} 60`} stroke={c.light} strokeWidth="2" opacity="0.8" />
          <AlienEyes x={60} y={56} n={n} r={5} />
        </>
      );
    case 'snail':
      return (
        <>
          <path d="M26 100 q10 -14 40 -12 q24 2 34 12 Z" {...body(c)} />
          <Feelers x={90} y={84} n={2} c={c} />
          <path d={`M54 ${92} l${-14 * g} ${-30 * g} l${14 * g} ${-18 * g} l${14 * g} ${18 * g} Z`} fill={c.accent} stroke={OUTLINE} strokeWidth="2" opacity="0.95" />
          {s >= 2 && <path d={`M66 ${90} l${-8 * g} ${-24 * g} l${10 * g} ${-10 * g} l${8 * g} ${14 * g} Z`} fill={c.light} stroke={OUTLINE} strokeWidth="1.6" />}
          <AlienEyes x={90} y={86} n={Math.min(n, 2)} r={4} />
        </>
      );
    case 'eyeball':
      return (
        <>
          <path d="M48 100 q12 -8 24 0" stroke={c.dark} strokeWidth="3" fill="none" opacity="0.5" />
          <circle cx="60" cy={62 - s * 2} r={28 * g} fill="#f8fafc" stroke={c.dark} strokeWidth="3" />
          <path d={`M${60 - 26 * g} ${58} q12 6 20 -4 M${60 + 26 * g} ${66} q-10 -4 -18 6`} stroke="#ef4444" strokeWidth="1.4" fill="none" />
          <circle cx="62" cy={62 - s * 2} r={14 * g} fill={c.main} stroke={OUTLINE} strokeWidth="2" />
          <circle cx="63" cy={62 - s * 2} r={7 * g} fill={OUTLINE} />
          <circle cx="66" cy={57 - s * 2} r={3} fill="#fff" />
          {s >= 2 && <Feelers x={60} y={34 - s * 4} n={s} c={c} />}
        </>
      );
    case 'cloud':
      return (
        <>
          {[[-20, 0], [0, -12], [20, 0], [-10, 10], [10, 10]].map(([dx, dy], i) => (
            <circle key={i} cx={60 + dx * g} cy={62 + dy} r={18 * g} {...body(c)} />
          ))}
          <AlienEyes x={60} y={58} n={n} r={5} />
          <path d="M42 76 h36 v8 h-36 Z" fill={OUTLINE} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${43 + i * 6} 76 l3 5 l3 -5`} fill="#fff" />
          ))}
        </>
      );
    case 'mushroom':
      return (
        <>
          <rect x="46" y="66" width="28" height="36" rx="10" fill={c.light} stroke={c.dark} strokeWidth="2.4" />
          <path d={`M${60 - 38 * g} 70 Q60 ${16 - s * 6} ${60 + 38 * g} 70 Z`} {...body(c)} />
          {[[-18, 52], [6, 40], [22, 58]].slice(0, 1 + s).map(([dx, y], i) => (
            <circle key={i} cx={60 + dx} cy={y} r="5" fill={c.accent} opacity="0.9" />
          ))}
          <AlienEyes x={60} y={82} n={n} r={4.5} />
        </>
      );
    case 'gem':
      return (
        <>
          <path d={`M60 ${24 - s * 4} L${60 + 28 * g} 52 L${60 + 18 * g} 98 L${60 - 18 * g} 98 L${60 - 28 * g} 52 Z`} {...body(c)} />
          <path d={`M60 ${24 - s * 4} L60 98 M${60 - 28 * g} 52 L${60 + 28 * g} 52`} stroke={c.light} strokeWidth="2" opacity="0.8" />
          <AlienEyes x={60} y={66} n={n} r={5} />
          {s === 3 && <path d="M30 30 l6 6 M90 30 l-6 6 M20 60 h8 M92 60 h8" stroke={c.accent} strokeWidth="3" strokeLinecap="round" />}
        </>
      );
  }
}

/** The stand-in drawing for an alien family, or undefined for a family that isn't an alien. */
export function alienDrawing(family: string, stage: Stage, final: boolean): ((c: Palette) => ReactNode) | undefined {
  const own = LOOK[family];
  const look = own ?? LOOK[BORROW[family]];
  if (!look) return undefined;
  const drawStage: Stage = own ? stage : final ? 3 : 2;
  return (c) => shapeOf(look.shape, drawStage, c, look.eyes);
}
