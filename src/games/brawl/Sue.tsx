/**
 * Sprocket Sue, the garage mechanic who guides a pupil's first fight (docs/BRAWL-PLAN.md section 5.7): a small round robot with
 * a spanner, drawn in code. `SueSays` is her speech bubble; the kit's FirstTimeTip uses her face.
 */
import { artUrl } from './art';

export function SueFace({ size = 56 }: { size?: number }) {
  const painted = artUrl('guide/sue');
  if (painted) return <img className="bb-sue" src={painted} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className="bb-sue" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {/* overall body */}
      <path d="M14 62 C14 47 21 43 32 43 C43 43 50 47 50 62 Z" fill="#3a7bd5" stroke="#173d7a" strokeWidth="2" />
      <rect x="25" y="47" width="14" height="9" rx="2" fill="#5a98ee" stroke="#173d7a" strokeWidth="1.5" />
      {/* spanner */}
      <g transform="rotate(28 52 40)">
        <rect x="50" y="26" width="5" height="22" rx="2.5" fill="#c9d1d9" stroke="#566573" strokeWidth="1.4" />
        <path d="M47 26 a6 6 0 0 1 11 0 l-3 0 l0 -3 l-5 0 l0 3 z" fill="#c9d1d9" stroke="#566573" strokeWidth="1.4" />
      </g>
      {/* round head */}
      <circle cx="32" cy="26" r="18" fill="#ffb347" stroke="#8a4a00" strokeWidth="2" />
      <ellipse cx="26" cy="15" rx="8" ry="4" fill="#ffd37a" opacity="0.8" />
      {/* visor with eyes */}
      <rect x="15" y="20" width="34" height="14" rx="7" fill="#1a1030" stroke="#8a4a00" strokeWidth="1.6" />
      <circle cx="25" cy="27" r="3.4" fill="#7be0ff" />
      <circle cx="39" cy="27" r="3.4" fill="#7be0ff" />
      <circle cx="26" cy="26" r="1.1" fill="#fff" />
      <circle cx="40" cy="26" r="1.1" fill="#fff" />
      <path d="M27 38 Q32 42 37 38" stroke="#8a4a00" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* antenna and goggles pushed up */}
      <path d="M32 8 V3" stroke="#8a4a00" strokeWidth="2" /><circle cx="32" cy="3" r="2.6" fill="#ff5ab0" stroke="#8a4a00" strokeWidth="1.2" />
    </svg>
  );
}

/** Sue with a speech bubble. */
export function SueSays({ text, onSkip, skipLabel = 'Skip guide' }: { text: string; onSkip?: () => void; skipLabel?: string }) {
  return (
    <div className="bb-suesays" data-bbplay>
      <SueFace />
      <p className="bb-bubble" role="status" aria-live="polite"><strong>Sue:</strong> {text}</p>
      {onSkip && <button type="button" className="bb-btn bb-btn--small bb-btn--ghost" onClick={onSkip}>{skipLabel}</button>}
    </div>
  );
}
