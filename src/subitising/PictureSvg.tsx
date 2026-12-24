import { BOX, DOT_R, FINGERTIPS, type Die, type Dot, type Frame, type Hand, type Picture } from '../../shared/subitising/patterns';

/** How to draw a picture: plain, with the natural groups outlined and coloured (help), or as a right answer (a green edge). */
export type PictureMode = 'plain' | 'help' | 'right';

interface Props {
  picture: Picture;
  mode?: PictureMode;
  /** Draw ghost counters in the empty squares of a frame (Missing Spots, after the answer). */
  ghosts?: boolean;
  /** Tint the empty squares of a frame pale yellow so the spaces stand out (Missing Spots pictures). */
  tintEmpty?: boolean;
  /** The words a screen reader says. Never the number while the answer is still being worked out. */
  label: string;
}

const COLOURS = ['#2f6fb5', '#e0891a'] as const;
const INK = '#1f2a37';
/** Empty squares in a Missing Spots picture: clearly different from the white filled squares. */
const GAP_TINT = '#fff3c4';
const HELP_LOOP = '#6d7d93';

/** A rounded box round every dot of one group. */
function groupBoxes(dots: readonly Dot[], pad: number) {
  const groups = new Map<number, Dot[]>();
  for (const d of dots) groups.set(d.group, [...(groups.get(d.group) ?? []), d]);
  return [...groups.entries()].map(([group, list]) => {
    const xs = list.map((d) => d.x);
    const ys = list.map((d) => d.y);
    return { group, x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + 2 * pad, h: Math.max(...ys) - Math.min(...ys) + 2 * pad };
  });
}

function DieSvg({ die }: { die: Die }) {
  return (
    <rect
      x={die.x - die.size / 2}
      y={die.y - die.size / 2}
      width={die.size}
      height={die.size}
      rx="12"
      fill="#fff"
      stroke={INK}
      strokeWidth="3"
      transform={`rotate(${die.turn} ${die.x} ${die.y})`}
    />
  );
}

/** The squares of a frame with no counter in them. */
function emptySquares(frame: Frame, dots: readonly Dot[]) {
  const taken = new Set(dots.map((d) => `${Math.round(d.x)},${Math.round(d.y)}`));
  return Array.from({ length: frame.rows * frame.cols }, (_, i) => ({
    i,
    x: frame.x + ((i % frame.cols) + 0.5) * frame.cell,
    y: frame.y + (Math.floor(i / frame.cols) + 0.5) * frame.cell,
  })).filter((c) => !taken.has(`${Math.round(c.x)},${Math.round(c.y)}`));
}

function FrameSvg({ frame, tinted }: { frame: Frame; tinted: ReadonlySet<number> }) {
  return (
    <g stroke={INK} strokeWidth={frame.cell < 30 ? 2.2 : 3} fill="#fff">
      {Array.from({ length: frame.rows * frame.cols }, (_, i) => (
        <rect key={i} fill={tinted.has(i) ? GAP_TINT : undefined} x={frame.x + (i % frame.cols) * frame.cell} y={frame.y + Math.floor(i / frame.cols) * frame.cell} width={frame.cell} height={frame.cell} />
      ))}
    </g>
  );
}

const GLOVE = '#5fb36a';
const GLOVE_EDGE = '#256b36';
/** Where each finger leaves the palm, thumb to little finger (a right hand). */
const KNUCKLES: ReadonlyArray<readonly [number, number]> = [[-19, -28], [-18, -48], [-5, -52], [8, -50], [19, -44]];

