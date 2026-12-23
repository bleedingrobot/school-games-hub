/**
 * Draws a classroom material inside a Help me card (shared/maths/pictures/materials.ts; James picked all 14, 5 Dec 2026):
 * wooden Base 10 blocks, ice-block sticks with a band, a place value house, a hundreds board, a bead string, counters in
 * pairs, a fraction wall, a teaching clock, a class calendar and measuring tools. Each looks like the classroom thing, on
 * its own white mat, so it reads the same in any game's colours. SVG, so it stays sharp on phones.
 */
import type { ReactNode } from 'react';
import type { Blocks, Material } from '../../shared/maths/pictures/materials';
import { QuestionPicture } from './QuestionPicture';
import { JumpsLine } from './JumpsLine';

import { BLUE, BLUE_EDGE, FONT, INK, Mat, plural, RED, T, WOOD, WOOD_EDGE, WOOD_LIGHT } from './materialKit';
import { Material78 } from './MaterialPicture78';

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

/** A rod is 10 units long; `w` is its width, kept wide enough to see when the unit is small (many flats drawn beside it). */
function Rod({ x, y, s, tone, w = s }: { x: number; y: number; s: number; tone: Tone; w?: number }) {
  const lines = [];
  for (let i = 1; i < 10; i++) lines.push(`M${x} ${y + i * s}h${w}`);
  return (
    <g>
      <rect x={x} y={y} width={w} height={s * 10} rx={1} fill={fillOf(tone)} stroke={edgeOf(tone)} strokeWidth={1.2} strokeDasharray={tone === 'empty' ? '4 3' : undefined} />
      {tone !== 'empty' && <path d={lines.join('')} stroke={edgeOf(tone)} strokeWidth={0.6} />}
      {tone === 'wood' && <rect x={x + 1} y={y + 1} width={2} height={s * 10 - 2} fill={WOOD_LIGHT} />}
      {tone === 'cross' && <Cross x={x} y={y + 4} w={w} h={s * 10 - 8} />}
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

/** A thousand cube: a flat face with a top and a side going back, so it reads as a solid block of 1000. */
function BigCube({ x, y, s, tone }: { x: number; y: number; s: number; tone: Tone }) {
  const side = s * 10;
  const d = s * 3;
  const grid: string[] = [];
  for (let i = 1; i < 10; i++) grid.push(`M${x} ${y + d + i * s}h${side}M${x + i * s} ${y + d}v${side}`);
  return (
    <g>
      <path d={`M${x} ${y + d}l${d} ${-d}h${side}l${-d} ${d}z`} fill={tone === 'add' ? '#a9c9f6' : WOOD_LIGHT} stroke={edgeOf(tone)} strokeWidth={1} />
      <path d={`M${x + side} ${y + d}l${d} ${-d}v${side}l${-d} ${d}z`} fill={tone === 'add' ? BLUE_EDGE : '#d9ab5e'} stroke={edgeOf(tone)} strokeWidth={1} />
      <rect x={x} y={y + d} width={side} height={side} fill={fillOf(tone)} stroke={edgeOf(tone)} strokeWidth={1.3} />
      <path d={grid.join('')} stroke={edgeOf(tone)} strokeWidth={0.4} />
      {tone === 'cross' && <Cross x={x + 3} y={y + d + 3} w={side - 6} h={side - 6} />}
    </g>
  );
}

/** One group of blocks laid out left to right: flats (in rows of 5), rods, then cubes in a column of pairs. */
function layout(b: Blocks, s: number, tones: { th?: Tone[]; h: Tone[]; t: Tone[]; o: Tone[] }, x0: number) {
  const out: ReactNode[] = [];
  let x = x0;
  const flatW = s * 10;
  const th = b.th ?? 0;
  const cubeW = flatW + s * 3 + 4;
  for (let i = 0; i < th; i++) out.push(<BigCube key={`th${i}`} x={x + (i % 5) * cubeW} y={6 + Math.floor(i / 5) * (cubeW + 2)} s={s} tone={tones.th?.[i] ?? 'wood'} />);
  if (th) x += Math.min(th, 5) * cubeW + 6;
  const h = b.h ?? 0;
  const perRow = th ? 3 : 5;
  const flatRows = Math.ceil(h / perRow);
  for (let i = 0; i < h; i++) {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    out.push(<Flat key={`h${i}`} x={x + col * (flatW + 4)} y={6 + row * (flatW + 4)} s={s} tone={tones.h[i]} />);
  }
  if (h) x += Math.min(h, perRow) * (flatW + 4) + 6;
  const t = b.t ?? 0;
  // Rods and cubes never draw thinner or smaller than MIN, so they stay visible beside a pile of flats.
  const MIN = 9;
  const rw = Math.max(s, MIN);
  for (let i = 0; i < t; i++) out.push(<Rod key={`t${i}`} x={x + i * (rw + 4)} y={6} s={s} w={rw} tone={tones.t[i]} />);
  if (t) x += t * (rw + 4) + 6;
  const o = b.o ?? 0;
  const bottom = 6 + s * 10;
  const cs = Math.max(s, MIN);
  for (let i = 0; i < o; i++) out.push(<Cube key={`o${i}`} x={x + (i % 2) * (cs + 3)} y={bottom - (Math.floor(i / 2) + 1) * (cs + 3) + 3} s={cs} tone={tones.o[i]} />);
  if (o) x += 2 * (cs + 3);
  return { nodes: out, x, h: Math.max(flatRows * (flatW + 4) + 2, s * 10 + 12, 6 + Math.ceil(o / 2) * (cs + 3) + 3, Math.ceil(th / 5) * (cubeW + 2) + 8) };
}

function BlocksPic({ m }: { m: Extract<Material, { kind: 'blocks' }> }) {
  const big = (m.set.h ?? 0) + (m.add?.h ?? 0) + (m.empty?.h ?? 0) + 2 * ((m.set.th ?? 0) + (m.add?.th ?? 0));
  const s = big > 5 ? 5 : big > 2 ? 6.5 : big ? 8 : 11;
  const tone = (n: number, cross = 0, from: Tone = 'wood'): Tone[] => Array.from({ length: n }, (_, i) => (i >= n - cross ? 'cross' : from));
  const set = m.set;
  const main = layout(
    { th: set.th, h: (set.h ?? 0) + (m.empty?.h ?? 0), t: (set.t ?? 0) + (m.empty?.t ?? 0), o: set.o },
    s,
    {
      th: tone(set.th ?? 0, m.cross?.th ?? 0),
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
    const more = layout(m.add, s, { th: tone(m.add.th ?? 0, 0, 'add'), h: tone(m.add.h ?? 0, 0, 'add'), t: tone(m.add.t ?? 0, 0, 'add'), o: tone(m.add.o ?? 0, 0, 'add') }, plusX + 22);
    nodes = [...nodes, <T key="plus" x={plusX + 9} y={6 + s * 5 + 8} size={22}>+</T>, ...more.nodes];
    w = more.x;
    h = Math.max(h, more.h);
  }
  const words = (b: Blocks) => [b.th ? plural(b.th, 'thousands cube') : '', b.h ? plural(b.h, 'hundreds flat') : '', b.t ? plural(b.t, 'tens rod') : '', b.o ? plural(b.o, 'ones cube') : ''].filter(Boolean).join(', ');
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
  return <JumpsLine points={m.points} jumps={m.jumps} />;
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
    <Mat w={W} h={80} max={360} label={`Bead string of 20: ${m.groups.join(' then ') || 'no'} beads slid across${m.next === 'on' ? ', the next bead ringed' : m.next === 'back' ? ', the last one ringed to slide back' : ''}`}>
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
              <rect key={k} x={lab + 6 + k * pw} y={8 + j * 32} width={pw} height={26} fill={k < r.n ? c : '#fff'} stroke={k < r.n ? '#fff' : c} strokeWidth={1.5} />
            ))}
            <rect x={lab + 6} y={8 + j * 32} width={W} height={26} fill="none" stroke={c} strokeWidth={1.5} />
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

// ---------- a turn on a clock face ----------

const ORANGE = '#e8590c';

/** The clock face with clockwise and anticlockwise marked, the start hand, and each step of the turn numbered. */
function TurnPic({ m }: { m: Extract<Material, { kind: 'turn' }> }) {
  const n = m.points.length;
  const c = 150;
  const cy = 182;
  const at = (turns: number, len: number) => ({ x: c + Math.sin(turns * 2 * Math.PI) * len, y: cy - Math.cos(turns * 2 * Math.PI) * len });
  // `moves` is a run of quarter turns (+1 clockwise, −1 anticlockwise): "turn left, then turn right" is [−1, +1].
  const moves = m.moves ?? Array.from({ length: Math.abs(m.steps) }, () => (m.steps >= 0 ? 1 : -1));
  const cw = moves.length ? moves[0] > 0 : m.steps >= 0;
  const mixed = moves.some((v) => v > 0) && moves.some((v) => v < 0);
  const k = moves.length;
  const end = (((m.start + moves.reduce((a, v) => a + v, 0)) % n) + n) % n;
  const face: ReactNode[] = [];
  for (let i = 1; i <= 12; i++) {
    const p = at(i / 12, 58);
    face.push(<T key={`h${i}`} x={p.x} y={p.y + 5} size={13} fill="#94a3b8">{i}</T>);
  }
  // The steps: an arc just outside the face from one point to the next, with an arrowhead and its number. A step back
  // over the same arc sits a little further out, so both show.
  const jumps: ReactNode[] = [];
  let pos = m.start;
  moves.forEach((mv, j) => {
    const fwd = mv > 0;
    const a = pos / n;
    const b = (pos + mv) / n;
    pos += mv;
    const r = 84 + (mixed && j % 2 ? 14 : 0);
    const pa = at(a + (fwd ? 0.02 : -0.02), r);
    const pb = at(b - (fwd ? 0.03 : -0.03), r);
    // Two crossing arcs share one span: their number badges sit at different spots along it so neither hides the other.
    const mid = at(mixed ? a + (b - a) * 0.3 : (a + b) / 2, r + 16);
    const tip = at(b - (fwd ? 0.03 : -0.03), r);
    const back = at(b - (fwd ? 0.07 : -0.07), r);
    const nx = tip.x - back.x, ny = tip.y - back.y;
    const len = Math.hypot(nx, ny) || 1;
    const ux = nx / len, uy = ny / len;
    jumps.push(
      <g key={`j${j}`}>
        <path d={`M${pa.x} ${pa.y}A${r} ${r} 0 0 ${fwd ? 1 : 0} ${pb.x} ${pb.y}`} fill="none" stroke={ORANGE} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${tip.x + ux * 4} ${tip.y + uy * 4}L${tip.x - ux * 9 - uy * 7} ${tip.y - uy * 9 + ux * 7}L${tip.x - ux * 9 + uy * 7} ${tip.y - uy * 9 - ux * 7}z`} fill={ORANGE} />
        <circle cx={mid.x} cy={mid.y} r={10} fill="#fff" stroke={ORANGE} strokeWidth={2} />
        <T x={mid.x} y={mid.y + 5} size={13} fill={ORANGE}>{j + 1}</T>
      </g>,
    );
  });
  const labels = m.points.map((pt, i) => {
    const p = at(i / n, 118);
    const lit = i === m.start;
    return (
      <g key={`p${i}`}>
        {i === end && k > 0 && <rect x={p.x - (m.hideEnd && i !== m.start ? 1 : pt.length) * 4.6 - 8} y={p.y - 14} width={(m.hideEnd && i !== m.start ? 1 : pt.length) * 9.2 + 16} height={26} rx={13} fill="none" stroke={ORANGE} strokeWidth={2} strokeDasharray="5 4" />}
        <T x={p.x} y={p.y + 5} size={15} fill={lit ? BLUE : INK}>{m.hideEnd && i === end && k > 0 && i !== m.start ? '?' : pt}</T>
      </g>
    );
  });
  const hand = at(m.start / n, 50);
  const legend = (y: number, on: boolean, text: string, sym: string) => (
    <g opacity={on ? 1 : 0.45}>
      <T x={c} y={y} size={on ? 15 : 13}>{`${sym} ${text}`}</T>
    </g>
  );
  return (
    <Mat w={300} h={330} max={300} label={`A clock face. ${cw ? 'Clockwise' : 'Anticlockwise'} turn of ${k} ${plural(k, 'step')} from ${m.points[m.start]}.`}>
      {legend(16, cw || mixed, 'clockwise: the way clock hands go', '↻')}
      {legend(36, !cw || mixed, 'anticlockwise: the other way', '↺')}
      <circle cx={c} cy={cy} r={72} fill="#fff" stroke={BLUE_EDGE} strokeWidth={6} />
      {face}
      {m.points.map((_, i) => {
        const a = at(i / n, 66), b = at(i / n, 76);
        return <path key={`t${i}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke={INK} strokeWidth={3} />;
      })}
      <path d={`M${c} ${cy}L${hand.x} ${hand.y}`} stroke={BLUE} strokeWidth={6} strokeLinecap="round" />
      <circle cx={c} cy={cy} r={6} fill={INK} />
      {jumps}
      {labels}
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

/** Te reo numbers 1 to 10 in two columns (1-5, 6-10): the number in a blue box, the word beside it. */
const REO_WORDS = ['tahi', 'rua', 'toru', 'whā', 'rima', 'ono', 'whitu', 'waru', 'iwa', 'tekau'];
function ReoTable() {
  const rowH = 30;
  const colW = 150;
  return (
    <Mat w={colW * 2 + 12} h={rowH * 5 + 8} label={`Te reo numbers: ${REO_WORDS.map((w, i) => `${i + 1} ${w}`).join(', ')}`}>
      {REO_WORDS.map((word, i) => {
        const x = 6 + Math.floor(i / 5) * colW;
        const y = 4 + (i % 5) * rowH;
        return (
          <g key={word}>
            <rect x={x} y={y + 2} width={colW - 6} height={rowH - 4} rx={6} fill={i % 2 ? '#fff' : '#eef4fd'} stroke="#c9d8ee" />
            <rect x={x + 3} y={y + 5} width={34} height={rowH - 10} rx={5} fill={BLUE_EDGE} />
            <T x={x + 20} y={y + rowH / 2 + 5} size={15} fill="#fff">{i + 1}</T>
            <T x={x + 48} y={y + rowH / 2 + 5} size={16} anchor="start">{word}</T>
          </g>
        );
      })}
    </Mat>
  );
}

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
  if (m.steps && m.from >= 0 && !m.noArrow) {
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
              {s.name === SEASONS[0].name && <T x={(x1 + x2) / 2} y={yy - 7} size={11} fill="#fff">{s.name}</T>}
            </g>
          );
        });
      })
    : null;
  const label = `${months ? 'Months' : 'Days of the week'} calendar${m.from >= 0 ? `, ${m.cells[m.from]} lit` : ''}${m.steps && !m.noArrow ? `, an arrow ${Math.abs(m.steps)} ${m.steps > 0 ? 'on' : 'back'}` : ''}${m.seasons ? ', with the New Zealand seasons in colour; only summer is named' : ''}`;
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
  if (m.tool === 'metre') {
    const ticks: ReactNode[] = [];
    for (let i = 0; i <= 100; i += 5) {
      const x = 14 + i * 3.1;
      ticks.push(<path key={i} d={`M${x} 40V${i % 10 ? 48 : 56}`} stroke="#333" />);
      if (i % 10 === 0) ticks.push(<T key={`n${i}`} x={x} y={72} size={i === 100 ? 9 : 10}>{i}</T>);
    }
    return (
      <Mat w={340} h={86} label="A metre stick marked from 0 to 100 centimetres">
        <rect x={6} y={40} width={326} height={40} rx={3} fill="#f2e2c4" stroke="#a88650" />
        {ticks}
        <T x={326} y={32} size={13} anchor="end">1 m = 100 cm</T>
      </Mat>
    );
  }
  if (m.tool === 'scales') {
    const c = 90;
    const needle = (m.at ?? 1) * 2 * Math.PI;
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
      <Mat w={180} h={206} max={200} label="Kitchen scales up to 1 kilogram, marked in 100 gram steps">
        <rect x={30} y={8} width={120} height={14} rx={7} fill="#c9ced6" stroke="#8a929e" />
        <rect x={20} y={30} width={140} height={150} rx={18} fill="#e9ecf1" stroke="#8a929e" strokeWidth={2} />
        <circle cx={c} cy={92} r={58} fill="#fff" stroke="#8a929e" strokeWidth={2} />
        {marks}
        <path d={`M${c} 92L${c + Math.sin(needle) * 26} ${92 - Math.cos(needle) * 26}`} stroke={RED} strokeWidth={3} strokeLinecap="round" />
        <circle cx={c} cy={92} r={4} fill={RED} />
        <T x={c} y={198} size={12}>1 kg = 1000 g</T>
      </Mat>
    );
  }
  const lines: ReactNode[] = [];
  const water = 150 - (m.at ?? 1) * 112;
  for (let i = 1; i <= 4; i++) {
    const y = 150 - i * 28;
    lines.push(<path key={i} d={`M40 ${y}h22`} stroke="#2f6fd6" strokeWidth={2} />);
    lines.push(<T key={`t${i}`} x={66} y={y + 4} size={10} anchor="start" fill="#2f6fd6">{i === 4 ? '1 L' : `${i * 250} mL`}</T>);
  }
  return (
    <Mat w={170} h={166} max={190} label="A 1 litre measuring jug marked in 250 millilitre steps">
      <path d="M30 22 L130 22 L124 156 L36 156 Z" fill="rgba(111,168,240,0.15)" stroke="#5b6b8c" strokeWidth={2.5} />
      <path d={`M${30 + ((water - 22) / 134) * 6} ${water} L${130 - ((water - 22) / 134) * 6} ${water} L124 156 L36 156 Z`} fill="rgba(111,168,240,0.45)" />
      <path d="M130 40 q26 10 0 60" fill="none" stroke="#5b6b8c" strokeWidth={5} />
      {lines}
    </Mat>
  );
}

