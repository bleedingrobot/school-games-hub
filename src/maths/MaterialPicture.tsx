/**
 * Draws a classroom material inside a Help me card (shared/maths/pictures/materials.ts; James picked all 14, 5 Dec 2026):
 * wooden Base 10 blocks, ice-block sticks with a band, a place value house, a hundreds board, a bead string, counters in
 * pairs, a fraction wall, a teaching clock, a class calendar and measuring tools. Each looks like the classroom thing, on
 * its own white mat, so it reads the same in any game's colours. SVG, so it stays sharp on phones.
 */
import type { ReactNode } from 'react';
import type { Blocks, Material } from '../../shared/maths/pictures/materials';
import { QuestionPicture } from './QuestionPicture';

const WOOD = '#ebc684';
const WOOD_EDGE = '#b98a3e';
const WOOD_LIGHT = '#f7e1b5';
const BLUE = '#6fa8f0';
const BLUE_EDGE = '#2f6fd6';
const RED = '#e0483e';
const INK = '#1f2328';
const FONT = 'inherit';

function Mat({ w, h, label, max = 320, children }: { w: number; h: number; label: string; max?: number; children: ReactNode }) {
  return (
    <svg className="help-material" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} focusable="false" style={{ width: `min(100%, ${Math.min(max, Math.round(w * 1.3))}px)` }}>
      {children}
    </svg>
  );
}

const T = ({ x, y, size = 13, fill = INK, weight = 700, anchor = 'middle', children }: { x: number; y: number; size?: number; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={anchor} fontFamily={FONT}>
    {children}
  </text>
);

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

// ---------- Base 10 blocks ----------

type Tone = 'wood' | 'add' | 'cross' | 'empty';
const fillOf = (t: Tone) => (t === 'add' ? BLUE : t === 'empty' ? 'none' : WOOD);
const edgeOf = (t: Tone) => (t === 'add' ? BLUE_EDGE : t === 'empty' ? '#9aa3ad' : WOOD_EDGE);

function Cross({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <path d={`M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}`} stroke={RED} strokeWidth={3} strokeLinecap="round" />;
}

function Flat({ x, y, s, tone }: { x: number; y: number; s: number; tone: Tone }) {
  const lines = [];
  for (let i = 1; i < 10; i++) lines.push(`M${x} ${y + i * s}h${s * 10}M${x + i * s} ${y}v${s * 10}`);
  return (
    <g>
      <rect x={x} y={y} width={s * 10} height={s * 10} rx={1} fill={fillOf(tone)} stroke={edgeOf(tone)} strokeWidth={1.3} strokeDasharray={tone === 'empty' ? '4 3' : undefined} />
      {tone !== 'empty' && <path d={lines.join('')} stroke={edgeOf(tone)} strokeWidth={0.5} />}
      {tone === 'cross' && <Cross x={x + 3} y={y + 3} w={s * 10 - 6} h={s * 10 - 6} />}
    </g>
  );
}

function Rod({ x, y, s, tone }: { x: number; y: number; s: number; tone: Tone }) {
  const lines = [];
  for (let i = 1; i < 10; i++) lines.push(`M${x} ${y + i * s}h${s}`);
  return (
    <g>
      <rect x={x} y={y} width={s} height={s * 10} rx={1} fill={fillOf(tone)} stroke={edgeOf(tone)} strokeWidth={1.2} strokeDasharray={tone === 'empty' ? '4 3' : undefined} />
      {tone !== 'empty' && <path d={lines.join('')} stroke={edgeOf(tone)} strokeWidth={0.6} />}
      {tone === 'wood' && <rect x={x + 1} y={y + 1} width={2} height={s * 10 - 2} fill={WOOD_LIGHT} />}
      {tone === 'cross' && <Cross x={x} y={y + 4} w={s} h={s * 10 - 8} />}
    </g>
  );
}

function Cube({ x, y, s, tone }: { x: number; y: number; s: number; tone: Tone }) {
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} rx={1} fill={fillOf(tone)} stroke={edgeOf(tone)} strokeWidth={1} />
      {tone === 'wood' && <path d={`M${x + 1} ${y + 1}h${s - 2}`} stroke={WOOD_LIGHT} strokeWidth={2} />}
      {tone === 'cross' && <Cross x={x} y={y} w={s} h={s} />}
    </g>
  );
}

