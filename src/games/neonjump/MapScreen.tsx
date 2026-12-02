/**
 * The map: a glowing circuit trace across the painted circuit board, with the 10 levels as chips along it (docs/
 * NEONJUMP-PLAN.md section 1). Open chips glow, finished ones show their medal and chips found, the next one waits for
 * tomorrow when one new level has opened today. The next-step line always says one thing to do.
 */
import { useEffect, useState } from 'react';
import { chipsFound, gearsFound, levelOpen, levelRecord, nextStep, opensTomorrow } from '../../../shared/neonjump/collection';
import { LEVELS } from '../../../shared/neonjump/levels';
import { KeyBadge, PointingHand } from '../../kit';
import type { LoadReply } from './backend';
import { screenUrl } from './art';
import { HubButtons } from './HubButtons';
import { tintOf } from './look';

export const MEDAL_WORD = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' } as const;
export const fmtSeconds = (s: number | null): string => (s === null ? '' : `${s.toFixed(1)} s`);

/** Narrow windows (phones upright) get a tall board; wide ones a wide board. */
function useNarrow(): boolean {
  const q = '(max-width: 700px)';
  const [narrow, setNarrow] = useState(() => typeof matchMedia === 'function' && matchMedia(q).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const m = matchMedia(q);
    const on = () => setNarrow(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return narrow;
}

/** Each level's spot on the board, in % of the board (a snake of 2 rows of 5, or 5 rows of 2 when narrow). */
function spots(narrow: boolean): Array<{ x: number; y: number }> {
  return LEVELS.map((_, i) => {
    if (narrow) {
      const row = Math.floor(i / 2);
      const col = row % 2 === 0 ? i % 2 : 1 - (i % 2);
      return { x: col === 0 ? 27 : 73, y: 9 + row * 20.5 };
    }
    const row = Math.floor(i / 5);
    const col = row === 0 ? i % 5 : 4 - (i % 5);
    return { x: 10 + col * 20, y: row === 0 ? 27 : 73 };
  });
}

/** The circuit trace between the spots: right angles, like a real board. */
function tracePath(points: Array<{ x: number; y: number }>): string {
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a.y === b.y) d += ` L ${b.x} ${b.y}`;
    else {
      const mid = (a.y + b.y) / 2;
      d += ` L ${a.x} ${mid} L ${b.x} ${mid} L ${b.x} ${b.y}`;
    }
  }
  return d;
}