// ---------- Years 4-6 materials (Years 4-6 review, 5 Dec 2026 NZ: James "Do all thirteen") ----------

const COUNTER_COLOURS = ['#2e9e58', '#2f6fd6', '#e0483e', '#8e5cd9', '#f08a24', '#1f9fb0'];

/** M2 place value counters: a chart of columns with counters, one arriving (blue ring) or leaving (crossed out). */
function CountersPic({ m }: { m: Extract<Material, { kind: 'counters' }> }) {
  const cw = 58;
  const n = m.headings.length;
  const top = 30;
  const H = top + 5 * 20 + 34;
  const nodes: ReactNode[] = [];
  m.headings.forEach((head, i) => {
    const x = 6 + i * cw;
    const colour = COUNTER_COLOURS[(n - 1 - i) % COUNTER_COLOURS.length];
    nodes.push(<rect key={`c${i}`} x={x} y={4} width={cw - 4} height={H - 8} rx={6} fill={i === m.change?.col ? '#fff7d6' : '#f6f8fc'} stroke="#d7dbe2" />);
    nodes.push(<T key={`h${i}`} x={x + (cw - 4) / 2} y={22} size={head.length > 6 ? 11 : 13} fill={colour}>{head}</T>);
    const count = m.counts[i] + (m.change?.col === i && m.change.by > 0 ? 1 : 0);
    for (let k = 0; k < count; k++) {
      const cx = x + 15 + (k % 2) * 24;
      const cy = top + 10 + Math.floor(k / 2) * 20;
      const isNew = m.change?.col === i && m.change.by > 0 && k === count - 1;
      const gone = m.change?.col === i && m.change.by < 0 && k === count - 1;
      nodes.push(
        <g key={`k${i}-${k}`}>
          <circle cx={cx} cy={cy} r={8.5} fill={isNew ? BLUE : colour} stroke={isNew ? BLUE_EDGE : '#333'} strokeWidth={isNew ? 2.5 : 0.8} />
          {gone && <Cross x={cx - 8} y={cy - 8} w={16} h={16} />}
        </g>,
      );
    }
    nodes.push(<T key={`d${i}`} x={x + (cw - 4) / 2} y={H - 12} size={16}>{i === m.change?.col ? '?' : m.counts[i]}</T>);
  });
  const ch = m.change;
  const label = `Place value counters: ${m.headings.map((h, i) => `${m.counts[i]} in the ${h}`).join(', ')}${ch ? `; one ${ch.label} counter ${ch.by > 0 ? 'added' : 'taken away'}` : ''}`;
  return (
    <Mat w={12 + n * cw} h={H} max={340} label={label}>
      {nodes}
    </Mat>
  );
}