/** One group of blocks laid out left to right: flats (in rows of 5), rods, then cubes in a column of pairs. */
function layout(b: Blocks, s: number, tones: { h: Tone[]; t: Tone[]; o: Tone[] }, x0: number) {
  const out: ReactNode[] = [];
  let x = x0;
  const flatW = s * 10;
  const h = b.h ?? 0;
  const flatRows = Math.ceil(h / 5);
  for (let i = 0; i < h; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    out.push(<Flat key={`h${i}`} x={x + col * (flatW + 4)} y={6 + row * (flatW + 4)} s={s} tone={tones.h[i]} />);
  }
  if (h) x += Math.min(h, 5) * (flatW + 4) + 6;
  const t = b.t ?? 0;
  for (let i = 0; i < t; i++) out.push(<Rod key={`t${i}`} x={x + i * (s + 4)} y={6} s={s} tone={tones.t[i]} />);
  if (t) x += t * (s + 4) + 6;
  const o = b.o ?? 0;
  const bottom = 6 + s * 10;
  for (let i = 0; i < o; i++) out.push(<Cube key={`o${i}`} x={x + (i % 2) * (s + 3)} y={bottom - (Math.floor(i / 2) + 1) * (s + 3) + 3} s={s} tone={tones.o[i]} />);
  if (o) x += 2 * (s + 3);
  return { nodes: out, x, h: Math.max(flatRows * (flatW + 4) + 2, s * 10 + 12) };
}

function BlocksPic({ m }: { m: Extract<Material, { kind: 'blocks' }> }) {
  const big = (m.set.h ?? 0) + (m.add?.h ?? 0) + (m.empty?.h ?? 0);
  const s = big > 5 ? 5 : big > 2 ? 6.5 : big ? 8 : 11;
  const tone = (n: number, cross = 0, from: Tone = 'wood'): Tone[] => Array.from({ length: n }, (_, i) => (i >= n - cross ? 'cross' : from));
  const set = m.set;
  const main = layout(
    { h: (set.h ?? 0) + (m.empty?.h ?? 0), t: (set.t ?? 0) + (m.empty?.t ?? 0), o: set.o },
    s,
    {
      h: [...tone(set.h ?? 0, m.cross?.h ?? 0), ...tone(m.empty?.h ?? 0, 0, 'empty')],
      t: [...tone(set.t ?? 0, m.cross?.t ?? 0), ...tone(m.empty?.t ?? 0, 0, 'empty')],
      o: tone(set.o ?? 0, m.cross?.o ?? 0),
    },
    6,
  );
  let nodes = main.nodes;
  let w = main.x;
  let h = main.h;
  if (m.add) {
    const plusX = w + 4;
    const more = layout(m.add, s, { h: tone(m.add.h ?? 0, 0, 'add'), t: tone(m.add.t ?? 0, 0, 'add'), o: tone(m.add.o ?? 0, 0, 'add') }, plusX + 22);
    nodes = [...nodes, <T key="plus" x={plusX + 9} y={6 + s * 5 + 8} size={22}>+</T>, ...more.nodes];
    w = more.x;
    h = Math.max(h, more.h);
  }
  const words = (b: Blocks) => [b.h ? plural(b.h, 'hundreds flat') : '', b.t ? plural(b.t, 'tens rod') : '', b.o ? plural(b.o, 'ones cube') : ''].filter(Boolean).join(', ');
  const label = `Base 10 blocks: ${words(set) || 'none'}${m.add ? `, add ${words(m.add)}` : ''}${m.cross ? `, ${words(m.cross)} crossed out` : ''}${m.empty ? `, ${words(m.empty)} still empty` : ''}`;
  return (
    <Mat w={w + 6} h={h + 6} label={label}>
      {nodes}
    </Mat>
  );
}

// ---------- ice-block sticks ----------

function Stick({ x, y, tilt = 0, lit }: { x: number; y: number; tilt?: number; lit?: boolean }) {
  return <rect x={x} y={y} width={7} height={86} rx={3.5} fill={lit ? '#f3d08f' : '#e4b973'} stroke={lit ? BLUE_EDGE : '#b5833d'} strokeWidth={lit ? 1.4 : 0.8} transform={tilt ? `rotate(${tilt} ${x + 3.5} ${y + 43})` : undefined} />;
}

