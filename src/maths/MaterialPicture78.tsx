/**
 * Draws the Years 7-8 Help me materials (shared/maths/help/materials78.ts; Years 7-8 review, 5 Dec 2026 NZ): zero-pair
 * counters, a square of dots, a prime sieve, factor rainbows, two times-table lines, tenths bars, a percent bar, algebra
 * tiles, a bag of counters, dice, number cards, a dot plot, zoomed unit squares and a factor tree. Each sits on its own
 * white mat like the Years 1-6 ones (MaterialPicture.tsx).
 */
import type { ReactNode } from 'react';
import type { Material } from '../../shared/maths/pictures/materials';
import { BLUE, BLUE_EDGE, INK, Mat, plural, RED, T, WOOD, WOOD_EDGE, WOOD_LIGHT } from './materialKit';

const YELLOW = '#f5c518';
const YELLOW_EDGE = '#b88a00';
const GREEN = '#2e9e58';
const GREY = '#9aa3ad';

function X({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <path d={`M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx + r} ${cy - r}L${cx - r} ${cy + r}`} stroke={RED} strokeWidth={2.5} strokeLinecap="round" />;
}

// ---------- M1 zero pairs ----------

function ZeroPic({ m }: { m: Extract<Material, { kind: 'zero' }> }) {
  const added = m.added ?? 0;
  const top = m.pos + added;
  const bottom = m.neg + added;
  const cols = Math.max(top, bottom, 1);
  const s = 24;
  const r = 9.5;
  const nodes: ReactNode[] = [];
  const pairCols = m.pairs + 0;
  for (let i = 0; i < pairCols; i++) nodes.push(<rect key={`p${i}`} x={8 + i * s} y={6} width={s - 2} height={58} rx={10} fill="#e3f5ea" stroke={GREEN} strokeWidth={1.2} />);
  for (let i = 0; i < top; i++) {
    const dashed = i >= m.pos;
    nodes.push(
      <g key={`y${i}`}>
        <circle cx={19 + i * s} cy={22} r={r} fill={YELLOW} stroke={YELLOW_EDGE} strokeWidth={1.2} strokeDasharray={dashed ? '3 2' : undefined} />
        <text x={19 + i * s} y={27} fontSize={14} fontWeight={800} textAnchor="middle" fill={INK}>+</text>
      </g>,
    );
  }
  for (let i = 0; i < bottom; i++) {
    const dashed = i >= m.neg;
    const crossed = dashed || i >= m.neg - (m.crossNeg ?? 0);
    nodes.push(
      <g key={`r${i}`}>
        <circle cx={19 + i * s} cy={48} r={r} fill={RED} stroke="#a62b23" strokeWidth={1.2} strokeDasharray={dashed ? '3 2' : undefined} />
        <text x={19 + i * s} y={53} fontSize={14} fontWeight={800} textAnchor="middle" fill="#fff">−</text>
        {crossed && <X cx={19 + i * s} cy={48} r={8} />}
      </g>,
    );
  }
  if (added) nodes.push(<rect key="added" x={8 + m.pos * s - 2} y={4} width={added * s + 2} height={62} rx={10} fill="none" stroke={BLUE_EDGE} strokeWidth={1.5} strokeDasharray="5 3" />);
  const label = `Zero pairs: ${plural(m.pos, 'yellow plus counter')} and ${plural(m.neg, 'red minus counter')}${m.pairs ? `, ${plural(m.pairs, 'zero pair')} joined` : ''}${added ? `, ${plural(added, 'zero pair')} added and their reds crossed out` : ''}${m.crossNeg ? `, ${plural(m.crossNeg, 'red')} crossed out` : ''}`;
  return (
    <Mat w={16 + cols * s} h={72} max={360} label={label}>
      {nodes}
    </Mat>
  );
}

// ---------- M2 a square of dots ----------

function PowerPic({ m }: { m: Extract<Material, { kind: 'power' }> }) {
  const g = m.base > 6 ? 14 : 20;
  const x0 = 28;
  const y0 = 26;
  const dots: ReactNode[] = [];
  for (let i = 0; i < m.base; i++) for (let j = 0; j < m.base; j++) dots.push(<circle key={`${i}-${j}`} cx={x0 + j * g + g / 2} cy={y0 + i * g + g / 2} r={g * 0.32} fill={BLUE} stroke={BLUE_EDGE} />);
  const side = m.base * g;
  return (
    <Mat w={x0 + side + 12} h={y0 + side + 10} max={220} label={`A square of dots, ${m.base} rows of ${m.base}`}>
      <rect x={x0 - 3} y={y0 - 3} width={side + 6} height={side + 6} rx={4} fill="none" stroke={GREY} />
      <T x={x0 + side / 2} y={18} size={14} fill={BLUE_EDGE}>{m.base}</T>
      <T x={14} y={y0 + side / 2 + 5} size={14} fill={BLUE_EDGE}>{m.base}</T>
      {dots}
    </Mat>
  );
}

// ---------- M3 prime sieve ----------

const isPrime = (n: number) => n > 1 && [2, 3, 5, 7].every((p) => n === p || n % p !== 0);

function SievePic({ m }: { m: Extract<Material, { kind: 'sieve' }> }) {
  const s = 26;
  const nodes: ReactNode[] = [];
  for (let n = 1; n <= 100; n++) {
    const x = 6 + ((n - 1) % 10) * s;
    const y = 6 + Math.floor((n - 1) / 10) * s;
    const ring = m.ring.includes(n);
    // The choices are drawn plain (not crossed out, not bold) so the board does not give the answer away.
    const prime = ring || isPrime(n);
    nodes.push(
      <g key={n}>
        <rect x={x} y={y} width={s} height={s} fill={prime ? '#fff' : '#e6e9ee'} stroke="#b7c2d0" strokeWidth={0.7} />
        {!prime && <path d={`M${x + 4} ${y + s - 4}L${x + s - 4} ${y + 4}`} stroke={GREY} strokeWidth={1} />}
        <T x={x + s / 2} y={y + s / 2 + 4} size={n >= 100 ? 9 : 11} fill={prime ? INK : '#6b7380'} weight={prime && !ring ? 800 : 500}>{n}</T>
        {ring && <rect x={x + 1.5} y={y + 1.5} width={s - 3} height={s - 3} rx={6} fill="none" stroke={YELLOW_EDGE} strokeWidth={2.5} />}
      </g>,
    );
  }
  return (
    <Mat w={12 + 10 * s} h={12 + 10 * s} max={300} label={`Hundreds board with the numbers that 2, 3, 5 or 7 go into crossed out, except the choices ${m.ring.join(', ')}, which are ringed`}>
      {nodes}
    </Mat>
  );
}

// ---------- M4 factor rainbow and two times-table lines ----------

const ARC_COLOURS = ['#e0483e', '#f08a24', '#2e9e58', '#2f6fd6', '#8e5cd9', '#d94c95'];

function RainbowPic({ m }: { m: Extract<Material, { kind: 'rainbow' }> }) {
  const lists = m.numbers.map((n) => {
    const f: number[] = [];
    for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i);
    return f;
  });
  const common = lists[0].filter((f) => lists.slice(1).every((l) => l.includes(f)));
  const gap = 28;
  const rowH = 96;
  const W = 16 + Math.max(...lists.map((l) => l.length)) * gap + 40;
  return (
    <Mat w={W} h={lists.length * rowH + 4} max={340} label={`Factor rainbows: ${m.numbers.map((n, i) => `${n} has factors ${lists[i].join(', ')}`).join('; ')}. Factors in both are green.`}>
      {lists.map((list, row) => {
        const y = row * rowH + 78;
        const x = (i: number) => 52 + i * gap;
        const arcs: ReactNode[] = [];
        for (let i = 0; i < Math.floor(list.length / 2); i++) {
          const j = list.length - 1 - i;
          const h = ((j - i) * gap) / 2;
          arcs.push(<path key={i} d={`M${x(i)} ${y - 12}A${h} ${Math.min(h, 54)} 0 0 1 ${x(j)} ${y - 12}`} fill="none" stroke={ARC_COLOURS[i % ARC_COLOURS.length]} strokeWidth={2} />);
        }
        return (
          <g key={row}>
            <T x={8} y={y + 4} size={15} anchor="start">{m.numbers[row]}</T>
            {arcs}
            {list.map((f, i) => (
              <g key={f}>
                {common.includes(f) && <circle cx={x(i)} cy={y - 1} r={12} fill="#d9f2e2" stroke={GREEN} strokeWidth={1.5} />}
                <T x={x(i)} y={y + 4} size={13} fill={common.includes(f) ? '#1d6b3b' : INK}>{f}</T>
              </g>
            ))}
          </g>
        );
      })}
    </Mat>
  );
}