/** M3 decimal squares: a hundred square (or tenths strip) per number, its hundredths shaded, whole squares first. */
function DecimalsPic({ m }: { m: Extract<Material, { kind: 'decimals' }> }) {
  const s = 7;
  const side = s * 10;
  const nodes: ReactNode[] = [];
  let x = 8;
  const square = (key: string, x0: number, shaded: number, colour: string) => {
    const cells: ReactNode[] = [];
    if (m.tenthsOnly) {
      for (let k = 0; k < 10; k++) cells.push(<rect key={k} x={x0 + k * s} y={28} width={s} height={side} fill={k < shaded / 10 ? colour : '#fff'} stroke="#7d8896" strokeWidth={0.7} />);
    } else {
      for (let k = 0; k < 100; k++) {
        const col = Math.floor(k / 10);
        const row = k % 10;
        cells.push(<rect key={k} x={x0 + col * s} y={28 + row * s} width={s} height={s} fill={k < shaded ? colour : '#fff'} stroke="#9aa3ad" strokeWidth={0.4} />);
      }
    }
    return (
      <g key={key}>
        {cells}
        <rect x={x0} y={28} width={side} height={side} fill="none" stroke="#33404f" strokeWidth={1.4} />
      </g>
    );
  };
  m.items.forEach((it, i) => {
    const colour = COUNTER_COLOURS[i % COUNTER_COLOURS.length];
    const start = x;
    for (let w = 0; w < it.wholes; w++) {
      nodes.push(square(`w${i}-${w}`, x, 100, colour));
      x += side + 4;
    }
    nodes.push(square(`p${i}`, x, it.hundredths, colour));
    x += side;
    nodes.push(<T key={`l${i}`} x={(start + x) / 2} y={18} size={15} fill={colour}>{it.label}</T>);
    x += 16;
  });
  const label = `Decimal squares${m.tenthsOnly ? ' in tenths' : ' in hundredths'}: ${m.items.map((it) => `${it.label} is ${it.wholes ? `${plural(it.wholes, 'whole square')} and ` : ''}${m.tenthsOnly ? plural(it.hundredths / 10, 'tenth') : plural(it.hundredths, 'hundredth')} shaded`).join(', ')}`;
  return (
    <Mat w={x - 8} h={28 + side + 8} max={340} label={label}>
      {nodes}
    </Mat>
  );
}

