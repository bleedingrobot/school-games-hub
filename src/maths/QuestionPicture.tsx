/**
 * Draws a question picture (shared/maths/pictures/types.ts) as SVG above the question. The pictures only show the numbers
 * in a question (dots, bars, a number line); they never show the answer. Each one works out its own viewBox from its
 * content, then is shown at most 320px wide (scaling down on a phone), so the text stays readable.
 */
import type { ReactNode } from 'react';
import type { Picture } from '../../shared/maths/pictures';
import type { BalanceSide, Cash, MoneyItem, Thing } from '../../shared/maths/pictures/types';
import { moneyArt } from './money/art';
import { thingArt } from './things/art';
import { Figure } from './Figure';
import { JumpsLine } from './JumpsLine';

/** The room a picture is drawn in (viewBox units) and the widest it shows (CSS px). */
function Frame({ w, h, label, max = 320, children }: { w: number; h: number; label: string; max?: number; children: ReactNode }) {
  return (
    <svg
      className="question__picture"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      focusable="false"
      style={{ width: `min(100%, ${Math.min(max, Math.round(w * 1.4))}px)` }}
    >
      {children}
    </svg>
  );
}

type Shade = 'a' | 'b';

/** A number as the questions show it: a real minus sign, and 12 500 with a space from 5 digits. */
const fmt = (n: number) => {
  const [w, d] = String(Math.abs(+n.toFixed(6))).split('.');
  return (n < 0 ? '−' : '') + (w.length >= 5 ? w.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : w) + (d ? `.${d}` : '');
};
/** A rough width for a bit of text at the label size, to keep neighbours apart. */
const textW = (s: string, per = 8.5) => s.length * per;

function T({ x, y, text, anchor = 'middle', cls = '' }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; cls?: string }) {
  if (!text) return null;
  const ask = text.includes('?');
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" className={`fig__label qp__t${ask ? ' fig__label--ask' : ''}${cls ? ` ${cls}` : ''}`}>
      {text}
    </text>
  );
}

/** Which row (0, 1, 2...) each label goes on so that neighbours on one row do not overlap. */
function levelsFor(items: { x: number; w: number }[]): number[] {
  const order = items.map((_, i) => i).sort((a, b) => items[a].x - items[b].x);
  const ends: number[] = [];
  const out = items.map(() => 0);
  for (const i of order) {
    const left = items[i].x - items[i].w / 2;
    let lv = ends.findIndex((e) => e + 4 <= left);
    if (lv < 0) lv = ends.length;
    ends[lv] = items[i].x + items[i].w / 2;
    out[i] = lv;
  }
  return out;
}

