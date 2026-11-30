/**
 * Clean SVG redraws of every picture the two maths assessments need (shared/assessments/y5.json, y6.json). Each drawing
 * works in millimetres and sets its width in mm, so the printed paper sheet matches the booklet at 100% ("actual size"):
 * angles are true, the ruler's centimetres are real centimetres and the cm grid's squares are 1 cm. On screen they scale
 * down to fit. No images from the PDFs and no painted art.
 */
import { useId, type ReactNode } from 'react';
import type { DiagramRef } from '../../shared/assessments/types';

const INK = '#1a1a1a';
const GREY = '#c9c9c9';
const LIGHT = '#bbb';

type P = Record<string, unknown>;
const n = (props: P, key: string, fallback: number) => (typeof props[key] === 'number' ? (props[key] as number) : fallback);

/** A drawing w × h millimetres. */
function Mm({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg
      className="asmt-svg"
      width={`${w}mm`}
      height={`${h}mm`}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      fontFamily="inherit"
      fill="none"
      stroke={INK}
      strokeWidth={0.35}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function T({ x, y, children, size = 3.4, anchor = 'middle', weight, fill = INK }: { x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; fill?: string }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} stroke="none" fontWeight={weight} dominantBaseline="middle">
      {children}
    </text>
  );
}

const rad = (deg: number) => (deg * Math.PI) / 180;
/** A point at `deg` degrees (maths way: 0 = right, 90 = up) and distance r from (cx, cy), in SVG's y-down space. */
const at = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos(rad(deg)), cy - r * Math.sin(rad(deg))] as const;

/** An arc from angle a to angle b (maths way, anticlockwise). */
function arcPath(cx: number, cy: number, r: number, a: number, b: number) {
  const [x1, y1] = at(cx, cy, r, a);
  const [x2, y2] = at(cx, cy, r, b);
  const sweep = (((b - a) % 360) + 360) % 360;
  return `M${x1} ${y1} A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 0 ${x2} ${y2}`;
}

/** A pie slice from angle a to b (maths way, anticlockwise). */
function slice(cx: number, cy: number, r: number, a: number, b: number) {
  return `M${cx} ${cy} L${at(cx, cy, r, a).join(' ')} ${arcPath(cx, cy, r, a, b).replace(/^M[^A]+/, '')} Z`;
}