/** M7 a protractor: 0 on the right, the angle shaded from 0 with its label; `rest` shades the part up to 180°. */
function ProtractorPic({ m }: { m: Extract<Material, { kind: 'protractor' }> }) {
  const r = 96;
  const c = { x: 120, y: m.full ? 120 : 112 };
  const at = (deg: number, len: number) => ({ x: c.x + Math.cos((deg * Math.PI) / 180) * len, y: c.y - Math.sin((deg * Math.PI) / 180) * len });
  const ticks: ReactNode[] = [];
  const max = m.full ? 360 : 180;
  for (let d = 0; d <= max; d += 10) {
    if (m.full && d === 360) break;
    const a = at(d, r);
    const b = at(d, d % 30 ? r - 7 : r - 12);
    ticks.push(<path key={d} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke="#33404f" strokeWidth={d % 30 ? 0.8 : 1.4} />);
    if (d % 30 === 0) {
      const t = at(d, r - 22);
      const ty = t.y + (d % 180 ? 4 : -5);
      // The arm runs under the scale numbers: a white patch keeps the number it crosses readable.
      if (Math.abs(d - m.deg) < 1) ticks.push(<rect key={`p${d}`} x={t.x - 11} y={ty - 10} width={22} height={13} rx={4} fill="#fff" />);
      ticks.push(<T key={`n${d}`} x={t.x} y={ty} size={10} fill="#33404f" weight={600}>{d}</T>);
    }
  }
  const wedge = (from: number, to: number, len: number) => {
    const a = at(from, len);
    const b = at(to, len);
    return `M${c.x} ${c.y}L${a.x} ${a.y}A${len} ${len} 0 ${to - from > 180 ? 1 : 0} 0 ${b.x} ${b.y}z`;
  };
  const arm = at(m.deg, r + 6);
  const mid = at(m.deg / 2, 46);
  const restMid = at((m.deg + 180) / 2, 46);
  const H = m.full ? 240 : 140;
  const body = m.full ? <circle cx={c.x} cy={c.y} r={r} fill="rgba(111,168,240,0.12)" stroke={BLUE_EDGE} strokeWidth={2} /> : <path d={`M${c.x - r} ${c.y}A${r} ${r} 0 0 1 ${c.x + r} ${c.y}z`} fill="rgba(111,168,240,0.12)" stroke={BLUE_EDGE} strokeWidth={2} />;
  const label = `A protractor with an angle of ${m.label === '?' ? 'question mark' : m.label} from 0${m.rest ? `, the rest of the straight line marked ${m.rest === '?' ? 'question mark' : m.rest}` : ''}`;
  return (
    <Mat w={240} h={H} max={260} label={label}>
      {body}
      {m.deg >= 360 ? <circle cx={c.x} cy={c.y} r={58} fill="rgba(245,184,0,0.35)" /> : <path d={wedge(0, m.deg, 58)} fill="rgba(245,184,0,0.4)" />}
      {m.rest && <path d={wedge(m.deg, 180, 58)} fill="rgba(46,158,88,0.3)" />}
      <path d={`M${c.x - (m.full ? 0 : r)} ${c.y}H${c.x + r + 6}`} stroke={INK} strokeWidth={2.5} />
      {m.deg < 360 && <path d={`M${c.x} ${c.y}L${arm.x} ${arm.y}`} stroke={RED} strokeWidth={3} strokeLinecap="round" />}
      {ticks}
      <circle cx={c.x} cy={c.y} r={3.5} fill={INK} />
      <rect x={mid.x - 20} y={mid.y - 11} width={40} height={20} rx={10} fill="#fff" stroke="#b88a00" />
      <T x={mid.x} y={mid.y + 4} size={13}>{m.label}</T>
      {m.rest && (
        <g>
          <rect x={restMid.x - 20} y={restMid.y - 11} width={40} height={20} rx={10} fill="#fff" stroke="#2e9e58" />
          <T x={restMid.x} y={restMid.y + 4} size={13} fill="#1d6b3b">{m.rest}</T>
        </g>
      )}
    </Mat>
  );
}

