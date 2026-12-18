/**
 * The island picture: the painted base for the island's size, each building standing on its clearing (spot n on the
 * base's clearing n, docs/ISLES-ART-PLAN.md), the decorations on their places, islanders strolling between the
 * buildings, the drifting chunk of land, the Sky Lighthouse, the sky garden and the Sky Keeper. Each spot, the chunk
 * and (when one is being placed) each free decoration place are real buttons. Any picture that hasn't loaded is drawn
 * as a coloured shape in the same place.
 */
import { useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { DECORATION_PLACES, GRAND_ISLE, type PlotOrEmpty } from '../../../shared/isles/config';
import { decoration, hasGarden, themeOf, type Island } from '../../../shared/isles/engine';
import { THEME, type ThemeId } from '../../../shared/isles/themes';
import {
  BASE_ASPECT, DECOR_PLACES, GARDEN_ASPECT, GARDEN_SPOTS, SPOTS, backgroundArt, baseArt, baseFor, buildingArt, decorArt, gardenArt,
  coinArt, keeperArt, lighthouseArt, themeLook, walkerArt,
} from './art';
import { LookoutPicture } from './lookout';
import { FIREFLIES, SKY_TIME_ICON, SKY_TIME_NAME, type SkyTime } from './skyClock';
import { DECOR_EMOJI, KIND_NAME } from './words';

/** A painted picture, or the drawn shape when it's missing or won't load. */
export function Art({ src, alt = '', className, fallback }: { src?: string; alt?: string; className?: string; fallback: ReactElement }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  return <img className={className} src={src} alt={alt} draggable={false} onError={() => setFailed(true)} />;
}

/**
 * A painted card (a weather card, a scene): the small copy on phones, the full one on wide screens. These were never
 * drawn, so when one is missing or won't load the words beside it are enough and nothing shows.
 */
export function Card({ art, alt = '', className }: { art: { wide?: string; small?: string }; alt?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!art.small || failed) return null;
  const both = art.wide && art.wide !== art.small;
  return (
    <img
      className={`si-card-pic${className ? ` ${className}` : ''}`}
      src={art.small}
      srcSet={both ? `${art.small} 800w, ${art.wide} 1600w` : undefined}
      sizes={both ? '(max-width: 700px) 100vw, 800px' : undefined}
      alt={alt}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

/** How wide a building is drawn, as a share of the base's width: smaller on the bigger bases, bigger at higher levels. */
const BUILDING_WIDTH = [16, 13.5, 12.5, 11, 10];
const LEVEL_GROWTH = [0.8, 1, 1.14, 1.3];
/** Seconds between one building's coins and the next at the collect, so they're counted one at a time. */
export const POP_GAP = 0.55;
/** The directions the golden sparkles burst in, round each building's coins. */
/** The golden sparkles round each coin pop (James: "many many more"): a close burst, a wider ring a moment later, and
 * glitter that floats down after. Spread by fixed steps, so every pop looks the same and nothing is random. */
const SPARKS = [
  ...Array.from({ length: 16 }, (_, i) => ({ turn: i * 22.5, far: 46 + (i % 3) * 10, size: i % 2 ? 11 : 18, wait: (i % 4) * 0.03, kind: 'burst' })),
  ...Array.from({ length: 14 }, (_, i) => ({ turn: i * 25.7 + 11, far: 78 + (i % 2) * 16, size: i % 3 ? 10 : 14, wait: 0.18 + (i % 3) * 0.05, kind: 'burst' })),
  ...Array.from({ length: 14 }, (_, i) => ({ turn: (i - 6.5) * 13, far: 40 + (i % 4) * 12, size: i % 2 ? 8 : 12, wait: 0.3 + (i % 5) * 0.08, kind: 'fall' })),
];
/** The sparkles round new land (James: "lots"): four rings, over and over, each sparkle at its own moment. */
const NEW_LAND_SPARKS = [
  ...Array.from({ length: 20 }, (_, i) => ({ turn: i * 18, far: 30 + (i % 3) * 10, size: i % 2 ? 16 : 26, wait: (i % 6) * 0.27 })),
  ...Array.from({ length: 20 }, (_, i) => ({ turn: i * 18 + 9, far: 62 + (i % 2) * 16, size: i % 3 ? 14 : 22, wait: 0.15 + (i % 5) * 0.31 })),
  ...Array.from({ length: 18 }, (_, i) => ({ turn: i * 20 + 5, far: 96 + (i % 3) * 12, size: i % 2 ? 12 : 20, wait: 0.4 + (i % 4) * 0.35 })),
  ...Array.from({ length: 14 }, (_, i) => ({ turn: i * 25.7 + 13, far: 130 + (i % 2) * 14, size: i % 2 ? 10 : 16, wait: 0.6 + (i % 5) * 0.29 })),
];
/** How far in front of a clearing walkers stroll (in % of the base's height). */
const WALK_AHEAD = 7;

/** "Farm, level 2"; on another island with its own name too: "Farm (Snow greenhouse), level 2". */
export const spotName = (kind: PlotOrEmpty, level: number, theme: ThemeId = 'sky') => {
  if (kind === 'empty') return 'Empty spot';
  const own = THEME[theme].buildings[kind];
  return `${KIND_NAME[kind]}${own !== KIND_NAME[kind] ? ` (${own})` : ''}, level ${level}`;
};

/** How many little islanders stroll about: more islanders, more walkers, up to 8. */
export const walkerCount = (islanders: number) => Math.min(8, Math.max(1, Math.floor(islanders / 15)));

/**
 * The hot-air balloon floats in the sky beside the island, tied by a rope to the place it was put (James, 24 Nov 2026:
 * "float next to the island and be tethered to the spot it was built"). Basket on the nearer side, above the spot.
 */
export function balloonFloat(x: number, y: number): { x: number; y: number } {
  return { x: x < 50 ? 1 : 99, y: Math.min(30, Math.max(17, y - 20)) };
}

/** Where decoration place n is: on the island's base, or (past the base's places) in the sky garden. */
function placeAt(base: number, place: number): { garden: boolean; x: number; y: number } {
  const own = DECORATION_PLACES[base];
  if (place < own) return { garden: false, x: DECOR_PLACES[base][place][0], y: DECOR_PLACES[base][place][1] };
  const [x, y] = GARDEN_SPOTS[place - own] ?? [50, 50];
  return { garden: true, x, y };
}

/** A free decoration place, as a button to put the chosen decoration there. */
function PlaceButton({ place, x, y, lit, onPlace }: { place: number; x: number; y: number; lit?: boolean; onPlace: (place: number) => void }) {
  return (
    <button
      type="button"
      className={`si-place${lit ? ' si-lit' : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      data-pip={`place-${place}`}
      aria-label={`Decoration place ${place + 1}`}
      onClick={() => onPlace(place)}
    >
      {place + 1}
    </button>
  );
}

export function IslandPicture({
  island,
  keeper,
  onSpot,
  tappable,
  glow,
  onDrift,
  selected,
  lit,
  free,
  onPlace,
  pops,
  fresh = [],
  lookout = null,
  sky,
  children,
}: {
  island: Island;
  keeper: string | null;
  /** Tapping a spot (left out when the spots can't be tapped, as on most steps of a turn). */
  onSpot?: (spot: number) => void;
  /** With onSpot: only these spots can be tapped (the rest have nothing that can be done now). Left out: all. */
  tappable?: number[];
  /** Spots glowing with a bobbing up-arrow (picking a building to upgrade). */
  glow?: number[];
  /** Tapping the drifting chunk (only while there is one). */
  onDrift?: () => void;
  selected?: number | null;
  /** The `data-pip` name lit up by "Show me". */
  lit?: string | null;
  /** Free decoration places to choose from (while one is being placed). */
  free?: number[];
  onPlace?: (place: number) => void;
  /** Coins popping off each spot (the collect step), by spot, one building at a time in spot order. */
  pops?: Record<number, number>;
  /** New land: spots anchored this turn or last, ringed and sparkling. */
  fresh?: number[];
  /** The Ladder Lookout's decoration place (Century Club look, kept on the device), when it is worn. */
  lookout?: number | null;
  /** The sky clock's time of day (the pupil's own island only; left out, the painting is shown as painted). */
  sky?: SkyTime;
  /** Laid over the painting (what the island has, the road to Grand Isle), in the sky round the island. */
  children?: ReactNode;
}) {
  const base = baseFor(island.spots.length);
  const places = SPOTS[base];
  // Which island this is (Sky Isle, Frost Isle ...): its own pictures, or Sky Isle's with its stand-in look.
  const theme = themeOf(island);
  const baseSrc = baseArt(base, theme);
  const standIn = themeLook(theme);
  const tint = standIn.filter ? ({ filter: standIn.filter } as CSSProperties) : {};
  const landmark = THEME[theme].landmark;
  const bg = backgroundArt('island', theme);
  const shown = island.spots.slice(0, places.length);
  const extra = island.spots.length - shown.length;
  const keeperSrc = keeper ? keeperArt(keeper, true) : undefined;
  const choosing = free && onPlace ? free : [];
  // The collect: each building's turn to glow and pop its coins, in spot order.
  const popOrder = pops ? Object.keys(pops).map(Number).filter((spot) => pops[spot] > 0) : [];
  const popDelay = (spot: number) => `${popOrder.indexOf(spot) * POP_GAP}s`;
  const decor = island.decorations.flatMap((d, i) => (d.place === null ? [] : [{ ...d, i, at: placeAt(base, d.place) }]));
  const garden = hasGarden(island);
  // The lookout stands on a base place that no real decoration holds.
  const lookoutAt = lookout !== null && lookout < DECOR_PLACES[base].length && !island.decorations.some((d) => d.place === lookout) ? DECOR_PLACES[base][lookout] : null;
  // Each walker strolls back and forth between the fronts of two neighbouring clearings, at its own pace, so it walks
  // on the grass in front of buildings, never over them.
  const used = places.slice(0, Math.max(2, shown.length));
  const walkers = Array.from({ length: walkerCount(island.islanders) }, (_, i) => {
    const from = used[(i * 3) % used.length];
    const to = used.filter((p) => p !== from).sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]))[i % 2];
    return { i, from, to: to ?? from };
  });
  /** In front of a clearing, and drawn above buildings further back but behind those nearer the front. */
  const front = (p: [number, number]) => ({ y: p[1] + WALK_AHEAD, z: Math.round(p[1] + WALK_AHEAD) + 10 });

  const decorPicture = (d: (typeof decor)[number]) => {
    const name = THEME[theme].decorations[d.id] ?? decoration(d.id)?.name ?? 'Decoration';
    if (d.id === 'balloon' && !d.at.garden) {
      const { x, y } = d.at;
      const to = balloonFloat(x, y);
      // The rope sags a little between the stake and the basket.
      const sag = { x: (x + to.x) / 2, y: Math.max(y, to.y) + 4 };
      return (
        <span key={`d${d.i}`} className="si-balloon" style={{ zIndex: 140 }} role="img" aria-label={name}>
          <span className="si-balloon__stake" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
            <span className="si-decor__halo" />
          </span>
          <span className="si-balloon__swing" style={{ transformOrigin: `${x}% ${y}%`, animationDelay: `${-(d.i % 5) * 0.8}s` }}>
            <svg className="si-balloon__rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M${x} ${y} Q${sag.x} ${sag.y} ${to.x} ${to.y - 0.5}`} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="si-balloon__pic" style={{ left: `${to.x}%`, top: `${to.y}%` }}>
              <Art src={decorArt(d.id, theme)} fallback={<span className="si-decor__drawn" aria-hidden="true">{DECOR_EMOJI[d.id]}</span>} />
            </span>
          </span>
        </span>
      );
    }
    return (
      <span key={`d${d.i}`} className="si-decor" style={{ left: `${d.at.x}%`, top: `${d.at.y}%`, zIndex: Math.round(d.at.y) + 10 }} role="img" aria-label={name}>
        {/* A decoration makes its corner of the island glow and twinkle (James: "a much bigger effect on the island"). */}
        <span className="si-decor__halo" aria-hidden="true" />
        <span className="si-decor__pic" style={{ animationDelay: `${-(d.i % 5) * 0.8}s` }}>
          <Art src={decorArt(d.id, theme)} fallback={<span className="si-decor__drawn" aria-hidden="true">{DECOR_EMOJI[d.id]}</span>} />
        </span>
        {[0, 1, 2].map((t) => <span key={t} className="si-decor__twinkle" style={{ animationDelay: `${t * 0.9 + (d.i % 4) * 0.35}s` }} aria-hidden="true" />)}
      </span>
    );
  };

  return (
    <div
      className={`si-stage si-theme--${theme}${garden || extra > 0 ? ' si-stage--tall' : ''}${sky ? ` si-sky--${sky}` : ''}`}
      style={{
        '--si-bg': bg.wide ? `url(${bg.wide})` : standIn.sky ?? 'none',
        '--si-bg-small': bg.small ? `url(${bg.small})` : standIn.sky ?? 'none',
      } as CSSProperties}
    >
      <div className="si-isle" style={{ aspectRatio: String(BASE_ASPECT[base]), '--si-aspect': BASE_ASPECT[base], ...tint } as CSSProperties}>
        <Art src={baseSrc} className="si-isle__base" fallback={<div className="si-isle__drawn" aria-hidden="true" />} />
        {island.lighthouse > 0 && (
          <Art
            src={lighthouseArt(island.lighthouse, theme)}
            className={`si-lighthouse-pic${island.lighthouse >= 4 ? ' si-lighthouse-pic--lit' : ''}`}
            alt={`${landmark}, stage ${island.lighthouse} of 4`}
            fallback={(
              <div className="si-lighthouse" style={{ '--si-stage': island.lighthouse } as CSSProperties} aria-label={`${landmark}, stage ${island.lighthouse} of 4`} role="img">
                <span className="si-lighthouse__light" />
              </div>
            )}
          />
        )}
        {shown.map((spot, i) => {
          const [x, y] = places[i];
          const width = BUILDING_WIDTH[base] * LEVEL_GROWTH[spot.kind === 'empty' ? 0 : spot.level];
          const name = spotName(spot.kind, spot.level, theme);
          const counting = popOrder.includes(i);
          const style = { left: `${x}%`, top: `${y}%`, width: `${width}%`, zIndex: Math.round(y) + 10, ...(counting ? { '--si-pop-delay': popDelay(i) } : {}) } as CSSProperties;
          const art = (
            <Art
              src={buildingArt(spot.kind, spot.level, theme)}
              fallback={<span className={`si-spot__drawn si-kind--${spot.kind}`} aria-hidden="true">{spot.kind === 'empty' ? '+' : `${KIND_NAME[spot.kind][0]}${spot.level}`}</span>}
            />
          );
          const look = `si-spot si-spot--${spot.kind}${selected === i ? ' si-spot--chosen' : ''}${lit === `spot-${i}` ? ' si-lit' : ''}${glow?.includes(i) ? ' si-spot--up' : ''}${counting ? ' si-spot--counting' : ''}`;
          if (!onSpot || (tappable && !tappable.includes(i))) {
            return <span key={i} className={`${look} si-spot--still`} style={style} data-pip={`spot-${i}`} role="img" aria-label={`Spot ${i + 1}: ${name}`}>{art}</span>;
          }
          return (
            <button key={i} type="button" className={look} style={style} data-pip={`spot-${i}`} aria-label={`Spot ${i + 1}: ${name}${glow?.includes(i) ? ', can be upgraded' : ''}`} aria-pressed={selected === i} onClick={() => onSpot(i)}>
              {art}
              {glow?.includes(i) && <span className="si-spot__up" aria-hidden="true">⬆</span>}
            </button>
          );
        })}
        {decor.filter((d) => !d.at.garden).map(decorPicture)}
        {lookoutAt && (
          <span className="si-decor si-lookout" style={{ left: `${lookoutAt[0]}%`, top: `${lookoutAt[1]}%`, zIndex: Math.round(lookoutAt[1]) + 10 }} role="img" aria-label="Ladder Lookout">
            <span className="si-decor__pic"><LookoutPicture /></span>
          </span>
        )}
        {walkers.map((w) => (
          <span
            key={`w${w.i}`}
            className="si-walker"
            style={{
              '--x1': `${w.from[0]}%`, '--y1': `${front(w.from).y}%`, '--z1': front(w.from).z,
              '--x2': `${w.to[0]}%`, '--y2': `${front(w.to).y}%`, '--z2': front(w.to).z,
              animationDuration: `${14 + w.i * 3}s`, animationDelay: `${-w.i * 2.5}s`,
            } as CSSProperties}
            aria-hidden="true"
          >
            <Art src={walkerArt(w.i, theme)} fallback={<span className={`si-walker__drawn si-walker__drawn--${w.i % 4}`} />} />
          </span>
        ))}
        {fresh.map((spot) => {
          const at = places[spot];
          if (!at) return null;
          return (
            <span key={`n${spot}`} className="si-newland" style={{ left: `${at[0]}%`, top: `${at[1]}%` } as CSSProperties} aria-hidden="true">
              <span className="si-newland__glow" />
              <span className="si-newland__ring" />
              <span className="si-newland__sparks">{NEW_LAND_SPARKS.map((s, i) => (
                <span key={i} style={{ '--si-spark': `${s.turn}deg`, '--si-far': `${s.far}px`, '--si-size': `${s.size}px`, '--si-wait': `${s.wait}s` } as CSSProperties} />
              ))}</span>
              <span className="si-newland__tag">✨ New land!</span>
            </span>
          );
        })}
        {popOrder.map((spot) => {
          const at = places[spot];
          if (!at) return null;
          return (
            <span key={`p${spot}`} className="si-pop" style={{ left: `${at[0]}%`, top: `${at[1]}%`, '--si-pop-delay': popDelay(spot) } as CSSProperties} aria-hidden="true">
              <span className="si-pop__sparks">{SPARKS.map((s, i) => (
                <span
                  key={i}
                  className={`si-pop__${s.kind}`}
                  style={{ '--si-spark': `${s.turn}deg`, '--si-far': `${s.far}px`, '--si-size': `${s.size}px`, '--si-wait': `${s.wait}s` } as CSSProperties}
                />
              ))}</span>
              <span className="si-pop__label">
                <Art src={coinArt()} className="si-pop__coin" fallback={<></>} />
                +{pops![spot]}
              </span>
            </span>
          );
        })}
        {choosing.filter((p) => !placeAt(base, p).garden).map((p) => {
          const at = placeAt(base, p);
          return <PlaceButton key={`c${p}`} place={p} x={at.x} y={at.y} lit={lit === `place-${p}`} onPlace={onPlace!} />;
        })}
        {sky && sky !== 'noon' && (
          // The sky clock's light over the island, cut to the shape of the painting.
          <span className="si-skylight" style={baseSrc ? ({ maskImage: `url(${baseSrc})`, WebkitMaskImage: `url(${baseSrc})` } as CSSProperties) : undefined} aria-hidden="true" />
        )}
        {(sky === 'golden' || sky === 'twilight') && shown.map((spot, i) => spot.kind === 'empty' ? null : (
          <span key={`l${i}`} className="si-lamp" style={{ left: `${places[i][0]}%`, top: `${places[i][1]}%`, animationDelay: `${-(i % 5) * 0.7}s` }} aria-hidden="true" />
        ))}
        {sky === 'twilight' && FIREFLIES.map((f, i) => (
          <span
            key={`f${i}`}
            className="si-firefly"
            style={{ left: `${f.x}%`, top: `${f.y}%`, '--si-dx': `${f.dx}cqw`, '--si-dy': `${f.dy}cqw`, animationDuration: `${f.s}s, 2.${i}s`, animationDelay: `${-i * 0.9}s, ${-i * 0.4}s` } as CSSProperties}
            aria-hidden="true"
          />
        ))}
        {keeperSrc && <img className="si-isle__keeper" src={keeperSrc} alt="Your Sky Keeper" />}
      </div>
      {garden && (
        <div className="si-garden" style={{ aspectRatio: String(GARDEN_ASPECT), ...tint }} role="group" aria-label="Your sky garden">
          <Art src={gardenArt(theme)} className="si-isle__base" fallback={<div className="si-isle__drawn" aria-hidden="true" />} />
          {decor.filter((d) => d.at.garden).map(decorPicture)}
          {choosing.filter((p) => placeAt(base, p).garden).map((p) => {
            const at = placeAt(base, p);
            return <PlaceButton key={`c${p}`} place={p} x={at.x} y={at.y} lit={lit === `place-${p}`} onPlace={onPlace!} />;
          })}
        </div>
      )}
      {onDrift && island.driftLeft > 0 && (
        <button type="button" className={`si-drift${lit === 'drift' ? ' si-lit' : ''}`} data-pip="drift" onClick={onDrift} aria-label={`A chunk of land is drifting by (${island.driftLeft} in the drift). Tap to anchor it.`}>
          <Art src={baseArt(0, theme)} fallback={<span className="si-isle__drawn si-drift__drawn" aria-hidden="true" />} />
          <span className="si-drift__count">{island.driftLeft}</span>
        </button>
      )}
      {extra > 0 && (
        <div className="si-more" role="group" aria-label="More building spots">
          {island.spots.slice(places.length).map((spot, j) => {
            const i = places.length + j;
            return (
              <button key={i} type="button" className={`si-more__spot${lit === `spot-${i}` ? ' si-lit' : ''}`} data-pip={`spot-${i}`} aria-pressed={selected === i} disabled={!onSpot || (tappable !== undefined && !tappable.includes(i))} onClick={() => onSpot?.(i)}>
                Spot {i + 1}: {spotName(spot.kind, spot.level, theme)}
              </button>
            );
          })}
        </div>
      )}
      {island.spots.length >= GRAND_ISLE && <p className="si-stage__badge">Grand Isle!</p>}
      {sky && <p className="si-skyclock" aria-label={`Time of day: ${SKY_TIME_NAME[sky]}`}><span aria-hidden="true">{SKY_TIME_ICON[sky]}</span> {SKY_TIME_NAME[sky]}</p>}
      {children}
    </div>
  );
}
