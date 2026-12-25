/** The valley behind the game: six houses that light up, and a sky that goes from night to morning. Stand-in art for the try-out. */
const HOUSES = [
  { x: 120, y: 690, s: 1.25 },
  { x: 390, y: 742, s: 1.45 },
  { x: 640, y: 676, s: 1.05 },
  { x: 930, y: 676, s: 1.1 },
  { x: 1180, y: 744, s: 1.45 },
  { x: 1450, y: 690, s: 1.25 },
];
// Scattered by the golden ratio, so they don't line up.
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: ((i * 0.618034) % 1) * 1600, y: ((i * i * 0.137 + i * 0.41) % 1) * 460, r: 1 + (i % 3) * 0.8 }));

export function Valley({ lit, morning }: { lit: number; morning: number }) {
  return (
    <svg className="wz-valley" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="wz-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1033" />
          <stop offset="0.7" stopColor="#312a6b" />
        </linearGradient>
        <linearGradient id="wz-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b8fd6" />
          <stop offset="0.45" stopColor="#f6b98a" />
          <stop offset="0.75" stopColor="#ffe2a8" />
        </linearGradient>
        <radialGradient id="wz-glow">
          <stop offset="0" stopColor="#ffd76a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#wz-night)" />
      <g opacity={1 - morning}>
        {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" />)}
      </g>
      <rect className="wz-fade" width="1600" height="900" fill="url(#wz-dawn)" opacity={morning * morning} />
      <circle className="wz-fade" cx="800" cy={640 - morning * 330} r="80" fill="#fff3c4" opacity={morning} />
      <path d="M0 560 L220 380 L380 500 L620 320 L860 520 L1080 370 L1300 520 L1480 400 L1600 480 V900 H0Z" fill="#2b2d66" />
      <path d="M0 640 Q300 540 640 630 T1240 620 T1600 610 V900 H0Z" fill="#24465a" />
      <path d="M0 740 Q400 650 820 730 T1600 710 V900 H0Z" fill="#1d4a45" />
      <rect className="wz-fade" y="300" width="1600" height="600" fill="#ffd9a0" opacity={morning * 0.18} />
      {HOUSES.map((h, i) => (
        <g key={i} transform={`translate(${h.x} ${h.y}) scale(${h.s})`}>
          <circle className="wz-fade" r="95" cy="-20" fill="url(#wz-glow)" opacity={i < lit ? 1 : 0} />
          <rect x="22" y="-86" width="12" height="28" fill="#3a2b3f" />
          <path d="M-52 -36 L0 -84 L52 -36Z" fill="#6b3245" />
          <rect x="-42" y="-38" width="84" height="54" fill="#8a7a86" />
          <rect x="-9" y="-16" width="20" height="32" rx="3" fill="#4a3345" />
          <rect className="wz-fade" x="-34" y="-26" width="18" height="18" rx="2" fill={i < lit ? '#ffe27a' : '#262345'} />
          <rect className="wz-fade" x="18" y="-26" width="18" height="18" rx="2" fill={i < lit ? '#ffe27a' : '#262345'} />
        </g>
      ))}
    </svg>
  );
}