function SticksPic({ m }: { m: Extract<Material, { kind: 'sticks' }> }) {
  const nodes: ReactNode[] = [];
  let x = 8;
  const tied = m.untie ? m.bundles - 1 : m.bundles;
  for (let b = 0; b < tied; b++) {
    for (let k = 0; k < 10; k++) nodes.push(<Stick key={`b${b}-${k}`} x={x + k * 3.6} y={8} />);
    nodes.push(<rect key={`band${b}`} x={x - 2} y={47} width={10 * 3.6 + 10} height={7} rx={3} fill="#d23a3a" />);
    x += 54;
  }
  x += 6;
  if (m.untie) {
    for (let k = 0; k < 10; k++) nodes.push(<Stick key={`u${k}`} x={x + k * 10} y={8} tilt={k % 2 ? 2 : -2} lit />);
    x += 10 * 11 + 8;
  }
  for (let k = 0; k < m.loose; k++) nodes.push(<Stick key={`l${k}`} x={x + k * 11} y={8} tilt={k % 2 ? 5 : -5} />);
  x += m.loose * 11 + 6;
  const label = `${plural(tied, 'bundle')} of ten sticks${m.untie ? ', one bundle untied into 10 loose sticks' : ''} and ${plural(m.loose, 'loose stick')}`;
  return (
    <Mat w={Math.max(x, 60)} h={104} label={label}>
      {nodes}
    </Mat>
  );
}

// ---------- place value house ----------

function HousePic({ m }: { m: Extract<Material, { kind: 'house' }> }) {
  const cols = Math.max(2, ...m.rows.map((r) => r.length));
  const heads = ['Hundreds', 'Tens', 'Ones'].slice(3 - cols);
  const roofs = ['#e0483e', '#2f6fd6', '#2e9e58'].slice(3 - cols);
  const w = 84;
  const rowH = m.rows.length > 1 ? 30 : 64;
  const top = 46;
  const H = top + rowH * m.rows.length + 8;
  return (
    <Mat w={8 + cols * (w + 8)} h={H} label={`Place value house: ${heads.join(', ')}. ${m.rows.map((r) => r.split('').join(' ')).join('; ')}`}>
      {heads.map((head, i) => {
        const x = 8 + i * (w + 8);
        return (
          <g key={head}>
            <path d={`M${x - 4} ${top} L${x + w / 2} 8 L${x + w + 4} ${top}z`} fill={roofs[i]} />
            <T x={x + w / 2} y={top - 7} size={12} fill="#fff">{head}</T>
            <rect x={x} y={top} width={w} height={rowH * m.rows.length} fill="#fff" stroke={roofs[i]} strokeWidth={3} />
            {m.mark === i && <rect x={x + 6} y={top + 6} width={w - 12} height={rowH * m.rows.length - 12} rx={8} fill="none" stroke="#f5b800" strokeWidth={4} />}
          </g>
        );
      })}
      {m.rows.map((r, j) => {
        const digits = r.padStart(cols, ' ').split('');
        return digits.map((d, i) => (
          <T key={`${j}-${i}`} x={8 + i * (w + 8) + w / 2} y={top + rowH * j + rowH / 2 + (m.rows.length > 1 ? 8 : 15)} size={m.rows.length > 1 ? 22 : 40}>
            {d.trim()}
          </T>
        ));
      })}
      {m.rows.length > 1 && m.rows.slice(1).map((_, j) => <path key={`line${j}`} d={`M8 ${top + rowH * (j + 1)}H${cols * (w + 8)}`} stroke="#d7dbe2" strokeWidth={1} />)}
    </Mat>
  );
}

// ---------- hundreds board ----------

