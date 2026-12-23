/** A tower and its wall, drawn in code and as tall as the rules say (docs/TUSSLE-PLAN.md). Heights glide with CSS. */
import { memo } from 'react';
import { BRICKS, FLAGS, ROOFS } from '../../../shared/tussle/config';
import type { TowerLook } from './save';

const bricks = (b: (typeof BRICKS)[number]) => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="28" viewBox="0 0 40 28"><rect width="40" height="28" fill="${b.base}"/><path d="M0 1h40M0 15h40" stroke="${b.light}" stroke-width="2" opacity=".6"/><path d="M0 13.200h40M0 27.200h40M10 14v14M30 0v14" stroke="${b.line}" stroke-width="1.800"/></svg>`,
)}")`;

export function Roof({ look, size }: { look: TowerLook; size: number }) {
  const r = ROOFS[look.roof] ?? ROOFS[0];
  const flag = (FLAGS[look.flag] ?? FLAGS[0]).emoji;
  return (
    <svg className="tus-roof" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 34 V8" stroke="#6b4423" strokeWidth="3" />
      <text x="51" y="19" fontSize="21">{flag}</text>
      {r.shape === 'cone' && <><path d="M50 26 L97 92 Q50 104 3 92 Z" fill={r.colour} /><path d="M50 26 L97 92 Q80 97 64 98 Z" fill={r.dark} opacity=".55" /><path d="M46 38 L18 86" stroke="#fff" strokeWidth="4" opacity=".35" strokeLinecap="round" /></>}
      {r.shape === 'dome' && <><path d="M6 94 Q4 34 50 30 Q96 34 94 94 Z" fill={r.colour} /><path d="M50 30 Q96 34 94 94 H70 Q76 50 50 30 Z" fill={r.dark} opacity=".5" /><path d="M20 72 Q22 48 40 40" stroke="#fff" strokeWidth="6" opacity=".45" strokeLinecap="round" fill="none" /></>}
      {r.shape === 'mushroom' && <><path d="M0 84 Q4 32 50 30 Q96 32 100 84 Q50 104 0 84 Z" fill={r.colour} /><path d="M0 84 Q50 104 100 84 Q50 94 0 84 Z" fill={r.dark} /><g fill="#fff"><circle cx="26" cy="64" r="8" /><circle cx="54" cy="48" r="9" /><circle cx="78" cy="68" r="7" /><circle cx="50" cy="78" r="6" /></g></>}
      {r.shape === 'party' && <><path d="M50 26 L90 94 H10 Z" fill={r.colour} /><path d="M41 42 L60 43 L66 53 L35 52 Z M28 63 L73 65 L80 77 L20 75 Z" fill="#ffe14d" /><g><circle cx="14" cy="94" r="6" fill="#ff7eb6" /><circle cx="32" cy="95" r="6" fill="#7fd6f2" /><circle cx="50" cy="96" r="6" fill="#ffe14d" /><circle cx="68" cy="95" r="6" fill="#7fe08a" /><circle cx="86" cy="94" r="6" fill="#ff7eb6" /></g></>}
      {r.shape === 'crown' && <><path d="M8 94 L2 42 L27 64 L50 30 L73 64 L98 42 L92 94 Z" fill={r.colour} stroke={r.dark} strokeWidth="3" strokeLinejoin="round" /><circle cx="50" cy="74" r="7" fill="#e5484d" /><circle cx="27" cy="79" r="5" fill="#3f8ae0" /><circle cx="73" cy="79" r="5" fill="#3f8ae0" /></>}
    </svg>
  );
}

export const Castle = memo(function Castle({ side, tower, wall, unit, look, who, bubble, hit, width }: {
  side: 'me' | 'them'; tower: number; wall: number;
  /** Page pixels for one block. */
  unit: number;
  look: TowerLook; who?: string; bubble: boolean; hit: boolean;
  /** Page pixels across the tower. */
  width: number;
}) {
  const b = BRICKS[look.bricks] ?? BRICKS[0];
  const high = tower * unit;
  return (
    <div className={`tus-castle tus-castle--${side}${hit ? ' tus-castle--hit' : ''}`}>
      <div className="tus-tower" style={{ width, height: high, backgroundImage: `linear-gradient(90deg, rgb(255 255 255 / 25%), transparent 30%, rgb(40 10 0 / 28%)), ${bricks(b)}` }}>
        <div className="tus-roofbox" style={{ width: width * 1.24, marginLeft: -width * 0.12 }}><Roof look={look} size={width * 1.24} /></div>
        {tower > 0 && high > width * 0.5 && <span className="tus-peep" style={{ width: width * 0.5, height: width * 0.5, fontSize: width * 0.34 }}>{who}</span>}
        {high > width * 1.25 && <span className="tus-door" style={{ width: width * 0.34, height: width * 0.46 }} />}
        {tower === 0 && <span className="tus-rubble" aria-hidden="true">💫</span>}
      </div>
      <div className="tus-wall" style={{ width: width * 0.5, height: wall * unit, backgroundImage: `linear-gradient(90deg, rgb(255 255 255 / 22%), rgb(40 10 0 / 25%)), ${bricks(b)}` }}>
        {wall > 0 && <span className="tus-wall__top" style={{ background: `repeating-linear-gradient(90deg, ${b.base} 0 9px, transparent 9px 15px)`, borderColor: b.line }} />}
      </div>
      {bubble && <span className="tus-bubble" aria-label="in a bubble" />}
    </div>
  );
});
