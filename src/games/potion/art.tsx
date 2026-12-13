import type { ReactElement } from 'react';
import { MAKERS } from '../../../shared/potion/config';

/**
 * Potion Shop's pictures (docs/POTION-ART-PLAN.md): one for each maker kind, the moonstone, Pip the shop cat and the shop
 * backdrop. A painting is used when there is one in art/paint/; otherwise the drawn SVG stand-in below shows.
 */
const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const painted = (path: string): string | undefined => FILES[`./art/paint/${path}.webp`];

/** The workshop the whole game happens in (Room A, James's pick, 29 Nov 2026), big and small, if painted. */
export const WORKSHOP_BACK = painted('back/workshop');
export const WORKSHOP_BACK_SMALL = painted('back/workshop-800');

/** A shop front's painting (back/<id>.webp, docs/POTION-DECOR-PLAN.md section 3), big and small; the workshop if not painted. */
export function frontBack(id: string): { big?: string; small?: string } {
  const big = painted(`back/${id}`);
  return big ? { big, small: painted(`back/${id}-800`) ?? big } : { big: WORKSHOP_BACK, small: WORKSHOP_BACK_SMALL };
}

const Img = ({ src, size }: { src: string; size: number }) => (
  <img src={src} width={size} height={size} alt="" aria-hidden="true" draggable={false} style={{ objectFit: 'contain' }} />
);

const glass = '#d9e6f2';

/** One picture per kind, in MAKERS order. */
const KINDS: ((s: number) => ReactElement)[] = [
  // Little cauldron
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="18" rx="15" ry="4" fill="#7df0a8" />
      <path d="M9 18 Q9 38 24 38 Q39 38 39 18 Z" fill="#3a3346" />
      <rect x="12" y="37" width="4" height="6" rx="1" fill="#3a3346" />
      <rect x="32" y="37" width="4" height="6" rx="1" fill="#3a3346" />
      <circle cx="20" cy="12" r="2.5" fill="#7df0a8" opacity="0.8" />
      <circle cx="28" cy="8" r="1.8" fill="#7df0a8" opacity="0.6" />
    </svg>
  ),
  // Herb garden
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="8" y="30" width="32" height="12" rx="3" fill="#a0652e" />
      <path d="M14 30 Q12 18 18 12 Q19 22 16 30 Z" fill="#4fb35a" />
      <path d="M24 30 Q24 14 30 8 Q30 22 26 30 Z" fill="#6fd06b" />
      <path d="M33 30 Q36 20 40 18 Q38 26 35 30 Z" fill="#4fb35a" />
      <circle cx="30" cy="9" r="2" fill="#f6e36a" />
    </svg>
  ),
  // Mushroom cellar
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="19" y="24" width="10" height="16" rx="3" fill="#f2e4cf" />
      <path d="M6 26 Q24 0 42 26 Z" fill="#e2484f" />
      <circle cx="17" cy="18" r="3" fill="#fff" />
      <circle cx="28" cy="13" r="2.5" fill="#fff" />
      <circle cx="33" cy="21" r="2" fill="#fff" />
      <path d="M2 42 H46" stroke="#5a4636" strokeWidth="4" />
    </svg>
  ),
  // Crystal well
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="8" y="28" width="32" height="14" rx="2" fill="#8d8aa0" />
      <path d="M16 28 L20 10 L24 28 Z" fill="#7fd8ff" />
      <path d="M22 28 L28 4 L33 28 Z" fill="#b39bff" />
      <path d="M30 28 L34 16 L38 28 Z" fill="#7fd8ff" />
      <path d="M8 34 H40" stroke="#6e6a82" strokeWidth="2" />
    </svg>
  ),
  // Bubbling still
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="18" cy="30" r="12" fill="#c98a3a" />
      <path d="M18 18 V10 H34 V20" stroke="#c98a3a" strokeWidth="3" fill="none" />
      <rect x="30" y="20" width="10" height="20" rx="3" fill={glass} />
      <rect x="31" y="30" width="8" height="9" rx="2" fill="#ff8fd1" />
      <circle cx="35" cy="26" r="1.5" fill="#ff8fd1" />
    </svg>
  ),
  // Spell library
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="6" width="36" height="36" rx="2" fill="#5b3a26" />
      {[10, 16, 22, 28, 34].map((x, i) => (
        <rect key={x} x={x} y="10" width="5" height="13" fill={['#e2484f', '#4f86e2', '#f6c344', '#5cc46a', '#b36bff'][i]} />
      ))}
      {[10, 17, 24, 31].map((x, i) => (
        <rect key={x} x={x} y="27" width="6" height="12" fill={['#5cc46a', '#b36bff', '#e2484f', '#4f86e2'][i]} />
      ))}
    </svg>
  ),
  // Dragon furnace
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 42 V22 Q24 4 42 22 V42 Z" fill="#6b4a3a" />
      <path d="M16 42 Q16 28 24 24 Q32 28 32 42 Z" fill="#ff8a2a" />
      <path d="M20 42 Q20 33 24 30 Q28 33 28 42 Z" fill="#ffd34a" />
      <circle cx="36" cy="16" r="5" fill="#4fb35a" />
      <circle cx="37.5" cy="15" r="1.3" fill="#1d1d1d" />
    </svg>
  ),
  // Floating tower
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="40" rx="18" ry="5" fill="#ffffff" opacity="0.9" />
      <rect x="17" y="14" width="14" height="26" fill="#9d8ad6" />
      <path d="M14 15 L24 2 L34 15 Z" fill="#6b3fb0" />
      <rect x="21" y="20" width="6" height="7" rx="3" fill="#ffe27a" />
      <rect x="21" y="31" width="6" height="6" rx="3" fill="#ffe27a" />
    </svg>
  ),
  // Moon brewery
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="26" r="18" fill="#e8e6f2" />
      <circle cx="16" cy="20" r="3" fill="#c9c5dc" />
      <circle cx="31" cy="33" r="4" fill="#c9c5dc" />
      <rect x="20" y="4" width="8" height="12" rx="2" fill="#6b4a3a" />
      <ellipse cx="24" cy="5" rx="6" ry="2" fill="#7df0a8" />
    </svg>
  ),
  // Galaxy cauldron
  (s) => (
    <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 18 Q6 42 24 42 Q42 42 42 18 Z" fill="#2a2140" />
      <ellipse cx="24" cy="18" rx="18" ry="5" fill="#6b3fb0" />
      <circle cx="18" cy="17" r="1.5" fill="#ffe27a" />
      <circle cx="28" cy="19" r="1.2" fill="#ffffff" />
      <circle cx="33" cy="16" r="1" fill="#7df0f0" />
      <path d="M12 12 Q24 2 36 12" stroke="#b36bff" strokeWidth="2" fill="none" />
    </svg>
  ),
];