function BoardPic({ m }: { m: Extract<Material, { kind: 'board' }> }) {
  const s = 26;
  const cell = (n: number) => {
    const i = n - m.first;
    return { x: 6 + (i % 10) * s, y: 6 + Math.floor(i / 10) * s };
  };
  const nodes: ReactNode[] = [];
  for (let i = 0; i < m.rows * 10; i++) {
    const n = m.first + i;
    const { x, y } = cell(n);
    const lit = m.marks.includes(n);
    const ask = n === m.ask;
    const onWay = m.arrow && !lit && !ask && (n - m.arrow.from) % 10 === 0 && (n - m.arrow.from) * (m.arrow.to - n) > 0;
    nodes.push(
      <g key={n}>
        <rect x={x} y={y} width={s} height={s} fill={lit ? '#2e9e58' : ask ? '#fff7d6' : onWay ? '#d9f2e2' : Math.floor(i / 10) % 2 ? '#f4f7fc' : '#fff'} stroke={ask ? '#f5b800' : '#9fb0c8'} strokeWidth={ask ? 2.5 : 0.7} />
        <T x={x + s / 2} y={y + s / 2 + 4} size={n >= 100 ? 9 : 11} fill={lit ? '#fff' : '#33404f'} weight={lit || ask ? 800 : 500}>
          {ask ? '?' : n}
        </T>
      </g>,
    );
  }
  // Ten more / ten less: the squares on the way tinted, a thin arrow down (or up) the left of the column, its label in
  // the margin, so no number is covered.
  const margin = m.arrow ? 36 : 0;
  let arrow: ReactNode = null;
  if (m.arrow) {
    const a = cell(m.arrow.from);
    const b = cell(m.arrow.to);
    const down = b.y > a.y;
    const x = margin + a.x + 4;
    const y1 = a.y + s / 2;
    const y2 = down ? b.y + 5 : b.y + s - 5;
    arrow = (
      <g>
        <path d={`M${x} ${y1}V${y2}`} stroke={RED} strokeWidth={2.5} markerEnd="url(#hm-arrow)" />
        <rect x={2} y={(y1 + y2) / 2 - 10} width={margin - 4} height={20} rx={10} fill={RED} />
        <T x={margin / 2} y={(y1 + y2) / 2 + 5} size={12} fill="#fff">{m.arrow.label}</T>
      </g>
    );
  }
  const last = m.first + m.rows * 10 - 1;
  return (
    <Mat w={12 + 10 * s + margin} h={12 + m.rows * s} max={300} label={`Hundreds board from ${m.first} to ${last}: ${m.marks.join(', ')} coloured${m.ask !== undefined ? ', a question mark in one square' : ''}${m.arrow ? `, an arrow ${m.arrow.label}` : ''}`}>
      <defs>
        <marker id="hm-arrow" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={RED} />
        </marker>
      </defs>
      <g transform={`translate(${margin} 0)`}>{nodes}</g>
      {arrow}
    </Mat>
  );
}

// ---------- number line with jumps ----------

function JumpsPic({ m }: { m: Extract<Material, { kind: 'jumps' }> }) {
  const all = m.points.map((p) => p.at);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const span = Math.max(1, hi - lo);
  const W = 320;
  const X = (v: number) => 24 + ((v - lo) / span) * (W - 48);
  const y = 96;
  return (
    <Mat w={W} h={124} label={`Number line with jumps: ${m.jumps.map((j) => `from ${j.from} jump ${j.label}`).join(', then ')}`}>
      <defs>
        <marker id="hm-jump" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={BLUE_EDGE} />
        </marker>
      </defs>
      <path d={`M8 ${y}H${W - 8}`} stroke={INK} strokeWidth={2.5} />
      {m.jumps.map((j, i) => {
        const x1 = X(j.from);
        const x2 = X(j.to);
        const h = 30 + 8 * (i % 2);
        return (
          <g key={i}>
            <path d={`M${x1} ${y - 4} Q${(x1 + x2) / 2} ${y - h * 2} ${x2} ${y - 6}`} fill="none" stroke={BLUE_EDGE} strokeWidth={2.5} markerEnd="url(#hm-jump)" />
            <T x={(x1 + x2) / 2} y={y - h - 10} size={15} fill={BLUE_EDGE}>{j.label}</T>
          </g>
        );
      })}
      {m.points.map((p, i) => (
        <g key={i}>
          <circle cx={X(p.at)} cy={y} r={5} fill={p.label === '?' ? '#f5b800' : RED} />
          <T x={X(p.at)} y={y + 22} size={14}>{p.label}</T>
        </g>
      ))}
    </Mat>
  );
}