function Arrow({ x1, y1, x2, y2, head = 1.6 }: { x1: number; y1: number; x2: number; y2: number; head?: number }) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const p = (d: number) => `${x2 - head * Math.cos(ang + d)} ${y2 - head * Math.sin(ang + d)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <path d={`M${p(0.45)} L${x2} ${y2} L${p(-0.45)}`} />
    </g>
  );
}

/** A number line split into ten with arrows A and B (Y5 Q2, Y6 Q2). */
function TenthsLine({ from, to, a, b }: { from: string; to: string; a: number; b: number }) {
  const x0 = 10;
  const step = 11;
  const y = 21;
  const arrow = (marks: number, letter: string) => {
    const x = x0 + marks * step;
    return (
      <g key={letter}>
        <T x={x} y={6}>
          {letter}
        </T>
        <Arrow x1={x} y1={9} x2={x} y2={y - 1.5} />
      </g>
    );
  };
  return (
    <Mm w={130} h={31} label={`Number line from ${from} to ${to} in ten equal steps, with arrows A and B`}>
      <line x1={x0} y1={y} x2={x0 + 10 * step} y2={y} strokeWidth={0.5} />
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={x0 + i * step} y1={y - (i % 10 ? 1.6 : 2.6)} x2={x0 + i * step} y2={y + (i % 10 ? 1.6 : 2.6)} strokeWidth={i % 10 ? 0.35 : 0.5} />
      ))}
      <T x={x0} y={27}>
        {from}
      </T>
      <T x={x0 + 10 * step} y={27}>
        {to}
      </T>
      {arrow(b, 'B')}
      {arrow(a, 'A')}
    </Mm>
  );
}

function Grid({ cols, rows, mm, label }: { cols: number; rows: number; mm: number; label: string }) {
  const w = cols * mm;
  const h = rows * mm;
  return (
    <Mm w={w + 2} h={h + 2} label={label}>
      <g transform="translate(1 1)">
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`c${i}`} x1={i * mm} y1={0} x2={i * mm} y2={h} stroke={LIGHT} strokeWidth={0.25} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`r${i}`} x1={0} y1={i * mm} x2={w} y2={i * mm} stroke={LIGHT} strokeWidth={0.25} />
        ))}
        <rect x={0} y={0} width={w} height={h} strokeWidth={0.4} />
      </g>
    </Mm>
  );
}

function Spinner({ cx, cy, r, parts, arrowDeg }: { cx: number; cy: number; r: number; parts: { from: number; to: number; fill: string; label: string; lx: number; ly: number }[]; arrowDeg: number }) {
  const [ax, ay] = at(cx, cy, r * 0.62, arrowDeg);
  return (
    <g>
      {parts.map((p) => (
        <path key={p.label} d={slice(cx, cy, r, p.from, p.to)} fill={p.fill} strokeWidth={0.35} />
      ))}
      <circle cx={cx} cy={cy} r={r} strokeWidth={0.45} />
      {parts.map((p) => (
        <T key={`t${p.label}`} x={p.lx} y={p.ly} size={2.8}>
          {p.label}
        </T>
      ))}
      <Arrow x1={cx} y1={cy} x2={ax} y2={ay} head={2} />
      <circle cx={cx} cy={cy} r={0.9} fill={INK} />
    </g>
  );
}

const RED = '#ef8a80';
const BLUE = '#7fb8e6';
const GREEN = '#7fd8a0';
const YELLOW = '#f3d35a';

const DRAW: Record<string, (props: P, uid: string) => ReactNode> = {
  'y5-numberline-tenths': () => <TenthsLine from="0" to="1" a={7} b={4.5} />,
  'y6-numberline-hundredths': () => <TenthsLine from="0.3" to="0.4" a={7} b={4.5} />,

  'y5-strip-eighths': (_, uid) => (
    <Mm w={110} h={26} label="A strip split into eighths: 3 eighths shaded grey, then 4 eighths hatched, then 1 white">
      <defs>
        <pattern id={`${uid}h`} width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={1.6} strokeWidth={0.3} />
        </pattern>
      </defs>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={5 + i * 12.5} y={10} width={12.5} height={13} fill={i < 3 ? GREY : i < 7 ? `url(#${uid}h)` : 'none'} strokeWidth={0.45} />
      ))}
      <T x={5 + 1.5 * 12.5} y={5.5}>
        3/8
      </T>
      <T x={5 + 5 * 12.5} y={5.5}>
        4/8
      </T>
    </Mm>
  ),

  'y5-grid12': (props) => {
    const shaded = n(props, 'shaded', 0);
    return (
      <Mm w={45} h={35} label={shaded ? `A shape of 12 squares with ${shaded} shaded` : 'A shape of 12 squares, 4 across and 3 down'}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={2.5 + (i % 4) * 10} y={2.5 + Math.floor(i / 4) * 10} width={10} height={10} fill={i < shaded ? GREY : 'none'} strokeWidth={0.4} />
        ))}
      </Mm>
    );
  },

  'y5-counters20': () => (
    <Mm w={55} h={45} label="20 counters in 4 rows of 5">
      {Array.from({ length: 20 }, (_, i) => (
        <circle key={i} cx={7.5 + (i % 5) * 10} cy={7.5 + Math.floor(i / 5) * 10} r={4.3} strokeWidth={0.4} />
      ))}
    </Mm>
  ),

  'y5-area-model': () => (
    <Mm w={90} h={53} label="An area model for 23 × 15: columns 20 and 3, rows 10 and 5">
      <rect x={20} y={8} width={64} height={42} strokeWidth={0.45} />
      <line x1={70} y1={8} x2={70} y2={50} strokeWidth={0.45} />
      <line x1={20} y1={34} x2={84} y2={34} strokeWidth={0.45} />
      <T x={45} y={4.5}>
        20
      </T>
      <T x={77} y={4.5}>
        3
      </T>
      <T x={15} y={21}>
        10
      </T>
      <T x={15} y={42}>
        5
      </T>
    </Mm>
  ),

  'y5-tiles-cross': () => {
    const s = 5.5;
    const cross = (cx: number, cy: number, arm: number) => {
      const cells: [number, number][] = [[0, 0]];
      for (let k = 1; k <= arm; k++) cells.push([k, 0], [-k, 0], [0, k], [0, -k]);
      return cells.map(([i, j]) => <rect key={`${cx}${i},${j}`} x={cx + i * s - s / 2} y={cy + j * s - s / 2} width={s} height={s} fill={GREY} strokeWidth={0.35} />);
    };
    return (
      <Mm w={120} h={51} label="A growing pattern of tiles in a plus shape: step 1 has 5 tiles, step 2 has 9, step 3 has 13">
        {cross(14, 24, 1)}
        {cross(44, 24, 2)}
        {cross(88, 24, 3)}
        <T x={14} y={48} size={3}>
          Step 1
        </T>
        <T x={44} y={48} size={3}>
          Step 2
        </T>
        <T x={88} y={48} size={3}>
          Step 3
        </T>
      </Mm>
    );
  },

  'y5-ruler-pencil': () => {
    const x0 = 12; // 0 cm, in true millimetres
    const top = 13;
    return (
      <Mm w={140} h={26} label="A pencil above a centimetre ruler: the pencil starts at the 2 cm mark and ends at 9.5 cm">
        <rect x={x0 - 5} y={top} width={124} height={11} rx={0.8} fill="#f7f2e2" strokeWidth={0.4} />
        {Array.from({ length: 111 }, (_, mm) => (
          <line key={mm} x1={x0 + mm} y1={top} x2={x0 + mm} y2={top + (mm % 10 === 0 ? 4.2 : mm % 5 === 0 ? 3 : 1.8)} strokeWidth={mm % 10 === 0 ? 0.3 : 0.18} />
        ))}
        {Array.from({ length: 12 }, (_, cm) => (
          <T key={cm} x={x0 + cm * 10} y={top + 7.2} size={2.8}>
            {cm === 11 ? '' : cm}
          </T>
        ))}
        <T x={x0 + 110} y={top + 7.2} size={2.4}>
          11cm
        </T>
        {/* The pencil: 2 cm to 9.5 cm. */}
        <rect x={x0 + 20} y={5} width={68} height={4.2} fill="#f2c75c" strokeWidth={0.35} />
        <path d={`M${x0 + 88} 5 L${x0 + 95} 7.1 L${x0 + 88} 9.2 Z`} fill="#efd9b0" strokeWidth={0.35} />
        <path d={`M${x0 + 93.3} 6.6 L${x0 + 95} 7.1 L${x0 + 93.3} 7.6 Z`} fill={INK} stroke="none" />
        <line x1={x0 + 20} y1={3} x2={x0 + 20} y2={top} strokeDasharray="0.6 0.8" strokeWidth={0.2} />
        <line x1={x0 + 95} y1={3} x2={x0 + 95} y2={top} strokeDasharray="0.6 0.8" strokeWidth={0.2} />
      </Mm>
    );
  },

  'y5-jug': () => {
    const bottom = 70;
    const perMl = 0.058; // 1000 mL = 58 mm
    const yOf = (ml: number) => bottom - ml * perMl;
    return (
      <Mm w={40} h={75} label="A measuring jug marked in mL from 0 to 1000, with labels every 100 mL and a mark every 50 mL; the water is at 650 mL">
        <rect x={9} y={yOf(650)} width={22} height={bottom - yOf(650)} fill="#b6dcf2" stroke="none" />
        <path d={`M9 6 L9 ${bottom} L31 ${bottom} L31 6`} strokeWidth={0.6} />
        {Array.from({ length: 20 }, (_, i) => {
          const ml = (i + 1) * 50;
          const big = ml % 100 === 0;
          return (
            <g key={ml}>
              <line x1={9} y1={yOf(ml)} x2={9 + (big ? 3.2 : 1.8)} y2={yOf(ml)} strokeWidth={0.3} />
              {big && (
                <T x={13.2} y={yOf(ml)} size={2.3} anchor="start">
                  {ml}
                </T>
              )}
            </g>
          );
        })}
        <T x={20} y={3} size={2.8}>
          mL
        </T>
      </Mm>
    );
  },

  'y5-thermometer': () => {
    const yOf = (c: number) => 56 - c * 1.2; // 0°C at 56 mm, 40°C at 8 mm
    return (
      <Mm w={40} h={70} label="A thermometer marked from 0 to 40 °C, a small mark every 2 °C; the red line reaches 18 °C">
        <rect x={13} y={4} width={6} height={56} rx={1} fill="#fff" strokeWidth={0.45} />
        <rect x={14.6} y={yOf(18)} width={2.8} height={60 - yOf(18)} fill="#e0473b" stroke="none" />
        <circle cx={16} cy={62} r={4.2} fill="#e0473b" strokeWidth={0.45} />
        {Array.from({ length: 21 }, (_, i) => {
          const c = i * 2;
          const big = c % 10 === 0;
          return (
            <g key={c}>
              <line x1={19} y1={yOf(c)} x2={19 + (big ? 2.6 : 1.4)} y2={yOf(c)} strokeWidth={0.25} />
              {big && (
                <T x={22.6} y={yOf(c)} size={2.4} anchor="start">
                  {c}
                </T>
              )}
            </g>
          );
        })}
        <T x={16} y={1.8} size={2.6}>
          °C
        </T>
      </Mm>
    );
  },

  'y5-scales': () => {
    const c = 27.5;
    const r = 22;
    const toDeg = (kg: number) => 90 - (kg / 4) * 360; // 0 kg at the top, going clockwise
    return (
      <Mm w={55} h={55} label="Kitchen scales dial from 0 to 4 kg: 0 at the top, 1 on the right, 2 at the bottom, 3 on the left, a small mark every 250 g; the pointer is at 1 kg 750 g">
        <circle cx={c} cy={c} r={r} strokeWidth={0.6} />
        {Array.from({ length: 16 }, (_, i) => {
          const kg = i / 4;
          const big = i % 4 === 0;
          const [x1, y1] = at(c, c, r, toDeg(kg));
          const [x2, y2] = at(c, c, r - (big ? 3.4 : 2), toDeg(kg));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={big ? 0.45 : 0.3} />;
        })}
        {[0, 1, 2, 3].map((kg) => {
          const [x, y] = at(c, c, r - 7, toDeg(kg));
          return (
            <T key={kg} x={x} y={y} size={3.4}>
              {kg}
            </T>
          );
        })}
        <T x={c} y={c + 4} size={2.6}>
          kg
        </T>
        <Arrow x1={c} y1={c} x2={at(c, c, r - 3, toDeg(1.75))[0]} y2={at(c, c, r - 3, toDeg(1.75))[1]} head={2} />
        <circle cx={c} cy={c} r={1} fill={INK} />
      </Mm>
    );
  },

  'y5-clock': () => {
    const c = 27.5;
    const r = 22;
    const hand = (turn: number, len: number, w: number) => {
      const [x, y] = at(c, c, len, 90 - turn * 360);
      return <line x1={c} y1={c} x2={x} y2={y} strokeWidth={w} />;
    };
    return (
      <Mm w={55} h={55} label="An analogue clock showing 10:35 (morning)">
        <circle cx={c} cy={c} r={r} strokeWidth={0.6} />
        {Array.from({ length: 60 }, (_, i) => {
          const [x1, y1] = at(c, c, r, 90 - i * 6);
          const [x2, y2] = at(c, c, r - (i % 5 ? 1.2 : 2.4), 90 - i * 6);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={i % 5 ? 0.2 : 0.4} />;
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(c, c, r - 5.2, 90 - (i + 1) * 30);
          return (
            <T key={i} x={x} y={y} size={3}>
              {i + 1}
            </T>
          );
        })}
        {hand((10 + 35 / 60) / 12, 11, 1)}
        {hand(35 / 60, 17, 0.6)}
        <circle cx={c} cy={c} r={1} fill={INK} />
      </Mm>
    );
  },

  'y5-rects-ab': () => (
    <Mm w={110} h={48} label="Shape A: a rectangle 9 cm by 4 cm. Shape B: a square 6 cm by 6 cm. Not drawn to scale.">
      <T x={42} y={5} size={3}>
        Shape A
      </T>
      <rect x={20} y={18} width={44} height={20} strokeWidth={0.45} />
      <T x={13} y={28} size={3}>
        4 cm
      </T>
      <T x={42} y={42} size={3}>
        9 cm
      </T>
      <T x={89} y={5} size={3}>
        Shape B
      </T>
      <rect x={76} y={10} width={28} height={28} strokeWidth={0.45} />
      <T x={69} y={24} size={3}>
        6 cm
      </T>
      <T x={90} y={42} size={3}>
        6 cm
      </T>
    </Mm>
  ),

  'grid-cm': (props) => <Grid cols={n(props, 'cols', 14)} rows={n(props, 'rows', 8)} mm={n(props, 'mm', 10)} label="A grid of squares; each square is 1 cm" />,
  'grid-blank': (props) => <Grid cols={n(props, 'cols', 12)} rows={n(props, 'rows', 10)} mm={n(props, 'mm', 10)} label="A blank grid to draw a graph on" />,

  'y5-angles': () => {
    const L = 21;
    const angle = (vx: number, vy: number, deg: number, letter: string, mark: ReactNode) => {
      const [x, y] = at(vx, vy, L, deg);
      return (
        <g key={letter}>
          <line x1={vx} y1={vy} x2={vx + L} y2={vy} strokeWidth={0.45} />
          <line x1={vx} y1={vy} x2={x} y2={y} strokeWidth={0.45} />
          {mark}
          <T x={letter === 'D' ? vx + 8 : vx + 2} y={letter === 'D' ? vy - 6 : vy + 5.5} size={3.2}>
            {letter}
          </T>
        </g>
      );
    };
    return (
      <Mm w={150} h={46} label="Four angles drawn to scale: A is 45°, B is a right angle, C is 130°, D is a reflex angle of 250°">
        {angle(6, 30, 45, 'A', <path d={arcPath(6, 30, 4, 0, 45)} strokeWidth={0.3} />)}
        {angle(40, 30, 90, 'B', <path d="M43 30 L43 27 L40 27" strokeWidth={0.3} />)}
        {angle(86, 30, 130, 'C', <path d={arcPath(86, 30, 4, 0, 130)} strokeWidth={0.3} />)}
        {angle(122, 22, 250, 'D', <path d={arcPath(122, 22, 3.5, 0, 250)} strokeWidth={0.3} />)}
      </Mm>
    );
  },

  'y5-shapes-pqr': () => {
    const hex = Array.from({ length: 6 }, (_, i) => at(20, 19, 14, i * 60).join(',')).join(' ');
    return (
      <Mm w={130} h={43} label="Shape P: a regular hexagon. Shape Q: a parallelogram. Shape R: a right-angled triangle.">
        <polygon points={hex} strokeWidth={0.45} />
        <polygon points="50,33 80,33 94,7 64,7" strokeWidth={0.45} />
        <polygon points="106,7 106,33 128,33" strokeWidth={0.45} />
        <path d="M106 30 L109 30 L109 33" strokeWidth={0.3} />
        <T x={20} y={39} size={3}>
          Shape P
        </T>
        <T x={72} y={39} size={3}>
          Shape Q
        </T>
        <T x={115} y={39} size={3}>
          Shape R
        </T>
      </Mm>
    );
  },

  'y5-line-pairs': () => {
    // D: a slanted line with a shorter line meeting it at 90°, neither upright.
    const [dx1, dy1] = [112, 30];
    const [dx2, dy2] = at(dx1, dy1, 30, 25);
    const [mx, my] = at(dx1, dy1, 15, 25);
    const [px, py] = at(mx, my, 11, 115);
    return (
      <Mm w={140} h={44} label="Four pairs of lines. A: two parallel slanted lines. B: a horizontal and a vertical line crossing. C: two lines crossing, not at a right angle. D: a slanted line with another meeting it at a right angle.">
        <line x1={6} y1={30} x2={24} y2={8} strokeWidth={0.45} />
        <line x1={13} y1={34} x2={31} y2={12} strokeWidth={0.45} />
        <line x1={44} y1={20} x2={68} y2={20} strokeWidth={0.45} />
        <line x1={56} y1={6} x2={56} y2={34} strokeWidth={0.45} />
        <line x1={78} y1={12} x2={104} y2={28} strokeWidth={0.45} />
        <line x1={78} y1={28} x2={104} y2={12} strokeWidth={0.45} />
        <line x1={dx1} y1={dy1} x2={dx2} y2={dy2} strokeWidth={0.45} />
        <line x1={mx} y1={my} x2={px} y2={py} strokeWidth={0.45} />
        <T x={18} y={41} size={3.2}>
          A
        </T>
        <T x={56} y={41} size={3.2}>
          B
        </T>
        <T x={91} y={41} size={3.2}>
          C
        </T>
        <T x={124} y={41} size={3.2}>
          D
        </T>
      </Mm>
    );
  },

  'y5-trapezium': () => (
    <Mm w={65} h={43} label="A four-sided shape with sides a (bottom), b (right, upright), c (top) and d (slanted). Sides a and c are parallel; b meets a and c at right angles.">
      <polygon points="6,35 54,35 54,8 26,8" strokeWidth={0.45} />
      <path d="M51 35 L51 32 L54 32" strokeWidth={0.3} />
      <path d="M51 8 L51 11 L54 11" strokeWidth={0.3} />
      <T x={30} y={39.5} size={3}>
        a
      </T>
      <T x={58} y={21.5} size={3}>
        b
      </T>
      <T x={40} y={4.5} size={3}>
        c
      </T>
      <T x={12.5} y={20} size={3}>
        d
      </T>
    </Mm>
  ),

  'y5-nets': () => {
    const s = 10;
    const sq = (x: number, y: number, k: string) => <rect key={k} x={x} y={y} width={s} height={s} strokeWidth={0.4} />;
    const th = (s * Math.sqrt(3)) / 2;
    return (
      <Mm w={130} h={56} label="Net A: six squares in a cross (folds to a cube). Net B: three rectangles in a row with a triangle above and below the middle one. Net C: a square with a triangle on each side.">
        {/* A: a column of four with a square either side of the second. */}
        {[0, 1, 2, 3].map((i) => sq(16, 3 + i * s, `a${i}`))}
        {sq(6, 3 + s, 'al')}
        {sq(26, 3 + s, 'ar')}
        {/* B: triangular prism. */}
        {[0, 1, 2].map((i) => (
          <rect key={`b${i}`} x={50 + i * s} y={3 + th} width={s} height={30} strokeWidth={0.4} />
        ))}
        <polygon points={`60,${3 + th} 70,${3 + th} 65,3`} strokeWidth={0.4} />
        <polygon points={`60,${3 + th + 30} 70,${3 + th + 30} 65,${3 + 2 * th + 30}`} strokeWidth={0.4} />
        {/* C: square-based pyramid. */}
        <rect x={105} y={21} width={12} height={12} strokeWidth={0.4} />
        <polygon points="105,21 117,21 111,10" strokeWidth={0.4} />
        <polygon points="105,33 117,33 111,44" strokeWidth={0.4} />
        <polygon points="105,21 105,33 94,27" strokeWidth={0.4} />
        <polygon points="117,21 117,33 128,27" strokeWidth={0.4} />
        <T x={21} y={53} size={3}>
          Net A
        </T>
        <T x={65} y={53} size={3}>
          Net B
        </T>
        <T x={111} y={53} size={3}>
          Net C
        </T>
      </Mm>
    );
  },

  'y5-prism-pyramid': () => {
    const hex = (cx: number, cy: number) => Array.from({ length: 6 }, (_, i) => at(cx, cy, 9, i * 60));
    const front = hex(18, 24);
    const back = hex(58, 14);
    const pts = (p: (readonly [number, number])[]) => p.map((q) => q.join(',')).join(' ');
    // Back corners the front hides (lower left); their edges are drawn dashed.
    const hidden = [3, 4];
    return (
      <Mm w={120} h={50} label="Shape X: a hexagonal prism with one hexagon end shaded. Shape Y: a square-based pyramid.">
        {back.map((p, i) => {
          const q = back[(i + 1) % 6];
          return <line key={`bk${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} strokeWidth={0.4} strokeDasharray={hidden.includes(i) || hidden.includes((i + 1) % 6) ? '1 0.8' : undefined} />;
        })}
        {front.map((p, i) => (
          <line key={`ln${i}`} x1={p[0]} y1={p[1]} x2={back[i][0]} y2={back[i][1]} strokeWidth={0.4} strokeDasharray={[3, 4].includes(i) ? '1 0.8' : undefined} />
        ))}
        <polygon points={pts(front)} fill="#d6d6d6" strokeWidth={0.45} />
        <T x={38} y={44} size={3}>
          Shape X
        </T>
        {/* Pyramid: base corners front-left, front-right, back-right, back-left; apex above the middle. */}
        <line x1={86} y1={36} x2={100} y2={4} strokeWidth={0.4} />
        <line x1={110} y1={36} x2={100} y2={4} strokeWidth={0.4} />
        <line x1={116} y1={28} x2={100} y2={4} strokeWidth={0.4} />
        <line x1={92} y1={28} x2={100} y2={4} strokeWidth={0.4} strokeDasharray="1 0.8" />
        <line x1={86} y1={36} x2={110} y2={36} strokeWidth={0.4} />
        <line x1={110} y1={36} x2={116} y2={28} strokeWidth={0.4} />
        <line x1={116} y1={28} x2={92} y2={28} strokeWidth={0.4} strokeDasharray="1 0.8" />
        <line x1={92} y1={28} x2={86} y2={36} strokeWidth={0.4} strokeDasharray="1 0.8" />
        <T x={100} y={44} size={3}>
          Shape Y
        </T>
      </Mm>
    );
  },

  'y5-bar-lunch': (_, uid) => {
    const left = 18;
    const base = 74;
    const unit = 6.2; // mm per student
    const groups = [
      ['Sport', 9, 7],
      ['Playground', 6, 8],
      ['Library', 4, 2],
      ['Art', 5, 6],
    ] as const;
    return (
      <Mm w={130} h={91} label="Clustered bar graph, favourite lunchtime activity. Room 5: Sport 9, Playground 6, Library 4, Art 5. Room 6: Sport 7, Playground 8, Library 2, Art 6.">
        <defs>
          <pattern id={`${uid}h`} width="1.8" height="1.8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="1.8" height="1.8" fill="#f3b94a" stroke="none" />
            <line x1={0} y1={0} x2={0} y2={1.8} strokeWidth={0.35} />
          </pattern>
        </defs>
        <T x={70} y={3.5} size={3.4}>
          Favourite lunchtime activity: Room 5 and Room 6
        </T>
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <line x1={left} y1={base - i * unit} x2={124} y2={base - i * unit} stroke="#ddd" strokeWidth={0.2} />
            <line x1={left - 1.2} y1={base - i * unit} x2={left} y2={base - i * unit} strokeWidth={0.3} />
            <T x={left - 2.4} y={base - i * unit} size={2.5} anchor="end">
              {i}
            </T>
          </g>
        ))}
        <line x1={left} y1={base} x2={left} y2={base - 10 * unit} strokeWidth={0.4} />
        <line x1={left} y1={base} x2={124} y2={base} strokeWidth={0.4} />
        {groups.map(([name, r5, r6], g) => {
          const x = left + 5 + g * 26;
          return (
            <g key={name}>
              <rect x={x} y={base - r5 * unit} width={9} height={r5 * unit} fill="#5b8fd9" strokeWidth={0.35} />
              <rect x={x + 9} y={base - r6 * unit} width={9} height={r6 * unit} fill={`url(#${uid}h)`} strokeWidth={0.35} />
              <T x={x + 9} y={base + 3.5} size={2.8}>
                {name}
              </T>
            </g>
          );
        })}
        <T x={71} y={base + 9} size={2.8}>
          Favourite lunchtime activity
        </T>
        <g transform={`translate(5 ${base - 5 * unit}) rotate(-90)`}>
          <T x={0} y={0} size={2.8}>
            Number of students
          </T>
        </g>
        <rect x={98} y={10} width={5} height={3} fill="#5b8fd9" strokeWidth={0.3} />
        <T x={105} y={11.5} size={2.6} anchor="start">
          Room 5
        </T>
        <rect x={98} y={15.5} width={5} height={3} fill={`url(#${uid}h)`} strokeWidth={0.3} />
        <T x={105} y={17} size={2.6} anchor="start">
          Room 6
        </T>
      </Mm>
    );
  },

  'y5-spinner-quarter': () => (
    <Mm w={45} h={45} label="A spinner: one quarter red, three quarters blue">
      <Spinner
        cx={22.5}
        cy={22.5}
        r={20}
        arrowDeg={135}
        parts={[
          { from: 0, to: 90, fill: RED, label: 'Red', lx: 30, ly: 14 },
          { from: 90, to: 360, fill: BLUE, label: 'Blue', lx: 17, ly: 30 },
        ]}
      />
    </Mm>
  ),

  'y5-prob-line': () => {
    const x0 = 12;
    const len = 116;
    const marks: [number, string, string][] = [
      [0, '0', 'impossible'],
      [0.25, '', 'unlikely'],
      [0.5, '1/2', 'even chance'],
      [0.75, '', 'likely'],
      [1, '1', 'certain'],
    ];
    return (
      <Mm w={140} h={27} label="A probability line from 0 (impossible) through 1/2 (even chance) to 1 (certain)">
        <line x1={x0} y1={9} x2={x0 + len} y2={9} strokeWidth={0.55} />
        {marks.map(([p, num, word]) => {
          const big = num !== '';
          const x = x0 + p * len;
          return (
            <g key={word}>
              <line x1={x} y1={big ? 5.5 : 7.5} x2={x} y2={big ? 12.5 : 10.5} strokeWidth={big ? 0.55 : 0.3} />
              {big && (
                <T x={x} y={16} size={3}>
                  {num}
                </T>
              )}
              <T x={x} y={21.5} size={2.6}>
                {word}
              </T>
            </g>
          );
        })}
      </Mm>
    );
  },

  'y6-array': () => (
    <Mm w={100} h={45} label="An array of 6 rows of 14 dots, split by a dotted line after 10 columns">
      {Array.from({ length: 6 * 14 }, (_, i) => {
        const col = i % 14;
        const row = Math.floor(i / 14);
        return <circle key={i} cx={10 + col * 5.4 + (col >= 10 ? 4 : 0)} cy={8 + row * 5.6} r={2} fill={INK} stroke="none" />;
      })}
      <line x1={10 + 9 * 5.4 + 4.7} y1={4} x2={10 + 9 * 5.4 + 4.7} y2={40} strokeDasharray="0.8 0.8" strokeWidth={0.35} />
    </Mm>
  ),

  'y6-jumps': () => {
    const y = 30;
    const xs = { 198: 12, 200: 22, 400: 103, 403: 116 };
    const hop = (a: number, b: number, h: number, label: string, lx: number, ly: number) => (
      <g key={label}>
        <path d={`M${a} ${y - 1} Q${(a + b) / 2} ${y - h} ${b} ${y - 1}`} strokeWidth={0.4} />
        <path d={`M${b - 1.6} ${y - 2.6} L${b} ${y - 1} L${b - 2} ${y - 0.6}`} strokeWidth={0.4} />
        <T x={lx} y={ly} size={3}>
          {label}
        </T>
      </g>
    );
    return (
      <Mm w={130} h={40} label="Counting on from 198 to 403: a jump of +2 to 200, +200 to 400, then +3 to 403">
        <line x1={6} y1={y} x2={124} y2={y} strokeWidth={0.5} />
        {Object.entries(xs).map(([v, x]) => (
          <g key={v}>
            <line x1={x} y1={y - 1.8} x2={x} y2={y + 1.8} strokeWidth={0.45} />
            <T x={x} y={y + 5} size={3}>
              {v}
            </T>
          </g>
        ))}
        {hop(xs[198], xs[200], 9, '+2', 17, 17)}
        {hop(xs[200], xs[400], 50, '+200', 62, 3.5)}
        {hop(xs[400], xs[403], 9, '+3', 110, 17)}
      </Mm>
    );
  },

  'empty-line': (props) => {
    const w = n(props, 'mm', 130);
    return (
      <Mm w={w} h={10} label="An empty number line">
        <line x1={2} y1={5} x2={w - 2} y2={5} strokeWidth={0.6} />
      </Mm>
    );
  },

  'y6-bar-fifths': () => (
    <Mm w={110} h={36} label="A bar split into 5 equal parts; 2 parts are shaded and labelled 140 students walk; the whole bar is the whole school">
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={5 + i * 20} y={12} width={20} height={11} fill={i < 2 ? GREY : 'none'} strokeWidth={0.45} />
      ))}
      <Arrow x1={25} y1={8} x2={5} y2={8} />
      <Arrow x1={25} y1={8} x2={45} y2={8} />
      <T x={25} y={4} size={2.8}>
        140 students walk
      </T>
      <Arrow x1={55} y1={27} x2={5} y2={27} />
      <Arrow x1={55} y1={27} x2={105} y2={27} />
      <T x={55} y={32} size={2.8}>
        whole school = ?
      </T>
    </Mm>
  ),

  'y6-hundred-grid': () => (
    <Mm w={55} h={55} label="A hundred grid with 35 squares shaded: three full columns and half of the fourth">
      {Array.from({ length: 100 }, (_, i) => {
        const col = i % 10;
        const row = Math.floor(i / 10);
        const shaded = col < 3 || (col === 3 && row < 5);
        return <rect key={i} x={2.5 + col * 5} y={2.5 + row * 5} width={5} height={5} fill={shaded ? GREY : 'none'} strokeWidth={0.25} />;
      })}
      <rect x={2.5} y={2.5} width={50} height={50} strokeWidth={0.45} />
    </Mm>
  ),

  'y6-matchsticks': () => {
    const s = 10;
    const stick = (x1: number, y1: number, x2: number, y2: number, k: string) => (
      <g key={k}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9a6a3a" strokeWidth={1} />
        <circle cx={x2} cy={y2} r={0.75} fill="#c0392b" stroke="none" />
      </g>
    );
    const shape = (x: number, squares: number) => {
      const out: ReactNode[] = [stick(x, 4, x, 4 + s, `${x}l`)];
      for (let i = 0; i < squares; i++) {
        const a = x + i * s;
        out.push(stick(a, 4, a + s, 4, `${x}t${i}`), stick(a, 4 + s, a + s, 4 + s, `${x}b${i}`), stick(a + s, 4, a + s, 4 + s, `${x}r${i}`));
      }
      return out;
    };
    return (
      <Mm w={130} h={30} label="Matchstick pattern: shape 1 is one square (4 matchsticks), shape 2 is two squares in a row (7), shape 3 is three squares in a row (10)">
        {shape(12, 1)}
        {shape(44, 2)}
        {shape(86, 3)}
        <T x={17} y={22} size={2.8}>
          Shape 1
        </T>
        <T x={54} y={22} size={2.8}>
          Shape 2
        </T>
        <T x={101} y={22} size={2.8}>
          Shape 3
        </T>
      </Mm>
    );
  },

  'y6-cubes-l': () => {
    const s = 6;
    const step = (x: number, k: number) => {
      const cells: ReactNode[] = [];
      for (let i = 0; i <= k; i++) cells.push(<rect key={`${x}u${i}`} x={x} y={32 - (i + 1) * s} width={s} height={s} fill={GREY} strokeWidth={0.35} />);
      for (let i = 1; i <= k; i++) cells.push(<rect key={`${x}r${i}`} x={x + i * s} y={32 - s} width={s} height={s} fill={GREY} strokeWidth={0.35} />);
      return cells;
    };
    return (
      <Mm w={90} h={41} label="Cube pattern in L shapes: step 1 has 3 cubes, step 2 has 5, step 3 has 7">
        {step(8, 1)}
        {step(32, 2)}
        {step(60, 3)}
        <T x={14} y={37} size={2.8}>
          Step 1
        </T>
        <T x={41} y={37} size={2.8}>
          Step 2
        </T>
        <T x={72} y={37} size={2.8}>
          Step 3
        </T>
      </Mm>
    );
  },

  'y6-plot-grid': () => {
    const left = 14;
    const base = 80;
    const ux = 10;
    const uy = 5.2;
    return (
      <Mm w={80} h={91} label="Empty axes to plot on: step number 0 to 6 across, number of cubes 0 to 14 up">
        {Array.from({ length: 7 }, (_, i) => (
          <g key={`x${i}`}>
            <line x1={left + i * ux} y1={base} x2={left + i * ux} y2={base - 14 * uy} stroke={LIGHT} strokeWidth={0.2} />
            <T x={left + i * ux} y={base + 3} size={2.6}>
              {i}
            </T>
          </g>
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <g key={`y${i}`}>
            <line x1={left} y1={base - i * uy} x2={left + 6 * ux} y2={base - i * uy} stroke={LIGHT} strokeWidth={0.2} />
            <T x={left - 2} y={base - i * uy} size={2.4} anchor="end">
              {i}
            </T>
          </g>
        ))}
        <line x1={left} y1={base} x2={left + 6 * ux} y2={base} strokeWidth={0.4} />
        <line x1={left} y1={base} x2={left} y2={base - 14 * uy} strokeWidth={0.4} />
        <T x={left + 3 * ux} y={base + 8} size={2.8}>
          Step number
        </T>
        <g transform={`translate(4 ${base - 7 * uy}) rotate(-90)`}>
          <T x={0} y={0} size={2.8}>
            Number of cubes
          </T>
        </g>
      </Mm>
    );
  },

  'y6-boxes': () => {
    const box = (x: number, cols: number, rows: number, depth: number, label: string, w: string, h: string, d: string) => {
      const c = 5.2;
      const W = cols * c;
      const H = rows * c;
      const dx = depth * 2.6;
      const dy = depth * 1.6;
      const top = 44 - H;
      return (
        <g key={label}>
          <polygon points={`${x},${top} ${x + dx},${top - dy} ${x + W + dx},${top - dy} ${x + W},${top}`} fill="#ececec" strokeWidth={0.4} />
          <polygon points={`${x + W},${top} ${x + W + dx},${top - dy} ${x + W + dx},${44 - dy} ${x + W},${44}`} fill="#dcdcdc" strokeWidth={0.4} />
          <rect x={x} y={top} width={W} height={H} fill="#fff" strokeWidth={0.45} />
          {Array.from({ length: cols - 1 }, (_, i) => (
            <line key={`v${i}`} x1={x + (i + 1) * c} y1={top} x2={x + (i + 1) * c} y2={44} stroke={LIGHT} strokeWidth={0.2} />
          ))}
          {Array.from({ length: rows - 1 }, (_, i) => (
            <line key={`h${i}`} x1={x} y1={top + (i + 1) * c} x2={x + W} y2={top + (i + 1) * c} stroke={LIGHT} strokeWidth={0.2} />
          ))}
          <T x={x + W / 2 + dx / 2} y={4} size={3}>
            {label}
          </T>
          <T x={x - 6} y={top + H / 2} size={2.8}>
            {h}
          </T>
          <T x={x + W / 2} y={48} size={2.8}>
            {w}
          </T>
          <T x={x + W + dx / 2 + 5} y={44 - dy / 2 + 1} size={2.8}>
            {d}
          </T>
        </g>
      );
    };
    return (
      <Mm w={140} h={51} label="Box A: a rectangular prism 5 cm long, 4 cm deep and 3 cm high. Box B: 6 cm long, 5 cm deep and 2 cm high.">
        {box(14, 5, 3, 4, 'Box A', '5 cm', '3 cm', '4 cm')}
        {box(78, 6, 2, 5, 'Box B', '6 cm', '2 cm', '5 cm')}
      </Mm>
    );
  },

  'y6-garden': () => (
    <Mm w={120} h={49} label="Vege garden: a rectangle 8 m by 5 m. Flower bed: a right-angled triangle with base 6 m and height 4 m.">
      <T x={39} y={4} size={3}>
        Vege garden
      </T>
      <rect x={15} y={9} width={48} height={30} strokeWidth={0.45} />
      <T x={9} y={24} size={2.8}>
        5 m
      </T>
      <T x={39} y={43} size={2.8}>
        8 m
      </T>
      <T x={94} y={4} size={3}>
        Flower bed
      </T>
      <polygon points="78,15 78,39 114,39" strokeWidth={0.45} />
      <path d="M78 36 L81 36 L81 39" strokeWidth={0.3} />
      <T x={73} y={27} size={2.8}>
        4 m
      </T>
      <T x={96} y={43} size={2.8}>
        6 m
      </T>
    </Mm>
  ),

  'y6-angle-d': () => {
    const [vx, vy] = [30, 36];
    const [ex, ey] = at(vx, vy, 32, 140);
    return (
      <Mm w={70} h={44} label="Diagram 1, drawn to scale: angle d of 140° between a horizontal arm and an arm going up to the left">
        <T x={6} y={4} size={3} anchor="start">
          Diagram 1
        </T>
        <line x1={vx} y1={vy} x2={vx + 32} y2={vy} strokeWidth={0.45} />
        <line x1={vx} y1={vy} x2={ex} y2={ey} strokeWidth={0.45} />
        <path d={arcPath(vx, vy, 4.5, 0, 140)} strokeWidth={0.3} />
        <T x={vx + 3} y={vy - 8} size={3}>
          d
        </T>
      </Mm>
    );
  },

  'y6-crossing': () => {
    const [cx, cy] = [35, 26];
    const [x1, y1] = at(cx, cy, 22, 65);
    const [x2, y2] = at(cx, cy, 22, 245);
    return (
      <Mm w={70} h={53} label="Diagram 2, not to scale: two straight lines crossing. The angle marked 65° is between the right-hand part of the flat line and the upper part of the slanted line. Angle b is next to it on the upper left; angle a is opposite it on the lower left.">
        <T x={6} y={4} size={3} anchor="start">
          Diagram 2 (not to scale)
        </T>
        <line x1={8} y1={cy} x2={64} y2={cy} strokeWidth={0.45} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={0.45} />
        <path d={arcPath(cx, cy, 4, 0, 65)} strokeWidth={0.3} />
        <path d={arcPath(cx, cy, 3.4, 65, 180)} strokeWidth={0.3} />
        <T x={45} y={20} size={2.8}>
          65°
        </T>
        <T x={30.5} y={20} size={3}>
          b
        </T>
        <T x={29} y={30.5} size={3}>
          a
        </T>
      </Mm>
    );
  },

  'y6-temp-graph': () => {
    const left = 20;
    const base = 78;
    const uy = 3.3; // per °C
    const temps = [16, 18, 17, 20, 21, 22, 26];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const xOf = (i: number) => left + 6 + i * 16.5;
    const yOf = (t: number) => base - (t - 10) * uy;
    return (
      <Mm w={130} h={93} label="Line graph of the temperature at 3 pm in Tauranga, one week in spring: Monday 16, Tuesday 18, Wednesday 17, Thursday 20, Friday 21, Saturday 22, Sunday 26 °C">
        <T x={72} y={4} size={3.3}>
          Temperature at 3 pm in Tauranga, one week in spring
        </T>
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <line x1={left} y1={yOf(10 + i * 2)} x2={left + 112} y2={yOf(10 + i * 2)} stroke="#ddd" strokeWidth={0.2} />
            <T x={left - 2} y={yOf(10 + i * 2)} size={2.6} anchor="end">
              {10 + i * 2}
            </T>
          </g>
        ))}
        <line x1={left} y1={base} x2={left} y2={yOf(30)} strokeWidth={0.4} />
        <line x1={left} y1={base} x2={left + 112} y2={base} strokeWidth={0.4} />
        <polyline points={temps.map((t, i) => `${xOf(i)},${yOf(t)}`).join(' ')} strokeWidth={0.45} />
        {temps.map((t, i) => (
          <g key={days[i]}>
            <circle cx={xOf(i)} cy={yOf(t)} r={0.9} fill={INK} stroke="none" />
            <T x={xOf(i)} y={base + 4} size={2.8}>
              {days[i]}
            </T>
          </g>
        ))}
        <T x={left + 56} y={base + 10} size={2.8}>
          Day
        </T>
        <g transform={`translate(7 ${yOf(20)}) rotate(-90)`}>
          <T x={0} y={0} size={2.8}>
            Temperature (°C)
          </T>
        </g>
      </Mm>
    );
  },

  'y6-spinner-coin': () => (
    <Mm w={100} h={40} label="A spinner with three equal parts, red, green and blue, and a coin with heads and tails">
      <Spinner
        cx={22}
        cy={20}
        r={17}
        arrowDeg={70}
        parts={[
          { from: -30, to: 90, fill: GREEN, label: 'Green', lx: 30, ly: 14 },
          { from: 90, to: 210, fill: RED, label: 'Red', lx: 13, ly: 14 },
          { from: 210, to: 330, fill: BLUE, label: 'Blue', lx: 22, ly: 30 },
        ]}
      />
      <circle cx={58} cy={18} r={8.5} fill="#f2c94c" strokeWidth={0.45} />
      <T x={58} y={18} size={2.8}>
        Heads
      </T>
      <circle cx={80} cy={18} r={8.5} fill="#f2c94c" strokeWidth={0.45} />
      <T x={80} y={18} size={2.8}>
        Tails
      </T>
      <T x={69} y={32} size={2.6}>
        a coin
      </T>
    </Mm>
  ),

  'y6-cards': () => (
    <Mm w={120} h={22} label="Eight cards: A, O, T, E, A, R, O, A">
      {'AOTEAROA'.split('').map((letter, i) => (
        <g key={i}>
          <rect x={4 + i * 14.2} y={2} width={11.5} height={17} strokeWidth={0.45} />
          <T x={4 + i * 14.2 + 5.75} y={10.5} size={5}>
            {letter}
          </T>
        </g>
      ))}
    </Mm>
  ),

  'y6-spinner-eighths': () => (
    <Mm w={60} h={60} label="A spinner: red is half, blue is a quarter, green is an eighth and yellow is an eighth">
      <Spinner
        cx={30}
        cy={30}
        r={26}
        arrowDeg={45}
        parts={[
          { from: 90, to: 270, fill: RED, label: 'Red', lx: 17, ly: 30 },
          { from: 270, to: 360, fill: BLUE, label: 'Blue', lx: 41, ly: 41 },
          { from: 0, to: 45, fill: GREEN, label: 'Green', lx: 47, ly: 25 },
          { from: 45, to: 90, fill: YELLOW, label: 'Yellow', lx: 37, ly: 11 },
        ]}
      />
    </Mm>
  ),
};

/** The ids this file can draw, for the content check. */
export const DIAGRAM_IDS = Object.keys(DRAW);

export function Diagram({ diagram }: { diagram: DiagramRef }) {
  const uid = `asmt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const draw = DRAW[diagram.id];
  if (!draw) return <p className="asmt-missing">Missing picture: {diagram.id}</p>;
  return <div className="asmt-diagram">{draw(diagram.props ?? {}, uid)}</div>;
}
