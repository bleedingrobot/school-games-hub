/**
 * The pictures of the statistics and shape skills (docs/plans/ladder-gaps/PLAN.md): tally marks, dot plots, two-colour bar
 * graphs, line graphs, things to compare, above and below, turns, maps, flips and slides, pairs of lines, and nets. Same style
 * as Figure.tsx: the text colour plus tints, and never colour alone (the second set of bars is striped).
 */
import { useId, type ReactNode } from 'react';
import type { Figure as FigureSpec, GapFigure as GapSpec } from '../../shared/maths/figure';

const GAP_KINDS: ReadonlySet<string> = new Set(['tally', 'dots', 'bars2', 'linegraph', 'compare', 'places', 'arrow-turn', 'map', 'moved', 'line-pairs', 'net']);
export const isGapFigure = (f: FigureSpec): f is GapSpec => GAP_KINDS.has(f.kind);

const TINT = { fill: 'color-mix(in srgb, currentColor 30%, transparent)' };
const PALE = { fill: 'color-mix(in srgb, currentColor 8%, transparent)' };
type Of<K extends GapSpec['kind']> = Extract<GapSpec, { kind: K }>;

function Pic({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg className="question__figure question__figure--grid" viewBox={`0 0 ${w} ${h}`} role="presentation" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

function Text({ x, y, children, anchor = 'middle', plain = false }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; plain?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" className={`fig__label${plain ? ' fig__label--plain' : ''}`}>
      {children}
    </text>
  );
}

const Emoji = ({ x, y, size, children }: { x: number; y: number; size: number; children: string }) => (
  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" style={{ fontSize: size }}>
    {children}
  </text>
);

/** Bundles of five (four strokes and a slash), five bundles to a row. */
function Tally({ f }: { f: Of<'tally'> }) {
  const groups = Math.ceil(f.n / 5);
  const perRow = 3;
  const rows = Math.ceil(groups / perRow);
  const wide = Math.min(groups, perRow);
  const left = (300 - (wide * 84 - 28)) / 2;
  return (
    <Pic w={300} h={rows * 74 + 6}>
      {Array.from({ length: groups }, (_, g) => {
        const x = left + (g % perRow) * 84;
        const y = 10 + Math.floor(g / perRow) * 74;
        const here = Math.min(5, f.n - g * 5);
        return (
          <g key={g} strokeWidth={4}>
            {Array.from({ length: Math.min(4, here) }, (_, i) => (
              <line key={i} x1={x + i * 14 + 4} y1={y} x2={x + i * 14 + 4} y2={y + 54} className="fig__line" style={{ strokeWidth: 4 }} />
            ))}
            {here === 5 && <line x1={x - 6} y1={y + 46} x2={x + 56} y2={y + 8} className="fig__line" style={{ strokeWidth: 4 }} />}
          </g>
        );
      })}
    </Pic>
  );
}

function Dots({ f }: { f: Of<'dots'> }) {
  const n = f.labels.length;
  const tall = Math.max(3, ...f.values);
  const gap = 17;
  const base = 12 + tall * gap;
  const slot = 260 / n;
  return (
    <Pic w={300} h={base + 52}>
      <line x1={14} y1={base} x2={286} y2={base} className="fig__line" />
      {f.labels.map((l, i) => {
        const x = 20 + slot * (i + 0.5);
        return (
          <g key={l}>
            <line x1={x} y1={base - 4} x2={x} y2={base + 4} className="fig__line" />
            {Array.from({ length: f.values[i] }, (_, k) => (
              <circle key={k} cx={x} cy={base - 13 - k * gap} r={7} className="fig__dot" />
            ))}
            <Text x={x} y={base + 17}>{l}</Text>
          </g>
        );
      })}
      <Text x={150} y={base + 40}>{f.title}</Text>
    </Pic>
  );
}

/** The side numbers and lines every graph shares. */
function Grid({ lines, step, from = 0, ox, oy, w, Y, unit = '' }: { lines: number; step: number; from?: number; ox: number; oy: number; w: number; Y: (v: number) => number; unit?: string }) {
  return (
    <>
      {Array.from({ length: lines + 1 }, (_, i) => {
        const v = from + i * step;
        return (
          <g key={v}>
            {i > 0 && <line x1={ox} y1={Y(v)} x2={ox + w} y2={Y(v)} className="fig__gridline" />}
            <text x={ox - 7} y={Y(v)} textAnchor="end" dominantBaseline="central" className="fig__num fig__num--grid">{v}{unit.startsWith('°') || !unit ? unit : ` ${unit}`}</text>
          </g>
        );
      })}
      <line x1={ox} y1={oy} x2={ox + w} y2={oy} className="fig__line" />
      <line x1={ox} y1={oy} x2={ox} y2={Y(from + lines * step)} className="fig__line" />
    </>
  );
}

function Bars2({ f }: { f: Of<'bars2'> }) {
  const id = useId();
  const stripes = `${id}-s`;
  const lines = Math.max(4, Math.ceil(Math.max(...f.a, ...f.b) / f.step));
  const ox = 36;
  const oy = 206;
  const w = 256;
  const Y = (v: number) => oy - (v / (lines * f.step)) * 160;
  const slot = w / f.labels.length;
  const bar = Math.min(30, slot * 0.34);
  const fills = [TINT, { fill: `url(#${stripes})` }];
  const key = (x: number, i: number) => (
    <g key={i}>
      <rect x={x} y={8} width={18} height={18} style={fills[i]} />
      <rect x={x} y={8} width={18} height={18} className="fig__corner" />
      <Text x={x + 25} y={18} anchor="start">{f.names[i]}</Text>
    </g>
  );
  return (
    <Pic w={300} h={236}>
      <defs>
        <pattern id={stripes} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={7} stroke="currentColor" strokeWidth={4} />
        </pattern>
      </defs>
      {key(56, 0)}
      {key(176, 1)}
      <Grid lines={lines} step={f.step} ox={ox} oy={oy} w={w} Y={Y} />
      {f.labels.map((l, i) => {
        const mid = ox + slot * (i + 0.5);
        return (
          <g key={l}>
            {[f.a[i], f.b[i]].map((v, k) => v > 0 && (
              <g key={k}>
                <rect x={mid - bar + k * bar} y={Y(v)} width={bar} height={oy - Y(v)} style={fills[k]} />
                <rect x={mid - bar + k * bar} y={Y(v)} width={bar} height={oy - Y(v)} className="fig__corner" />
              </g>
            ))}
            <Text x={mid} y={oy + 17}>{l}</Text>
          </g>
        );
      })}
    </Pic>
  );
}

function LineGraph({ f }: { f: Of<'linegraph'> }) {
  const lines = Math.max(4, Math.ceil((Math.max(...f.values) - f.from) / f.step));
  const ox = 46;
  const oy = 196;
  const w = 246;
  const Y = (v: number) => oy - ((v - f.from) / (lines * f.step)) * 160;
  const X = (i: number) => ox + 22 + (i * (w - 44)) / (f.values.length - 1);
  return (
    <Pic w={300} h={228}>
      <Text x={ox + w / 2} y={14}>{f.title}</Text>
      <Grid lines={lines} step={f.step} from={f.from} ox={ox} oy={oy} w={w} Y={Y} unit={f.unit} />
      <polyline points={f.values.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} className="fig__line" />
      {f.values.map((v, i) => (
        <g key={i}>
          <circle cx={X(i)} cy={Y(v)} r={6} className="fig__dot" />
          <Text x={X(i)} y={oy + 17}>{f.labels[i]}</Text>
        </g>
      ))}
    </Pic>
  );
}

/** Pencils start at the same line and towers stand on the same floor, so only the size differs. */
function Compare({ f }: { f: Of<'compare'> }) {
  const n = f.sizes.length;
  if (f.thing === 'tower') {
    const slot = 260 / n;
    const cube = 14;
    return (
      <Pic w={300} h={186}>
        {f.sizes.map((s, i) => {
          const x = 20 + slot * (i + 0.5);
          return (
            <g key={i}>
              {Array.from({ length: s }, (_, k) => (
                <g key={k}>
                  <rect x={x - 11} y={154 - (k + 1) * cube} width={22} height={cube} style={TINT} />
                  <rect x={x - 11} y={154 - (k + 1) * cube} width={22} height={cube} className="fig__corner" />
                </g>
              ))}
              <Text x={x} y={172}>{'ABCD'[i]}</Text>
            </g>
          );
        })}
        <line x1={14} y1={155} x2={286} y2={155} className="fig__line" />
      </Pic>
    );
  }
  return (
    <Pic w={300} h={n * 38 + 6}>
      <line x1={36} y1={4} x2={36} y2={n * 38} className="fig__dash" />
      {f.sizes.map((s, i) => {
        const y = 12 + i * 38;
        const end = 36 + 40 + s * 20;
        return (
          <g key={i}>
            <Text x={16} y={y + 9}>{'ABCD'[i]}</Text>
            <rect x={38} y={y} width={end - 38 - 16} height={18} style={TINT} />
            <rect x={38} y={y} width={end - 38 - 16} height={18} className="fig__corner" />
            <path d={`M ${end - 16} ${y} L ${end} ${y + 9} L ${end - 16} ${y + 18} Z`} className="fig__shape" />
            <path d={`M ${end - 6} ${y + 5.6} L ${end} ${y + 9} L ${end - 6} ${y + 12.4} Z`} className="fig__dot" />
          </g>
        );
      })}
    </Pic>
  );
}

function Places({ f }: { f: Of<'places'> }) {
  const up = f.way === 'up';
  return (
    <Pic w={300} h={up ? 180 : 84}>
      {f.things.map((t, i) => {
        const x = up ? 150 : 60 + i * 90;
        const y = up ? 32 + i * 58 : 42;
        return (
          <g key={i}>
            <rect x={x - 27} y={y - 27} width={54} height={54} rx={10} style={PALE} />
            <Emoji x={x} y={y + 2} size={36}>{t}</Emoji>
          </g>
        );
      })}
    </Pic>
  );
}

/** Two faces, before and after, each with its arrow; the way it turned is drawn round the second one. */
function ArrowTurn({ f }: { f: Of<'arrow-turn'> }) {
  const r = 48;
  const face = (cx: number, quarters: number) => (
    <g>
      <circle cx={cx} cy={58} r={r} className="fig__shape" />
      <g transform={`rotate(${quarters * 90} ${cx} 58)`}>
        <line x1={cx} y1={70} x2={cx} y2={30} className="fig__line" style={{ strokeWidth: 5 }} />
        <path d={`M ${cx - 11} 34 L ${cx} 18 L ${cx + 11} 34 Z`} className="fig__dot" />
      </g>
    </g>
  );
  const after = f.from + (f.left ? -f.turn : f.turn);
  // The path the arrow took, dotted round the second face from where it began to where it ended (a full turn goes all the
  // way round), so a full turn does not look like no turn and the way it turned can be seen.
  const way = f.left ? -1 : 1;
  const R = r + 7;
  const at = (deg: number, rad = R) => `${(230 + rad * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(58 - rad * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  const a0 = f.from * 90 + way * 12;
  const a1 = f.from * 90 + way * (f.turn * 90 - 12);
  const dots = Math.max(2, Math.round(Math.abs(a1 - a0) / 6) + 1);
  const sweep = Array.from({ length: dots }, (_, i) => a0 + ((a1 - a0) * i) / (dots - 1));
  return (
    <Pic w={300} h={134}>
      {face(70, f.from)}
      {face(230, after)}
      <g transform={`rotate(${f.from * 90} 230 58)`} opacity={0.25}>
        <line x1={230} y1={70} x2={230} y2={30} className="fig__line" style={{ strokeWidth: 5, strokeDasharray: '4 4' }} />
      </g>
      <path d={`M ${sweep.map((d) => at(d)).join(' L ')}`} className="fig__line" style={{ fill: 'none', strokeDasharray: '2 6', strokeLinecap: 'round' }} />
      <path d={`M ${at(a1 - way * 9, R - 7)} L ${at(a1)} L ${at(a1 - way * 9, R + 7)}`} className="fig__line" style={{ fill: 'none' }} />
      <path d="M 132 58 H 164" className="fig__line" />
      <path d="M 158 51 L 167 58 L 158 65" className="fig__line" />
      <Text x={70} y={123}>Before</Text>
      <Text x={230} y={123}>After</Text>
    </Pic>
  );
}

function MapGrid({ f }: { f: Of<'map'> }) {
  const n = f.size;
  const side = Math.min(56, 200 / n);
  const ox = (300 - n * side) / 2 + 8;
  const top = 6;
  return (
    <Pic w={300} h={n * side + 36}>
      {Array.from({ length: n * n }, (_, i) => (
        <rect key={i} x={ox + (i % n) * side} y={top + Math.floor(i / n) * side} width={side} height={side} className="fig__corner" />
      ))}
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <Text x={ox + (i + 0.5) * side} y={top + n * side + 16}>{'ABCDE'[i]}</Text>
          <Text x={ox - 14} y={top + (n - i - 0.5) * side}>{i + 1}</Text>
        </g>
      ))}
      {f.things.map((t) => (
        <Emoji key={t.at} x={ox + (t.at.charCodeAt(0) - 64.5) * side} y={top + (n - Number(t.at[1]) + 0.5) * side + 2} size={side * 0.62}>{t.emoji}</Emoji>
      ))}
    </Pic>
  );
}

/** A flag shape with no symmetry, so a flip, a slide and a turn all look different. */
function Moved({ f }: { f: Of<'moved'> }) {
  // Drawn round (0, 0), 48 wide and 70 tall.
  const flag = 'M -22 -34 H 22 V -8 H -4 V 34 H -22 Z';
  const start = `rotate(${f.look * 90})`;
  const end = f.move === 'flip' ? `scale(-1 1) ${start}` : f.move === 'turn' ? `rotate(90) ${start}` : start;
  return (
    <Pic w={300} h={128}>
      <g transform={`translate(80 52) ${start}`}>
        <path d={flag} className="fig__shape" />
        <circle cx={11} cy={-21} r={5} className="fig__dot" />
      </g>
      <g transform={`translate(220 52) ${end}`}>
        <path d={flag} className="fig__shape" style={TINT} />
        <circle cx={11} cy={-21} r={5} className="fig__dot" />
      </g>
      <path d="M 134 52 H 166" className="fig__line" />
      <path d="M 160 45 L 169 52 L 160 59" className="fig__line" />
      <Text x={80} y={114}>Before</Text>
      <Text x={220} y={114}>After</Text>
    </Pic>
  );
}

function LinePairs({ f }: { f: Of<'line-pairs'> }) {
  const many = f.pairs.length > 1;
  const half = many ? 34 : 52;
  const cell = many ? 100 : 130;
  const cols = many ? 2 : 1;
  const rows = Math.ceil(f.pairs.length / cols);
  const lines = (type: string) =>
    type === 'parallel' ? [[0, -14, 0], [0, 14, 0]] : type === 'perpendicular' ? [[0, 0, 0], [0, 0, 90]] : [[0, 0, 0], [0, 0, 40]];
  return (
    <Pic w={300} h={rows * cell + 4}>
      {f.pairs.map((p, i) => {
        const cx = many ? 80 + (i % 2) * 146 : 150;
        const cy = 2 + Math.floor(i / cols) * cell + cell / 2;
        return (
          <g key={i}>
            {many && <rect x={cx - 70} y={cy - cell / 2 + 3} width={140} height={cell - 6} rx={8} className="fig__gridline" />}
            {many && <Text x={cx - 56} y={cy - cell / 2 + 18}>{'ABCD'[i]}</Text>}
            <g transform={`translate(${cx + (many ? 8 : 0)} ${cy}) rotate(${p.tilt})`}>
              {lines(p.type).map(([x, y, turn], k) => (
                <line key={k} x1={-half} y1={0} x2={half} y2={0} transform={`translate(${x} ${y}) rotate(${turn})`} className="fig__line" style={{ strokeWidth: 4 }} />
              ))}
              {p.type === 'perpendicular' && <path d="M 11 0 V -11 H 0" className="fig__corner" />}
            </g>
          </g>
        );
      })}
    </Pic>
  );
}

function Net({ f }: { f: Of<'net'> }) {
  const R = (x: number, y: number, w: number, h: number) => <rect key={`${x},${y}`} x={x} y={y} width={w} height={h} className="fig__shape" />;
  const P = (d: string) => <path key={d} d={d} className="fig__shape" />;
  const body = () => {
    switch (f.solid) {
      case 'cube':
        return [R(62, 56, 46, 46), R(108, 56, 46, 46), R(154, 56, 46, 46), R(200, 56, 46, 46), R(108, 10, 46, 46), R(108, 102, 46, 46)];
      case 'cuboid':
        return [R(42, 46, 76, 34), R(118, 46, 34, 34), R(152, 46, 76, 34), R(228, 46, 34, 34), R(42, 12, 76, 34), R(42, 80, 76, 34)];
      case 'triangular-prism':
        return [R(66, 46, 56, 70), R(122, 46, 56, 70), R(178, 46, 56, 70), P('M 122 46 L 150 0 L 178 46 Z'), P('M 122 116 L 150 162 L 178 116 Z')];
      case 'square-pyramid':
        return [R(124, 56, 52, 52), P('M 124 56 L 150 6 L 176 56 Z'), P('M 124 108 L 150 158 L 176 108 Z'), P('M 124 56 L 74 82 L 124 108 Z'), P('M 176 56 L 226 82 L 176 108 Z')];
      case 'cylinder':
        return [R(86, 54, 128, 54), <circle key="t" cx={150} cy={30} r={22} className="fig__shape" />, <circle key="b" cx={150} cy={132} r={22} className="fig__shape" />];
    }
  };
  return (
    <Pic w={300} h={172}>
      <g transform="translate(0 5)">{body()}</g>
    </Pic>
  );
}

export function GapFigure({ f }: { f: GapSpec }) {
  switch (f.kind) {
    case 'tally': return <Tally f={f} />;
    case 'dots': return <Dots f={f} />;
    case 'bars2': return <Bars2 f={f} />;
    case 'linegraph': return <LineGraph f={f} />;
    case 'compare': return <Compare f={f} />;
    case 'places': return <Places f={f} />;
    case 'arrow-turn': return <ArrowTurn f={f} />;
    case 'map': return <MapGrid f={f} />;
    case 'moved': return <Moved f={f} />;
    case 'line-pairs': return <LinePairs f={f} />;
    case 'net': return <Net f={f} />;
  }
}