function MultiplesPic({ m }: { m: Extract<Material, { kind: 'multiples' }> }) {
  const W = 320;
  const X = (v: number) => 16 + (v / m.upTo) * (W - 40);
  const line = (step: number, y: number, colour: string) => {
    const out: ReactNode[] = [<path key="l" d={`M10 ${y}H${W - 10}`} stroke={INK} strokeWidth={2} />];
    for (let v = 0; v <= m.upTo; v += step) {
      const last = v === m.upTo;
      out.push(<circle key={`d${v}`} cx={X(v)} cy={y} r={last ? 6 : 4} fill={last ? YELLOW : colour} stroke={last ? YELLOW_EDGE : 'none'} />);
      out.push(<T key={`t${v}`} x={X(v)} y={y - 10} size={12} fill={last ? YELLOW_EDGE : colour}>{last ? '?' : v}</T>);
    }
    return out;
  };
  return (
    <Mat w={W} h={112} max={340} label={`Counting in ${m.a}s on one line and ${m.b}s on another; the first number on both is a question mark`}>
      <T x={W - 8} y={14} size={12} anchor="end" fill={BLUE_EDGE}>{`in ${m.a}s`}</T>
      {line(m.a, 38, BLUE_EDGE)}
      <T x={W - 8} y={70} size={12} anchor="end" fill={RED}>{`in ${m.b}s`}</T>
      {line(m.b, 94, RED)}
    </Mat>
  );
}