/** M8 a box pulled apart into layers of cubes, each layer l by w, labelled. */
function LayersPic({ m }: { m: Extract<Material, { kind: 'layers' }> }) {
  const s = m.h > 4 || m.l > 5 ? 11 : 14;
  const dx = s * 0.55;
  const dy = s * 0.45;
  const slabH = m.w * dy + s;
  const gap = 10;
  const nodes: ReactNode[] = [];
  for (let layer = 0; layer < m.h; layer++) {
    const y0 = 8 + layer * (slabH + gap);
    const x0 = 8;
    const topY = y0 + m.w * dy;
    // top face: l cubes along, w cubes back (drawn slanting up to the right)
    const faces: ReactNode[] = [];
    for (let i = 0; i < m.l; i++)
      for (let j = 0; j < m.w; j++) {
        const x = x0 + i * s + j * dx;
        const y = topY - j * dy;
        faces.push(<path key={`t${i}-${j}`} d={`M${x} ${y}h${s}l${dx} ${-dy}h${-s}z`} fill={WOOD_LIGHT} stroke={WOOD_EDGE} strokeWidth={0.7} />);
      }
    for (let i = 0; i < m.l; i++) faces.push(<rect key={`f${i}`} x={x0 + i * s} y={topY} width={s} height={s} fill={WOOD} stroke={WOOD_EDGE} strokeWidth={0.8} />);
    for (let j = 0; j < m.w; j++) {
      const x = x0 + m.l * s + j * dx;
      const y = topY - j * dy;
      faces.push(<path key={`s${j}`} d={`M${x} ${y}l${dx} ${-dy}v${s}l${-dx} ${dy}z`} fill="#d9ab5e" stroke={WOOD_EDGE} strokeWidth={0.7} />);
    }
    nodes.push(<g key={layer}>{faces}</g>);
    nodes.push(<T key={`l${layer}`} x={x0 + m.l * s + m.w * dx + 14} y={topY + s / 2 + 4} size={13} anchor="start">{`Layer ${layer + 1}`}</T>);
  }
  const W = 8 + m.l * s + m.w * dx + 80;
  const label = `A box pulled apart into ${plural(m.h, 'layer')} of cubes, each layer ${m.l} by ${m.w}`;
  return (
    <Mat w={W} h={8 + m.h * (slabH + gap)} max={260} label={label}>
      {nodes}
    </Mat>
  );
}

