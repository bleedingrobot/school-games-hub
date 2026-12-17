/**
 * Kea, the Hangar mechanic who guides a pupil's first flight (docs/FALCON-PLAN.md section 5.7): a cheeky kea parrot in blue
 * overalls, drawn in code. `KeaSays` is her speech bubble; the kit's FirstTimeTip uses her face.
 */
import { artUrl } from './art';

export function KeaFace({ size = 56 }: { size?: number }) {
  const painted = artUrl('guide/kea');
  if (painted) return <img className="ff-kea" src={painted} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className="ff-kea" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {/* overalls */}
      <path d="M12 62 C12 46 20 42 32 42 C44 42 52 46 52 62 Z" fill="#2f6fd0" stroke="#173d7a" strokeWidth="2" />
      <rect x="25" y="46" width="14" height="10" rx="2" fill="#4a8af0" stroke="#173d7a" strokeWidth="1.5" />
      <circle cx="22" cy="46" r="2.2" fill="#ffd23a" />
      <circle cx="42" cy="46" r="2.2" fill="#ffd23a" />
      {/* head: olive-green feathers with an orange cheek flash, like a real kea */}
      <ellipse cx="32" cy="26" rx="19" ry="18" fill="#7d8a3a" stroke="#3f4a16" strokeWidth="2" />
      <ellipse cx="32" cy="14" rx="11" ry="6" fill="#98a64a" />
      <path d="M13 30 C9 34 10 40 16 40 C18 36 17 32 13 30 Z" fill="#ff8a1f" stroke="#b8520a" strokeWidth="1.5" />
      <path d="M51 30 C55 34 54 40 48 40 C46 36 47 32 51 30 Z" fill="#ff8a1f" stroke="#b8520a" strokeWidth="1.5" />
      {/* eyes with a safety visor pushed up on the head */}
      <circle cx="22" cy="23" r="5" fill="#fff" stroke="#3f4a16" strokeWidth="1.5" />
      <circle cx="42" cy="23" r="5" fill="#fff" stroke="#3f4a16" strokeWidth="1.5" />
      <circle cx="23" cy="24" r="2.4" fill="#1a1030" />
      <circle cx="43" cy="24" r="2.4" fill="#1a1030" />
      <circle cx="24" cy="23" r="0.9" fill="#fff" />
      <circle cx="44" cy="23" r="0.9" fill="#fff" />
      <rect x="18" y="8" width="28" height="5" rx="2.5" fill="#ffd23a" stroke="#b8860b" strokeWidth="1.5" />
      {/* the long curved kea beak */}
      <path d="M28 29 C28 23 36 23 36 29 C36 35 34 40 32 43 C30 40 28 35 28 29 Z" fill="#555560" stroke="#23232a" strokeWidth="1.6" />
      <path d="M30.5 27 C31.5 26 32.5 26 33.5 27" stroke="#9a9aa6" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Kea with a speech bubble. */
export function KeaSays({ text, onSkip, skipLabel = 'Skip guide' }: { text: string; onSkip?: () => void; skipLabel?: string }) {
  return (
    <div className="ff-keasays" data-ffplay>
      <KeaFace />
      <p className="ff-bubble" role="status" aria-live="polite"><strong>Kea:</strong> {text}</p>
      {onSkip && <button type="button" className="ff-btn ff-btn--small ff-btn--ghost" onClick={onSkip}>{skipLabel}</button>}
    </div>
  );
}
