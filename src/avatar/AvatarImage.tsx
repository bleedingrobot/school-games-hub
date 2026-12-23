import { useId, useState, type ReactNode } from 'react';
import { isPainted, normaliseAvatar, type Avatar } from './avatarParts';
import { FACE_FIT, HAT_FIT, hatRoom, headFit, NECK_FIT, type HeadFit } from './fit';
import { pictureOf, TIER_COLOURS, type WornPicture } from './earnedPictures';
import { frameOf, type QuestFrame } from '../../shared/quests/frames';
import { paintedFrame, paintedPiece, paintedRing } from './paintedArt';

const INK = '#1d1b3a';

/** A colour made lighter (above 0) or darker (below 0), for the soft shading on heads and backgrounds. */
function shade(hex: string, by: number): string {
  const to = by > 0 ? 255 : 0;
  const parts = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(v + (to - v) * Math.abs(by)).toString(16).padStart(2, '0');
  });
  return `#${parts.join('')}`;
}

/** Where a framed avatar sits inside its frame (in the frame's 100 × 100 box). */
const INSIDE = { x: 11, y: 11, width: 78, height: 78 };

/** The outer <svg>'s own attributes, or, inside a frame, just its place in the frame. */
function svgBox(size: number, label: string | undefined, nested: boolean) {
  if (nested) return INSIDE;
  return { className: 'avatar', width: size, height: size, role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true };
}

function star(cx: number, cy: number, r: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return <polygon points={points.join(' ')} fill="#ffcf4a" stroke={INK} strokeWidth="1.2" />;
}

function Head({ a, fill }: { a: Avatar; fill: string }) {
  switch (a.kind) {
    case 'bear':
      return (
        <>
          <circle cx="27" cy="31" r="11" fill={fill} />
          <circle cx="73" cy="31" r="11" fill={fill} />
          <circle cx="27" cy="31" r="5" fill="rgba(0,0,0,0.18)" />
          <circle cx="73" cy="31" r="5" fill="rgba(0,0,0,0.18)" />
          <circle cx="50" cy="56" r="29" fill={fill} />
          <ellipse cx="50" cy="67" rx="13" ry="10" fill="rgba(255,255,255,0.45)" />
        </>
      );
    case 'cat':
      return (
        <>
          <path d="M23 42 L27 13 L45 30 Z" fill={fill} />
          <path d="M77 42 L73 13 L55 30 Z" fill={fill} />
          <circle cx="50" cy="56" r="29" fill={fill} />
          <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
            <path d="M22 62 L35 64 M22 69 L35 67 M78 62 L65 64 M78 69 L65 67" />
          </g>
        </>
      );
    case 'robot':
      return (
        <>
          <rect x="16" y="48" width="8" height="16" rx="3" fill={INK} opacity="0.6" />
          <rect x="76" y="48" width="8" height="16" rx="3" fill={INK} opacity="0.6" />
          <rect x="22" y="28" width="56" height="54" rx="13" fill={fill} />
          <rect x="29" y="44" width="42" height="20" rx="8" fill="rgba(255,255,255,0.35)" />
        </>
      );
    case 'alien':
      return <ellipse cx="50" cy="57" rx="31" ry="27" fill={fill} />;
    case 'dog':
      return (
        <>
          <circle cx="50" cy="56" r="29" fill={fill} />
          <path d="M27 34 C12 34 10 58 18 68 C26 70 30 52 33 40 Z" fill={shade(a.colour, -0.28)} />
          <path d="M73 34 C88 34 90 58 82 68 C74 70 70 52 67 40 Z" fill={shade(a.colour, -0.28)} />
          <ellipse cx="50" cy="68" rx="15" ry="11" fill="rgba(255,255,255,0.5)" />
          <ellipse cx="50" cy="61" rx="5" ry="3.5" fill={INK} />
        </>
      );
    case 'panda':
      return (
        <>
          <circle cx="26" cy="32" r="11" fill={INK} />
          <circle cx="74" cy="32" r="11" fill={INK} />
          <circle cx="50" cy="56" r="29" fill={fill} />
          <ellipse cx="38" cy="55" rx="9" ry="10.5" fill={INK} opacity="0.32" transform="rotate(18 38 55)" />
          <ellipse cx="62" cy="55" rx="9" ry="10.5" fill={INK} opacity="0.32" transform="rotate(-18 62 55)" />
        </>
      );
    case 'frog':
      return (
        <>
          <circle cx="34" cy="35" r="11" fill={fill} />
          <circle cx="66" cy="35" r="11" fill={fill} />
          <ellipse cx="50" cy="59" rx="32" ry="26" fill={fill} />
          <circle cx="34" cy="33" r="5.5" fill="rgba(255,255,255,0.45)" />
          <circle cx="66" cy="33" r="5.5" fill="rgba(255,255,255,0.45)" />
        </>
      );
    case 'pig':
      return (
        <>
          <path d="M24 44 L25 20 L43 31 Z" fill={shade(a.colour, -0.18)} />
          <path d="M76 44 L75 20 L57 31 Z" fill={shade(a.colour, -0.18)} />
          <circle cx="50" cy="56" r="29" fill={fill} />
          <ellipse cx="50" cy="62.5" rx="8.5" ry="5.5" fill={shade(a.colour, -0.2)} />
          <circle cx="47" cy="62.5" r="1.4" fill={INK} />
          <circle cx="53" cy="62.5" r="1.4" fill={INK} />
        </>
      );
    case 'monster':
      return (
        <>
          <path d="M30 34 C22 30 18 22 21 14 C28 16 36 22 38 30 Z" fill="#fff4d6" />
          <path d="M70 34 C78 30 82 22 79 14 C72 16 64 22 62 30 Z" fill="#fff4d6" />
          <path d="M50 26 L56 31 L63 28 L66 35 L74 35 L74 43 L81 47 L77 54 L82 61 L76 66 L77 74 L69 75 L66 83 L58 81 L50 86 L42 81 L34 83 L31 75 L23 74 L24 66 L18 61 L23 54 L19 47 L26 43 L26 35 L34 35 L37 28 L44 31 Z" fill={fill} strokeLinejoin="round" stroke={shade(a.colour, -0.12)} strokeWidth="1.5" />
        </>
      );
    default:
      return (
        <>
          <circle cx="21" cy="57" r="7" fill={fill} />
          <circle cx="79" cy="57" r="7" fill={fill} />
          <circle cx="50" cy="56" r="29" fill={fill} />
        </>
      );
  }
}