/** M9 cube towers, one per number, with a dashed line where they would all be the same height. */
function LevelPic({ m }: { m: Extract<Material, { kind: 'level' }> }) {
  const s = Math.max(...m.values) > 12 ? 8 : 12;
  const cw = Math.max(s + 18, 34);
  const top = 10;
  const base = top + Math.max(...m.values) * s;
  const mean = m.values.reduce((a, b) => a + b, 0) / m.values.length;
  const nodes: ReactNode[] = [];
  m.values.forEach((v, i) => {
    const x = 10 + i * cw + (cw - s) / 2;
    const colour = COUNTER_COLOURS[i % COUNTER_COLOURS.length];
    for (let k = 0; k < v; k++) {
      const spare = k >= mean;
      nodes.push(<rect key={`${i}-${k}`} x={x} y={base - (k + 1) * s} width={s} height={s} fill={spare ? '#fff' : colour} stroke={colour} strokeWidth={spare ? 1.6 : 0.8} strokeDasharray={spare ? '2 2' : undefined} />);
    }
    nodes.push(<T key={`v${i}`} x={x + s / 2} y={base + 18} size={14}>{v}</T>);
  });
  const lineY = base - mean * s;
  const W = 20 + m.values.length * cw + 64;
  return (
    <Mat w={W} h={base + 26} max={300} label={`Cube towers ${m.values.join(', ')} tall; the cubes above the dashed line move to the short towers to make them all the same`}>
      {nodes}
      <path d={`M6 ${lineY}H${W - 66}`} stroke={RED} strokeWidth={2} strokeDasharray="6 4" />
      <T x={W - 62} y={lineY + 4} size={12} anchor="start" fill={RED}>same?</T>
    </Mat>
  );
}