// ---------- M5 tenths bars ----------

function TenthBarsPic({ m }: { m: Extract<Material, { kind: 'tenth-bars' }> }) {
  const c = 22;
  const rowH = 26;
  const x0 = 44;
  const nodes: ReactNode[] = [];
  for (let g = 0; g < m.groups; g++) {
    const y = 6 + g * rowH;
    nodes.push(<T key={`l${g}`} x={36} y={y + 16} size={13} anchor="end">{`0.${m.tenths}`}</T>);
    for (let k = 0; k < 10; k++) nodes.push(<rect key={`${g}-${k}`} x={x0 + k * c} y={y} width={c} height={c - 2} fill={k < m.tenths ? BLUE : '#fff'} stroke={BLUE_EDGE} strokeWidth={0.8} />);
  }
  return (
    <Mat w={x0 + 10 * c + 8} h={10 + m.groups * rowH} max={300} label={`${m.groups} bars of ten tenths, each with ${m.tenths} tenths shaded`}>
      {nodes}
    </Mat>
  );
}

// ---------- M6 percent bar ----------

function PercentPic({ m }: { m: Extract<Material, { kind: 'percent' }> }) {
  const W = 300;
  const pw = (W - 20) / m.pieces;
  const more = m.change === 'more';
  const total = more ? W + pw : W;
  const nodes: ReactNode[] = [];
  for (let i = 0; i < m.pieces; i++) {
    const x = 10 + i * pw;
    const off = !more && i === m.pieces - 1;
    nodes.push(
      <g key={i}>
        <rect x={x} y={30} width={pw} height={40} fill={off ? '#fde2df' : '#d9f2e2'} stroke={GREEN} strokeWidth={1.5} />
        {pw > 26 && <T x={x + pw / 2} y={55} size={pw > 40 ? 13 : 10}>{`${m.pct}%`}</T>}
        {off && <X cx={x + pw / 2} cy={50} r={Math.min(16, pw / 2 - 4)} />}
      </g>,
    );
  }
  if (more) {
    const x = 10 + m.pieces * pw;
    nodes.push(
      <g key="more">
        <rect x={x} y={30} width={pw} height={40} fill="#dbe8fb" stroke={BLUE_EDGE} strokeWidth={1.5} strokeDasharray="5 3" />
        <T x={x + pw / 2} y={55} size={13} fill={BLUE_EDGE}>{`+${m.pct}%`}</T>
      </g>,
    );
  }
  return (
    <Mat w={total} h={78} max={340} label={`${m.label} is 100%, cut into ${m.pieces} pieces of ${m.pct}%; ${more ? 'one more piece added on' : 'one piece crossed off'}`}>
      <path d={`M10 22V16H${W - 10}V22`} fill="none" stroke={INK} strokeWidth={1.5} />
      <T x={W / 2} y={12} size={13}>{`${m.label} = 100%`}</T>
      {nodes}
    </Mat>
  );
}