function Eye({ type, x }: { type: Avatar['eyes'] | 'arc'; x: number }) {
  const y = 54;
  switch (type) {
    case 'happy':
    case 'arc':
      return <path d={`M${x - 5} ${y + 1} Q${x} ${y - 6} ${x + 5} ${y + 1}`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />;
    case 'sleepy':
      return <path d={`M${x - 5} ${y} Q${x} ${y + 4} ${x + 5} ${y}`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />;
    case 'star':
      return star(x, y, 6);
    case 'heart':
      return <path d={`M${x} ${y + 6} C${x - 11} ${y - 1} ${x - 5} ${y - 8} ${x} ${y - 2.5} C${x + 5} ${y - 8} ${x + 11} ${y - 1} ${x} ${y + 6} Z`} fill="#ff3d6e" stroke={INK} strokeWidth="1.2" />;
    case 'big':
      return (
        <>
          <circle cx={x} cy={y} r="8" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <circle cx={x} cy={y + 0.5} r="5.5" fill={INK} />
          <circle cx={x + 2} cy={y - 2} r="2.2" fill="#fff" />
          <circle cx={x - 2} cy={y + 2.5} r="1.1" fill="#fff" />
        </>
      );
    case 'cool':
      return (
        <>
          <circle cx={x} cy={y} r="5.5" fill="#fff" />
          <circle cx={x} cy={y + 1} r="3.6" fill={INK} />
          <path d={`M${x - 6.5} ${y - 1} A6.5 6.5 0 0 1 ${x + 6.5} ${y - 1} Z`} fill={INK} />
        </>
      );
    case 'lashes':
    case 'brave':
      // Both are round eyes with something above: lashes on the outside, or a brow that slopes in.
      return (
        <>
          <circle cx={x} cy={y} r="4.8" fill={INK} />
          <circle cx={x + 1.6} cy={y - 1.6} r="1.7" fill="#fff" />
          {type === 'lashes' ? (
            <path d={x < 50 ? `M${x - 4} ${y - 3} l-4 -2.5 M${x - 2.5} ${y - 4.5} l-2.5 -3.5` : `M${x + 4} ${y - 3} l4 -2.5 M${x + 2.5} ${y - 4.5} l2.5 -3.5`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          ) : (
            <path d={x < 50 ? `M${x - 6} ${y - 10} L${x + 5} ${y - 6.5}` : `M${x + 6} ${y - 10} L${x - 5} ${y - 6.5}`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
          )}
        </>
      );
    default:
      return (
        <>
          <circle cx={x} cy={y} r="4.5" fill={INK} />
          <circle cx={x + 1.5} cy={y - 1.5} r="1.5" fill="#fff" />
        </>
      );
  }
}

function Mouth({ type }: { type: Avatar['mouth'] }) {
  switch (type) {
    case 'grin':
      return (
        <>
          <path d="M38 64 Q50 80 62 64 Z" fill={INK} />
          <path d="M40.5 65 L59.5 65 L58 68 L42 68 Z" fill="#fff" />
        </>
      );
    case 'open':
      return <ellipse cx="50" cy="68" rx="5" ry="6" fill={INK} />;
    case 'tongue':
      return (
        <>
          <ellipse cx="53" cy="71" rx="4.5" ry="4" fill="#ff6f8a" />
          <path d="M40 66 Q50 75 60 66" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      );
    case 'smirk':
      return <path d="M42 69 Q53 73 60 64" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />;
    case 'fangs':
      return (
        <>
          <path d="M39 66 Q50 74 61 66" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M43 68.5 L45.5 74.5 L48 70 Z M57 68.5 L54.5 74.5 L52 70 Z" fill="#fff" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        </>
      );
    case 'kitty':
      return <path d="M40 67 Q45 73 50 67 Q55 73 60 67" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case 'gum':
      return (
        <>
          <circle cx="51" cy="71" r="8.5" fill="#ff8fc4" stroke="#e0609c" strokeWidth="1" />
          <ellipse cx="48" cy="68" rx="2.4" ry="1.6" fill="#fff" opacity="0.8" />
        </>
      );
    default:
      return <path d="M40 66 Q50 75 60 66" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />;
  }
}

function Top({ a }: { a: Avatar }) {
  const c = a.topColour;
  switch (a.top) {
    case 'short':
    case 'long':
      return <path d="M21 50 C21 28 35 20 50 20 C65 20 79 28 79 50 C72 40 62 35 50 35 C38 35 28 40 21 50 Z" fill={c} />;
    case 'ponytail':
    case 'pigtails':
    case 'bun':
      // The tails and the bun are behind the head (HairBack).
      return <path d="M21 50 C20 28 34 20 50 20 C66 20 80 28 79 50 C74 38 64 33 46 31 C38 36 28 40 21 50 Z" fill={c} />;
    case 'bob':
      return <path d="M17 72 C14 30 30 19 50 19 C70 19 86 30 83 72 C76 74 74 60 74 46 C62 44 48 40 42 34 C38 42 30 45 26 46 C26 60 24 74 17 72 Z" fill={c} />;
    case 'spiky':
      return <path d="M21 50 L15 34 L26 35 L24 18 L37 26 L43 9 L52 23 L63 10 L65 26 L78 19 L75 35 L86 35 L79 50 C72 40 62 36 50 36 C38 36 28 40 21 50 Z" fill={c} strokeLinejoin="round" stroke={c} strokeWidth="2" />;
    case 'afro':
      return <path d="M20 54 C22 38 34 34 50 34 C66 34 78 38 80 54 C90 40 80 14 50 12 C20 14 10 40 20 54 Z" fill={c} />;
    case 'mohawk':
      return <path d="M41 36 C36 24 38 10 50 4 C62 10 64 24 59 36 C56 33 44 33 41 36 Z" fill={c} />;
    case 'hijab':
      return (
        <>
          <path fillRule="evenodd" d="M50 17 C80 17 85 46 83 66 C82 82 92 90 94 100 L6 100 C8 90 18 82 17 66 C15 46 20 17 50 17 Z M50 33 C35 33 27 44 27 58 C27 73 38 83 50 83 C62 83 73 73 73 58 C73 44 65 33 50 33 Z" fill={c} />
          <path d="M28 78 C40 92 62 92 76 76" stroke="rgba(0,0,0,0.18)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      );
    case 'curly':
      return (
        <g fill={c}>
          <circle cx="27" cy="40" r="9" />
          <circle cx="37" cy="29" r="10" />
          <circle cx="50" cy="25" r="11" />
          <circle cx="63" cy="29" r="10" />
          <circle cx="73" cy="40" r="9" />
        </g>
      );
    case 'cap':
      return (
        <>
          <path d="M22 44 C22 24 36 17 50 17 C64 17 78 24 78 44 Z" fill={c} />
          <path d="M50 40 L90 42 Q92 47 86 48 L50 46 Z" fill={c} />
          <path d="M50 40 L90 42 Q92 47 86 48 L50 46 Z" fill="rgba(0,0,0,0.2)" />
          <circle cx="50" cy="18" r="3" fill="rgba(0,0,0,0.25)" />
        </>
      );
    case 'beanie':
      return (
        <>
          <path d="M22 42 C22 22 36 15 50 15 C64 15 78 22 78 42 Z" fill={c} />
          <rect x="20" y="35" width="60" height="11" rx="5" fill={c} />
          <rect x="20" y="35" width="60" height="11" rx="5" fill="rgba(0,0,0,0.18)" />
          <circle cx="50" cy="13" r="6.5" fill="#fff" />
        </>
      );
    case 'crown':
      return (
        <>
          <path d="M29 33 L29 15 L39.5 25 L50 11 L60.5 25 L71 15 L71 33 Z" fill="#ffcf4a" stroke="#c99400" strokeWidth="1.5" />
          <circle cx="50" cy="27" r="3.5" fill={c} />
          <circle cx="37" cy="29" r="2.5" fill={c} />
          <circle cx="63" cy="29" r="2.5" fill={c} />
        </>
      );
    case 'bow':
      return (
        <>
          <path d="M70 27 L57 18 L58 36 Z" fill={c} />
          <path d="M70 27 L83 18 L82 36 Z" fill={c} />
          <circle cx="70" cy="27" r="4.5" fill={c} />
          <circle cx="70" cy="27" r="4.5" fill="rgba(0,0,0,0.2)" />
        </>
      );
    case 'antenna':
      return (
        <>
          <path d="M50 30 L50 11" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="10" r="5.5" fill={c} />
        </>
      );
    default:
      return null;
  }
}

const HAIR = ['short', 'curly', 'long', 'spiky', 'bob', 'afro', 'ponytail', 'pigtails', 'bun', 'mohawk'];

/** The hair that shows behind the head. */
function HairBack({ a }: { a: Avatar }) {
  const c = shade(a.topColour, -0.12);
  switch (a.top) {
    case 'long':
      return <path d="M19 50 C19 26 33 18 50 18 C67 18 81 26 81 50 L83 88 L17 88 Z" fill={a.topColour} />;
    case 'afro':
      return <circle cx="50" cy="42" r="37" fill={c} />;
    case 'ponytail':
      return <path d="M66 26 C88 16 99 36 92 58 C90 66 84 70 80 66 C88 52 82 40 66 36 Z" fill={c} />;
    case 'pigtails':
      return (
        <g fill={c}>
          <path d="M24 40 C4 34 2 60 10 74 C18 76 22 62 26 52 Z" />
          <path d="M76 40 C96 34 98 60 90 74 C82 76 78 62 74 52 Z" />
        </g>
      );
    case 'bun':
      return <circle cx="50" cy="17" r="11" fill={c} />;
    default:
      return null;
  }
}

function Extras({ a, layer }: { a: Avatar; layer: 'face' | 'over' }) {
  if (layer === 'face') {
    if (a.extra === 'blush')
      return (
        <g fill="#ff6f8a" opacity="0.45">
          <ellipse cx="31" cy="64" rx="5" ry="3.5" />
          <ellipse cx="69" cy="64" rx="5" ry="3.5" />
        </g>
      );
    if (a.extra === 'paint')
      return (
        <g strokeWidth="3" strokeLinecap="round">
          <path d="M27 62 L36 65 M64 65 L73 62" stroke="#ff4d5e" />
          <path d="M27.5 67 L36 70 M64 70 L72.5 67" stroke="#3fa9ff" />
        </g>
      );
    if (a.extra === 'plaster')
      return (
        <g transform="rotate(-20 69 66)">
          <rect x="61" y="63" width="16" height="6.5" rx="3" fill="#f6c89b" stroke="#c98f5c" strokeWidth="0.8" />
          <rect x="66.5" y="63.6" width="5" height="5.3" fill="#fff" opacity="0.6" />
        </g>
      );
    if (a.extra === 'freckles')
      return (
        <g fill="#7a4a26" opacity="0.55">
          {[[30, 62], [34, 65], [28, 66], [70, 62], [66, 65], [72, 66]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />
          ))}
        </g>
      );
    return null;
  }
  if (a.extra === 'glasses')
    return (
      <g stroke={INK} strokeWidth="2.5" fill="rgba(255,255,255,0.15)">
        <circle cx="39" cy="54" r="8" />
        <circle cx="61" cy="54" r="8" />
        <path d="M47 54 L53 54" />
      </g>
    );
  if (a.extra === 'headphones')
    return (
      <>
        <path d="M19 56 C19 20 81 20 81 56" stroke={INK} strokeWidth="5" fill="none" />
        <rect x="12" y="47" width="11" height="19" rx="4" fill={a.topColour} stroke={INK} strokeWidth="2" />
        <rect x="77" y="47" width="11" height="19" rx="4" fill={a.topColour} stroke={INK} strokeWidth="2" />
      </>
    );
  return null;
}

/**
 * An earned picture in its bronze, silver or gold ring. Until its painting lands (and if the painting fails to load) it is
 * the game's emoji on a disc of the same metal.
 */
function EarnedPicture({ picture, size, label, nested = false }: { picture: WornPicture; size: number; label?: string; nested?: boolean }) {
  const id = useId();
  // In a Quest Frame the frame replaces the metal ring, so the picture fills the whole circle.
  const r = nested ? 50 : 41;
  const at = nested ? 0 : 9;
  const wide = nested ? 100 : 82;
  const [light, main, dark] = TIER_COLOURS[picture.tier];
  const ring = paintedRing(picture.tier);
  return (
    <svg
      {...svgBox(size, label, nested)}
      viewBox="0 0 100 100"
      data-pic={picture.id}
      data-tier={picture.tier}
    >
      <defs>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`${id}-disc`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={main} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="50" cy="50" r={r} />
        </clipPath>
      </defs>
      {!nested && <circle cx="50" cy="50" r="50" fill={`url(#${id}-ring)`} />}
      {!nested && <circle cx="50" cy="50" r="43" fill={dark} />}
      <circle cx="50" cy="50" r={r} fill={`url(#${id}-disc)`} />
      <text x="50" y="52" fontSize="46" textAnchor="middle" dominantBaseline="central">
        {picture.emoji}
      </text>
      {picture.backdrop && (
        <image href={picture.backdrop} x={at} y={at} width={wide} height={wide} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-clip)`} />
      )}
      {picture.art && (
        <image
          href={size <= 80 ? (picture.artSmall ?? picture.art) : picture.art}
          x={at}
          y={at}
          width={wide}
          height={wide}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${id}-clip)`}
        />
      )}
      {/* The painted ring is for big sizes only: at small sizes the drawn ring above is crisper. */}
      {!nested && size >= 120 && ring && <image href={ring} x="0" y="0" width="100" height="100" />}
    </svg>
  );
}

/**
 * A Quest Frame (docs/QUEST-REWARDS-PLAN.md, stage 4) around an avatar: the painting once it is painted, and until then (or
 * if it fails to load) a ring drawn in the frame's colours with beads around it.
 */
function Framed({ frame, size, label, children }: { frame: QuestFrame; size: number; label?: string; children: ReactNode }) {
  const id = useId();
  const [light, main, dark] = frame.colours;
  const painted = paintedFrame(frame.id);
  // The painting has gaps (between leaves, flames), so the drawn ring is only drawn when there is no painting to show.
  const [failed, setFailed] = useState(false);
  const drawn = !painted || failed;
  return (
    <svg
      className="avatar"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-frame={frame.id}
    >
      <defs>
        <linearGradient id={`${id}-frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={main} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {drawn && (
        <>
          <circle cx="50" cy="50" r="50" fill={`url(#${id}-frame)`} />
          <circle cx="50" cy="50" r="40" fill={dark} />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (Math.PI / 6) * i;
            return <circle key={i} cx={50 + 45 * Math.cos(angle)} cy={50 + 45 * Math.sin(angle)} r="2.4" fill={frame.bead} opacity="0.9" />;
          })}
        </>
      )}
      {children}
      {painted && !failed && (
        <image href={size <= 80 ? painted.artSmall : painted.art} x="0" y="0" width="100" height="100" onError={() => setFailed(true)} />
      )}
    </svg>
  );
}