/** M11 a month calendar, a row per week, each row bracketed with its running count of weeks; the last day is '?'. */
function MonthPic({ m }: { m: Extract<Material, { kind: 'month' }> }) {
  const s = 30;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const nodes: ReactNode[] = [];
  const real = m.ask !== undefined && m.given !== undefined;
  const start = m.start ?? 0;
  // A real month names only the column of the day the question gives, so the headings never show the answer.
  const anchor = real ? (start + (m.given as number) - 1) % 7 : -1;
  days.forEach((d, i) => {
    if (real && i !== anchor) return;
    nodes.push(<T key={d} x={8 + i * s + s / 2} y={18} size={11} fill={RED}>{d}</T>);
  });
  for (let w = 0; w < m.weeks; w++) {
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * s;
      const y = 26 + w * s;
      if (real) {
        const n = w * 7 + i + 1 - start;
        if (n < 1 || n > 31) continue;
        const ask = n === m.ask;
        const given = n === m.given;
        nodes.push(
          <g key={n}>
            <rect x={x} y={y} width={s} height={s} fill={ask ? '#fff7d6' : given ? '#e3efff' : '#fff'} stroke={ask ? '#f5b800' : given ? BLUE_EDGE : '#9fb0c8'} strokeWidth={ask || given ? 2.5 : 0.8} />
            <T x={x + s / 2} y={y + s / 2 + 5} size={13} weight={ask || given ? 800 : 500}>{ask ? '?' : n}</T>
          </g>,
        );
        continue;
      }
      const n = w * 7 + i + 1;
      const last = n === m.weeks * 7;
      nodes.push(
        <g key={n}>
          <rect x={x} y={y} width={s} height={s} fill={last ? '#fff7d6' : w % 2 ? '#f4f7fc' : '#fff'} stroke={last ? '#f5b800' : '#9fb0c8'} strokeWidth={last ? 2.5 : 0.8} />
          <T x={x + s / 2} y={y + s / 2 + 5} size={13} weight={last ? 800 : 500}>{last ? '?' : n}</T>
        </g>,
      );
    }
    if (real) continue;
    const y = 26 + w * s;
    nodes.push(<path key={`b${w}`} d={`M${8 + 7 * s + 4} ${y + 3}h5v${s - 6}h-5`} fill="none" stroke={BLUE_EDGE} strokeWidth={2} />);
    nodes.push(<T key={`t${w}`} x={8 + 7 * s + 14} y={y + s / 2 + 5} size={12} anchor="start" fill={BLUE_EDGE}>{plural(w + 1, 'week')}</T>);
  }
  return (
    <Mat
      w={real ? 8 + 7 * s + 8 : 8 + 7 * s + 76}
      h={26 + m.weeks * s + 6}
      max={real ? 260 : 320}
      label={real ? `A month calendar: the ${m.given}th is marked and the day to find is a question mark` : `A month calendar with ${plural(m.weeks, 'week')}, 7 days in each row; the last day is a question mark`}
    >
      {nodes}
    </Mat>
  );
}