function OutOfPic({ m }: { m: Extract<Material, { kind: 'out-of' }> }) {
  const W = 300;
  const pw = (W - 20) / m.parts;
  return (
    <Mat w={W} h={84} max={320} label={`A bar cut into ${m.parts} equal parts with ${m.shaded} shaded, over a scale from 0% to 100%`}>
      {Array.from({ length: m.parts }, (_, i) => (
        <rect key={i} x={10 + i * pw} y={8} width={pw} height={34} fill={i < m.shaded ? BLUE : '#fff'} stroke={BLUE_EDGE} strokeWidth={1.2} />
      ))}
      <path d={`M10 56H${W - 10}M10 50V62M${W / 2} 52V60M${W - 10} 50V62`} stroke={INK} strokeWidth={1.5} />
      <T x={4} y={78} size={12} anchor="start">0%</T>
      <T x={W / 2} y={78} size={12}>50%</T>
      <T x={W - 2} y={78} size={12} anchor="end">100%</T>
    </Mat>
  );
}

// ---------- M7 algebra tiles ----------

function TilesPic({ m }: { m: Extract<Material, { kind: 'tiles' }> }) {
  const tw = 18;
  const nodes: ReactNode[] = [];
  // Taking away crosses out tiles that are there ("5s − s": 5 tiles, the last one crossed), it doesn't add more.
  const minus = m.groups.filter((_, g) => m.minus?.includes(g)).reduce((a, b) => a + b, 0);
  const plus = m.groups.filter((_, g) => !m.minus?.includes(g));
  const total = plus.reduce((a, b) => a + b, 0);
  let x = 10;
  let k = 0;
  plus.forEach((n, g) => {
    if (g > 0) {
      nodes.push(<T key={`s${g}`} x={x + 8} y={38} size={20}>+</T>);
      x += 20;
    }
    for (let i = 0; i < n; i++, k++) {
      const crossed = k >= total - minus;
      nodes.push(
        <g key={`${g}-${i}`}>
          <rect x={x} y={10} width={tw} height={42} rx={3} fill={crossed ? '#fde2df' : '#e8dcfb'} stroke="#7a4fc9" strokeWidth={1.3} />
          <text x={x + tw / 2} y={36} fontSize={14} fontStyle="italic" fontWeight={700} textAnchor="middle" fill="#4b2a91">{m.letter}</text>
          {crossed && <X cx={x + tw / 2} cy={31} r={8} />}
        </g>,
      );
      x += tw + 3;
    }
    x += 4;
  });
  const said = `${plus.join(' and ')} ${m.letter} tiles${minus ? `, ${minus} crossed out` : ''}`;
  return (
    <Mat w={x + 6} h={62} max={340} label={`Algebra tiles: ${said}`}>
      {nodes}
    </Mat>
  );
}

// ---------- M8 bag and dice ----------

const COUNTER: Record<string, [string, string]> = {
  red: [RED, '#a62b23'], blue: [BLUE, BLUE_EDGE], green: [GREEN, '#1d6b3b'], yellow: [YELLOW, YELLOW_EDGE], black: ['#2a2d33', '#000'],
  white: ['#fff', '#7d8896'], purple: ['#8e5cd9', '#5b3596'], orange: ['#f08a24', '#a85a10'], pink: ['#f59ac0', '#c2457a'],
};