/**
 * Draws an avatar from its saved codes: the built avatar, or the earned picture the pupil is wearing (`pic`), in their
 * Quest Frame if they wear one. An earned picture keeps its metal ring at small sizes, where a frame round it would be too
 * busy; from 64 px (profile, dashboard, the frame picker) the frame replaces the ring.
 */
export function AvatarImage(props: { avatar: unknown; size?: number; label?: string }) {
  const size = props.size ?? 96;
  const picture = pictureOf(props.avatar);
  const frame = frameOf(props.avatar);
  if (frame && (!picture || size >= 64)) {
    return (
      <Framed frame={frame} size={size} label={props.label}>
        {picture ? <EarnedPicture picture={picture} size={size} nested /> : <BuiltAvatar avatar={props.avatar} size={size} nested />}
      </Framed>
    );
  }
  if (picture) return <EarnedPicture picture={picture} size={size} label={props.label} />;
  return <BuiltAvatar {...props} />;
}

/** One painted piece, its bottom (hats), middle (face wear) or top (neck wear) at `y`. Nothing until it is painted. */
function Piece({ part, id, small, x, y, w, sit }: { part: 'hat' | 'face' | 'neck'; id: string; small: boolean; x: number; y: number; w: number; sit: 'YMax' | 'YMid' | 'YMin' }) {
  const href = paintedPiece(part, id, small);
  if (!href) return null;
  // Twice as tall as wide, so the width is always the real one, whatever the painting's shape.
  const h = w * 2;
  const top = sit === 'YMax' ? y - h : sit === 'YMid' ? y - h / 2 : y;
  return <image href={href} x={x - w / 2} y={top} width={w} height={h} preserveAspectRatio={`xMid${sit} meet`} />;
}

