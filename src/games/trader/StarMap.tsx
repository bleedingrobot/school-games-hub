/**
 * The star chart: a grid from -10 to +10 each way, with 0, 0 in the middle and the planets on the crossing points,
 * drawn with the same pictures as the game. Every planet has coordinates (x across, y up). To jump, the pupil TYPES the
 * coordinates of where they want to go (reading a point off the chart, with its sign); the chart shows where the typed
 * point lands, the game works out the fuel, and nothing is counted by hand. A wrong or empty spot just says so and
 * helps (which of x and y to check). (docs/TRADER-PLAN.md, section 5.)
 */
import { fogged, nebulaOf, nebulas, wormholes } from '../../../shared/trader/frontier';
import { novaOf, siegeOf } from '../../../shared/trader/events';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { eventLine, newsAbout, type NewsItem } from '../../../shared/trader/news';
import { pricesAt } from '../../../shared/trader/priceGuide';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import type { Pushes } from '../../../shared/trader/schoolMarket';
import { GOODS, GOVERNMENTS, GRID_HALF, GRID_SIZE, RESOURCES, SIZE_NAMES } from '../../../shared/trader/config';
import { chartPoint, coordText, distance, signed, type Galaxy, type Planet } from '../../../shared/trader/galaxy';
import { isBanned } from '../../../shared/trader/market';
import { fuelCost, fuelNeeded, tankOf, type Trader } from '../../../shared/trader/state';
import { drawPlanet, loadSmallPlanetMaps, lookOf, planetPainted } from './art/planets';
import { allPrices, chartIdeas, customsWarning, pirateWarning, tradeIdeas, type ChartIdea } from './coach/advice';
import type { HelpLevel } from './coach/level';
import type { NextStop } from './questGuide';
import { COACH_NAME, GOVERNMENT_LINES, PLANET_FACTS, goodIcon } from './text';

const icons = new Map<string, string>();
/** A small picture of a planet for the map (drawn once and kept; drawn again once its painting has arrived). */
export function planetIcon(name: string): string {
  const look = lookOf(name);
  const r = Math.min(18 + 11 * Math.min(1.3, look.size), 36);
  const key = `${name}:${planetPainted(name, r * 2)}`;
  let url = icons.get(key);
  if (!url) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const g = c.getContext('2d');
    if (g) drawPlanet(g, look, 48, 48, r, { t: 0, still: true, plain: false, lights: 0 });
    url = c.toDataURL();
    icons.set(key, url);
  }
  return url;
}

/** Downloads the planets' paintings, and draws the chart again when they have arrived (so the icons swap to them). */
function usePaintedIcons(names: readonly string[]): void {
  const [, setArrived] = useState(0);
  const key = names.join(',');
  useEffect(() => {
    let current = true;
    void loadSmallPlanetMaps(key.split(',')).then(() => current && setArrived((n) => n + 1));
    return () => {
      current = false;
    };
  }, [key]);
}

/** Where a planet sits in the picture, as a percentage (the picture has a 1.5-line border all round for the numbers). */
const VIEW = GRID_SIZE - 1 + 3;
const pos = (n: number): number => ((n + 1.5) / VIEW) * 100;

/**
 * How much wider than tall the chart box is (1 on phones and iPads in portrait, where it stays square). James, 3 Dec 2026:
 * "stretch the star map so it fills the screen". On wide screens the chart fills the space beside Jump to…, so the grid
 * squares get wider than tall; only the x spacing stretches, so numbers, planets and rings keep their shape.
 */
function useChartStretch(): [RefObject<HTMLDivElement | null>, number, number] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [k, setK] = useState(1);
  const [h, setH] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setK(Math.round(Math.min(2.2, Math.max(1, w / h)) * 100) / 100);
        setH(h);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, k, h];
}