function BagPic({ m }: { m: Extract<Material, { kind: 'bag' }> }) {
  const all = m.items.flatMap((it) => Array.from({ length: it.n }, () => it.colour));
  const per = 5;
  const rows = Math.ceil(all.length / per);
  const H = 70 + rows * 24;
  return (
    <Mat w={200} h={H + 22} max={220} label={`A bag with ${m.items.map((it) => `${it.n} ${it.colour}`).join(' and ')} counters`}>
      <path d={`M40 34 Q30 ${H} 60 ${H + 6} H140 Q170 ${H} 160 34 Z`} fill={WOOD_LIGHT} stroke={WOOD_EDGE} strokeWidth={2} />
      <path d="M40 34 Q100 18 160 34" fill="none" stroke={WOOD_EDGE} strokeWidth={2} />
      <path d="M70 28 Q100 6 130 28" fill="none" stroke={WOOD} strokeWidth={4} />
      {all.map((c, i) => (
        <circle key={i} cx={56 + (i % per) * 22} cy={56 + Math.floor(i / per) * 24} r={9} fill={COUNTER[c][0]} stroke={COUNTER[c][1]} strokeWidth={1.4} />
      ))}
      <T x={100} y={H + 20} size={12}>{m.items.map((it) => `${it.n} ${it.colour}`).join(', ')}</T>
    </Mat>
  );
}

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};

function DicePic() {
  const s = 44;
  return (
    <Mat w={6 * (s + 8) + 8} h={s + 34} max={340} label="The six faces of a dice: 1, 2, 3, 4, 5 and 6">
      {[1, 2, 3, 4, 5, 6].map((f, i) => {
        const x = 8 + i * (s + 8);
        return (
          <g key={f}>
            <rect x={x} y={6} width={s} height={s} rx={8} fill="#fff" stroke={INK} strokeWidth={1.5} />
            {PIPS[f].map(([cx, cy], k) => (
              <circle key={k} cx={x + 10 + cx * 12} cy={16 + cy * 12} r={4} fill={INK} />
            ))}
            <T x={x + s / 2} y={s + 26} size={13}>{f}</T>
          </g>
        );
      })}
    </Mat>
  );
}

// ---------- M9 number cards and dot plot ----------

function CardsPic({ m }: { m: Extract<Material, { kind: 'cards' }> }) {
  const w = 38;
  const g = 8;
  const n = m.values.length;
  const mid = (n - 1) / 2;
  const W = 12 + n * (w + g);
  return (
    <Mat w={W} h={124} max={320} label={`Number cards ${m.values.join(', ')}, and ${n} places to put them in order, the middle place a question mark`}>
      {m.values.map((v, i) => (
        <g key={i}>
          <rect x={8 + i * (w + g)} y={6} width={w} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={1.5} />
          <T x={8 + i * (w + g) + w / 2} y={34} size={16}>{v}</T>
        </g>
      ))}
      <T x={W / 2} y={68} size={11} fill="#5b616b" weight={600}>smallest → biggest</T>
      {m.values.map((_, i) => (
        <g key={`b${i}`}>
          <rect x={8 + i * (w + g)} y={76} width={w} height={44} rx={6} fill={i === mid ? '#fff7d6' : '#f6f8fc'} stroke={i === mid ? YELLOW_EDGE : GREY} strokeWidth={i === mid ? 2.5 : 1} strokeDasharray={i === mid ? undefined : '4 3'} />
          {i === mid && <T x={8 + i * (w + g) + w / 2} y={104} size={16} fill={YELLOW_EDGE}>?</T>}
        </g>
      ))}
    </Mat>
  );
}

function DotPlotPic({ m }: { m: Extract<Material, { kind: 'dot-plot' }> }) {
  const lo = Math.min(...m.values);
  const hi = Math.max(...m.values);
  const span = Math.max(1, hi - lo);
  const W = 300;
  const X = (v: number) => 20 + ((v - lo) / span) * (W - 40);
  const counts = new Map<number, number>();
  const tall = Math.max(...m.values.map((v) => m.values.filter((x) => x === v).length));
  const base = 20 + tall * 18;
  const dots = m.values.map((v, i) => {
    const k = counts.get(v) ?? 0;
    counts.set(v, k + 1);
    return <circle key={i} cx={X(v)} cy={base - 10 - k * 18} r={7} fill={BLUE} stroke={BLUE_EDGE} />;
  });
  const ticks: ReactNode[] = [];
  for (let v = lo; v <= hi; v++) {
    const show = span <= 10 || v === lo || v === hi || m.values.includes(v);
    ticks.push(<path key={`t${v}`} d={`M${X(v)} ${base}v5`} stroke={INK} />);
    if (show) ticks.push(<T key={`n${v}`} x={X(v)} y={base + 19} size={12}>{v}</T>);
  }
  return (
    <Mat w={W} h={base + 26} max={320} label={`Dot plot of ${m.values.join(', ')}: one dot for each number, stacked`}>
      <path d={`M10 ${base}H${W - 10}`} stroke={INK} strokeWidth={2} />
      {ticks}
      {dots}
    </Mat>
  );
}