export function MapScreen({ loaded, gentle, onGentle, onPlay, onWorkshop, onHowTo, busy, error, voice, talk }: {
  loaded: LoadReply;
  gentle: boolean;
  onGentle: (on: boolean) => void;
  onPlay: (n: number) => void;
  onWorkshop: () => void;
  onHowTo: () => void;
  busy: boolean;
  error: string | null;
  voice?: { on: boolean; setOn: (on: boolean) => void; available: boolean };
  talk?: (text: string) => void;
}) {
  const { progress, today, unlimited } = loaded;
  const double = loaded.double === true;
  const step = nextStep(progress, today, unlimited, double);
  useEffect(() => talk?.(step), [step, talk]);
  const narrow = useNarrow();
  const pts = spots(narrow);
  const vb = narrow ? '0 0 100 100' : '0 0 100 100';
  const next = LEVELS.find((l) => levelRecord(progress, l.id).finishes === 0 && levelOpen(progress, l.n, today, unlimited, double));
  const tomorrow = opensTomorrow(progress, today, unlimited, double) ? LEVELS.find((l) => !levelOpen(progress, l.n, today, unlimited, double)) : undefined;
  const lit = LEVELS.filter((l) => levelRecord(progress, l.id).finishes > 0).length;
  const back = screenUrl('map', narrow);
  const never = lit === 0;
  return (
    <section className="nj-map" aria-labelledby="nj-map-h" style={back ? { ['--nj-back' as string]: `url(${back})` } : undefined}>
      <header className="nj-top">
        <div className="nj-top__title">
          <h2 id="nj-map-h" className="nj-logo">Neon <span>Jump</span></h2>
          <p className="nj-next" role="status">{loaded.goesLeft === 0 ? `That’s your goes for today. Come back tomorrow!` : step}</p>
          {loaded.goesLeft !== null && loaded.goesLeft > 0 && <p className="nj-goes">{loaded.goesLeft} {loaded.goesLeft === 1 ? 'go' : 'goes'} left today</p>}
        </div>
        <div className="nj-top__buttons">
          <span className="nj-wallet" aria-label={`${progress.bits} bits, ${progress.gears} golden gears, ${chipsFound(progress)} of 30 data chips`}>
            <span><span className="nj-ico nj-ico--bit" aria-hidden="true" />{progress.bits}</span>
            <span><span className="nj-ico nj-ico--gear" aria-hidden="true" />{progress.gears}</span>
            <span><span className="nj-ico nj-ico--chip" aria-hidden="true" />{chipsFound(progress)}/30</span>
          </span>
          <button type="button" className="nj-btn" data-key="w" onClick={onWorkshop}>Workshop</button>
          <button type="button" className="nj-btn nj-btn--ghost" data-key="h" onClick={onHowTo}>How to play</button>
          {voice?.available && (
            <button type="button" className="nj-btn nj-btn--ghost" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}>
              {voice.on ? '🗣️ Voice on' : '🔈 Voice off'}
            </button>
          )}
          <HubButtons />
        </div>
      </header>

      {error && <p className="nj-error" role="alert">{error}</p>}

      <div className={`nj-board${narrow ? ' nj-board--tall' : ''}`}>
        <svg className="nj-board__trace" viewBox={vb} preserveAspectRatio="none" aria-hidden="true">
          <path d={tracePath(pts)} className="nj-trace nj-trace--base" vectorEffect="non-scaling-stroke" />
          {lit > 0 && <path d={tracePath(pts.slice(0, Math.min(LEVELS.length, lit + 1)))} className="nj-trace nj-trace--lit" vectorEffect="non-scaling-stroke" />}
        </svg>
        <ol className="nj-chips">
          {LEVELS.map((l, i) => {
            const rec = levelRecord(progress, l.id);
            const open = levelOpen(progress, l.n, today, unlimited, double);
            const isNext = next?.n === l.n;
            const isTomorrow = tomorrow?.n === l.n;
            const best = loaded.maths ? rec.best : rec.bestPlain;
            const tint = tintOf(l.id);
            const state = rec.finishes > 0 ? 'done' : open ? 'open' : isTomorrow ? 'tomorrow' : 'locked';
            const tapHere = isNext && never && l.n === 1;
            return (
              <li key={l.id} className="nj-chipspot" style={{ left: `${pts[i].x}%`, top: `${pts[i].y}%`, ['--nj-a' as string]: tint.a, ['--nj-b' as string]: tint.b }}>
                <button
                  type="button"
                  className="nj-chipbtn"
                  data-state={state}
                  data-next={isNext || undefined}
                  data-key={[l.n <= 9 ? String(l.n) : '', isNext ? 'enter' : ''].filter(Boolean).join(' ') || undefined}
                  disabled={!open || busy}
                  onClick={() => onPlay(l.n)}
                  aria-label={`Level ${l.n}, ${l.name}${open ? '' : isTomorrow ? ', opens tomorrow' : ', locked'}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}
                >
                  {l.n <= 9 && open && <KeyBadge k={String(l.n)} />}
                  <span className="nj-chipbtn__chip" aria-hidden="true">
                    <span className="nj-chipbtn__n">{open ? l.n : '🔒'}</span>
                    {rec.medal && <span className={`nj-medal nj-medal--${rec.medal}`} />}
                  </span>
                  <span className="nj-chipbtn__name">{l.name}</span>
                  {!(narrow && tapHere) && <span className="nj-chipbtn__line">
                    {state === 'done' && (
                      <>
                        <span className="nj-dots" aria-hidden="true">{rec.chips.map((c, k) => <span key={k} className={c ? 'nj-dot nj-dot--on' : 'nj-dot'} />)}{rec.gear ? <span className="nj-dot nj-dot--gear" /> : null}</span>
                        {best !== null && <span className="nj-chipbtn__best">{fmtSeconds(best)}</span>}
                      </>
                    )}
                    {state === 'open' && <span className="nj-chipbtn__go">{isNext ? 'Play!' : 'Open'}</span>}
                    {state === 'tomorrow' && <span className="nj-chipbtn__dim">Opens tomorrow</span>}
                    {l.boss && state !== 'done' && <span className="nj-chipbtn__boss">Boss!</span>}
                  </span>}
                  {tapHere && <span className="nj-tapplay"><PointingHand prefix="nj" /> Tap to play</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="nj-mapfoot">
        <label className="nj-gentle">
          <input type="checkbox" checked={gentle} onChange={(e) => onGentle(e.target.checked)} />
          <span>
            <strong>Gentle mode 🪶</strong>
            <small>Slower lasers, drones and platforms. Gold needs normal mode.</small>
          </span>
        </label>
        <p className="nj-mapfoot__note">
          {loaded.unlimited ? '♾️ Unlimited today: the next level opens as soon as you finish one.' : double ? '2️⃣ Double Turns Day: two new levels and twice the goes today.' : 'One new level opens each day. Replays are always free.'}
          {' '}Golden gears: {gearsFound(progress)}/10.
        </p>
      </div>
    </section>
  );
}