/** M12 a regular shape with each side numbered, its name under it with the number clue in bold. */
function SidesPic({ m }: { m: Extract<Material, { kind: 'sides' }> }) {
  const c = { x: 100, y: 92 };
  const r = 64;
  const pts = Array.from({ length: m.sides }, (_, i) => {
    const a = -Math.PI / 2 + Math.PI / m.sides + (i * 2 * Math.PI) / m.sides;
    return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
  });
  const nodes = pts.map((p, i) => {
    const q = pts[(i + 1) % m.sides];
    const mx = (p.x + q.x) / 2;
    const my = (p.y + q.y) / 2;
    const out = { x: c.x + (mx - c.x) * 1.3, y: c.y + (my - c.y) * 1.3 };
    return (
      <g key={i}>
        <circle cx={out.x} cy={out.y} r={9} fill={RED} />
        <T x={out.x} y={out.y + 4} size={11} fill="#fff">{i + 1}</T>
      </g>
    );
  });
  const rest = m.name.slice(m.clue.length);
  return (
    <Mat w={200} h={214} max={220} label={`A ${m.name} with each side numbered; ${m.clue} is the clue`}>
      <path d={`M${pts.map((p) => `${p.x} ${p.y}`).join('L')}z`} fill="rgba(111,168,240,0.25)" stroke={BLUE_EDGE} strokeWidth={3} strokeLinejoin="round" />
      {nodes}
      <text x={100} y={206} fontSize={17} textAnchor="middle" fontFamily={FONT} fill={INK}>
        <tspan fontWeight={900} fill={RED}>{m.clue}</tspan>
        <tspan fontWeight={500}>{rest}</tspan>
      </text>
    </Mat>
  );
}

/** M13 a place value chart: the number's digits on top, arrows sliding them, '?' boxes where they land. */
function SlidePic({ m }: { m: Extract<Material, { kind: 'slide' }> }) {
  const step = m.dir === 'left' ? -m.by : m.by;
  const used = m.digits.map((d, i) => (d ? i : -1)).filter((i) => i >= 0);
  const point = m.headings.indexOf('tenths');
  // Only the columns the digits start in or land in (and the ones and tenths, so the decimal point shows).
  const lo = Math.min(...used, ...used.map((i) => i + step), point - 1);
  const hi = Math.max(...used, ...used.map((i) => i + step), point);
  const cols = m.headings.slice(lo, hi + 1);
  const cw = 60;
  const X = (i: number) => 8 + (i - lo) * cw;
  const nodes: ReactNode[] = [];
  cols.forEach((h, k) => {
    const i = lo + k;
    const x = X(i);
    nodes.push(<rect key={`h${i}`} x={x} y={6} width={cw} height={22} fill={i < point ? '#e8f0fd' : '#fdf0e6'} stroke="#9fb0c8" />);
    nodes.push(<T key={`ht${i}`} x={x + cw / 2} y={21} size={h.length > 8 ? 9.5 : 11}>{h}</T>);
    nodes.push(<rect key={`a${i}`} x={x} y={28} width={cw} height={30} fill="#fff" stroke="#9fb0c8" />);
    nodes.push(<rect key={`b${i}`} x={x} y={106} width={cw} height={30} fill="#fff" stroke="#9fb0c8" />);
  });
  const px = X(point);
  nodes.push(<circle key="p1" cx={px} cy={54} r={3} fill={INK} />, <circle key="p2" cx={px} cy={132} r={3} fill={INK} />);
  used.forEach((i) => {
    const x = X(i) + cw / 2;
    const to = X(i + step) + cw / 2;
    nodes.push(<T key={`d${i}`} x={x} y={49} size={18}>{m.digits[i]}</T>);
    nodes.push(<path key={`ar${i}`} d={`M${x} 62 Q${(x + to) / 2} 84 ${to} 102`} fill="none" stroke={BLUE_EDGE} strokeWidth={2} markerEnd="url(#hm-slide)" />);
    nodes.push(<T key={`q${i}`} x={to} y={127} size={16} fill="#b88a00">?</T>);
  });
  const words = `${m.dir === 'left' ? '× 1000' : '÷ 1000'}: every digit moves ${m.by} places ${m.dir}`;
  const W = 16 + cols.length * cw;
  return (
    <Mat w={W} h={158} max={340} label={`Place value chart: ${words}`}>
      <defs>
        <marker id="hm-slide" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={BLUE_EDGE} />
        </marker>
      </defs>
      {nodes}
      <T x={W / 2} y={154} size={13} fill={BLUE_EDGE}>{words}</T>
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
    case 'reo-table':
      return <ReoTable />;
    case 'turn':
      return <TurnPic m={material} />;
    case 'measure':
      return <MeasurePic m={material} />;
    case 'counters':
      return <CountersPic m={material} />;
    case 'decimals':
      return <DecimalsPic m={material} />;
    case 'protractor':
      return <ProtractorPic m={material} />;
    case 'layers':
      return <LayersPic m={material} />;
    case 'level':
      return <LevelPic m={material} />;
    case 'month':
      return <MonthPic m={material} />;
    case 'sides':
      return <SidesPic m={material} />;
    case 'slide':
      return <SlidePic m={material} />;
    case 'picture':
      return <QuestionPicture picture={material.picture} />;
    default:
      return <Material78 material={material} />;
  }
}