// ---------- M10 zoomed squares ----------

function ZoomPic({ m }: { m: Extract<Material, { kind: 'zoom' }> }) {
  if (m.unit === 'litre') {
    const s = 110;
    const d = 46;
    const x = 62;
    const y = 20 + d;
    const grid: string[] = [];
    for (let i = 1; i < 10; i++) grid.push(`M${x} ${y + (i * s) / 10}h${s}M${x + (i * s) / 10} ${y}v${s}`);
    return (
      <Mat w={x + s + d + 60} h={y + s + 30} max={240} label="A 1 litre cube, 10 centimetres long, wide and high, marked in centimetre cubes">
        <path d={`M${x} ${y}l${d} ${-d}h${s}l${-d} ${d}z`} fill="#dbe8fb" stroke={BLUE_EDGE} strokeWidth={1.5} />
        <path d={`M${x + s} ${y}l${d} ${-d}v${s}l${-d} ${d}z`} fill="#b9d0f3" stroke={BLUE_EDGE} strokeWidth={1.5} />
        <rect x={x} y={y} width={s} height={s} fill="#eef4fd" stroke={BLUE_EDGE} strokeWidth={1.5} />
        <path d={grid.join('')} stroke={BLUE} strokeWidth={0.6} />
        <T x={x + s / 2} y={y + s + 18} size={13}>10 cm</T>
        <T x={x - 4} y={y + s / 2 + 4} size={13} anchor="end">10 cm</T>
        <T x={x + s + d / 2 + 8} y={y + s - d / 2 + 4} size={13} anchor="start">10 cm</T>
        <T x={x + s / 2 + d / 2} y={14} size={13} fill={BLUE_EDGE}>1 litre</T>
      </Mat>
    );
  }
  const s = 160;
  const small = m.unit === 'cm2' ? 'mm' : 'cm';
  const side = m.unit === 'cm2' ? '10 mm' : '100 cm';
  const big = m.unit === 'cm2' ? '1 cm' : '1 m';
  const grid: string[] = [];
  for (let i = 1; i < 10; i++) grid.push(`M60 ${20 + (i * s) / 10}h${s}M${60 + (i * s) / 10} 20v${s}`);
  return (
    <Mat w={s + 80} h={s + 44} max={240} label={`A square ${big} by ${big}, which is ${side} by ${side}, ruled in ${m.unit === 'cm2' ? 'square millimetres' : '10 centimetre squares'}`}>
      <rect x={60} y={20} width={s} height={s} fill="#fff7e6" stroke={WOOD_EDGE} strokeWidth={2} />
      <path d={grid.join('')} stroke={WOOD} strokeWidth={0.8} />
      {m.unit === 'm2' && <rect x={60} y={20} width={s / 10} height={s / 10} fill={WOOD} />}
      <T x={60 + s / 2} y={14} size={13}>{`${big} = ${side}`}</T>
      <T x={54} y={20 + s / 2 + 4} size={13} anchor="end">{side}</T>
      <T x={60 + s / 2} y={s + 38} size={12} fill="#5b616b" weight={600}>{m.unit === 'cm2' ? `each little square is 1 ${small}²` : `each square is 10 ${small} by 10 ${small}`}</T>
    </Mat>
  );
}

// ---------- M11 factor tree ----------