// ---------- bead string ----------

const GROUP_COLOURS = ['#e0483e', '#2f6fd6', '#2e9e58'];

function BeadsPic({ m }: { m: Extract<Material, { kind: 'beads' }> }) {
  const slid = m.groups.reduce((a, b) => a + b, 0);
  const r = 7.5;
  const gap = 17;
  const nodes: ReactNode[] = [];
  const colourOf: string[] = [];
  m.groups.forEach((g, gi) => {
    for (let k = 0; k < g; k++) colourOf.push(GROUP_COLOURS[gi % 3]);
  });
  const xOf = (i: number) => 16 + i * gap + (i >= slid ? 26 : 0) + Math.floor(i / 5) * 3;
  for (let i = 0; i < 20; i++) {
    const inFive = Math.floor(i / 5) % 2 === 0;
    const moved = i < slid;
    const fill = moved ? colourOf[i] : inFive ? '#f3b1ac' : '#f4f4f4';
    nodes.push(<circle key={i} cx={xOf(i)} cy={34} r={r} fill={fill} stroke={moved ? '#333' : '#9aa3ad'} strokeWidth={1} />);
    nodes.push(<circle key={`s${i}`} cx={xOf(i) - 2.5} cy={31} r={2} fill="#fff" opacity={0.7} />);
  }
  let start = 0;
  const brackets = m.groups.map((g, gi) => {
    const x1 = xOf(start) - r;
    const x2 = xOf(start + g - 1) + r;
    start += g;
    return (
      <g key={gi}>
        <path d={`M${x1} 50v5H${x2}v-5`} fill="none" stroke={GROUP_COLOURS[gi % 3]} strokeWidth={2} />
        <T x={(x1 + x2) / 2} y={72} size={14} fill={GROUP_COLOURS[gi % 3]}>{g}</T>
      </g>
    );
  });
  let next: ReactNode = null;
  if (m.next === 'on') next = <circle cx={xOf(slid)} cy={34} r={r + 4} fill="none" stroke="#f5b800" strokeWidth={3} strokeDasharray="4 3" />;
  if (m.next === 'back') next = <circle cx={xOf(slid - 1)} cy={34} r={r + 4} fill="none" stroke="#f5b800" strokeWidth={3} strokeDasharray="4 3" />;
  const W = xOf(19) + 16;
  return (
    <Mat w={W} h={80} max={360} label={`Bead string of 20: ${m.groups.join(' then ')} beads slid across${m.next === 'on' ? ', the next bead ringed' : m.next === 'back' ? ', the last one ringed to slide back' : ''}`}>
      <path d={`M4 34H${W - 4}`} stroke="#7a5a2a" strokeWidth={3} />
      {nodes}
      {next}
      {brackets}
    </Mat>
  );
}

// ---------- counters in pairs ----------

function PairsPic({ m }: { m: Extract<Material, { kind: 'pairs' }> }) {
  const colW = 84;
  return (
    <Mat w={m.items.length * colW + 8} h={140} label={`Ones digits as counters in pairs: ${m.items.map((it) => `${it.label} has ${it.n}`).join(', ')}`}>
      {m.items.map((it, i) => {
        const x0 = 8 + i * colW;
        const spare = it.n % 2 === 1;
        return (
          <g key={it.label}>
            <rect x={x0} y={4} width={colW - 8} height={132} rx={10} fill="#f6f8fc" stroke="#d7dbe2" />
            <T x={x0 + (colW - 8) / 2} y={24} size={16}>{it.label}</T>
            {Array.from({ length: it.n }, (_, k) => {
              const pair = Math.floor(k / 2);
              const cx = x0 + 22 + (k % 2) * 24;
              const cy = 42 + pair * 20;
              const alone = spare && k === it.n - 1;
              return <circle key={k} cx={cx} cy={cy} r={8} fill={alone ? '#f5b800' : RED} stroke={alone ? '#b88a00' : '#a62b23'} />;
            })}
            {it.n === 0 && <T x={x0 + (colW - 8) / 2} y={80} size={12} fill="#5b616b" weight={500}>no ones</T>}
          </g>
        );
      })}
    </Mat>
  );
}

// ---------- fraction wall ----------

