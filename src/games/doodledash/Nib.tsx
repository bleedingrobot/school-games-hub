/** Nib the robot, drawn in code: its face says how it's going, and it wears the pupil's hat. After Doodle Dash's own Nib (MIT). */
import type { Hat } from '../../../shared/doodledash/config';

export type Face = 'idle' | 'think' | 'happy' | 'sad' | 'wow';

const FACES: Record<Face, React.ReactNode> = {
  idle: <><circle cx="50" cy="66" r="5.5" fill="#ffd23f" /><circle cx="78" cy="66" r="5.5" fill="#ffd23f" /><path d="M55 79q9 7 18 0" /></>,
  think: <><circle cx="54" cy="61" r="5" fill="#ffd23f" /><circle cx="82" cy="61" r="5" fill="#ffd23f" /><path d="M55 80h16" /></>,
  happy: <><path d="M42 68q8-11 16 0M70 68q8-11 16 0" /><path d="M50 77q14 13 28 0" /></>,
  sad: <><path d="M42 63q8 8 16 0M70 63q8 8 16 0" /><path d="M54 83q10-8 20 0" /></>,
  wow: <><circle cx="50" cy="65" r="7" /><circle cx="78" cy="65" r="7" /><circle cx="64" cy="82" r="4.5" /></>,
};

const HAT_ART: Record<Exclude<Hat, 'none'>, React.ReactNode> = {
  party: <><path d="M46 42 L64 4 L82 42 Z" fill="#f04f78" /><path d="M54 25 l20 8 M58 16 l11 5" stroke="#ffe27a" strokeWidth="4" /><circle cx="64" cy="5" r="5" fill="#ffe27a" /></>,
  beanie: <><path d="M36 42 Q36 14 64 14 Q92 14 92 42 Z" fill="#e8553b" /><rect x="33" y="35" width="62" height="10" rx="5" fill="#fff3e2" /><circle cx="64" cy="13" r="7" fill="#fff3e2" /></>,
  bow: <><path d="M64 34 L38 18 V46 Z M64 34 L90 18 V46 Z" fill="#e63f8e" /><circle cx="64" cy="33" r="7" fill="#ff86bb" /></>,
  chef: <><path d="M44 42 V28 Q32 24 38 14 Q46 6 54 11 Q64 0 74 11 Q84 6 90 14 Q96 24 84 28 V42 Z" fill="#fff" stroke="#c9d3e6" strokeWidth="2" /></>,
  crown: <><path d="M38 42 L34 14 L50 27 L64 8 L78 27 L94 14 L90 42 Z" fill="#ffc72e" stroke="#c98a00" strokeWidth="2" /><circle cx="64" cy="33" r="4" fill="#e63f5e" /></>,
  flower: <>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={64 + 11 * Math.cos((a * Math.PI) / 180)} cy={29 + 11 * Math.sin((a * Math.PI) / 180)} r="8" fill="#ff8ac0" />)}<circle cx="64" cy="29" r="7" fill="#ffd23f" /></>,
  wizard: <><path d="M44 40 L72 0 L84 40 Z" fill="#5a3fc0" /><ellipse cx="64" cy="41" rx="36" ry="6" fill="#47309e" /><path d="M64 24 l2 4 4 .5 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -.5 z" fill="#ffd23f" /></>,
  propeller: <><path d="M38 42 Q38 20 64 20 Q90 20 90 42 Z" fill="#2f9fe0" /><path d="M56 21 Q64 20 72 21 L74 42 H54 Z" fill="#ffd23f" /><rect x="62" y="9" width="4" height="12" fill="#444" /><path d="M64 9 q-14 -7 -24 0 q12 5 24 0 q12 -7 24 0 q-12 5 -24 0" fill="#e63f5e" /></>,
};

export function Nib({ face = 'idle', hat = 'none', size = 120, colour = '#2f6be8' }: { face?: Face; hat?: Hat; size?: number; colour?: string }) {
  return (
    <svg className={`dda-nib dda-nib--${face}`} width={size} height={size * 1.09} viewBox="0 0 128 140" aria-hidden="true">
      <ellipse cx="64" cy="134" rx="38" ry="5" fill="rgb(0 0 0 / 18%)" />
      <rect x="40" y="100" width="48" height="30" rx="12" fill={colour} />
      <path d="M40 118h48" stroke="rgb(255 255 255 / 35%)" strokeWidth="4" />
      {hat === 'none' && <><path d="M64 40V22" stroke="#d7def2" strokeWidth="5" /><circle cx="64" cy="18" r="8" fill="#ff5436" /></>}
      <circle cx="16" cy="70" r="8" fill="#ff5436" /><circle cx="112" cy="70" r="8" fill="#ff5436" />
      <rect x="18" y="38" width="92" height="68" rx="24" fill={colour} />
      <path d="M28 58q2-14 18-14h26" stroke="rgb(255 255 255 / 45%)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="31" y="50" width="66" height="44" rx="15" fill="#111b45" />
      <g fill="none" stroke="#ffd23f" strokeWidth="5" strokeLinecap="round">{FACES[face]}</g>
      {hat !== 'none' && HAT_ART[hat]}
    </svg>
  );
}