const shadeClass = (s: Shade) => (s === 'a' ? 'qp__a' : 'qp__b');
const list = (xs: (string | number)[]) => (xs.length <= 2 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** The 60 minute marks round the edge of a clock of radius r; the ones at the numbers are longer. */
function Ticks({ pt, r }: { pt: (turns: number, len: number) => { x: number; y: number }; r: number }) {
  return (
    <>
      {Array.from({ length: 60 }, (_, i) => {
        const five = i % 5 === 0;
        const a = pt(i / 60, r * (five ? 0.88 : 0.93));
        const b = pt(i / 60, r);
        return <line key={`t${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={five ? 'fig__tick fig__tick--five' : 'fig__tick'} />;
      })}
    </>
  );
}

/** The short and long hands for a time, from the centre (cx, cy). */
function Hands({ pt, cx, cy, time, short, long }: { pt: (turns: number, len: number) => { x: number; y: number }; cx: number; cy: number; time: { hour: number; minute: number }; short: number; long: number }) {
  const hour = ((Math.round(time.hour) % 12) + 12) % 12;
  const minute = ((Math.round(time.minute) % 60) + 60) % 60;
  const s = pt((hour + minute / 60) / 12, short);
  const l = pt(minute / 60, long);
  return (
    <>
      <line x1={cx} y1={cy} x2={s.x} y2={s.y} className="fig__hand fig__hand--short" />
      <line x1={cx} y1={cy} x2={l.x} y2={l.y} className="fig__hand" />
    </>
  );
}

/** A clock face centred at (cx, cy) with hands; with no time it is blank with a '?'. */
function Face({ cx, cy, r, time }: { cx: number; cy: number; r: number; time: { hour: number; minute: number } | null }) {
  const pt = (turns: number, len: number) => {
    const t = turns * 2 * Math.PI - Math.PI / 2;
    return { x: cx + len * Math.cos(t), y: cy + len * Math.sin(t) };
  };
  if (!time) {
    return (
      <>
        <circle cx={cx} cy={cy} r={r} className="fig__shape qp__ask-shape" />
        <T x={cx} y={cy} text="?" />
      </>
    );
  }
  return (
    <>
      <circle cx={cx} cy={cy} r={r} className="fig__shape" />
      <Ticks pt={pt} r={r} />
      {Array.from({ length: 12 }, (_, i) => {
        const at = pt((i + 1) / 12, r * 0.76);
        return (
          <text key={i} x={at.x} y={at.y} textAnchor="middle" dominantBaseline="central" className="fig__num">
            {i + 1}
          </text>
        );
      })}
      <Hands pt={pt} cx={cx} cy={cy} time={time} short={r * 0.45} long={r * 0.66} />
      <circle cx={cx} cy={cy} r={3.5} className="fig__dot" />
    </>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * 8;
  const by = y2 - uy * 8;
  return (
    <>
      <line x1={x1} y1={y1} x2={bx} y2={by} className="fig__line" />
      <polygon points={`${x2},${y2} ${bx - uy * 5},${by + ux * 5} ${bx + uy * 5},${by - ux * 5}`} className="fig__dot" />
    </>
  );
}

/** A wedge of a circle, from angle a to b (degrees clockwise from the top). */
function wedge(cx: number, cy: number, r: number, a: number, b: number) {
  const p = (d: number) => {
    const t = (d * Math.PI) / 180 - Math.PI / 2;
    return `${cx + r * Math.cos(t)} ${cy + r * Math.sin(t)}`;
  };
  return `M ${cx} ${cy} L ${p(a)} A ${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)} Z`;
}

function Frames({ size, counts, frames = 1, upTo = 0 }: { size: 5 | 10; counts: number[]; frames?: number; upTo?: number }) {
  const cell = 28;
  const rows = size === 10 ? 2 : 1;
  const fw = 5 * cell;
  const fh = rows * cell;
  const seq: Shade[] = counts.flatMap((n, i) => Array.from({ length: Math.max(0, Math.round(n)) }, () => (i % 2 === 0 ? 'a' : 'b') as Shade));
  const n = Math.max(1, Math.min(4, Math.round(frames)), Math.ceil(seq.length / size));
  const perRow = Math.min(n, 2);
  const lines = Math.ceil(n / perRow);
  const gap = 16;
  const pad = 3;
  const w = perRow * fw + (perRow - 1) * gap + pad * 2;
  const h = lines * fh + (lines - 1) * gap + pad * 2;
  const label = `${size === 10 ? 'Ten' : 'Five'}-${n > 1 ? 'frames' : 'frame'} with ${list(counts)} counters${upTo > seq.length ? `, the empty squares up to ${upTo} marked` : ''}`;
  return (
    <Frame w={w} h={h} label={label} max={perRow === 1 ? 220 : 320}>
      {Array.from({ length: n }, (_, f) => {
        const ox = pad + (f % perRow) * (fw + gap);
        const oy = pad + Math.floor(f / perRow) * (fh + gap);
        return (
          <g key={f}>
            {Array.from({ length: size }, (_, k) => {
              const x = ox + (k % 5) * cell;
              const y = oy + Math.floor(k / 5) * cell;
              const s = seq[f * size + k];
              return (
                <g key={k}>
                  <rect x={x} y={y} width={cell} height={cell} className="qp__cell" />
                  {!s && f * size + k < upTo && <rect x={x + 3} y={y + 3} width={cell - 6} height={cell - 6} rx={4} className="qp__mark" />}
                  {s && <circle cx={x + cell / 2} cy={y + cell / 2} r={cell * 0.36} className={`qp__counter ${shadeClass(s)}`} />}
                </g>
              );
            })}
            <rect x={ox} y={oy} width={fw} height={fh} className="qp__outline" />
          </g>
        );
      })}
    </Frame>
  );
}

function DotRows({ rows, fives }: { rows: number[]; fives?: boolean }) {
  const s = 20;
  const gap = fives ? 10 : 0;
  const widest = Math.max(1, ...rows);
  const w = Math.max(60, widest * s + (fives ? Math.floor((widest - 1) / 5) * gap : 0) + 16);
  const lineH = 24;
  const h = rows.length * lineH + 8;
  return (
    <Frame w={w} h={h} label={`Rows of dots: ${rows.join(', ')}`}>
      {rows.map((n, i) =>
        Array.from({ length: Math.max(0, n) }, (_, k) => (
          <circle key={`${i}-${k}`} cx={8 + s / 2 + k * s + Math.floor(k / 5) * gap} cy={4 + lineH / 2 + i * lineH} r={7.5} className={`qp__counter ${i % 2 === 0 ? 'qp__a' : 'qp__b'}`} />
        )),
      )}
    </Frame>
  );
}

function Track({ cells, arcs }: { cells: string[]; arcs?: '+' | '−' | '×' }) {
  const cw = Math.max(36, ...cells.map((c) => textW(c, 9.5) + 14));
  const perRow = cells.length > 10 ? Math.ceil(cells.length / 2) : cells.length;
  const lines = Math.ceil(cells.length / perRow);
  const gap = 4;
  const ch = 38;
  // Jump arrows over the gaps (one row only): a small curve from the middle of each box to the next.
  const jumps = Boolean(arcs) && lines === 1 && cells.length > 1;
  const top = jumps ? 34 : 0;
  const w = perRow * cw + (perRow - 1) * gap + 6;
  const h = top + lines * ch + (lines - 1) * 8 + 6;
  return (
    <Frame w={w} h={h} label={`Number track: ${cells.map((c) => (c.includes('?') ? 'a missing number' : c)).join(', ')}${jumps ? ', with equal jumps between them' : ''}`}>
      {jumps &&
        cells.slice(1).map((c, i) => {
          const x1 = 3 + i * (cw + gap) + cw / 2 + 4;
          const x2 = 3 + (i + 1) * (cw + gap) + cw / 2 - 4;
          const y = top + 1;
          const mid = (x1 + x2) / 2;
          const ask = c.includes('?') || cells[i].includes('?');
          return (
            <g key={`j${i}`}>
              <path d={`M ${x1} ${y} Q ${mid} ${y - 22} ${x2 - 2} ${y - 3}`} className={`fig__line qp__thin qp__jump${ask ? ' qp__dash' : ''}`} fill="none" strokeDasharray={ask ? '4 3' : undefined} />
              <polygon points={`${x2},${y} ${x2 - 7},${y - 3} ${x2 - 2},${y - 8}`} className="fig__dot" />
              <T x={mid} y={y - 22} text={`${arcs}?`} cls="qp__small" />
            </g>
          );
        })}
      {cells.map((c, i) => {
        const x = 3 + (i % perRow) * (cw + gap);
        const y = top + 3 + Math.floor(i / perRow) * (ch + 8);
        const ask = c.includes('?');
        return (
          <g key={i}>
            <rect x={x} y={y} width={cw} height={ch} rx={5} className={ask ? 'qp__cell qp__cell--ask' : 'qp__cell qp__cell--box'} />
            <T x={x + cw / 2} y={y + ch / 2} text={c} />
          </g>
        );
      })}
    </Frame>
  );
}

/** Berries to count, in rows of 10 with the fives apart; or a covered plate with its number, and one berry beside it. */
function Berries({ count, plate }: { count: number; plate?: number }) {
  const s = 30;
  const berry = (key: number, x: number, y: number) => (
    <g key={key}>
      <circle cx={x} cy={y + 2} r={11} fill="#c2185b" stroke="#7a0f3a" strokeWidth={1.5} />
      <path d={`M${x} ${y - 8}q6 -7 11 -3q-4 7 -11 3z`} fill="#2e7d32" />
      <circle cx={x - 4} cy={y - 2} r={2.5} fill="#f8bbd0" />
    </g>
  );
  if (plate !== undefined) {
    return (
      <Frame w={190} h={90} label={`A covered plate with ${plate} berries on it, and ${count} more berry beside it`} max={260}>
        <ellipse cx={70} cy={72} rx={62} ry={12} fill="#e5e7eb" stroke="#6b7280" strokeWidth={2} />
        <path d="M20 72Q24 14 70 14Q116 14 120 72Z" fill="#bfdbfe" stroke="#1e3a8a" strokeWidth={2} />
        <text x={70} y={50} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={900} fill="#1e3a8a">{plate}</text>
        {Array.from({ length: count }, (_, i) => berry(i, 162 + i * s, 66))}
      </Frame>
    );
  }
  const n = Math.max(1, Math.round(count));
  const lines = Math.ceil(n / 10);
  const w = Math.min(n, 10) * s + (n > 5 ? 12 : 0) + 8;
  return (
    <Frame w={w} h={lines * s + 8} label={`${n} ${n === 1 ? 'berry' : 'berries'} to count`}>
      {Array.from({ length: n }, (_, i) => berry(i, 4 + s / 2 + (i % 10) * s + (i % 10 >= 5 ? 12 : 0), 4 + s / 2 + Math.floor(i / 10) * s))}
    </Frame>
  );
}

/** You from above in the middle, an arrow the way you face, and the places round you (left/right turn questions). */
function Facing({ points, start }: { points: string[]; start: number }) {
  const W = 300, H = 230, cx = 150, cy = 115;
  const at = (i: number, r: number) => ({ x: cx + Math.sin((i / 4) * 2 * Math.PI) * r, y: cy - Math.cos((i / 4) * 2 * Math.PI) * r * 0.82 });
  const tip = at(start, 52);
  const nx = (tip.x - cx) / 52, ny = (tip.y - cy) / (52 * 0.82);
  return (
    <Frame w={W} h={H} label={`You, seen from above, facing ${points[start]}. Round you: ${points.join(', ')}.`}>
      <circle cx={cx} cy={cy} r={64} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="5 5" />
      <path d={`M${cx} ${cy}L${tip.x} ${tip.y}`} stroke="#2563eb" strokeWidth={6} strokeLinecap="round" />
      <path d={`M${tip.x + nx * 10} ${tip.y + ny * 10}L${tip.x - ny * 9} ${tip.y + nx * 9}L${tip.x + ny * 9} ${tip.y - nx * 9}z`} fill="#2563eb" />
      <text x={cx} y={cy + 2} fontSize={34} textAnchor="middle" dominantBaseline="central">🧒</text>
      {/* Facing south the arrow goes down, so the word sits over the head. */}
      <T x={cx} y={start === 2 ? cy - 34 : cy + 34} text="you" />
      {points.map((pt, i) => {
        const p = at(i, 100);
        return <T key={i} x={p.x} y={p.y + 5} text={pt} cls={i === start ? 'qp__facing-on' : 'qp__word'} />;
      })}
    </Frame>
  );
}

function NumberLine({ p }: { p: Extract<Picture, { kind: 'number-line' }> }) {
  const { from, to, step } = p;
  const marks = p.marks ?? [];
  const words = p.words ?? [];
  const span = to - from || 1;
  const edge = Math.max(26, ...words.map((o) => textW(o.label, 9.5) / 2 + 6), ...marks.map((o) => textW(o.label) / 2 + 6), ...p.labels.map((v) => textW(fmt(v)) / 2 + 6));
  const W = 340;
  const L = W - edge * 2;
  const X = (v: number) => edge + ((v - from) / span) * L;
  const markLv = levelsFor(marks.map((o) => ({ x: X(o.at), w: textW(o.label) + 6 })));
  const topLv = Math.max(-1, ...markLv) + 1;
  const lineY = 22 + Math.max(0, topLv - 1) * 17 + (topLv ? 10 : 0) + (marks.some((o) => o.arrow) ? 18 : 0);
  const labelled = p.labels.length > 0;
  const wordLv = levelsFor(words.map((o) => ({ x: X(o.at), w: textW(o.label, 9.5) + 6 })));
  const wordsTop = lineY + (labelled ? 44 : 24);
  const h = Math.max(wordsTop - 12, lineY + (labelled ? 36 : 14)) + (words.length ? Math.max(...wordLv) * 20 + 24 : 0) + 4;
  const count = Math.min(200, Math.max(0, Math.round(span / (step || 1))));
  const same = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
  const isLabel = (v: number) => p.labels.some((l) => same(l, v));
  const ticks = Array.from({ length: count + 1 }, (_, i) => from + i * (step || 1));
  const extra = [...p.labels, ...words.map((o) => o.at)].filter((v) => !ticks.some((t) => same(t, v)));
  const label = `Number line from ${fmt(from)} to ${fmt(to)}${marks.length ? ` with ${list(marks.map((o) => o.label || fmt(o.at)))} marked` : words.length ? ` labelled ${list(words.map((o) => o.label))}` : ''}`;
  return (
    <Frame w={W} h={h} label={label}>
      <line x1={X(from)} y1={lineY} x2={X(to)} y2={lineY} className="fig__line" />
      {[...ticks, ...extra].map((v, i) => {
        const big = isLabel(v) || words.some((o) => same(o.at, v)) || same(v, from) || same(v, to);
        return <line key={i} x1={X(v)} y1={lineY - (big ? 8 : 5)} x2={X(v)} y2={lineY + (big ? 8 : 5)} className="fig__line qp__tick" />;
      })}
      {p.labels.map((v, i) => (
        <T key={`l${i}`} x={X(v)} y={lineY + 22} text={fmt(v)} />
      ))}
      {marks.map((o, i) => (
        <g key={`m${i}`}>
          {o.arrow ? (
            <path d={`M${X(o.at)} ${lineY - 1} l-8 -13 h5 v-11 h6 v11 h5 z`} className="qp__counter qp__b" />
          ) : (
            <circle cx={X(o.at)} cy={lineY} r={6} className="qp__counter qp__b" />
          )}
          <T x={X(o.at)} y={lineY - (o.arrow ? 34 : 16) - markLv[i] * 17} text={o.label} />
        </g>
      ))}
      {words.map((o, i) => (
        <T key={`w${i}`} x={X(o.at)} y={wordsTop + wordLv[i] * 20} text={o.label} cls="qp__word" />
      ))}
    </Frame>
  );
}

function Hundred({ shaded, quarters }: { shaded: number; quarters?: boolean }) {
  const c = 18;
  const pad = 3;
  const n = Math.max(0, Math.min(100, Math.round(shaded)));
  // Quarters: shade 5 × 5 blocks (top left, top right, bottom left, bottom right) and draw thick lines between them.
  const lit = (i: number) => (quarters ? (Math.floor(i / 50) * 2 + Math.floor((i % 10) / 5)) * 25 < n : i < n);
  // 200px, not 240: with two help cards open the pop-up must still fit a 1024 x 768 screen.
  return (
    <Frame w={c * 10 + pad * 2} h={c * 10 + pad * 2} label={`Hundred square with ${n} squares shaded${quarters ? ', cut into 4 equal parts by thick lines' : ''}`} max={200}>
      {Array.from({ length: 100 }, (_, i) => (
        <rect key={i} x={pad + (i % 10) * c} y={pad + Math.floor(i / 10) * c} width={c} height={c} className={lit(i) ? 'qp__cell qp__cell--a' : 'qp__cell'} />
      ))}
      <rect x={pad} y={pad} width={c * 10} height={c * 10} className="qp__outline" />
      {quarters && (
        <>
          <line x1={pad + c * 5} y1={pad} x2={pad + c * 5} y2={pad + c * 10} className="qp__outline" />
          <line x1={pad} y1={pad + c * 5} x2={pad + c * 10} y2={pad + c * 5} className="qp__outline" />
        </>
      )}
    </Frame>
  );
}

/** PAT hundred frame: a 10 by 10 frame of beads, a `rows` by `cols` block showing at the top left and a cover over the rest. */
function BeadFrame({ rows, cols }: { rows: number; cols: number }) {
  const c = 18;
  const pad = 3;
  const [r, k] = [Math.max(1, Math.min(10, rows)), Math.max(1, Math.min(10, cols))];
  const showing = (i: number) => Math.floor(i / 10) < r && i % 10 < k;
  // The cover is drawn as the frame minus the block: a right strip and a bottom strip.
  const cover = `M${pad + k * c} ${pad}H${pad + 10 * c}V${pad + 10 * c}H${pad}V${pad + r * c}H${pad + k * c}Z`;
  return (
    <Frame w={c * 10 + pad * 2} h={c * 10 + pad * 2} label={`A frame of 100 beads with a ${r} by ${k} block showing and the rest covered`} max={200}>
      {Array.from({ length: 100 }, (_, i) =>
        showing(i) ? <circle key={i} cx={pad + (i % 10) * c + c / 2} cy={pad + Math.floor(i / 10) * c + c / 2} r={7} className="qp__cell qp__cell--a" /> : null,
      )}
      {(r < 10 || k < 10) && <path d={cover} className="qp__cover" />}
      {/* "covered" on the wider strip, if one has room for the word. */}
      {10 - k >= 4 ? (
        <text x={pad + ((k + 10) * c) / 2} y={pad + 5 * c + 5} textAnchor="middle" className="qp__cover-text">covered</text>
      ) : 10 - r >= 2 ? (
        <text x={pad + 5 * c} y={pad + ((r + 10) * c) / 2 + 5} textAnchor="middle" className="qp__cover-text">covered</text>
      ) : null}
      <rect x={pad} y={pad} width={c * 10} height={c * 10} className="qp__outline" />
    </Frame>
  );
}

function Bars({ bars }: { bars: Extract<Picture, { kind: 'bars' }>['bars'] }) {
  const bw = 270;
  const bh = 30;
  const pad = 4;
  let y = pad;
  const rows = bars.map((b) => {
    const top = y + (b.label ? 22 : 0);
    y = top + bh + 12;
    return { b, top };
  });
  return (
    <Frame w={bw + pad * 2} h={y - 12 + pad} label={`Fraction bars: ${list(bars.map((b) => `${b.shaded} of ${b.parts} parts shaded${b.label ? ` (${b.label})` : ''}`))}`}>
      {rows.map(({ b, top }, i) => {
        const parts = Math.max(1, Math.round(b.parts));
        // A bar that only fills part of the length: its parts, then one uncut piece marked '?'.
        const fill = b.fill && b.fill > 0 && b.fill < 1 ? b.fill : 1;
        const pw = (bw * fill) / parts;
        const group = b.group && b.group > 1 ? Math.round(b.group) : 0;
        const start = b.start ?? 0;
        return (
          <g key={i}>
            <T x={pad + bw / 2} y={top - 11} text={b.label ?? ''} />
            {Array.from({ length: parts }, (_, k) => {
              const on = k >= start && k < start + b.shaded;
              const cls = b.redBlue ? `qp__cell qp__cell--${on ? 'red' : 'blue'}` : on ? `qp__cell qp__cell--${b.shade ?? 'a'}` : 'qp__cell';
              const mid = pad + k * pw + pw / 2;
              const r = Math.min(6, pw / 3);
              return (
                <g key={k}>
                  <rect x={pad + k * pw} y={top} width={pw} height={bh} className={cls} />
                  {b.redBlue && (on ? <circle cx={mid} cy={top + bh / 2} r={r} className="qp__dot-red" /> : <rect x={mid - r} y={top + bh / 2 - r} width={2 * r} height={2 * r} className="qp__dot-blue" />)}
                </g>
              );
            })}
            {fill < 1 && (
              <g>
                <rect x={pad + bw * fill} y={top} width={bw * (1 - fill)} height={bh} className="qp__cell" />
                <T x={pad + bw * fill + (bw * (1 - fill)) / 2} y={top + bh / 2 + 5} text="?" />
              </g>
            )}
            {group > 0 && Array.from({ length: Math.floor(b.shaded / group) }, (_, g) => (
              <line key={`g${g}`} x1={pad + (start + (g + 1) * group) * pw} y1={top} x2={pad + (start + (g + 1) * group) * pw} y2={top + bh} className="qp__outline" />
            ))}
            <rect x={pad} y={top} width={bw} height={bh} className="qp__outline" />
          </g>
        );
      })}
    </Frame>
  );
}

/** Loose slices, k to a row, no circles: the pupil makes the full circles (improper fraction to mixed number). */
function LooseSlices({ parts, shaded }: { parts: number; shaded: number }) {
  const k = Math.max(1, Math.round(parts));
  const n = Math.max(1, Math.round(shaded));
  const r = 30;
  const sw = k === 1 ? r * 2 + 6 : Math.min(r * 2, 2 * r * Math.sin(Math.PI / k) + 6);
  const rowH = r + 10;
  const lines = Math.ceil(n / k);
  const w = k * sw + 8;
  const h = lines * rowH + 8;
  return (
    <Frame w={w} h={h} label={`${n} loose slices, each one ${k === 1 ? 'whole circle' : `1 of ${k} equal parts of a circle`}`}>
      {Array.from({ length: n }, (_, i) => {
        const cx = 4 + (i % k) * sw + sw / 2;
        const apexY = 4 + Math.floor(i / k) * rowH + r + 4;
        const d = k === 1 ? '' : wedge(cx, apexY, r, -180 / k, 180 / k);
        return k === 1 ? (
          <g key={i}>
            <circle cx={cx} cy={apexY - r / 2} r={r / 2} className="qp__fill" />
            <circle cx={cx} cy={apexY - r / 2} r={r / 2} className="qp__outline" />
          </g>
        ) : (
          <g key={i}>
            <path d={d} className="qp__fill" />
            <path d={d} className="qp__outline" />
          </g>
        );
      })}
    </Frame>
  );
}

function Wholes({ count, parts, shaded }: { count: number; parts: number; shaded: number }) {
  const n = Math.max(1, Math.round(count));
  const k = Math.max(1, Math.round(parts));
  const r = 34;
  const perRow = Math.min(n, 4);
  const lines = Math.ceil(n / perRow);
  const step = r * 2 + 14;
  const w = perRow * step - 14 + 8;
  const h = lines * step - 14 + 8;
  return (
    <Frame w={w} h={h} label={`${n} ${n === 1 ? 'circle' : 'circles'} each cut into ${k} equal parts, ${Math.round(shaded)} parts shaded`} max={perRow === 1 ? 160 : 320}>
      {Array.from({ length: n }, (_, i) => {
        const cx = 4 + r + (i % perRow) * step;
        const cy = 4 + r + Math.floor(i / perRow) * step;
        const sh = Math.max(0, Math.min(k, Math.round(shaded) - i * k));
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} className="fig__shape" />
            {Array.from({ length: sh }, (_, j) =>
              k === 1 ? <circle key={j} cx={cx} cy={cy} r={r} className="qp__fill" /> : <path key={j} d={wedge(cx, cy, r, (j * 360) / k, ((j + 1) * 360) / k)} className="qp__fill" />,
            )}
            {k > 1 &&
              Array.from({ length: k }, (_, j) => {
                const t = (j * 2 * Math.PI) / k - Math.PI / 2;
                return <line key={j} x1={cx} y1={cy} x2={cx + r * Math.cos(t)} y2={cy + r * Math.sin(t)} className="fig__line qp__thin" />;
              })}
            <circle cx={cx} cy={cy} r={r} className="qp__outline" />
          </g>
        );
      })}
    </Frame>
  );
}

function ArrayPic({ rows, cols, extra = 0, groups, squares }: { rows: number; cols: number; extra?: number; groups?: boolean; squares?: boolean }) {
  const R = Math.max(1, Math.round(rows));
  const C = Math.max(1, Math.round(cols));
  const E = Math.max(0, Math.round(extra));
  const extraRows = Math.ceil(E / C);
  const s = Math.max(12, Math.min(24, 300 / C, 170 / (R + extraRows)));
  const r = s * 0.36;
  const pad = 8;
  const gapY = E ? 12 : 0;
  const w = C * s + pad * 2;
  const h = (R + extraRows) * s + gapY + pad * 2;
  return (
    <Frame w={w} h={h} label={squares ? `A rectangle of ${R} rows of ${C} squares` : `Array of ${R} rows of ${C} dots${E ? `, and ${E} more dots` : ''}`}>
      {squares && Array.from({ length: R * C }, (_, k) => (
        <rect key={`s${k}`} x={pad + (k % C) * s} y={pad + Math.floor(k / C) * s} width={s} height={s} className="qp__cell" />
      ))}
      {!squares && Array.from({ length: R }, (_, i) => (
        <g key={i}>
          {groups && <rect x={pad - 3} y={pad + i * s + 3} width={C * s + 6} height={s - 6} rx={(s - 6) / 2} className="qp__ring" />}
          {Array.from({ length: C }, (_, k) => (
            <circle key={k} cx={pad + k * s + s / 2} cy={pad + i * s + s / 2} r={r} className="qp__counter qp__a" />
          ))}
        </g>
      ))}
      {Array.from({ length: E }, (_, k) => (
        <circle key={`e${k}`} cx={pad + (k % C) * s + s / 2} cy={pad + (R + Math.floor(k / C)) * s + gapY + s / 2} r={r} className="qp__counter qp__b" />
      ))}
    </Frame>
  );
}

/** A standing mirror: the shape on the left, a dashed mirror line, "?" on the right (James, 6 Dec 2026: "Should have a picture"). */
function MirrorPic({ shape, flip }: { shape: string; flip?: boolean }) {
  const w = 260;
  const box = 76;
  const top = flip ? 50 : 14;
  const h = top + box + 30;
  const lx = 22, rx = w - 22 - box, mid = w / 2;
  return (
    <Frame w={w} h={h} label={`${shape} next to a standing mirror; what does it look like in the mirror?`}>
      {flip && (
        <g>
          <defs>
            <marker id="mirror-flip" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
              <path d="M0 0L8 4L0 8z" fill="#2563eb" />
            </marker>
          </defs>
          <path d={`M${lx + box / 2} ${top - 4} Q${mid} ${top - 40} ${rx + box / 2} ${top - 6}`} fill="none" stroke="#2563eb" strokeWidth={2.5} markerEnd="url(#mirror-flip)" />
          <text x={mid} y={top - 32} textAnchor="middle" fontSize={13} fontWeight={800} fill="#2563eb">flip</text>
        </g>
      )}
      <rect x={lx} y={top} width={box} height={box} rx={10} className="qp__holder" />
      <text x={lx + box / 2} y={top + box / 2} fontSize={44} textAnchor="middle" dominantBaseline="central">{shape}</text>
      <rect x={mid - 7} y={top - 8} width={14} height={box + 16} rx={3} fill="#dbeafe" stroke="#60a5fa" />
      <line x1={mid} y1={top - 8} x2={mid} y2={top + box + 8} stroke="#1e3a8a" strokeWidth={2.5} strokeDasharray="7 5" />
      <rect x={rx} y={top} width={box} height={box} rx={10} fill="#fff" stroke="#9aa3ad" strokeWidth={2} strokeDasharray="6 4" />
      <text x={rx + box / 2} y={top + box / 2} fontSize={40} fontWeight={800} fill="#b45309" textAnchor="middle" dominantBaseline="central">?</text>
      <text x={mid} y={h - 3} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1e3a8a">mirror</text>
    </Frame>
  );
}

/** A stack of cubes pulled into its layers: each layer a ringed row of cubes, Layer 1 at the bottom (James, 5 Dec 2026). */
function CubeLayers({ layers, per }: { layers: number; per: number }) {
  const L = Math.max(1, Math.min(8, Math.round(layers)));
  const P = Math.max(1, Math.min(12, Math.round(per)));
  const s = Math.max(18, Math.min(28, 250 / P));
  const d = s * 0.3;
  const pad = 8;
  const gap = 8;
  const rowH = s + d + 10;
  const ringW = P * s + d + 12;
  const w = pad * 2 + ringW + 62;
  const h = pad * 2 + L * rowH + (L - 1) * gap;
  return (
    <Frame w={w} h={h} label={`A stack of ${L} layers of cubes, each layer with ${P} cubes`}>
      {Array.from({ length: L }, (_, i) => {
        const y = pad + i * (rowH + gap);
        const top = y + 5 + d;
        return (
          <g key={i}>
            <rect x={pad} y={y} width={ringW} height={rowH} rx={8} className="qp__holder" />
            {Array.from({ length: P }, (_, k) => {
              const x = pad + 6 + k * s;
              return (
                <g key={k}>
                  <path d={`M${x} ${top}l${d} ${-d}h${s}l${-d} ${d}z`} fill="#93c5fd" stroke="#1e3a8a" strokeWidth={1} />
                  {k === P - 1 && <path d={`M${x + s} ${top}l${d} ${-d}v${s}l${-d} ${d}z`} fill="#2563eb" stroke="#1e3a8a" strokeWidth={1} />}
                  <rect x={x} y={top} width={s} height={s} fill="#3b82f6" stroke="#1e3a8a" strokeWidth={1} />
                </g>
              );
            })}
            <text x={pad + ringW + 8} y={y + rowH / 2} dominantBaseline="central" className="qp__head">{`Layer ${L - i}`}</text>
          </g>
        );
      })}
    </Frame>
  );
}

/** Story groups ("4 tubs with 6 shells in each"): each holder a box with its things in a row (James, 5 Dec 2026). */
function HolderPic({ rows, cols, item, holder }: { rows: number; cols: number; item: string; holder: string }) {
  const R = Math.max(1, Math.round(rows));
  const C = Math.max(1, Math.round(cols));
  const s = Math.max(22, Math.min(34, 290 / C, 230 / R));
  const pad = 8;
  const gap = 8;
  const w = C * s + pad * 2 + 12;
  const h = R * (s + gap + 6) + pad * 2 - gap;
  return (
    <Frame w={w} h={h} label={`${R} ${holder}s, each with ${C} ${item}`}>
      {Array.from({ length: R }, (_, i) => {
        const y = pad + i * (s + gap + 6);
        return (
          <g key={i}>
            <rect x={pad} y={y} width={C * s + 12} height={s + 6} rx={8} className="qp__holder" />
            {Array.from({ length: C }, (_, k) => (
              <text key={k} x={pad + 6 + k * s + s / 2} y={y + 3 + s / 2} fontSize={s * 0.72} textAnchor="middle" dominantBaseline="central">{item}</text>
            ))}
          </g>
        );
      })}
    </Frame>
  );
}

/**
 * A sharing or grouping question before Help me: every thing in one heap, a little untidy so no row gives a group away, and
 * for sharing the empty holders under it, each with "?".
 */
function Heap({ total, item, holders, holder }: { total: number; item?: string; holders: number; holder: string }) {
  const n = Math.max(1, Math.round(total));
  let across = Math.max(3, Math.ceil(Math.sqrt(n * 2.2)));
  // Never full, even lines: 12 as two lines of 6 would show the shares for 2 friends.
  if (n % across === 0) across += 1;
  const lines = Math.ceil(n / across);
  const s = Math.max(18, Math.min(30, 290 / (across + 0.5), 150 / lines));
  const pad = 8;
  const heapW = (across + 0.5) * s;
  const perRow = Math.min(5, holders);
  const hw = 46, hh = 34;
  const holdersW = perRow * (hw + 8) - 8;
  const w = Math.max(heapW, holdersW) + pad * 2;
  const heapH = lines * s + s * 0.3;
  const h = heapH + pad * 2 + Math.ceil(holders / 5) * (hh + 8);
  const things = item ?? 'counters';
  return (
    <Frame w={w} h={h} label={`${n} ${things} in one heap${holders ? `, and ${holders} empty ${holder}${holders === 1 ? '' : holder.endsWith('x') ? 'es' : 's'}` : ''}`}>
      {Array.from({ length: n }, (_, k) => {
        const line = Math.floor(k / across);
        const inLine = Math.min(across, n - line * across);
        // The same small nudges every time, and a short last line sits in the middle.
        const x = (w - inLine * s) / 2 + ((k % across) + 0.5) * s + (line % 2 ? s * 0.25 : -s * 0.2) + ((k * 7) % 5 - 2) * s * 0.03;
        const y = pad + (line + 0.6) * s + ((k * 11) % 7 - 3) * s * 0.045;
        return item ? (
          <text key={k} x={x} y={y} fontSize={s * 0.74} textAnchor="middle" dominantBaseline="central">{item}</text>
        ) : (
          <circle key={k} cx={x} cy={y} r={s * 0.36} className="qp__counter qp__a" />
        );
      })}
      {Array.from({ length: holders }, (_, i) => {
        const row = Math.floor(i / 5);
        const inRow = Math.min(5, holders - row * 5);
        const x = (w - (inRow * (hw + 8) - 8)) / 2 + (i % 5) * (hw + 8);
        const y = pad + heapH + 6 + row * (hh + 8);
        return (
          <g key={`h${i}`}>
            <rect x={x} y={y} width={hw} height={hh} rx={8} className="qp__holder" />
            <T x={x + hw / 2} y={y + hh / 2} text="?" />
          </g>
        );
      })}
    </Frame>
  );
}

function SplitBox({ tens, ones, by }: { tens: number; ones: number; by: number }) {
  const total = 250;
  const sum = Math.max(1, tens + ones);
  const minW = 34; // just room for the ones label; the rest is in proportion (20 is drawn about 7 times as wide as 3)
  const tw = Math.min(total - minW, Math.max(minW, (tens / sum) * total));
  const ow = total - tw;
  const x0 = 40;
  const y0 = 30;
  // Height in proportion to the side too, within reason: 4 × 23 is a long, low box.
  const bh = Math.round(Math.min(110, Math.max(40, (total * by) / sum)));
  return (
    <Frame w={x0 + total + 8} h={y0 + bh + 6} label={`Area box split into ${tens} and ${ones} across, ${by} down`}>
      <rect x={x0} y={y0} width={tw} height={bh} className="qp__cell qp__cell--a" />
      <rect x={x0 + tw} y={y0} width={ow} height={bh} className="qp__cell qp__cell--b" />
      <rect x={x0} y={y0} width={total} height={bh} className="qp__outline" />
      <T x={x0 + tw / 2} y={y0 - 14} text={String(tens)} />
      <T x={x0 + tw + ow / 2} y={y0 - 14} text={String(ones)} />
      <T x={x0 - 10} y={y0 + bh / 2} text={String(by)} anchor="end" />
    </Frame>
  );
}

function Place({ headings, digits }: { headings: string[]; digits: string[] }) {
  const lines = headings.map((h) => h.split(/ (?=[a-z])/)); // "10 000s" stays on one line; "ten thousands" may wrap
  const longest = Math.max(1, ...lines.flat().map((x) => x.length));
  // A chart with decimals sizes each column to its own heading ('1s' is narrow, 'thousandths' wide), so it stays readable.
  const point = headings.indexOf('tenths');
  const cws = headings.map((_, i) => Math.max(40, (point >= 0 ? Math.max(...lines[i].map((x) => x.length)) : longest) * 8.2 + 8));
  const xs = cws.map((_, i) => 3 + cws.slice(0, i).reduce((a, b) => a + b, 0));
  const hh = Math.max(...lines.map((l) => l.length), 1) * 17 + 10;
  const dh = 44;
  const w = cws.reduce((a, b) => a + b, 0) + 6;
  return (
    <Frame max={360} w={w} h={hh + dh + 6} label={`Place value chart with columns ${list(headings)}${digits.some(Boolean) ? ` and digits ${digits.map((d) => d || 'blank').join(', ')}` : ''}`}>
      {headings.map((_, i) => {
        const x = xs[i];
        const cw = cws[i];
        return (
          <g key={i}>
            <rect x={x} y={3} width={cw} height={hh} className="qp__cell qp__cell--head" />
            <rect x={x} y={3 + hh} width={cw} height={dh} className="qp__cell qp__cell--box" />
            {lines[i].map((word, j) => (
              <T key={j} x={x + cw / 2} y={3 + hh / 2 + (j - (lines[i].length - 1) / 2) * 17} text={word} cls="qp__head" />
            ))}
            <T x={x + cw / 2} y={3 + hh + dh / 2} text={digits[i] ?? ''} cls="qp__big" />
          </g>
        );
      })}
      {/* The decimal point, between the 1s and the tenths. */}
      {point > 0 && <circle cx={xs[point]} cy={3 + hh + dh - 9} r={4} className="fig__dot" />}
    </Frame>
  );
}

function Thermometer({ from, to, start }: { from: number; to: number; start: number }) {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const range = hi - lo || 1;
  // A small mark for every 1° when there is room (up to 30°, as the help card says), else every 5°; numbers every 2, 5 or 10.
  const minor = range <= 30 ? 1 : 5;
  const step = [2, 5, 10, 20, 25, 50, 100].find((s) => range / s <= 6 && s % minor === 0) ?? range;
  const top = 14;
  const bottom = 134;
  const Y = (v: number) => bottom - ((Math.max(lo, Math.min(hi, v)) - lo) / range) * (bottom - top);
  const tx = 100;
  const tw = 18;
  const marks: number[] = [];
  for (let v = Math.ceil(lo / minor) * minor; v <= hi + 1e-9; v += minor) marks.push(v);
  const labelled = (v: number) => Math.abs(v % step) < 1e-9;
  return (
    <Frame w={230} h={172} label={`Thermometer from ${fmt(from)} to ${fmt(to)} degrees with ${fmt(start)} marked`} max={230}>
      <rect x={tx} y={top - 6} width={tw} height={bottom - top + 12} rx={tw / 2} className="fig__shape" />
      <circle cx={tx + tw / 2} cy={bottom + 22} r={17} className="fig__shape" />
      <rect x={tx + 4} y={Y(start)} width={tw - 8} height={bottom + 20 - Y(start)} className="qp__counter qp__b" />
      <circle cx={tx + tw / 2} cy={bottom + 22} r={13} className="qp__counter qp__b" />
      {marks.map((v) => (
        <g key={v}>
          <line x1={tx + tw} y1={Y(v)} x2={tx + tw + (labelled(v) ? 9 : 5)} y2={Y(v)} className={labelled(v) ? 'fig__line' : 'fig__line qp__thin'} />
          {labelled(v) && <T x={tx + tw + 15} y={Y(v)} text={fmt(v)} anchor="start" cls="qp__small" />}
        </g>
      ))}
      <Arrow x1={tx - 44} y1={Y(start)} x2={tx - 4} y2={Y(start)} />
      <T x={tx - 50} y={Y(start)} text={`${fmt(start)}°`} anchor="end" />
    </Frame>
  );
}

function Clocks({ start, end }: { start: { hour: number; minute: number; label: string }; end: { hour: number; minute: number; label: string } | null }) {
  const r = 58;
  return (
    <Frame w={300} h={r * 2 + 40} label={`Two clocks: ${start.label}${end ? ` and ${end.label}` : ' and a blank clock with a question mark'}`}>
      <Face cx={75} cy={r + 4} r={r} time={start} />
      <Arrow x1={140} y1={r + 4} x2={162} y2={r + 4} />
      <Face cx={227} cy={r + 4} r={r} time={end} />
      <T x={75} y={r * 2 + 24} text={start.label} />
      <T x={227} y={r * 2 + 24} text={end ? end.label : ''} />
    </Frame>
  );
}

function Clock24({ time }: { time?: { hour: number; minute: number } }) {
  const c = 100;
  const pt = (n: number, len: number) => {
    const t = (n / 12) * 2 * Math.PI - Math.PI / 2;
    return { x: c + len * Math.cos(t), y: c + len * Math.sin(t) };
  };
  const turns = (t: number, len: number) => pt(t * 12, len);
  return (
    <Frame w={200} h={200} label={`Clock face with the hours 1 to 12, and 13 to 24 in a ring around it${time ? `, showing ${time.hour}:${String(time.minute).padStart(2, '0')}` : ''}`} max={250}>
      <circle cx={c} cy={c} r={97} className="fig__shape" />
      <circle cx={c} cy={c} r={66} className="fig__shape qp__inner" />
      {Array.from({ length: 12 }, (_, i) => {
        const inner = pt(i + 1, 51);
        const outer = pt(i + 1, 81.5);
        return (
          <g key={i}>
            <text x={inner.x} y={inner.y} textAnchor="middle" dominantBaseline="central" className="fig__num qp__num-in">
              {i + 1}
            </text>
            <text x={outer.x} y={outer.y} textAnchor="middle" dominantBaseline="central" className="fig__num qp__num-out">
              {i + 13}
            </text>
          </g>
        );
      })}
      {time && <Hands pt={turns} cx={c} cy={c} time={time} short={26} long={40} />}
      <circle cx={c} cy={c} r={3.5} className="fig__dot" />
    </Frame>
  );
}

const SQ = 11; // a unit square
const SQ_GAP = 2;
const BOX_H = 24;
const BOX_GAP = 4;

/** What sits on one pan, worked out once so the pan knows its size. */
function panLayout(b: BalanceSide | undefined, fallback: string) {
  if (!b) return { w: Math.max(88, textW(fallback, 9) + 22), h: 30, boxes: [] as { x: number; y: number; w: number; label: string }[], squares: [] as { x: number; y: number; gone: boolean }[], block: null as { w: number; label: string } | null, text: fallback, boxW: 0, sqW: 0 };
  const boxes: { x: number; y: number; w: number; label: string }[] = [];
  const squares: { x: number; y: number; gone: boolean }[] = [];
  let block: { w: number; label: string } | null = null;
  let w = 0;
  let boxW = 0;
  let sqW = 0;
  let boxRows = 0;
  if (b.letter) {
    const n = b.letters ?? 1;
    const bw = Math.max(28, textW(b.letter, 9) + 14);
    const cols = n <= 4 ? n : Math.ceil(n / Math.ceil(n / 4));
    boxRows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) boxes.push({ x: (i % cols) * (bw + BOX_GAP), y: Math.floor(i / cols) * (BOX_H + BOX_GAP), w: bw, label: b.letter });
    boxW = cols * bw + (cols - 1) * BOX_GAP;
    w = boxW;
  }
  const loose = (b.units ?? 0) + (b.gone ?? 0);
  const perRow = 10;
  const unitRows = Math.ceil(loose / perRow);
  const boxH = boxRows * (BOX_H + BOX_GAP);
  for (let i = 0; i < loose; i++) squares.push({ x: (i % perRow) * (SQ + SQ_GAP), y: boxH + Math.floor(i / perRow) * (SQ + SQ_GAP), gone: i >= (b.units ?? 0) });
  if (loose) {
    sqW = Math.min(loose, perRow) * (SQ + SQ_GAP) - SQ_GAP;
    w = Math.max(w, sqW);
  }
  let h = boxH + unitRows * (SQ + SQ_GAP);
  if (b.block) {
    block = { w: Math.max(56, textW(b.block, 9) + 20), label: b.block };
    w = Math.max(w, block.w);
    h = Math.max(h, 32);
  }
  return { w: Math.max(88, w + 20), h: Math.max(h, 30), boxes, squares, block, text: '', boxW, sqW };
}

function Balance({ left, right, leftBlocks, rightBlocks }: { left: string; right: string; leftBlocks?: BalanceSide; rightBlocks?: BalanceSide }) {
  const L = panLayout(leftBlocks, left);
  const R = panLayout(rightBlocks, right);
  const lw = L.w;
  const rw = R.w;
  const gap = 24;
  const w = lw + rw + gap + 16;
  const lc = 8 + lw / 2;
  const rc = w - 8 - rw / 2;
  const mid = w / 2;
  const beamY = 32;
  const hang = Math.max(L.h, R.h) + 10;
  const topY = beamY + 20;
  const panY = topY + hang;
  const pan = (cx: number, pw: number, lay: ReturnType<typeof panLayout>) => {
    const bx = cx - lay.boxW / 2;
    const sx = cx - lay.sqW / 2;
    const top = panY - 6 - lay.h;
    return (
      <g>
        <line x1={cx} y1={beamY} x2={cx - pw / 2} y2={topY} className="fig__line qp__thin" />
        <line x1={cx} y1={beamY} x2={cx + pw / 2} y2={topY} className="fig__line qp__thin" />
        <line x1={cx - pw / 2} y1={topY} x2={cx - pw / 2} y2={panY} className="fig__line qp__thin" />
        <line x1={cx + pw / 2} y1={topY} x2={cx + pw / 2} y2={panY} className="fig__line qp__thin" />
        <path d={`M ${cx - pw / 2} ${panY} L ${cx + pw / 2} ${panY} L ${cx + pw / 2 - 10} ${panY + 12} L ${cx - pw / 2 + 10} ${panY + 12} Z`} className="qp__counter qp__a" />
        {lay.text && <T x={cx} y={panY - 14} text={lay.text} />}
        {lay.boxes.map((b, i) => (
          <g key={`b${i}`}>
            <rect x={bx + b.x} y={top + b.y} width={b.w} height={BOX_H} rx={4} className="qp__cell qp__cell--a" />
            <T x={bx + b.x + b.w / 2} y={top + b.y + BOX_H / 2} text={b.label} />
          </g>
        ))}
        {lay.squares.map((s, i) => (
          <rect key={`s${i}`} x={sx + s.x} y={top + s.y} width={SQ} height={SQ} className={s.gone ? 'qp__ring' : 'qp__counter qp__b'} />
        ))}
        {lay.block && (
          <g>
            <rect x={cx - lay.block.w / 2} y={panY - 6 - 28} width={lay.block.w} height={28} rx={4} className="qp__cell qp__cell--b" />
            <T x={cx} y={panY - 6 - 14} text={lay.block.label} />
          </g>
        )}
      </g>
    );
  };
  return (
    <Frame w={w} h={panY + 40} label={`Balance with ${left} on one side and ${right} on the other`}>
      <line x1={lc} y1={beamY} x2={rc} y2={beamY} className="fig__line qp__beam" />
      <line x1={mid} y1={beamY} x2={mid} y2={panY + 22} className="fig__line qp__beam" />
      <path d={`M ${mid - 26} ${panY + 30} L ${mid - 14} ${panY + 22} L ${mid + 14} ${panY + 22} L ${mid + 26} ${panY + 30} Z`} className="fig__shape" />
      <circle cx={mid} cy={beamY} r={5} className="fig__dot" />
      {pan(lc, lw, L)}
      {pan(rc, rw, R)}
    </Frame>
  );
}

const STRIP_HEADS = ['1s', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths', 'hundred-thousandths', 'millionths'];

/** 10 with a negative power: a 1 in the ones, the point, and a "÷ 10" step for each place. The 1 is never drawn in the last column. */
function PlaceStrip({ places }: { places: number }) {
  const heads = STRIP_HEADS.slice(0, places + 1);
  const cws = heads.map((h, i) => (i === 0 ? 40 : Math.max(50, Math.ceil(h.length * 7.2) + 16)));
  const xs = cws.map((_, i) => 3 + cws.slice(0, i).reduce((a, b) => a + b, 0));
  const w = cws.reduce((a, b) => a + b, 0) + 6;
  const hh = 26;
  const dh = 40;
  const ay = 3 + hh + dh + 16;
  return (
    <Frame max={360} w={w} h={ay + 28} label={`Place value strip with the 1 in the ones column, and ${places} steps of divide by 10 to the right`}>
      {heads.map((h, i) => (
        <g key={i}>
          <rect x={xs[i]} y={3} width={cws[i]} height={hh} className="qp__cell qp__cell--head" />
          <rect x={xs[i]} y={3 + hh} width={cws[i]} height={dh} className="qp__cell qp__cell--box" />
          <T x={xs[i] + cws[i] / 2} y={3 + hh / 2} text={h} cls="qp__small" />
          {i === 0 && <T x={xs[i] + cws[i] / 2} y={3 + hh + dh / 2} text="1" cls="qp__big" />}
        </g>
      ))}
      <circle cx={xs[1]} cy={3 + hh + dh - 9} r={4} className="fig__dot" />
      {heads.slice(1).map((_, i) => {
        const x1 = xs[i] + cws[i] / 2 + 6;
        const x2 = xs[i + 1] + cws[i + 1] / 2 - 6;
        return (
          <g key={i}>
            <Arrow x1={x1} y1={ay} x2={x2} y2={ay} />
            <T x={(x1 + x2) / 2} y={ay + 14} text="÷ 10" cls="qp__small" />
          </g>
        );
      })}
    </Frame>
  );
}

function Towers({ values, mark }: { values: number[]; mark?: 'range' }) {
  // Range: only the tallest and the shortest stand out; otherwise one plain colour.
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  const lit = (v: number) => mark === 'range' && (v === hi || v === lo);
  const bw = 38;
  const gap = 14;
  const max = Math.max(1, ...values.map((v) => Math.abs(v)));
  const ph = 110;
  const w = values.length * (bw + gap) - gap + 16;
  const base = 28 + ph;
  return (
    <Frame w={Math.max(w, 80)} h={base + 8} label={`Towers of height ${list(values)}${mark === 'range' ? `, the tallest and shortest picked out` : ''}`}>
      {values.map((v, i) => {
        const hgt = Math.max(6, (Math.abs(v) / max) * ph);
        const x = 8 + i * (bw + gap);
        return (
          <g key={i}>
            <rect x={x} y={base - hgt} width={bw} height={hgt} rx={3} className={`qp__counter ${lit(v) ? 'qp__b' : 'qp__a'}`} />
            <T x={x + bw / 2} y={base - hgt - 12} text={fmt(v)} />
          </g>
        );
      })}
      <line x1={2} y1={base} x2={Math.max(w, 80) - 2} y2={base} className="fig__line" />
    </Frame>
  );
}

function UnitLadder({ units, links, highlight, direction }: { units: string[]; links: string[]; highlight: string[]; direction?: 'up' | 'down' }) {
  const up = direction === 'up';
  const bw = Math.max(76, ...units.map((u) => textW(u, 10) + 24));
  const bh = 28;
  const gap = 26;
  const lw = Math.max(0, ...links.map((l) => textW(l, 9)));
  const x0 = 6;
  const w = x0 * 2 + bw + 18 + lw;
  const h = units.length * bh + (units.length - 1) * gap + 8;
  return (
    <Frame w={w} h={h} label={`Unit ladder from ${list(units)}, with ${list(highlight)} picked out`} max={260}>
      {units.map((u, i) => {
        const y = 4 + i * (bh + gap);
        const on = highlight.includes(u);
        return (
          <g key={i}>
            <rect x={x0} y={y} width={bw} height={bh} rx={7} className={on ? 'qp__cell qp__cell--b qp__on' : 'qp__cell qp__cell--box'} />
            <T x={x0 + bw / 2} y={y + bh / 2} text={u} />
            {i < units.length - 1 && (
              <>
                {up ? <Arrow x1={x0 + bw / 2} y1={y + bh + gap - 2} x2={x0 + bw / 2} y2={y + bh + 2} /> : <Arrow x1={x0 + bw / 2} y1={y + bh + 2} x2={x0 + bw / 2} y2={y + bh + gap - 2} />}
                <T x={x0 + bw / 2 + 14} y={y + bh + gap / 2} text={links[i] ?? ''} anchor="start" cls="qp__small" />
              </>
            )}
          </g>
        );
      })}
    </Frame>
  );
}

/** Coin sizes in mm (the real ones, so 50c shows bigger than $1) and the colours a drawn coin falls back to. */
const COIN_MM: Partial<Record<Cash, number>> = { '10c': 20.5, '20c': 21.75, '50c': 24.75, '$1': 23, '$2': 26.5 };
const NOTE_W: Partial<Record<Cash, number>> = { '$5': 100, '$10': 103, '$20': 106, '$50': 109, '$100': 112 };
const CASH_COLOUR: Record<Cash, string> = {
  '10c': '#c27a4a', '20c': '#cfd6dd', '50c': '#cfd6dd', '$1': '#e6b93c', '$2': '#e6b93c',
  '$5': '#f59e5b', '$10': '#5b9bf5', '$20': '#4fbf74', '$50': '#a77bd8', '$100': '#e2565c',
};
const cashWords = (c: Cash) => (c.endsWith('c') ? `${parseInt(c, 10)} cent coin` : COIN_MM[c] ? `${c.slice(1)} dollar coin` : `${c.slice(1)} dollar note`);

type Placed = { item: MoneyItem; w: number; h: number };

function moneySize(item: MoneyItem): { w: number; h: number } {
  if ('cash' in item) {
    const mm = COIN_MM[item.cash];
    // Real sizes, and small: the Reserve Bank asks for currency pictures under 75% of real size (a $2 coin shows ~65%).
    if (mm) return { w: mm * 2, h: mm * 2 };
    const w = NOTE_W[item.cash] ?? 124;
    return { w, h: Math.round(w * 0.49) };
  }
  if ('tag' in item) return { w: textW(item.tag, 9.5) + 30, h: 34 };
  if ('ask' in item) return { w: 34, h: 34 };
  if ('gap' in item) return { w: 14, h: 0 };
  return { w: 24, h: 24 };
}

/**
 * A coin. With a real picture (src/maths/money) it is drawn whole and unchanged, nothing written over it (the Reserve
 * Bank's rules for currency images); without one, a plain coin in its colour with the value on it.
 */
function Coin({ x, y, d, cash }: { x: number; y: number; d: number; cash: Cash }) {
  const art = moneyArt(cash);
  const r = d / 2;
  if (art) return <image href={art} x={x} y={y} width={d} height={d} preserveAspectRatio="xMidYMid meet" className="qp__cash" />;
  return (
    <g className="qp__cash">
      <circle cx={x + r} cy={y + r} r={r} fill={CASH_COLOUR[cash]} className="qp__coin" />
      <circle cx={x + r} cy={y + r} r={r * 0.82} fill="none" className="qp__coin-rim" />
      <text x={x + r} y={y + r} textAnchor="middle" dominantBaseline="central" className="qp__cash-label" style={{ fontSize: `${Math.round(d * (cash.length > 2 ? 0.3 : 0.36))}px` }}>
        {cash}
      </text>
    </g>
  );
}

/** A note: the real picture whole and unchanged, or a plain note in its colour with the value. */
function Note({ x, y, w, h, cash }: { x: number; y: number; w: number; h: number; cash: Cash }) {
  const art = moneyArt(cash);
  if (art) return <image href={art} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" className="qp__cash" />;
  const cr = h * 0.36;
  return (
    <g className="qp__cash">
      <rect x={x} y={y} width={w} height={h} rx={5} fill={CASH_COLOUR[cash]} />
      <rect x={x} y={y} width={w} height={h} rx={5} className="qp__note-edge" />
      <circle cx={x + w * 0.22} cy={y + h / 2} r={cr} className="qp__note-spot" />
      <text x={x + w * 0.22} y={y + h / 2} textAnchor="middle" dominantBaseline="central" className="qp__cash-label" style={{ fontSize: `${Math.round(cr * (cash.length > 3 ? 0.85 : 1))}px` }}>
        {cash}
      </text>
    </g>
  );
}

/** New Zealand coins and notes in a row (wrapping onto more rows when long), with signs, a '?' and price tags. */
function Money({ items }: { items: MoneyItem[] }) {
  const maxRow = 400;
  const gap = 6;
  // Chunks: a sign (or gap) with the coins and notes after it, so a row never splits one amount.
  const chunks: Placed[][] = [];
  for (const item of items) {
    const placed = { item, ...moneySize(item) };
    const plain = !items.some((i) => 'op' in i || 'gap' in i);
    if (!chunks.length || plain || (('op' in item || 'gap' in item) && 'cash' in chunks[chunks.length - 1][chunks[chunks.length - 1].length - 1].item)) chunks.push([]);
    chunks[chunks.length - 1].push(placed);
  }
  const rows: Placed[][] = [[]];
  let used = 0;
  // A plain row of coins or notes (the choices) that doesn't fit splits evenly: 4 notes as 2 and 2, not 3 and 1.
  const allW = chunks.reduce((a, c) => a + c.reduce((b, p) => b + p.w + gap, 0), 0);
  const perRow = !items.some((i) => 'op' in i || 'gap' in i) && allW > maxRow ? Math.ceil(chunks.length / Math.ceil(allW / maxRow)) : Infinity;
  for (const chunk of chunks) {
    if (rows[rows.length - 1].length >= perRow) {
      rows.push([]);
      used = 0;
    }
    const cw = chunk.reduce((a, p) => a + p.w + gap, 0);
    if (used > 0 && used + cw > maxRow) {
      rows.push([]);
      used = 0;
    }
    for (const p of chunk) if (!(used === 0 && 'gap' in p.item)) rows[rows.length - 1].push(p);
    used += cw;
  }
  const rowW = rows.map((r) => r.reduce((a, p) => a + p.w, 0) + gap * (r.length - 1));
  const rowH = rows.map((r) => Math.max(...r.map((p) => p.h)));
  const w = Math.max(...rowW) + 8;
  const real = items.some((i) => 'cash' in i && moneyArt(i.cash));
  const credit = real ? 14 : 0;
  const h = rowH.reduce((a, b) => a + b, 0) + 10 * (rows.length - 1) + 8 + credit;
  const said = items.flatMap((i) => ('cash' in i ? [cashWords(i.cash)] : 'tag' in i ? [`a price tag of ${i.tag}`] : 'ask' in i ? ['how many'] : 'op' in i ? [i.op] : []));
  let y = 4;
  return (
    <Frame w={w} h={h} label={`Money: ${said.join(' ')}`} max={Math.min(360, Math.round(w * 1.25))}>
      {rows.map((row, ri) => {
        let x = (w - rowW[ri]) / 2;
        const mid = y + rowH[ri] / 2;
        const out = row.map(({ item, w: iw, h: ih }, i) => {
          const at = x;
          x += iw + gap;
          const top = mid - ih / 2;
          if ('cash' in item) return COIN_MM[item.cash] ? <Coin key={i} x={at} y={top} d={iw} cash={item.cash} /> : <Note key={i} x={at} y={top} w={iw} h={ih} cash={item.cash} />;
          if ('tag' in item) {
            return (
              <g key={i}>
                <path d={`M${at} ${mid} L${at + 12} ${top} H${at + iw} V${top + ih} H${at + 12} Z`} className="qp__tag" />
                <circle cx={at + 10} cy={mid} r={3} className="qp__tag-hole" />
                <T x={at + 16 + (iw - 16) / 2} y={mid} text={item.tag} cls="qp__tag-text" />
              </g>
            );
          }
          if ('ask' in item) {
            return (
              <g key={i}>
                <rect x={at} y={top} width={iw} height={ih} rx={8} className="qp__cell qp__cell--ask" />
                <T x={at + iw / 2} y={mid} text={item.ask} />
              </g>
            );
          }
          if ('op' in item) return <T key={i} x={at + iw / 2} y={mid} text={item.op} cls="qp__big" />;
          return null;
        });
        y += rowH[ri] + 10;
        return <g key={ri}>{out}</g>;
      })}
      {real && (
        <text x={w / 2} y={h - 5} textAnchor="middle" className="qp__credit">
          Images: Reserve Bank of New Zealand
        </text>
      )}
    </Frame>
  );
}

/** A painted everyday thing ("A ball is shaped like a ?"). Nothing is written on it, so the solid's name never shows. */
function ThingPic({ thing, label }: { thing: Thing; label: string }) {
  const art = thingArt(thing);
  if (!art) return null;
  return (
    <Frame w={160} h={160} label={label} max={180}>
      <clipPath id={`qp-thing-${thing}`}>
        <rect x={0} y={0} width={160} height={160} rx={16} />
      </clipPath>
      {/* Painted on white, shown as a white card so it sits well on a dark page too. */}
      <image href={art} x={0} y={0} width={160} height={160} preserveAspectRatio="xMidYMid meet" clipPath={`url(#qp-thing-${thing})`} />
    </Frame>
  );
}

export function QuestionPicture({ picture }: { picture: Picture }) {
  switch (picture.kind) {
    case 'berries':
      return <Berries count={picture.count} plate={picture.plate} />;
    case 'frames':
      return <Frames size={picture.size} counts={picture.counts} frames={picture.frames} upTo={picture.upTo} />;
    case 'dot-rows':
      return <DotRows rows={picture.rows} fives={picture.fives} />;
    case 'track':
      return <Track cells={picture.cells} arcs={picture.arcs} />;
    case 'facing':
      return <Facing points={picture.points} start={picture.start} />;
    case 'jumps':
      return <JumpsLine points={picture.points} jumps={picture.jumps} />;
    case 'mirror':
      return <MirrorPic shape={picture.shape} flip={picture.flip} />;
    case 'cube-layers':
      return <CubeLayers layers={picture.layers} per={picture.per} />;
    case 'number-line':
      return <NumberLine p={picture} />;
    case 'hundred':
      return <Hundred shaded={picture.shaded} quarters={picture.quarters} />;
    case 'bead-frame':
      return <BeadFrame rows={picture.rows} cols={picture.cols} />;
    case 'bars':
      return <Bars bars={picture.bars} />;
    case 'wholes':
      return picture.packed === false ? <LooseSlices parts={picture.parts} shaded={picture.shaded} /> : <Wholes count={picture.count} parts={picture.parts} shaded={picture.shaded} />;
    case 'array':
      if (picture.heap) return <Heap total={picture.rows * picture.cols} item={picture.item} holders={picture.heap === 'share' ? picture.rows : 0} holder={picture.holder ?? 'group'} />;
      return picture.item ? <HolderPic rows={picture.rows} cols={picture.cols} item={picture.item} holder={picture.holder ?? 'group'} /> : <ArrayPic rows={picture.rows} cols={picture.cols} extra={picture.extra} groups={picture.groups} squares={picture.squares} />;
    case 'split-box':
      return <SplitBox tens={picture.tens} ones={picture.ones} by={picture.by} />;
    case 'place':
      return <Place headings={picture.headings} digits={picture.digits} />;
    case 'thermometer':
      return <Thermometer from={picture.from} to={picture.to} start={picture.start} />;
    case 'clocks':
      return <Clocks start={picture.start} end={picture.end} />;
    case 'clock-24':
      return <Clock24 time={picture.time} />;
    case 'balance':
      return <Balance left={picture.left} right={picture.right} leftBlocks={picture.leftBlocks} rightBlocks={picture.rightBlocks} />
    case 'place-strip':
      return <PlaceStrip places={picture.places} />;;
    case 'towers':
      return <Towers values={picture.values} mark={picture.mark} />;
    case 'unit-ladder':
      return <UnitLadder units={picture.units} links={picture.links} highlight={picture.highlight} direction={picture.direction} />;
    case 'money':
      return <Money items={picture.items} />;
    case 'thing':
      return <ThingPic thing={picture.thing} label={picture.label} />;
    case 'figure':
      return <Figure figure={picture.figure} />;
    default: {
      const never: never = picture;
      void never;
      return null;
    }
  }
}