const STRIP_COLOURS: Record<number, string> = { 1: '#e0483e', 2: '#f08a24', 3: '#2e9e58', 4: '#2f6fd6', 5: '#8e5cd9', 6: '#d94c95', 8: '#1f9fb0', 10: '#7a8b2d', 12: '#b5651d' };

function WallPic({ m }: { m: Extract<Material, { kind: 'wall' }> }) {
  const W = 300;
  const lab = 64;
  const rows = [{ n: 1, d: 1, label: '1 whole' }, ...m.strips];
  return (
    <Mat w={W + lab + 12} h={rows.length * 32 + 8} label={`Fraction wall: one whole, then ${m.strips.map((s) => `${s.label} shaded`).join(', ')}`}>
      {rows.map((r, j) => {
        const c = STRIP_COLOURS[r.d] ?? '#5b6b8c';
        const pw = W / r.d;
        return (
          <g key={`${r.label}-${j}`}>
            <T x={6} y={8 + j * 32 + 19} size={13} anchor="start">{r.label}</T>
            {Array.from({ length: r.d }, (_, k) => (
              <rect key={k} x={lab + 6 + k * pw} y={8 + j * 32} width={pw} height={26} fill={k < r.n ? c : '#fff'} stroke={c} strokeWidth={1.5} />
            ))}
          </g>
        );
      })}
    </Mat>
  );
}

// ---------- teaching clock ----------

function ClockRingPic({ m }: { m: Extract<Material, { kind: 'clock-ring' }> }) {
  const c = 110;
  const at = (turns: number, len: number) => ({ x: c + Math.sin(turns * 2 * Math.PI) * len, y: c - Math.cos(turns * 2 * Math.PI) * len });
  const nodes: ReactNode[] = [];
  for (let i = 1; i <= 12; i++) {
    const p = at(i / 12, 64);
    const q = at(i / 12, 90);
    nodes.push(<T key={`h${i}`} x={p.x} y={p.y + 6} size={17}>{i}</T>);
    nodes.push(<T key={`m${i}`} x={q.x} y={q.y + 4} size={11} fill={RED}>{i === 12 ? (m.sweep === 60 ? '60' : '00') : i * 5}</T>);
  }
  let sweep: ReactNode = null;
  if (m.sweep) {
    const end = at(m.sweep / 60, 80);
    sweep =
      m.sweep >= 60 ? (
        <circle cx={c} cy={c} r={80} fill="rgba(245,184,0,0.25)" />
      ) : (
        <path d={`M${c} ${c}L${c} ${c - 80}A80 80 0 ${m.sweep > 30 ? 1 : 0} 1 ${end.x} ${end.y}z`} fill="rgba(245,184,0,0.3)" />
      );
  }
  let hands: ReactNode = null;
  const time = m.time ?? (m.sweep ? { hour: 12, minute: 0 } : null);
  if (time) {
    const mm = at(time.minute / 60, 72);
    const hh = at(((time.hour % 12) + time.minute / 60) / 12, 46);
    hands = (
      <g strokeLinecap="round">
        <path d={`M${c} ${c}L${hh.x} ${hh.y}`} stroke={INK} strokeWidth={7} />
        <path d={`M${c} ${c}L${mm.x} ${mm.y}`} stroke={RED} strokeWidth={4} />
        <circle cx={c} cy={c} r={6} fill={INK} />
      </g>
    );
  }
  const label = m.time ? `Teaching clock at ${m.time.minute === 30 ? 'half' : 'quarter'} past ${m.time.hour}, with a red minute ring counting in 5s` : `Teaching clock with a red minute ring counting in 5s, ${m.sweep} minutes shaded`;
  return (
    <Mat w={220} h={220} max={220} label={label}>
      <circle cx={c} cy={c} r={102} fill="#fff" stroke={BLUE_EDGE} strokeWidth={8} />
      {sweep}
      {nodes}
      {hands}
    </Mat>
  );
}

// ---------- class calendar ----------

const SEASONS: { name: string; months: number[]; colour: string }[] = [
  { name: 'Summer', months: [11, 0, 1], colour: '#f08a24' },
  { name: 'Autumn', months: [2, 3, 4], colour: '#b5651d' },
  { name: 'Winter', months: [5, 6, 7], colour: '#2f6fd6' },
  { name: 'Spring', months: [8, 9, 10], colour: '#2e9e58' },
];

