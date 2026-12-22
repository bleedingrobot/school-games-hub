import { CAPTAINS } from '../../../shared/seabattle/config';

const DISCS = ['#ffd45c', '#7fd6f2', '#ff9d8a', '#9ee07c'];

/** A captain: their animal in a round window, under a captain's hat. */
export function Face({ captain, emoji, size = 64 }: { captain?: number; emoji?: string; size?: number }) {
  const who = captain === undefined ? emoji : CAPTAINS[captain].emoji;
  const boss = captain !== undefined && captain % 4 === 3;
  return (
    <span className={`seab-face${boss ? ' seab-face--boss' : ''}`} style={{ width: size, height: size, fontSize: size * 0.56, background: DISCS[(captain ?? 1) % 4] }} aria-hidden="true">
      <span className="seab-face__who">{who}</span>
      <svg className="seab-face__hat" viewBox="0 0 60 30">
        <path d="M6 15 Q8 2 30 2 T54 15 Z" fill="#fff" stroke="#123a63" strokeWidth="2.5" />
        <path d="M10 14 h40 v6 h-40 Z" fill={boss ? '#c62839' : '#1c4f8a'} />
        <path d="M12 20 Q30 31 48 20 Z" fill="#0f2f52" />
        <circle cx="30" cy="12" r="4.5" fill="#ffd23f" stroke="#b77f0a" strokeWidth="1.2" />
      </svg>
    </span>
  );
}
