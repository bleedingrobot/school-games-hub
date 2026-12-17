/**
 * Pip, the glow-worm who guides a pupil's first floor (docs/DEEPGLOW-PLAN.md section 5.7): a round, smiley, blue-green
 * glow-worm with a glowing tail, drawn in code (a painted face replaces it: art.ts `guide/pip`). `PipSays` is the speech bubble;
 * the kit's FirstTimeTip uses Pip's face.
 */
import { artUrl } from './art';

export function PipFace({ size = 56 }: { size?: number }) {
  const painted = artUrl('guide/pip');
  if (painted) return <img className="dg-pip" src={painted} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className="dg-pip" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="dg-pip-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#bfffe8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#3affc0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dg-pip-body" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e6fff4" />
          <stop offset="1" stopColor="#62d6b0" />
        </radialGradient>
      </defs>
      {/* the glowing tail */}
      <circle cx="13" cy="48" r="14" fill="url(#dg-pip-glow)" />
      <circle cx="13" cy="48" r="6" fill="#d8fff0" stroke="#1c4a48" strokeWidth="2" />
      <circle cx="22" cy="45" r="7" fill="url(#dg-pip-body)" stroke="#1c4a48" strokeWidth="2" />
      <circle cx="31" cy="41" r="8" fill="url(#dg-pip-body)" stroke="#1c4a48" strokeWidth="2" />
      {/* the head */}
      <circle cx="40" cy="27" r="17" fill="url(#dg-pip-body)" stroke="#1c4a48" strokeWidth="2.4" />
      {/* two little feelers with lights */}
      <path d="M34 12 C31 6 27 5 25 6" stroke="#1c4a48" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M46 12 C49 6 53 5 55 6" stroke="#1c4a48" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="25" cy="6" r="3" fill="#fff59a" stroke="#1c4a48" strokeWidth="1.2" />
      <circle cx="55" cy="6" r="3" fill="#fff59a" stroke="#1c4a48" strokeWidth="1.2" />
      {/* big eyes */}
      <circle cx="34" cy="25" r="5.2" fill="#fff" stroke="#1c4a48" strokeWidth="1.5" />
      <circle cx="47" cy="25" r="5.2" fill="#fff" stroke="#1c4a48" strokeWidth="1.5" />
      <circle cx="35" cy="26" r="2.8" fill="#14243a" />
      <circle cx="48" cy="26" r="2.8" fill="#14243a" />
      <circle cx="34" cy="24.6" r="1" fill="#fff" />
      <circle cx="47" cy="24.6" r="1" fill="#fff" />
      <ellipse cx="29" cy="32" rx="3" ry="1.8" fill="#ff9ab8" opacity="0.7" />
      <ellipse cx="52" cy="32" rx="3" ry="1.8" fill="#ff9ab8" opacity="0.7" />
      <path d="M36 34 Q40.5 38.5 45 34" stroke="#1c4a48" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Pip with a speech bubble. */
export function PipSays({ text }: { text: string }) {
  return (
    <div className="dg-pipsays" data-dgplay>
      <PipFace />
      <p className="dg-bubble" role="status" aria-live="polite"><strong>Pip:</strong> {text}</p>
    </div>
  );
}
