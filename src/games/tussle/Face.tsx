import { RIVALS } from '../../../shared/tussle/config';

const DISCS = ['#ffd45c', '#7fd6f2', '#ff9d8a', '#9ee07c'];

/** A rival: their animal in a round window, under a builder's hat (a crown for the last of each land). */
export function Face({ rival, size = 64 }: { rival: number; size?: number }) {
  const boss = rival % 4 === 3;
  return (
    <span className={`tus-who${boss ? ' tus-who--boss' : ''}`} style={{ width: size, height: size, fontSize: size * 0.56, background: DISCS[rival % 4] }} aria-hidden="true">
      <span className="tus-who__is">{RIVALS[rival].emoji}</span>
      <svg className="tus-who__hat" viewBox="0 0 60 30">
        {boss
          ? <path d="M10 27 L6 7 L20 16 L30 3 L40 16 L54 7 L50 27 Z" fill="#ffd23f" stroke="#a86f06" strokeWidth="2.500" strokeLinejoin="round" />
          : <><path d="M10 22 Q11 3 30 3 Q49 3 50 22 Z" fill="#ff9a2e" stroke="#a85306" strokeWidth="2.500" /><path d="M4 22 h52 v5 h-52 Z" fill="#ffb65c" stroke="#a85306" strokeWidth="2" /><path d="M26 4 h8 v15 h-8 Z" fill="#ffd9a3" /></>}
      </svg>
    </span>
  );
}