export function MakerArt({ kind, size = 40 }: { kind: number; size?: number }) {
  const src = MAKERS[kind] && painted(`makers/${MAKERS[kind].id}`);
  return src ? <Img src={src} size={size} /> : (KINDS[kind]?.(size) ?? null);
}

/** A decoration's painting (docs/POTION-DECOR-PLAN.md), sized by height; a simple sparkle if it isn't painted. */
export function DecorArt({ id, size = 64 }: { id: string; size?: number }) {
  const src = painted(`decor/${id}`);
  if (src) return <img src={src} height={size} alt="" aria-hidden="true" draggable={false} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z" fill="#ffe27a" />
    </svg>
  );
}

/** Century Club looks: the Hundred Lantern (decor/century-lantern.webp) and Ladder Tower (back/century-tower[-800].webp). */
export const TOWER_BACK = painted('back/century-tower');
export const TOWER_BACK_SMALL = painted('back/century-tower-800') ?? TOWER_BACK;
export function LanternArt({ size = 64 }: { size?: number }) {
  const src = painted('decor/century-lantern');
  if (src) return <img src={src} height={size} alt="" aria-hidden="true" draggable={false} />;
  return (
    <svg width={size * 0.7} height={size} viewBox="0 0 28 40" aria-hidden="true">
      <path d="M14 0 V7" stroke="#caa24a" strokeWidth="1.5" />
      <rect x="9" y="6" width="10" height="3" rx="1" fill="#caa24a" />
      <ellipse cx="14" cy="21" rx="12" ry="13" fill="#ffd45e" />
      <ellipse cx="14" cy="21" rx="7" ry="13" fill="#ffe9a0" opacity="0.85" />
      <path d="M2.5 21 H25.5 M4.5 13 H23.5 M4.5 29 H23.5" stroke="#d98a1c" strokeWidth="1.2" />
      <text x="14" y="25" textAnchor="middle" fontSize="11" fontWeight="800" fill="#b3590f">100</text>
      <rect x="9" y="33" width="10" height="3" rx="1" fill="#caa24a" />
      <path d="M14 36 L11 40 M14 36 L17 40" stroke="#caa24a" strokeWidth="1.2" />
    </svg>
  );
}

/** The golden cauldron decoration, painted, for the big cauldron (undefined until painted). */
export const GOLD_CAULDRON = painted('decor/goldcauldron');
/** Game bubbles' paintings (art/paint/games/<id>.webp; grizzle is the rival witch) and the pets' (art/paint/pets/<id>.webp). */
export const gameArt = (id: string): string | undefined => painted(`games/${id}`);
export const petArt = (id: string): string | undefined => painted(`pets/${id}`);
/** docs/plans/potion-more/PLAN.md: customers, a grown-up pet, lab potions, sun upgrades and a few small pictures (emoji until painted). */
export const customerArt = (id: string): string | undefined => painted(`customers/${id}`);
export const grownPetArt = (id: string): string | undefined => painted(`pets/${id}-grown`) ?? painted(`pets/${id}`);
export const potionArt = (id: string): string | undefined => painted(`potions/${id}`);
export const sunArt = (id: string): string | undefined => painted(`sun/${id}`);
export const uiArt = (id: string): string | undefined => painted(`ui/${id}`);

export function MoonstoneArt({ size = 22 }: { size?: number }) {
  const src = painted('ui/moonstone');
  if (src) return <Img src={src} size={size} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 L20 9 L12 22 L4 9 Z" fill="#cfe0ff" />
      <path d="M12 2 L16 9 L12 22 L8 9 Z" fill="#9db8f5" />
    </svg>
  );
}

export function PipArt({ size = 64 }: { size?: number }) {
  const src = painted('ui/pip');
  if (src) return <Img src={src} size={size} />;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M14 20 L20 6 L28 18 Z" fill="#2c2433" />
      <path d="M36 18 L44 6 L50 20 Z" fill="#2c2433" />
      <ellipse cx="32" cy="36" rx="20" ry="18" fill="#2c2433" />
      <ellipse cx="24" cy="32" rx="4" ry="5" fill="#ffe27a" />
      <ellipse cx="40" cy="32" rx="4" ry="5" fill="#ffe27a" />
      <ellipse cx="24" cy="33" rx="1.5" ry="3.5" fill="#1a1a1a" />
      <ellipse cx="40" cy="33" rx="1.5" ry="3.5" fill="#1a1a1a" />
      <path d="M29 42 L35 42 L32 45 Z" fill="#ff9ec4" />
      <path d="M18 4 L32 0 L46 4 L32 12 Z" fill="#6b3fb0" />
    </svg>
  );
}