export function MapPanel({ galaxy, t, busy, news = [], pushes, guide: flightGuide = null, level = 'lots', unlimited = false, focus = null, quest = null, onAim, onJump, onRefuel, frontier = null }: {
  /** A.5: planets landed on (nebula planets not yet landed on show as "?"), and the Pirate cove's planet once its password is known. */
  frontier?: { visited: readonly number[]; cove: number | null; /** The Decode quest's next planet (B.1). */ signal?: number | null; /** B.3: planets the Hive holds, and the pupil's defence grids. */ occupied?: readonly number[]; grids?: readonly number[] } | null;
  /** An open quest (Q.2): its planets (gold rings and step numbers) and the next stop. */
  quest?: { marks: ReadonlyMap<number, { n: number[]; lines: string[] }>; stop: NextStop | null; onReveal?: (step: number) => void; job?: boolean; trail?: { who: string; trail: string } } | null;
  galaxy: Galaxy;
  t: Trader;
  busy: boolean;
  /** The teacher's switch: jumps are not stopped at 0 today. */
  unlimited?: boolean;
  /** The school news today (a planet's own lines go on its card). */
  news?: readonly NewsItem[];
  /** The school's pushes on prices now (for a planet's price list). */
  pushes?: Pushes;
  /** Tells the game which planet the typed coordinates point at (for Bolt's next step). */
  onAim?: (planet: number | null) => void;
  /** A planet to draw guide lines from, out to its x number along the top and its y number down the side (First Flight). */
  guide?: number | null;
  /** Bolt's help level: trip ideas and guide lines (for the tapped planet) on Lots; the customs and pirate warnings unless Off. */
  level?: HelpLevel;
  /** From the hold card (H.4): a planet to pick and pulse, with the route to it when a full tank reaches. */
  focus?: { planet: number; n: number } | null;
  onJump: (dest: number) => void;
  onRefuel: (units: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(focus?.planet ?? null);
  const [pulse, setPulse] = useState<number | null>(focus?.planet ?? null);
  useEffect(() => {
    if (!focus) return;
    setPicked(focus.planet);
    setPulse(focus.planet);
    document.querySelector(`[data-coach="planet-${focus.planet}"]`)?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [focus]);
  const [xs, setXs] = useState('');
  const [ys, setYs] = useState('');
  usePaintedIcons(galaxy.planets.map((p) => p.name));
  const here = galaxy.planets[t.location];
  const px = parseCoord(xs);
  const py = parseCoord(ys);
  const aimed = px !== null && py !== null;
  const target = aimed ? galaxy.planets.find((p) => chartPoint(p).x === px && chartPoint(p).y === py) ?? null : null;
  const pickedPlanet = picked !== null ? galaxy.planets[picked] : null;
  const guide = flightGuide ?? (level === 'lots' ? picked : null);
  // With Bolt off, a pupil reads every planet's x and y off the grid themselves: tapping a planet doesn't show them.
  const showXY = level !== 'off';
  const dest = target ?? null;
  const need = dest ? fuelNeeded(galaxy, t, dest.id) : 0;
  const tank = tankOf(t);
  const short = Math.max(0, need - t.fuel);
  const tooFar = need > tank;
  const here0 = chartPoint(here);
  const aimedId = target?.id ?? null;
  // Bolt's trip ideas (docs/TRADER-HINTS-PLAN.md, 5.3): words only, never typed into the boxes for the pupil.
  const ideas = useMemo(() => {
    const prices = allPrices(galaxy, t.day, pushes);
    return level === 'lots' ? chartIdeas(galaxy, t, prices, tradeIdeas(galaxy, t, prices)) : [];
  }, [galaxy, t, pushes, level]);
  useEffect(() => {
    onAim?.(aimedId);
  }, [aimedId, onAim]);
  useEffect(() => () => onAim?.(null), [onAim]);

  function pick(id: number) {
    setPicked(id === t.location ? null : id);
    setPulse(null);
  }
  // The route to the pulsing planet: across, then up or down, like reading its coordinates (only if a full tank reaches).
  const routeTo = pulse !== null && pulse !== t.location && galaxy.planets[pulse] && distance(here, galaxy.planets[pulse]) <= tank ? galaxy.planets[pulse] : null;
  const reach = t.fuel;
  // The chart can be wider than tall: grid x positions are spread by `sx` (the 1.5-line border for the numbers stays as is).
  const [mapRef, stretch, mapPx] = useChartStretch();
  const viewW = VIEW * stretch;
  const sx = (viewW - 3) / (GRID_SIZE - 1);
  const X = (n: number): number => n * sx;
  const left = (n: number): number => ((X(n) + 1.5) / viewW) * 100;
  // The axis numbers stay at least 12px tall on a short screen (the chart is drawn VIEW lines tall),
  // but never so big that "−10" runs into "−9" on a small square chart.
  const numSize = mapPx > 0 ? Math.max(0.5, Math.min(0.68, sx * 0.55, (12 * VIEW) / mapPx)) : 0.5;
  const diamond = useMemo(() => {
    const cx = here.x * sx;
    const cy = here.y;
    const r = reach;
    return `${cx},${cy - r} ${cx + r * sx},${cy} ${cx},${cy + r} ${cx - r * sx},${cy}`;
  }, [here.x, here.y, reach, sx]);

  // Where the typed point lands on the grid (if both numbers make sense).
  const aim = aimed ? { x: X((px as number) + GRID_HALF), y: GRID_HALF - (py as number) } : null;
  const gx = guide !== null && galaxy.planets[guide] ? X(galaxy.planets[guide].x) : 0;
  const clouds = useMemo(() => nebulas(galaxy), [galaxy]);
  const nova = novaOf(galaxy, t.day);
  const siege = siegeOf(galaxy, t.day);
  const worms = useMemo(() => wormholes(galaxy, t.day), [galaxy, t.day]);
  const foggy = (id: number): boolean => !!frontier && fogged(galaxy, id, frontier.visited, t.location);
  const wormOf = (id: number): number | null => worms.find((w) => w.includes(id))?.find((x) => x !== id) ?? null;

  return (
    <section className="st-panel st-panel--map" aria-labelledby="st-map-h">
      <h2 id="st-map-h" className="st-h">Star chart</h2>
      <p className="st-sub">Every planet has a place on the grid: <strong>x</strong> says how far across and <strong>y</strong> says how far up, with (0, 0) in the middle. To jump, type the coordinates of where you want to go. You are ringed in blue and the glowing diamond shows how far your fuel can take you. The planets sit in made-up places on our map.</p>
      <div className="st-mapwrap">
        <div className="st-map" ref={mapRef}>
          <svg viewBox={`-1.5 -1.5 ${viewW} ${VIEW}`} className="st-mapsvg" aria-hidden="true">
            <rect x="0" y="0" width={X(GRID_SIZE - 1)} height={GRID_SIZE - 1} fill="rgba(8,14,34,0.72)" stroke="#5b6aa8" strokeWidth="0.06" />
            {Array.from({ length: GRID_SIZE }, (_, i) => (
              <g key={i}>
                <line x1={X(i)} y1="0" x2={X(i)} y2={GRID_SIZE - 1} stroke="#33407a" strokeWidth={i === GRID_HALF ? 0.13 : i % 5 === 0 ? 0.07 : 0.03} />
                <line x1="0" y1={i} x2={X(GRID_SIZE - 1)} y2={i} stroke="#33407a" strokeWidth={i === GRID_HALF ? 0.13 : i % 5 === 0 ? 0.07 : 0.03} />
              </g>
            ))}
            <line x1="0" y1={GRID_HALF} x2={X(GRID_SIZE - 1)} y2={GRID_HALF} stroke="#8aa0ff" strokeWidth="0.1" />
            <line x1={X(GRID_HALF)} y1="0" x2={X(GRID_HALF)} y2={GRID_SIZE - 1} stroke="#8aa0ff" strokeWidth="0.1" />
            {Array.from({ length: GRID_SIZE }, (_, i) => (
              <g key={`n${i}`} fill={i === GRID_HALF ? '#fde047' : '#a9b6e8'} fontSize={numSize} textAnchor="middle" fontWeight={i === GRID_HALF ? 700 : 400}>
                <text x={X(i)} y="-0.5">{signed(i - GRID_HALF)}</text>
                <text x="-0.75" y={i + 0.18}>{signed(GRID_HALF - i)}</text>
              </g>
            ))}
            <text x={X(GRID_SIZE - 1) + 0.8} y={GRID_HALF - 0.25} fill="#fde047" fontSize="0.65" fontWeight="700" textAnchor="end">x</text>
            <text x={X(GRID_HALF) + 0.3} y="0.7" fill="#fde047" fontSize="0.65" fontWeight="700">y</text>
            {frontier && clouds.map((n) => (
              <ellipse key={n.name} cx={X(n.x)} cy={n.y} rx={n.r * sx} ry={n.r} fill={n.colour} opacity="0.22" stroke={n.colour} strokeOpacity="0.5" strokeWidth="0.06" strokeDasharray="0.3 0.2" clipPath="url(#st-gridclip)" />
            ))}
            {frontier && worms.map(([a, b]) => (
              <line key={`${a}-${b}`} x1={X(galaxy.planets[a].x)} y1={galaxy.planets[a].y} x2={X(galaxy.planets[b].x)} y2={galaxy.planets[b].y} stroke="#a78bfa" strokeOpacity="0.45" strokeWidth="0.08" strokeDasharray="0.15 0.3" />
            ))}
            <clipPath id="st-gridclip"><rect x="0" y="0" width={X(GRID_SIZE - 1)} height={GRID_SIZE - 1} /></clipPath>
            <polygon points={diamond} clipPath="url(#st-gridclip)" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="0.09" strokeDasharray="0.35 0.25" />
            {guide !== null && galaxy.planets[guide] && (
              <g className="st-guide">
                {/* Guide lines from the planet to its numbers: up to x along the top, across to y down the side. */}
                <line x1={gx} y1={galaxy.planets[guide].y} x2={gx} y2="-0.25" stroke="#fde047" strokeWidth="0.09" strokeDasharray="0.25 0.2" />
                <line x1={gx} y1={galaxy.planets[guide].y} x2="-0.35" y2={galaxy.planets[guide].y} stroke="#fde047" strokeWidth="0.09" strokeDasharray="0.25 0.2" />
                <circle cx={gx} cy="-0.68" r="0.48" fill="none" stroke="#fde047" strokeWidth="0.08" />
                <circle cx="-0.75" cy={galaxy.planets[guide].y} r="0.48" fill="none" stroke="#fde047" strokeWidth="0.08" />
              </g>
            )}
            {routeTo && (
              <path className="st-route" d={`M ${X(here.x)} ${here.y} H ${X(routeTo.x)} V ${routeTo.y}`} fill="none" stroke="#4ade80" strokeWidth="0.14" strokeDasharray="0.35 0.22" strokeLinecap="round" />
            )}
            {aim && (
              <g>
                {/* Where the typed numbers land: lines in from the x and y axes and a crosshair. */}
                <line x1={aim.x} y1={GRID_HALF} x2={aim.x} y2={aim.y} stroke="#fde047" strokeWidth="0.1" strokeDasharray="0.3 0.2" />
                <line x1={X(GRID_HALF)} y1={aim.y} x2={aim.x} y2={aim.y} stroke="#fde047" strokeWidth="0.1" strokeDasharray="0.3 0.2" />
                <circle cx={aim.x} cy={aim.y} r="0.7" fill="none" stroke="#fde047" strokeWidth="0.12" />
                <path d={`M ${aim.x - 1.1} ${aim.y} H ${aim.x - 0.4} M ${aim.x + 0.4} ${aim.y} H ${aim.x + 1.1} M ${aim.x} ${aim.y - 1.1} V ${aim.y - 0.4} M ${aim.x} ${aim.y + 0.4} V ${aim.y + 1.1}`} stroke="#fde047" strokeWidth="0.12" />
              </g>
            )}
          </svg>
          {galaxy.planets.map((p) => {
            const d = distance(here, p);
            const far = p.id !== t.location && d > t.fuel;
            // The next stop is the one the quest box names: a green "Next" ring, so a lower step number elsewhere isn't read as next.
            const next = !!quest?.stop && !quest.stop.clue && quest.stop.planet === p.id && p.id !== t.location;
            const fog = foggy(p.id);
            const worm = frontier ? wormOf(p.id) : null;
            if (fog) {
              return (
                <button key={p.id} type="button" className={`st-planet st-planet--fog ${picked === p.id ? 'st-planet--picked' : ''} ${far ? 'st-planet--far' : ''}`} style={{ left: `${left(p.x)}%`, top: `${pos(p.y)}%` }} onClick={() => pick(p.id)} data-coach={`planet-${p.id}`} aria-pressed={picked === p.id} aria-label={`An unknown planet hidden in the ${nebulaOf(galaxy, p.id)?.name}${showXY ? `, x ${chartPoint(p).x}, y ${chartPoint(p).y}` : ''}. Fly there to find out.`}>
                  <span className="st-planet__fog" aria-hidden="true">❔</span>
                  <span className="st-planet__name">???{showXY && <span className="st-planet__xy">{coordText(p)}</span>}</span>
                </button>
              );
            }
            return (
              <button
                key={p.id}
                type="button"
                className={`st-planet ${p.id === t.location ? 'st-planet--here' : ''} ${picked === p.id ? 'st-planet--picked' : ''} ${dest?.id === p.id ? 'st-planet--aimed' : ''} ${pulse === p.id ? 'st-planet--pulse' : ''} ${far ? 'st-planet--far' : ''} ${quest?.marks.has(p.id) ? 'st-planet--quest' : ''} ${(quest?.marks.get(p.id)?.n.length ?? 0) > 1 ? 'st-planet--quest2' : ''} ${next ? 'st-planet--next' : ''}`}
                style={{ left: `${left(p.x)}%`, top: `${pos(p.y)}%` }}
                onClick={() => pick(p.id)}
                data-coach={`planet-${p.id}`}
                aria-pressed={picked === p.id}
                aria-label={`${p.name}${showXY ? `, x ${chartPoint(p).x}, y ${chartPoint(p).y}` : ''}${p.id === t.location ? ', you are here' : ''}${quest?.marks.has(p.id) ? `, quest step ${quest.marks.get(p.id)?.n.join(' and ')}` : ''}. Tap to read about it.`}
              >
                <img src={planetIcon(p.name)} alt="" draggable={false} />
                {quest?.marks.has(p.id) && <span className="st-planet__quest" aria-hidden="true">★</span>}
                {next && <span className="st-planet__next" aria-hidden="true">Next</span>}
                {worm !== null && <span className="st-planet__worm" title={`Wormhole to ${galaxy.planets[worm].name}`} aria-hidden="true">🌀</span>}
                {(nova.counting || nova.closed) && nova.planet === p.id && <span className="st-planet__nova" title={nova.closed ? 'Evacuated: its star went nova' : 'Its star is going nova'} aria-hidden="true">{nova.closed ? '⛔' : '☄️'}</span>}
                {siege.on && siege.planet === p.id && <span className="st-planet__siege" title="Under siege" aria-hidden="true">🏰</span>}
                {frontier?.cove === p.id && <span className="st-planet__cove" title="The Pirate cove" aria-hidden="true">🏴‍☠️</span>}
                {frontier?.occupied?.includes(p.id) && <span className="st-planet__hive" title="Held by the Hive" aria-hidden="true">👾</span>}
                {frontier?.grids?.includes(p.id) && <span className="st-planet__grid" title="Your defence grid guards it" aria-hidden="true">🛡️</span>}
                {frontier?.signal === p.id && <span className="st-planet__signal" title="A piece of the alien signal is here" aria-hidden="true">📡</span>}
                <span className="st-planet__name">{p.name}{showXY && <span className="st-planet__xy">{coordText(p)}</span>}</span>
              </button>
            );
          })}
        </div>
        <div className="st-mapinfo">
          {quest?.stop?.clue && quest.stop.planet !== t.location && (
            <p className="st-questline">
              <span>⭐ {quest.trail?.trail ?? "Lumi's trail"}. <strong>{quest.trail?.who ?? 'Ranger Kai'}:</strong> “{quest.stop.clue}”</span>
              {quest.onReveal && (
                <button type="button" className="st-btn st-btn--small st-questline__btn" data-coach="quest-showme" onClick={() => quest.onReveal?.(quest.stop!.step.index)}>
                  Show me
                </button>
              )}
            </p>
          )}
          {quest?.stop && !quest.stop.clue && quest.stop.planet !== t.location && (
            <p className="st-questline">
              <span>{quest.job ? '📦 Job' : '⭐ Quest'}: next stop <strong>{quest.stop.name}{showXY && ` ${quest.stop.coords}`}</strong>, {quest.stop.fuel} fuel{quest.stop.fuelOk ? '' : ' ⛽'}. <span className="st-soft">{quest.stop.doing}.</span></span>
              <button
                type="button"
                className="st-btn st-btn--small st-questline__btn"
                data-coach="quest-setjump"
                onClick={() => {
                  const stop = galaxy.planets[quest.stop!.planet];
                  if (showXY) {
                    setXs(String(chartPoint(stop).x));
                    setYs(String(chartPoint(stop).y));
                  }
                  setPicked(stop.id);
                  setPulse(stop.id);
                }}
              >
                {showXY ? 'Set jump' : 'Show me'}
              </button>
            </p>
          )}
          <JumpBox
            t={t}
            here={here}
            xs={xs}
            ys={ys}
            setXs={setXs}
            setYs={setYs}
            px={px}
            py={py}
            target={target}
            pickedPlanet={pickedPlanet}
            need={need}
            short={short}
            tooFar={tooFar}
            busy={busy}
            canPay={fuelCost(t.ship, short) <= t.credits}
            refuelCost={fuelCost(t.ship, short)}
            onRefuel={() => onRefuel(short)}
            onJump={() => target && onJump(target.id)}
            unlimited={unlimited}
            here0={here0}
            warn={level !== 'off'}
            checkHelp={showXY}
          />
          {ideas.length > 0 && <TripIdeas galaxy={galaxy} ideas={ideas} />}
          {pickedPlanet && foggy(pickedPlanet.id)
            ? <div className="st-card"><h3 className="st-h3">??? <span className="st-soft">in the {nebulaOf(galaxy, pickedPlanet.id)?.name}</span></h3><p className="st-sub">A planet hidden in the nebula. Nobody knows what is there until you land on it. Nebulas sometimes hide surprises!</p></div>
            : pickedPlanet
            ? <PlanetCard galaxy={galaxy} t={t} dest={pickedPlanet} news={newsAbout(news, pickedPlanet.id).filter((n) => n.kind !== 'event')} pushes={pushes} showXY={showXY} quest={quest?.marks.get(pickedPlanet.id)?.lines} />
            : <p className="st-sub">{showXY ? 'Tap a planet to read about it and see its coordinates.' : 'Tap a planet to read about it. Read its x and y off the grid.'}</p>}
        </div>
      </div>
    </section>
  );
}

/** "-3" or "7" within -10 to 10, or null while it is blank or wrong. */
export function parseCoord(text: string): number | null {
  if (!/^-?\d{1,2}$/.test(text)) return null;
  const n = Number(text);
  return n >= -GRID_HALF && n <= GRID_HALF ? n : null;
}

/** One number box with a plus/minus button (a phone's number keypad often has no minus). */
function CoordField({ id, label, value, onChange, coach }: { id: string; label: string; value: string; onChange: (v: string) => void; coach?: string }) {
  const flip = () => onChange(value.startsWith('-') ? value.slice(1) : `-${value}`);
  return (
    <div className="st-coord">
      <label htmlFor={id}>{label}</label>
      <div className="st-coord__row">
        <button type="button" className="st-btn st-btn--round" onClick={flip} aria-label={`Make ${label} negative or positive`}>±</button>
        <input
          id={id}
          className="st-input"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, '').slice(0, 3))}
          placeholder="0"
          aria-describedby="st-coord-help"
          data-coach={coach}
        />
      </div>
    </div>
  );
}

