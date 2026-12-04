/**
 * Shared pieces for drawing Help me materials (src/maths/MaterialPicture.tsx, MaterialPicture78.tsx): the white mat, text,
 * and the classroom colours.
 */
import type { ReactNode } from 'react';

export const WOOD = '#ebc684';
export const WOOD_EDGE = '#b98a3e';
export const WOOD_LIGHT = '#f7e1b5';
export const BLUE = '#6fa8f0';
export const BLUE_EDGE = '#2f6fd6';
export const RED = '#e0483e';
export const INK = '#1f2328';
export const FONT = 'inherit';

export function Mat({ w, h, label, max = 320, children }: { w: number; h: number; label: string; max?: number; children: ReactNode }) {
  return (
    <svg className="help-material" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} focusable="false" style={{ width: `min(100%, ${Math.min(max, Math.round(w * 1.3))}px)` }}>
      {children}
    </svg>
  );
}

export const T = ({ x, y, size = 13, fill = INK, weight = 700, anchor = 'middle', children }: { x: number; y: number; size?: number; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={anchor} fontFamily={FONT}>
    {children}
  </text>
);

export const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