/** A gardening glove with some fingers up. A folded finger is a small bump at the top of the palm. */
function HandSvg({ hand }: { hand: Hand }) {
  const line = (i: number, width: number, colour: string) => {
    const [kx, ky] = KNUCKLES[i];
    const [tx, ty] = FINGERTIPS[i];
    const up = hand.fingers[i];
    const [ex, ey] = up ? [tx, ty] : i === 0 ? [kx - 3, ky - 4] : [kx, ky - 7];
    return <path key={`${i}${colour}`} d={`M${kx} ${ky} L${ex} ${ey}`} stroke={colour} strokeWidth={width} strokeLinecap="round" />;
  };
  return (
    <g transform={`translate(${hand.x} ${hand.y})${hand.left ? ' scale(-1 1)' : ''}`}>
      {[0, 1, 2, 3, 4].map((i) => line(i, 16.5, GLOVE_EDGE))}
      <rect x="-27" y="-56" width="54" height="54" rx="17" fill={GLOVE} stroke={GLOVE_EDGE} strokeWidth="2.5" />
      {[0, 1, 2, 3, 4].map((i) => line(i, 12, GLOVE))}
      <rect x="-23" y="-9" width="46" height="13" rx="5" fill="#f4c542" stroke="#8a6410" strokeWidth="2.2" />
    </g>
  );
}

export function PictureSvg({ picture, mode = 'plain', ghosts = false, tintEmpty = false, label }: Props) {
  const { dots, frame, frame2, die, die2, strings, plates, cards, hands } = picture;
  const r = picture.r ?? DOT_R;
  // Pictures in two colours keep them in the help view when the colours are the groups; the rest are coloured by group.
  const colourOf = (d: Dot) => COLOURS[mode === 'help' && !picture.twoColour ? d.group % 2 : d.color];
  const frames = [frame, frame2].filter((f): f is Frame => !!f);
  const empty = ghosts || tintEmpty ? frames.map((f) => emptySquares(f, dots)) : frames.map(() => []);
  const tint = empty.map((list) => new Set(tintEmpty ? list.map((c) => c.i) : []));
  return (
    <svg className={`sb-picture sb-picture-${mode}`} viewBox={`0 0 ${BOX.width} ${BOX.height}`} role="img" aria-label={label}>
      <rect x="1" y="1" width={BOX.width - 2} height={BOX.height - 2} rx="14" className="sb-picture-edge" />
      {cards?.map((c) => <rect key={c.x} x={c.x} y={c.y} width={c.w} height={c.h} rx="12" fill="#fff" stroke="#b9c6d6" strokeWidth="2" />)}
      {strings?.map((s) => <path key={s.y} d={`M${s.x1} ${s.y}H${s.x2}`} stroke="#8a6410" strokeWidth="2.5" />)}
      {plates?.map((p) => <circle key={`${p.x},${p.y}`} cx={p.x} cy={p.y} r={p.r} fill="#fff" stroke="#8d9db1" strokeWidth="2.5" />)}
      {die && <DieSvg die={die} />}
      {die2 && <DieSvg die={die2} />}
      {frames.map((f, i) => (
        <FrameSvg key={i} frame={f} tinted={tint[i]} />
      ))}
      {hands?.map((h) => <HandSvg key={h.x} hand={h} />)}
      {/* Plates and the two cards already show their groups. */}
      {mode === 'help' && !plates && !cards && !hands &&
        groupBoxes(dots, picture.type === 'rows' ? r + 3 : Math.min(r + 7, 18)).map((b) => <rect key={b.group} x={b.x} y={b.y} width={b.w} height={b.h} rx="14" className="sb-loop" stroke={HELP_LOOP} />)}
      {ghosts && empty.flat().map((e) => <circle key={`g${e.x},${e.y}`} cx={e.x} cy={e.y} r={r} className="sb-ghost" />)}
      {(!hands || mode === 'help') && dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={r} fill={hands ? '#fff' : colourOf(d)} />)}
    </svg>
  );
}

/** A blank box the same size, for when the picture has gone. */
export function BlankPicture({ label }: { label: string }) {
  return (
    <svg className="sb-picture sb-picture-blank" viewBox={`0 0 ${BOX.width} ${BOX.height}`} role="img" aria-label={label}>
      <rect x="1" y="1" width={BOX.width - 2} height={BOX.height - 2} rx="14" className="sb-picture-edge" />
    </svg>
  );
}