function JumpBox(props: {
  t: Trader; here: Planet; here0: { x: number; y: number }; xs: string; ys: string; setXs: (v: string) => void; setYs: (v: string) => void;
  px: number | null; py: number | null; target: Planet | null; pickedPlanet: Planet | null; need: number; short: number; tooFar: boolean;
  busy: boolean; canPay: boolean; refuelCost: number; onRefuel: () => void; onJump: () => void; unlimited?: boolean;
  /** Show Bolt's customs and pirate warnings (not on help level Off). */
  warn: boolean;
  /** Say which number to check for the tapped planet (not on help level Off, where the pupil reads them off the grid). */
  checkHelp: boolean;
}) {
  const { t, here, here0, xs, ys, setXs, setYs, px, py, target, pickedPlanet, need, short, tooFar, busy, canPay, refuelCost, onRefuel, onJump, warn, checkHelp, unlimited = false } = props;
  const aimed = px !== null && py !== null;
  const typedSomething = xs !== '' || ys !== '';
  const bad = (text: string) => text !== '' && text !== '-' && parseCoord(text) === null;
  // Gentle help: say which number to check, once a planet has been looked at and the typed point is not it.
  let help = '';
  if (bad(xs) || bad(ys)) help = 'Use whole numbers from −10 to 10.';
  else if (aimed && !target) {
    help = 'There is nothing at that spot, just empty space.';
    if (pickedPlanet && checkHelp) {
      const c = chartPoint(pickedPlanet);
      if (px !== c.x && py === c.y) help += ` Check x for ${pickedPlanet.name}.`;
      else if (px === c.x && py !== c.y) help += ` Check y for ${pickedPlanet.name}.`;
      else help += ` Check both numbers for ${pickedPlanet.name}.`;
    }
  } else if (target && target.id === here.id) help = 'You are already there!';
  return (
    <div className="st-card st-jumpbox">
      <h3 className="st-h3">Jump to…</h3>
      <p id="st-coord-help" className="st-soft">You are at <strong>{coordText(here)}</strong>. Type the x and y of the planet you want to visit.</p>
      <div className="st-coords">
        <CoordField id="st-x" label="x (across)" value={xs} onChange={setXs} coach="jump-x" />
        <CoordField id="st-y" label="y (up)" value={ys} onChange={setYs} />
      </div>
      <div className="st-jumpinfo" aria-live="polite">
        {target && target.id !== here.id ? (
          <p className="st-good-note">
            <strong>{target.name}</strong> is at {coordText(target)}. It needs <strong>{need} fuel</strong>; you have {t.fuel}.
          </p>
        ) : typedSomething && help ? (
          <p className="st-warn">{help}</p>
        ) : (
          <p className="st-soft">Fuel is worked out for you.</p>
        )}
        {warn && target && target.id !== here.id && customsWarning(target, t) && <p className="st-warn st-warn--customs">🚫 {customsWarning(target, t)}</p>}
        {warn && target && target.id !== here.id && pirateWarning(target, t) && <p className="st-warn">☠️ {pirateWarning(target, t)}</p>}
        {target && tooFar && <p className="st-warn">Your tank is too small to jump that far in one go. Plan a stop on the way.</p>}
        {target && !tooFar && short > 0 && (
          <div className="st-actions">
            <button type="button" className="st-btn" disabled={busy || !canPay} onClick={onRefuel} data-coach="jump-fuel">Buy {short} fuel ({refuelCost} cr)</button>
          </div>
        )}
      </div>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary st-btn--big" disabled={busy || !target || target.id === here.id || tooFar || short > 0 || (t.jumpsLeft < 1 && !unlimited)} onClick={onJump} data-coach="jump-go" data-key="go">
          Jump!{target && target.id !== here.id ? ` (${need} fuel)` : ''}
        </button>
        {t.jumpsLeft < 1 && (unlimited ? <span className="st-soft">{UNLIMITED_LABEL}</span> : <span className="st-soft">No jumps left today.</span>)}
      </div>
      <span className="st-sr">You are at x {here0.x}, y {here0.y}.</span>
    </div>
  );
}