function TreePic({ m }: { m: Extract<Material, { kind: 'tree' }> }) {
  let steps: [number, number][] = [];
  let n = m.n;
  if (m.first) steps.push([m.first, m.n / m.first]);
  else {
    while (n > 1) {
      let p = 2;
      while (n % p) p++;
      if (p === n) break;
      steps.push([p, n / p]);
      n /= p;
    }
  }
  // A picture that stops early ends in a "?" under the last number, so it does not show the finished tree.
  const stops = m.show !== undefined && m.show < steps.length;
  if (m.show !== undefined) steps = steps.slice(0, m.show);
  const dx = 40;
  const dy = 40;
  const nodes: ReactNode[] = [];
  let x = 60;
  let y = 22;
  nodes.push(<T key="top" x={x} y={y + 5} size={16}>{m.n}</T>);
  steps.forEach(([p, rest], i) => {
    const lx = x - dx * 0.8;
    const rx = x + dx * 0.8;
    const ny = y + dy;
    nodes.push(<path key={`l${i}`} d={`M${x - 6} ${y + 9}L${lx + 4} ${ny - 12}M${x + 6} ${y + 9}L${rx - 4} ${ny - 12}`} stroke={INK} strokeWidth={1.5} />);
    nodes.push(
      m.first ? (
        <T key={`p${i}`} x={lx} y={ny + 5} size={14}>{p}</T>
      ) : (
        <g key={`p${i}`}>
          <circle cx={lx} cy={ny} r={13} fill="#d9f2e2" stroke={GREEN} strokeWidth={2} />
          <T x={lx} y={ny + 5} size={14} fill="#1d6b3b">{p}</T>
        </g>
      ),
    );
    const last = i === steps.length - 1 && !stops && !m.first;
    nodes.push(
      <g key={`r${i}`}>
        {last && <circle cx={rx} cy={ny} r={13} fill="#d9f2e2" stroke={GREEN} strokeWidth={2} />}
        <T x={rx} y={ny + 5} size={14} fill={last ? '#1d6b3b' : INK}>{rest}</T>
      </g>,
    );
    x = rx;
    y = ny;
  });
  if (stops) {
    const ny = y + dy;
    nodes.push(<path key="ql" d={`M${x - 6} ${y + 9}L${x - dx * 0.8 + 4} ${ny - 12}M${x + 6} ${y + 9}L${x + dx * 0.8 - 4} ${ny - 12}`} stroke={INK} strokeWidth={1.5} strokeDasharray="3 3" />);
    nodes.push(<circle key="qa" cx={x - dx * 0.8} cy={ny} r={13} fill="#fff" stroke={GREY} strokeWidth={2} strokeDasharray="3 3" />, <T key="qat" x={x - dx * 0.8} y={ny + 5} size={14}>?</T>);
    nodes.push(<circle key="qb" cx={x + dx * 0.8} cy={ny} r={13} fill="#fff" stroke={GREY} strokeWidth={2} strokeDasharray="3 3" />, <T key="qbt" x={x + dx * 0.8} y={ny + 5} size={14}>?</T>);
    x += dx * 0.8;
    y = ny;
  }
  return (
    <Mat w={x + 40} h={y + 26} max={260} label={m.first ? `Factor tree for ${m.n}: split into ${m.first} and ${m.n / m.first}` : stops ? `Factor tree for ${m.n}: the first split, with question marks for the rest` : `Factor tree for ${m.n}: split into primes, circled in green`}>
      {nodes}
    </Mat>
  );
}

export function Material78({ material }: { material: Material }) {
  switch (material.kind) {
    case 'zero':
      return <ZeroPic m={material} />;
    case 'power':
      return <PowerPic m={material} />;
    case 'sieve':
      return <SievePic m={material} />;
    case 'rainbow':
      return <RainbowPic m={material} />;
    case 'multiples':
      return <MultiplesPic m={material} />;
    case 'tenth-bars':
      return <TenthBarsPic m={material} />;
    case 'percent':
      return <PercentPic m={material} />;
    case 'out-of':
      return <OutOfPic m={material} />;
    case 'tiles':
      return <TilesPic m={material} />;
    case 'bag':
      return <BagPic m={material} />;
    case 'dice':
      return <DicePic />;
    case 'cards':
      return <CardsPic m={material} />;
    case 'dot-plot':
      return <DotPlotPic m={material} />;
    case 'zoom':
      return <ZoomPic m={material} />;
    case 'tree':
      return <TreePic m={material} />;
    default:
      return null;
  }
}