function CalendarPic({ m }: { m: Extract<Material, { kind: 'calendar' }> }) {
  const n = m.cells.length;
  const months = n === 12;
  // Seasons start at December; a step that would run off an end turns the strip round so it never wraps.
  let order = Array.from({ length: n }, (_, i) => i);
  if (m.seasons) order = order.map((i) => (i + 11) % 12);
  else if (m.steps && m.from >= 0) {
    const to = m.from + m.steps;
    if (to < 0 || to >= n) order = order.map((i) => (i + m.from - Math.floor(n / 2) + n) % n);
  }
  const perRow = months ? 6 : 7;
  const w = months ? 50 : 46;
  const h = 44;
  const top = m.seasons ? 22 : 6;
  const pos = (cellIndex: number) => {
    const k = order.indexOf(cellIndex);
    return { x: 6 + (k % perRow) * (w + 4), y: top + Math.floor(k / perRow) * (h + (m.seasons ? 24 : 10)) };
  };
  const name = (s: string) => s.slice(0, 3);
  const nodes = order.map((i) => {
    const { x, y } = pos(i);
    const lit = i === m.from;
    return (
      <g key={i}>
        <rect x={x} y={y} width={w} height={h} rx={6} fill={lit ? BLUE_EDGE : '#fff'} stroke={BLUE_EDGE} strokeWidth={2} />
        <rect x={x} y={y} width={w} height={12} rx={6} fill={RED} />
        <T x={x + w / 2} y={y + 34} size={14} fill={lit ? '#fff' : INK}>{name(m.cells[i])}</T>
        {months && !m.seasons && <T x={x + w - 5} y={y + 10} size={8} fill="#fff" anchor="end">{i + 1}</T>}
      </g>
    );
  });
  const rows = Math.ceil(n / perRow);
  const H = top + rows * (h + (m.seasons ? 24 : 10)) + 16;
  let arrow: ReactNode = null;
  if (m.steps && m.from >= 0) {
    const a = pos(m.from);
    const toIndex = (m.from + m.steps + n * 4) % n;
    const b = pos(toIndex);
    const sameRow = a.y === b.y;
    arrow = sameRow ? (
      <path d={`M${a.x + w / 2} ${a.y + h + 2} Q${(a.x + b.x) / 2 + w / 2} ${a.y + h + 16} ${b.x + w / 2} ${b.y + h + 2}`} fill="none" stroke="#2e9e58" strokeWidth={2.5} markerEnd="url(#hm-cal)" />
    ) : (
      <path d={`M${a.x + w / 2} ${a.y + h + 2} L${b.x + w / 2} ${b.y - 2}`} fill="none" stroke="#2e9e58" strokeWidth={2.5} markerEnd="url(#hm-cal)" />
    );
  }
  const seasons = m.seasons
    ? SEASONS.map((s) => {
        const xs = s.months.map((i) => pos(i));
        const rowsOf = [...new Set(xs.map((p) => p.y))];
        return rowsOf.map((yy) => {
          const inRow = xs.filter((p) => p.y === yy);
          const x1 = Math.min(...inRow.map((p) => p.x));
          const x2 = Math.max(...inRow.map((p) => p.x)) + w;
          return (
            <g key={`${s.name}${yy}`}>
              <rect x={x1} y={yy - 18} width={x2 - x1} height={15} rx={4} fill={s.colour} />
              <T x={(x1 + x2) / 2} y={yy - 7} size={11} fill="#fff">{s.name}</T>
            </g>
          );
        });
      })
    : null;
  const label = `${months ? 'Months' : 'Days of the week'} calendar${m.from >= 0 ? `, ${m.cells[m.from]} lit` : ''}${m.steps ? `, an arrow ${Math.abs(m.steps)} ${m.steps > 0 ? 'on' : 'back'}` : ''}${m.seasons ? ', with the New Zealand seasons' : ''}`;
  return (
    <Mat w={12 + perRow * (w + 4)} h={H} label={label}>
      <defs>
        <marker id="hm-cal" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill="#2e9e58" />
        </marker>
      </defs>
      {seasons}
      {nodes}
      {arrow}
    </Mat>
  );
}

