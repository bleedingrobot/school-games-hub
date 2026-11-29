/**
 * Pixel, the small hologram helper who guides a pupil's first go (docs/NEONJUMP-PLAN.md section 5.7). Drawn in code: a
 * flickering cyan screen-face with scan lines. `PixelSays` is her speech bubble; the kit's FirstTimeTip uses her face.
 */
export function PixelFace({ size = 56 }: { size?: number }) {
  return (
    <svg className="nj-pixel" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="nj-pixel-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9ff8ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#3ef0ff" stopOpacity="0.35" />
        </linearGradient>
        <pattern id="nj-pixel-scan" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1.4" fill="#ffffff" opacity="0.25" />
        </pattern>
      </defs>
      <path d="M22 58 L32 48 L42 58 Z" fill="#3ef0ff" opacity="0.35" />
      <rect x="10" y="8" width="44" height="38" rx="10" fill="url(#nj-pixel-g)" stroke="#e8fdff" strokeWidth="2" />
      <rect x="10" y="8" width="44" height="38" rx="10" fill="url(#nj-pixel-scan)" />
      <rect x="21" y="20" width="7" height="10" rx="2" fill="#06243a" />
      <rect x="36" y="20" width="7" height="10" rx="2" fill="#06243a" />
      <path d="M24 36 Q32 42 40 36" stroke="#06243a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <line x1="32" y1="8" x2="32" y2="2" stroke="#e8fdff" strokeWidth="2" />
      <circle cx="32" cy="2" r="2.5" fill="#ff3fd8" />
    </svg>
  );
}

/** Pixel with a speech bubble. */
export function PixelSays({ text, onSkip, skipLabel = 'Skip guide' }: { text: string; onSkip?: () => void; skipLabel?: string }) {
  return (
    <div className="nj-pixelsays" data-nojump>
      <PixelFace />
      <p className="nj-bubble" role="status" aria-live="polite"><strong>Pixel:</strong> {text}</p>
      {onSkip && <button type="button" className="nj-btn nj-btn--small nj-btn--ghost" onClick={onSkip}>{skipLabel}</button>}
    </div>
  );
}
