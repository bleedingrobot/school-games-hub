/**
 * Gus, the cheerful seagull who guides a pupil's first trip (docs/REEL-PLAN.md section 4.7), drawn in code until his painting
 * (art/paint/gus.webp) arrives. `GusSays` is his speech bubble; the kit's FirstTimeTip uses his face.
 */
import { artUrl } from './art';

export function GusFace({ size = 56 }: { size?: number }) {
  const painted = artUrl('gus');
  if (painted) return <img className="rb-gus" src={painted} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className="rb-gus" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {/* wing tip behind the body */}
      <path d="M8 44 C2 38 4 28 12 26 C12 34 16 40 22 44 Z" fill="#8d9aa8" stroke="#46525e" strokeWidth="1.6" strokeLinejoin="round" />
      {/* round white body */}
      <ellipse cx="32" cy="42" rx="22" ry="17" fill="#ffffff" stroke="#46525e" strokeWidth="2" />
      <path d="M14 40 C22 52 42 52 50 40" fill="none" stroke="#e5ecf2" strokeWidth="3" strokeLinecap="round" />
      {/* head */}
      <circle cx="34" cy="22" r="15" fill="#ffffff" stroke="#46525e" strokeWidth="2" />
      {/* grey wing */}
      <path d="M20 36 C24 30 36 30 46 36 C42 46 26 48 20 36 Z" fill="#aeb9c6" stroke="#46525e" strokeWidth="1.6" strokeLinejoin="round" />
      {/* sailor cap */}
      <path d="M20 14 C22 5 46 5 48 14 Z" fill="#2b5fa8" stroke="#173d7a" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="19" y="13" width="30" height="4" rx="2" fill="#ffffff" stroke="#173d7a" strokeWidth="1.2" />
      {/* happy eye and cheek */}
      <circle cx="36" cy="22" r="4.4" fill="#fff" stroke="#46525e" strokeWidth="1.4" />
      <circle cx="37" cy="22.4" r="2.2" fill="#10202c" />
      <circle cx="37.8" cy="21.6" r="0.8" fill="#fff" />
      <circle cx="29" cy="28" r="2.6" fill="#ffb4b0" opacity="0.7" />
      {/* yellow beak with a red spot */}
      <path d="M46 22 L62 25 L46 31 Z" fill="#ffc83a" stroke="#b8860b" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="55" cy="29" r="1.6" fill="#e5392f" />
      {/* orange feet */}
      <path d="M24 58 l-4 4 M24 58 l1 5 M24 58 l4 3 M40 58 l-4 4 M40 58 l1 5 M40 58 l4 3" stroke="#ff9a2e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Gus with a speech bubble. */
export function GusSays({ text, onSkip, skipLabel = 'Skip guide' }: { text: string; onSkip?: () => void; skipLabel?: string }) {
  return (
    <div className="rb-gussays" data-rbui>
      <GusFace />
      <p className="rb-bubble" role="status" aria-live="polite"><strong>Gus:</strong> {text}</p>
      {onSkip && <button type="button" className="rb-btn rb-btn--small rb-btn--ghost" onClick={onSkip}>{skipLabel}</button>}
    </div>
  );
}