// ---------- measuring tools ----------

function MeasurePic({ m }: { m: Extract<Material, { kind: 'measure' }> }) {
  if (m.tool === 'ruler') {
    const ticks: ReactNode[] = [];
    for (let i = 0; i <= 30; i++) {
      const x = 14 + i * 10.4;
      ticks.push(<path key={i} d={`M${x} 40V${i % 5 ? 49 : 55}`} stroke="#333" />);
      if (i % 5 === 0) ticks.push(<T key={`n${i}`} x={x} y={70} size={10}>{i}</T>);
    }
    return (
      <Mat w={340} h={86} label="A 30 cm ruler">
        <rect x={6} y={40} width={326} height={40} rx={3} fill="#f6d64a" stroke="#b39a1c" />
        {ticks}
        <T x={326} y={32} size={13} anchor="end">30 cm ruler</T>
      </Mat>
    );
  }
  if (m.tool === 'scales') {
    const c = 90;
    const marks: ReactNode[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 2 * Math.PI;
      const x1 = c + Math.sin(a) * 52;
      const y1 = 92 - Math.cos(a) * 52;
      const x2 = c + Math.sin(a) * 44;
      const y2 = 92 - Math.cos(a) * 44;
      marks.push(<path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#333" strokeWidth={2} />);
      marks.push(<T key={`t${i}`} x={c + Math.sin(a) * 34} y={92 - Math.cos(a) * 34 + 4} size={9}>{i === 0 ? '0' : `${i * 100}`}</T>);
    }
    return (
      <Mat w={180} h={170} max={200} label="Kitchen scales up to 1 kilogram, marked in 100 gram steps">
        <rect x={30} y={8} width={120} height={14} rx={7} fill="#c9ced6" stroke="#8a929e" />
        <rect x={20} y={30} width={140} height={130} rx={18} fill="#e9ecf1" stroke="#8a929e" strokeWidth={2} />
        <circle cx={c} cy={92} r={58} fill="#fff" stroke="#8a929e" strokeWidth={2} />
        {marks}
        <path d={`M${c} 92L${c} 46`} stroke={RED} strokeWidth={3} strokeLinecap="round" />
        <T x={c} y={150} size={12}>1 kg = 1000 g</T>
      </Mat>
    );
  }
  const lines: ReactNode[] = [];
  for (let i = 1; i <= 4; i++) {
    const y = 150 - i * 28;
    lines.push(<path key={i} d={`M40 ${y}h22`} stroke="#2f6fd6" strokeWidth={2} />);
    lines.push(<T key={`t${i}`} x={66} y={y + 4} size={10} anchor="start" fill="#2f6fd6">{i === 4 ? '1 L' : `${i * 250} mL`}</T>);
  }
  return (
    <Mat w={170} h={166} max={190} label="A 1 litre measuring jug marked in 250 millilitre steps">
      <path d="M30 22 L130 22 L124 156 L36 156 Z" fill="rgba(111,168,240,0.15)" stroke="#5b6b8c" strokeWidth={2.5} />
      <path d="M36.5 80 L127.5 80 L124 156 L36 156 Z" fill="rgba(111,168,240,0.45)" />
      <path d="M130 40 q26 10 0 60" fill="none" stroke="#5b6b8c" strokeWidth={5} />
      {lines}
    </Mat>
  );
}

export function MaterialPicture({ material }: { material: Material }) {
  switch (material.kind) {
    case 'blocks':
      return <BlocksPic m={material} />;
    case 'sticks':
      return <SticksPic m={material} />;
    case 'house':
      return <HousePic m={material} />;
    case 'board':
      return <BoardPic m={material} />;
    case 'jumps':
      return <JumpsPic m={material} />;
    case 'beads':
      return <BeadsPic m={material} />;
    case 'pairs':
      return <PairsPic m={material} />;
    case 'wall':
      return <WallPic m={material} />;
    case 'clock-ring':
      return <ClockRingPic m={material} />;
    case 'calendar':
      return <CalendarPic m={material} />;
    case 'measure':
      return <MeasurePic m={material} />;
    case 'picture':
      return <QuestionPicture picture={material.picture} />;
    default:
      return null;
  }
}