function FaceWear({ id, fit, small }: { id: string; fit: HeadFit; small: boolean }) {
  const own = FACE_FIT[id] ?? {};
  return <Piece part="face" id={id} small={small} x={fit.eyes.x} y={(own.at === 'nose' ? fit.nose : fit.eyes.y) + (own.dy ?? 0)} w={fit.eyes.w * (own.w ?? 1)} sit="YMid" />;
}

/** The avatar the pupil put together: a drawn head or a painted character, with painted pieces over it. */
function BuiltAvatar({ avatar, size = 96, label, nested = false }: { avatar: unknown; size?: number; label?: string; nested?: boolean }) {
  const a = normaliseAvatar(avatar);
  const id = useId();
  const small = size <= 80;
  const headArt = isPainted(a.kind) ? paintedPiece('kind', a.kind, small) : undefined;
  // A character whose painting is missing is drawn as a plain head, so there is always a face.
  const drawn = !headArt;
  const fit = headFit(a.kind, drawn);
  const scene = a.scene !== 'none' ? paintedPiece('scene', a.scene, small) : undefined;
  const hatOn = a.hat !== 'none' && !!paintedPiece('hat', a.hat);
  const hatFit = HAT_FIT[a.hat] ?? { w: 1, tall: 1 };
  const shrink = hatRoom(drawn, fit, a.hat);
  const room = hatOn ? `translate(${50 * (1 - shrink)} ${100 * (1 - shrink)}) scale(${shrink})` : undefined;
  // Under a painted hat, hair shows only below the brim and a drawn hat comes off.
  const hair = HAIR.includes(a.top);
  const top = !hatOn || a.top === 'hijab' ? <Top a={a} /> : hair ? <g clipPath={`url(#${id}-brim)`}><Top a={a} /></g> : null;
  const neckFit = NECK_FIT[a.neck] ?? { w: 40, from: 'chin' as const };
  const neck = a.neck !== 'none' && <Piece part="neck" id={a.neck} small={small} x={50} y={neckFit.from === 'chin' ? fit.neck - (neckFit.up ?? 0) : 98} w={neckFit.w} sit={neckFit.from === 'chin' ? 'YMin' : 'YMax'} />;
  const hat = hatOn && (
    <g transform={room}>
      <Piece part="hat" id={a.hat} small={small} x={fit.hat.x} y={fit.hat.y + fit.hat.w * (hatFit.dy ?? 0)} w={fit.hat.w * hatFit.w} sit="YMax" />
    </g>
  );
  const buddy = a.buddy !== 'none' ? paintedPiece('buddy', a.buddy, small) : undefined;
  const layers: ReactNode = drawn ? (
    <>
      <g clipPath={hatOn && hair ? `url(#${id}-brim)` : undefined}>
        <HairBack a={a} />
      </g>
      {neck}
      <Head a={a} fill={`url(#${id}-head)`} />
      <Extras a={a} layer="face" />
      <Eye type={a.eyes === 'wink' ? 'round' : a.eyes} x={39} />
      <Eye type={a.eyes === 'wink' ? 'arc' : a.eyes} x={61} />
      <Mouth type={a.mouth} />
      {top}
      {!hatOn && <Extras a={a} layer="over" />}
      {hatOn && a.extra === 'glasses' && <Extras a={a} layer="over" />}
    </>
  ) : (
    <>
      <image href={headArt} x={fit.box!.x} y={fit.box!.y} width={fit.box!.size} height={fit.box!.size} preserveAspectRatio="xMidYMax meet" />
      <g clipPath={`url(#${id}-chin)`}>{neck}</g>
    </>
  );
  return (
    <svg {...svgBox(size, label, nested)} viewBox="0 0 100 100" data-hat={hatOn ? a.hat : undefined}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        {/* On a painted character a necklace starts under the chin (on a drawn head it goes behind). */}
        <clipPath id={`${id}-chin`}>
          <rect x="0" y={fit.neck} width="100" height="60" />
        </clipPath>
        {hatOn && hair && (
          <clipPath id={`${id}-brim`}>
            <rect x="0" y={hatFit.hair ? 19 : fit.hat.y - 5} width="100" height="100" />
          </clipPath>
        )}
        <radialGradient id={`${id}-head`} gradientUnits="userSpaceOnUse" cx="40" cy="42" r="50">
          <stop offset="0" stopColor={shade(a.colour, 0.22)} />
          <stop offset="0.5" stopColor={a.colour} />
          <stop offset="1" stopColor={shade(a.colour, -0.22)} />
        </radialGradient>
        <radialGradient id={`${id}-bg`} cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor={shade(a.bg, 0.25)} />
          <stop offset="1" stopColor={shade(a.bg, -0.08)} />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="100" height="100" fill={`url(#${id}-bg)`} />
        {scene && <image href={scene} width="100" height="100" preserveAspectRatio="xMidYMid slice" />}
        {hatFit.behind && hat}
        <g transform={room}>
          {layers}
          {a.face !== 'none' && <FaceWear id={a.face} fit={fit} small={small} />}
        </g>
      </g>
      {/* The hat and the pet are stickers over the edge of the circle. */}
      {!hatFit.behind && hat}
      {buddy && size >= 30 && <image href={buddy} x="65" y="65" width="35" height="35" preserveAspectRatio="xMaxYMax meet" />}
    </svg>
  );
}
