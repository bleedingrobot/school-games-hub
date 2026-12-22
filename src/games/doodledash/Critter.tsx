/** The rivals of Doodle Street: scribbly little creatures, drawn in code as if with a fat crayon. */
import { RIVALS } from '../../../shared/doodledash/config';

const BODIES = [
  'M64 18 C96 14 114 42 110 74 C108 104 88 116 62 116 C34 116 16 100 18 70 C18 40 36 20 64 18 Z',
  'M44 20 C58 8 82 12 88 32 C108 40 112 66 98 80 C104 102 84 120 64 112 C44 122 22 106 28 84 C12 68 20 42 38 38 C36 30 38 24 44 20 Z',
  'M64 12 C74 34 92 34 114 44 C100 60 104 82 104 108 C84 100 78 114 64 118 C50 114 44 100 24 108 C24 82 28 60 14 44 C36 34 54 34 64 12 Z',
  'M26 30 C46 22 82 22 102 30 C112 52 112 88 102 108 C94 116 90 104 82 108 C74 118 70 106 62 108 C54 118 48 106 42 108 C36 116 32 114 26 108 C16 86 16 52 26 30 Z',
];

export function Critter({ rival, size = 90, dark = false, face = 'happy' }: { rival: number; size?: number; dark?: boolean; face?: 'happy' | 'cross' }) {
  const r = RIVALS[rival];
  const wide = (rival * 7) % 5;
  const eye = 8 + ((rival * 3) % 4);
  const fill = dark ? '#7c86a0' : r.colour;
  return (
    <svg className="dda-critter" width={size} height={size} viewBox="0 0 128 128" aria-hidden="true">
      <path d="M44 108v14M84 108v14" stroke={fill} strokeWidth="9" strokeLinecap="round" />
      <path d={BODIES[r.shape]} fill={fill} stroke="rgb(0 0 0 / 35%)" strokeWidth="4" strokeLinejoin="round" />
      {!dark && <path d="M32 92 l18 -16 M40 102 l26 -24 M56 106 l22 -20" stroke="rgb(255 255 255 / 28%)" strokeWidth="5" strokeLinecap="round" />}
      {rival % 3 === 0 && <path d="M50 20 q-4 -16 -14 -14 M78 20 q4 -16 14 -14" stroke={fill} strokeWidth="6" strokeLinecap="round" fill="none" />}
      {dark ? <text x="64" y="80" textAnchor="middle" fontSize="44" fontWeight="800" fill="#eef1f8">?</text> : (
        <>
          <circle cx={46 - wide} cy="56" r={eye + 3} fill="#fff" /><circle cx={82 + wide} cy="56" r={eye + 3} fill="#fff" />
          <circle cx={48 - wide} cy="58" r={eye / 2} fill="#1c2140" /><circle cx={84 + wide} cy="58" r={eye / 2} fill="#1c2140" />
          {face === 'happy' ? <path d="M50 80 q14 14 28 0" fill="none" stroke="#1c2140" strokeWidth="5" strokeLinecap="round" /> : <path d="M52 86 q12 -10 24 0" fill="none" stroke="#1c2140" strokeWidth="5" strokeLinecap="round" />}
          {rival % 4 === 1 && <path d="M28 40 q18 -10 28 0 M72 40 q12 -10 28 0" stroke="#1c2140" strokeWidth="5" fill="none" strokeLinecap="round" />}
          {rival === 23 && <path d="M30 56 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0 M68 56 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0 M60 54 h8" stroke="#1c2140" strokeWidth="4" fill="none" />}
          {rival === 11 && <path d="M30 28 Q64 -6 98 28 Z" fill="#1c2140" />}
        </>
      )}
    </svg>
  );
}