/** "Good trips from here": up to 3, each with the planet's coordinates to read and type. */
function TripIdeas({ galaxy, ideas }: { galaxy: Galaxy; ideas: readonly ChartIdea[] }) {
  return (
    <div className="st-card st-ideas">
      <h3 className="st-h3">{COACH_NAME}'s good trips from here</h3>
      <ul>
        {ideas.map((idea) => {
          const p = galaxy.planets[idea.planet];
          const good = GOODS[idea.good];
          return (
            <li key={idea.planet}>
              <span aria-hidden="true">{goodIcon(idea.good)}</span>{' '}
              {idea.onBoard
                ? <><strong>{p.name}</strong> {coordText(p)} pays {idea.sell} for your {good} (+{idea.each} more than here). {idea.fuel} fuel.</>
                : <>Buy {good} here, sell at <strong>{p.name}</strong> {coordText(p)}: +{idea.each} each. {idea.fuel} fuel.</>}
            </li>
          );
        })}
      </ul>
      <p className="st-soft st-ideas__note">Type the x and y of the one you pick.</p>
    </div>
  );
}

function PlanetCard({ galaxy, t, dest, news, pushes, showXY, quest }: { galaxy: Galaxy; t: Trader; dest: Planet; news: readonly NewsItem[]; pushes?: Pushes; showXY: boolean; quest?: readonly string[] }) {
  const gov = GOVERNMENTS[dest.government];
  const eventText = eventLine(galaxy, dest.id, t.day);
  const banned = GOODS.filter((_, i) => isBanned(dest, i));
  return (
    <div className="st-card">
      <h3 className="st-h3">{dest.name}{showXY && <> <span className="st-xy">{coordText(dest)}</span></>}</h3>
      {quest?.map((line) => <p key={line} className="st-questnote">⭐ {line}</p>)}
      <p className="st-soft">{PLANET_FACTS[dest.name]}</p>
      <ul className="st-stats st-stats--tight">
        <li><span className="st-soft">Government</span> <strong>{gov.name}</strong></li>
        <li><span className="st-soft">Size</span> <strong>{SIZE_NAMES[dest.size]}</strong></li>
        <li><span className="st-soft">Tech level</span> <strong>{dest.tech}</strong></li>
        {dest.resource > 0 && <li><span className="st-soft">Special</span> <strong>{RESOURCES[dest.resource]}</strong></li>}
        <li><span className="st-soft">Wants</span> <strong>{gov.wants >= 0 ? `${goodIcon(gov.wants)} ${GOODS[gov.wants]}` : 'nothing special'}</strong></li>
      </ul>
      <p className="st-soft">{GOVERNMENT_LINES[gov.name]}</p>
      {banned.length > 0 && <p className="st-warn">🚫 Banned here: {banned.join(' and ')}. Customs will take them.</p>}
      {eventText && <p className="st-news">📰 {eventText}</p>}
      {news.map((n) => <p key={`${n.good}-${n.kind}`} className="st-news">📰 {n.text}</p>)}
      <PriceList galaxy={galaxy} t={t} dest={dest} pushes={pushes} />
    </div>
  );
}

