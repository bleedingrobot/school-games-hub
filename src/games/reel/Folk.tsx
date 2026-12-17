/** Aunty Moana (the fish stand) and Tama (the tackle shed), drawn in code until their paintings (art/paint/moana.webp, tama.webp) arrive. */
import { artUrl } from './art';

export function MoanaFace({ size = 72 }: { size?: number }) {
  const painted = artUrl('moana');
  if (painted) return <img className="rb-folk" src={painted} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className="rb-folk" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 64 C8 46 18 42 32 42 C46 42 56 46 56 64 Z" fill="#e8574a" stroke="#8a2a22" strokeWidth="2" />
      <path d="M24 44 L32 56 L40 44" fill="#fff" stroke="#8a2a22" strokeWidth="1.5" />
      <circle cx="32" cy="27" r="16" fill="#c98a5a" stroke="#6a4326" strokeWidth="2" />
      <path d="M15 26 C14 8 50 8 49 26 C46 16 18 16 15 26 Z" fill="#2a1a14" stroke="#14090a" strokeWidth="1.5" />
      <circle cx="46" cy="14" r="5" fill="#ff6a8a" stroke="#a82a52" strokeWidth="1.2" />
      <circle cx="46" cy="14" r="1.8" fill="#ffd23a" />
      <circle cx="26" cy="28" r="2.2" fill="#1a1010" />
      <circle cx="38" cy="28" r="2.2" fill="#1a1010" />
      <path d="M25 35 C29 40 35 40 39 35" fill="none" stroke="#7a2a2a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="22" cy="33" r="2.6" fill="#f09a80" opacity="0.6" />
      <circle cx="42" cy="33" r="2.6" fill="#f09a80" opacity="0.6" />
    </svg>
  );
}

export function TamaFace({ size = 72 }: { size?: number }) {
  const painted = artUrl('tama');
  if (painted) return <img className="rb-folk" src={painted} width={size} height={size} alt="" aria-hidden="true" />;
  return (
    <svg className="rb-folk" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 64 C8 46 18 42 32 42 C46 42 56 46 56 64 Z" fill="#2f8f6a" stroke="#175238" strokeWidth="2" />
      <rect x="26" y="46" width="12" height="9" rx="2" fill="#ffd23a" stroke="#b8860b" strokeWidth="1.2" />
      <circle cx="32" cy="28" r="16" fill="#b9794a" stroke="#5e3a1e" strokeWidth="2" />
      <path d="M14 22 C14 12 22 8 32 8 C42 8 50 12 50 22 Z" fill="#ff9a2e" stroke="#a85a0a" strokeWidth="1.8" />
      <rect x="10" y="20" width="44" height="5" rx="2.5" fill="#ffb84a" stroke="#a85a0a" strokeWidth="1.5" />
      <circle cx="26" cy="30" r="2.2" fill="#1a1010" />
      <circle cx="38" cy="30" r="2.2" fill="#1a1010" />
      <path d="M20 36 C22 46 42 46 44 36 C40 40 24 40 20 36 Z" fill="#2a1a14" />
      <path d="M26 38 C29 41 35 41 38 38" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