/** A planet's prices today, and the profit on each good if you buy it where you are now and sell it there. */
function PriceList({ galaxy, t, dest, pushes }: { galaxy: Galaxy; t: Trader; dest: Planet; pushes?: Pushes }) {
  const lines = useMemo(() => pricesAt(galaxy, dest.id, t.day, pushes), [galaxy, dest.id, t.day, pushes]);
  if (dest.id === t.location) return null;
  return (
    <div className="st-prices">
      <h4 className="st-h4">Prices on {dest.name} today</h4>
      <table>
        <thead>
          <tr><th scope="col">Good</th><th scope="col">They pay</th><th scope="col">Buy here</th><th scope="col">Profit each</th></tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const hereBuy = t.market[line.good]?.buy ?? 0;
            const profit = line.sell > 0 && hereBuy > 0 ? line.sell - hereBuy : null;
            return (
              <tr key={line.good} className={line.sell > 0 ? '' : 'st-prices__off'}>
                <th scope="row"><span aria-hidden="true">{goodIcon(line.good)}</span> {GOODS[line.good]}</th>
                <td>{line.sell > 0 ? line.sell : '—'}</td>
                <td>{hereBuy > 0 ? hereBuy : '—'}</td>
                <td className={profit === null ? '' : profit > 0 ? 'st-prices__win' : 'st-prices__lose'}>{profit === null ? '—' : profit > 0 ? `+${profit}` : profit}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="st-soft st-prices__note">Today's prices. They can change before you land if lots of traders buy or sell there.</p>
    </div>
  );
}
