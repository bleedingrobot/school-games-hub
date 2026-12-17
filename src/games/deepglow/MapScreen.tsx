/**
 * The cave map (docs/DEEPGLOW-PLAN.md section 1): a path winding down through the three caves (Mossglow Caves, Crystal Deep,
 * Ember Depths) with the 12 floors as stops. Open stops glow, cleared ones show their medal, the next one waits for tomorrow
 * when one new floor has opened today, and a bouncing "Play" pip marks where to go. The next-step line always says one thing to do.
 * A "Deeper" row (locked until floor 12 is cleared) of the same three caves (darker) shows the 12 deeper floors, opening one a day too.
 */
import { useEffect } from 'react';
import { deeperGolds, deeperOpen, floorOpen, floorRecord, golds, nextStep } from '../../../shared/deepglow/collection';
import { ALL_FLOORS, CAVES, DEEPER, FLOORS, type FloorDef } from '../../../shared/deepglow/floors';
import { KeyBadge, PointingHand } from '../../kit';
import type { LoadReply } from './api';
import { artUrl, caveName, screenUrl } from './art';
import { HubButtons } from './HubButtons';
import { PipFace } from './Pip';
import { CAVE_LINE, DEEPER_WORDS } from './words';

export const MEDAL_WORD = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' } as const;

/**
 * Where the four stops of each cave sit on its painting (percent of the painted board, which is 3:2 like back/cave-<cave>.webp).
 * The paintings wind a stone path left to right in a wave with four round landings: tune these to sit on the landings.
 * The deeper row uses the same paintings, so the same spots.
 */
export const CAVE_SPOTS: Record<1 | 2 | 3, readonly { x: number; y: number }[]> = {
  // Spread evenly across the board, following each cave's painted path (back/cave-<cave>.webp).
  1: [{ x: 14, y: 36 }, { x: 37, y: 45 }, { x: 60, y: 52 }, { x: 83, y: 58 }],
  2: [{ x: 14, y: 46 }, { x: 37, y: 55 }, { x: 60, y: 53 }, { x: 83, y: 60 }],
  3: [{ x: 14, y: 52 }, { x: 37, y: 56 }, { x: 60, y: 56 }, { x: 83, y: 52 }],
};

/** A smooth wave from one stop to the next (level at each landing), in the board's 0-100 box. */
const segment = (a: { x: number; y: number }, b: { x: number; y: number }): string => {
  const dx = (b.x - a.x) * 0.55;
  return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
};

/** The flavour half of a cave line ("Mossglow Caves: soft green moss…" → "Soft green moss…"): the banner already names the cave. */
const flavour = (line: string): string => {
  const rest = line.replace(/^[^:]{1,40}:\s*/, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

export function MapScreen({ loaded, gentle, onGentle, onPlay, onCamp, onHowTo, busy, error, voice, talk }: {
  loaded: LoadReply;
  gentle: boolean;
  onGentle: (on: boolean) => void;
  /** Tapping an open floor: to camp, then down. */
  onPlay: (n: number) => void;
  onCamp: () => void;
  onHowTo: () => void;
  busy: boolean;
  error: string | null;
  voice?: { on: boolean; setOn: (on: boolean) => void; available: boolean };
  talk?: (text: string) => void;
}) {
  const { progress, today, unlimited } = loaded;
  const double = loaded.double === true;
  const p = progress as Parameters<typeof nextStep>[0];
  const step = nextStep(p, today, unlimited, double);
  useEffect(() => talk?.(step), [step, talk]);
  const open = (n: number) => floorOpen(p, n, today, unlimited, double);
  const next = ALL_FLOORS.find((f) => floorRecord(p, f.id).clears === 0 && open(f.n));
  const tomorrow = loaded.opensTomorrow ? ALL_FLOORS.find((f) => !open(f.n)) : undefined;
  const deeperIsOpen = deeperOpen(p);
  const never = progress.runs === 0 && FLOORS.every((f) => floorRecord(p, f.id).clears === 0);
  const goldCount = golds(p);
  const canGentle = !loaded.gentle;
  const back = screenUrl('map', true);
  return (
    <section className="dg-map" aria-labelledby="dg-map-h" style={back ? { ['--dg-back' as string]: `url(${back})` } : undefined}>
      <header className="dg-top">
        <div className="dg-top__title">
          <h2 id="dg-map-h" className="dg-logo">Deep<span>glow</span></h2>
          <p className="dg-next" role="status"><PipFace size={28} /> {loaded.goesLeft === 0 ? 'That’s all your runs for today. Come back tomorrow!' : step}</p>
          {loaded.goesLeft !== null && loaded.goesLeft > 0 && <p className="dg-goes">{loaded.goesLeft} {loaded.goesLeft === 1 ? 'run' : 'runs'} left today</p>}
        </div>
        <div className="dg-top__buttons">
          <span className="dg-wallet" aria-label={`${progress.gems} gems to spend, ${goldCount} of ${FLOORS.length} gold medals`}>
            <span><span className="dg-ico dg-ico--gem" aria-hidden="true" />{progress.gems}</span>
            <span><span className="dg-ico dg-ico--medal" aria-hidden="true" />{goldCount}/{FLOORS.length}</span>
          </span>
          <button type="button" className="dg-btn" data-key="c" onClick={onCamp} disabled={never}>Camp</button>
          <button type="button" className="dg-btn dg-btn--ghost" data-key="i" onClick={onHowTo}>How to play</button>
          {voice?.available && (
            <button type="button" className="dg-btn dg-btn--ghost" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}>
              {voice.on ? '🗣️ Voice on' : '🔈 Voice off'}
            </button>
          )}
          <HubButtons />
        </div>
      </header>

      {error && <p className="dg-error" role="alert">{error}</p>}

      <div className="dg-caves">
        {CAVES.map((cave) => (
          <CavePanel
            key={cave.n} cave={cave} floors={FLOORS.filter((f) => f.cave === cave.n)} line={CAVE_LINE[cave.n]}
            p={p} open={open} next={next} tomorrow={tomorrow} never={never} busy={busy} onPlay={onPlay}
          />
        ))}
      </div>

      {(
        <section className="dg-deeper" data-locked={deeperIsOpen ? undefined : ''} aria-labelledby="dg-deeper-h">
          <header className="dg-deeper__head">
            <h3 id="dg-deeper-h" className="dg-deeper__title"><span className="dg-deeper__ribbon">{DEEPER_WORDS.title}</span></h3>
            <p className="dg-deeper__line">{deeperIsOpen ? DEEPER_WORDS.line : DEEPER_WORDS.locked}</p>
            <span className="dg-wallet" aria-label={`${deeperGolds(p)} of ${DEEPER.length} deeper gold medals`}>
              <span><span className="dg-ico dg-ico--medal" aria-hidden="true" />{deeperGolds(p)}/{DEEPER.length}</span>
            </span>
          </header>
          <div className="dg-caves">
            {CAVES.map((cave) => (
              <CavePanel
                key={cave.n} cave={cave} floors={DEEPER.filter((f) => f.cave === cave.n)} line={DEEPER_WORDS.cave[cave.n]}
                p={p} open={open} next={next} tomorrow={tomorrow} never={never} busy={busy} onPlay={onPlay} deep
              />
            ))}
          </div>
        </section>
      )}

      <div className="dg-mapfoot">
        <label className="dg-gentle">
          <input type="checkbox" checked={gentle || loaded.gentle} disabled={!canGentle} onChange={(e) => onGentle(e.target.checked)} />
          <span>
            <strong>Gentle mode 🪶</strong>
            <small>{canGentle ? 'Slower, softer critters. Gold needs normal mode.' : 'Your teacher has gentle mode on for the class.'}</small>
          </span>
        </label>
        <p className="dg-mapfoot__note">
          {unlimited ? '♾️ Unlimited today: the next floor opens as soon as you clear one.' : double ? '2️⃣ Double Turns Day: two new floors and twice the runs today.' : 'One new floor opens each day. Replays are always free.'}
        </p>
      </div>
    </section>
  );
}

/** One cave's panel: its painting with four stone stops on a glowing path (the deeper row uses the same panels, darker and cooler). */
function CavePanel({ cave, floors, line, p, open, next, tomorrow, never, busy, onPlay, deep = false }: {
  cave: (typeof CAVES)[number];
  floors: readonly FloorDef[];
  line: string;
  p: Parameters<typeof nextStep>[0];
  open: (n: number) => boolean;
  next: FloorDef | undefined;
  tomorrow: FloorDef | undefined;
  never: boolean;
  busy: boolean;
  onPlay: (n: number) => void;
  deep?: boolean;
}) {
  const cleared = floors.filter((f) => floorRecord(p, f.id).clears > 0).length;
  const locked = !floors.some((f) => open(f.n));
  const spots = CAVE_SPOTS[cave.n as 1 | 2 | 3] ?? CAVE_SPOTS[1];
  const art = caveName(cave.n);
  const big = artUrl(`back/cave-${art}`);
  const small = artUrl(`back/cave-${art}-800`);
  const title = deep ? DEEPER_WORDS.caveName[cave.n] : cave.name;
  return (
    <section className={`dg-cave dg-cave--${cave.n}${deep ? ' dg-cave--deep' : ''}`} data-locked={locked || undefined} aria-label={`${title}, ${cleared} of ${floors.length} floors cleared`}>
      <header className="dg-cave__head">
        <h3 className="dg-cave__name"><span className="dg-cave__ribbon">{title}</span></h3>
        <span className="dg-cave__count">
          <span className="dg-cave__medals" aria-hidden="true">
            {floors.map((f) => {
              const m = floorRecord(p, f.id).medal;
              return <span key={f.id} className={`dg-cave__pip${m ? ` dg-cave__pip--${m}` : ''}`} />;
            })}
          </span>
          <span className="dg-cave__tally"><span className="dg-ico dg-ico--gem" aria-hidden="true" />{cleared}/{floors.length}</span>
        </span>
      </header>
      <div className="dg-cave__board">
        <span className="dg-cave__rock" aria-hidden="true">
          {(big || small) && (
            <img
              className="dg-cave__img" alt="" decoding="async" loading="lazy"
              src={small ?? big}
              srcSet={small && big ? `${small} 800w, ${big} 1536w` : undefined}
              sizes="(max-width: 960px) 100vw, 34vw"
              onError={(e) => { e.currentTarget.hidden = true; }}
            />
          )}
        </span>
        <span className="dg-cave__shade" aria-hidden="true" />
        <svg className="dg-cave__trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {spots.slice(1).map((b, i) => {
            const to = floors[i + 1];
            const lit = to && floorRecord(p, to.id).clears > 0 ? 'done' : to && open(to.n) ? 'open' : 'locked';
            const d = segment(spots[i], b);
            return (
              <g key={i} className={`dg-trace dg-trace--${lit}`}>
                <path d={d} className="dg-trace__glow" vectorEffect="non-scaling-stroke" />
                <path d={d} className="dg-trace__core" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </svg>
        <ol className="dg-stops">
          {floors.map((f, i) => {
            const rec = floorRecord(p, f.id);
            const isOpen = open(f.n);
            const isNext = next?.n === f.n;
            const isTomorrow = tomorrow?.n === f.n;
            const state = rec.clears > 0 ? 'done' : isOpen ? 'open' : isTomorrow ? 'tomorrow' : 'locked';
            const tapHere = isNext && never && f.n === 1;
            const name = f.name.replace(/^Boss: /, '').replace(/^Deeper: /, '');
            const shown = f.base ?? f.n;
            const key = !deep && f.n <= 9 ? String(f.n) : '';
            const spot = spots[i] ?? spots[spots.length - 1];
            const face = f.boss ? artUrl(`bosses/${f.boss}`) : undefined;
            return (
              <li key={f.id} className="dg-stop" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
                <button
                  type="button"
                  className="dg-stopbtn"
                  data-state={state}
                  data-next={isNext || undefined}
                  data-boss={f.boss ? true : undefined}
                  data-medal={rec.medal ?? undefined}
                  data-key={[key, isNext ? 'enter' : ''].filter(Boolean).join(' ') || undefined}
                  disabled={!isOpen || busy}
                  onClick={() => onPlay(f.n)}
                  aria-label={`${deep ? 'Deeper floor' : 'Floor'} ${shown}, ${name}${f.boss ? ', boss' : ''}${isOpen ? '' : isTomorrow ? ', opens tomorrow' : ', locked'}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}
                >
                  {isNext && !tapHere && <span className="dg-stopbtn__pip" aria-hidden="true">Play <span className="dg-stopbtn__arrow">▼</span></span>}
                  {tapHere && <span className="dg-tapplay"><PointingHand prefix="dg" /> Tap to go down</span>}
                  <span className="dg-stopbtn__dot" aria-hidden="true">
                    {key && isOpen && <KeyBadge k={key} />}
                    {face && <img className="dg-stopbtn__face" src={face} alt="" decoding="async" loading="lazy" />}
                    {!f.boss && <span className="dg-stopbtn__n">{shown}</span>}
                    {rec.medal && <span className={`dg-medal dg-medal--${rec.medal}`} />}
                    {state === 'locked' && <span className="dg-stopbtn__badge dg-stopbtn__badge--lock">🔒</span>}
                    {state === 'tomorrow' && <span className="dg-stopbtn__badge dg-stopbtn__badge--moon">🌙</span>}
                    {f.boss && <span className="dg-stopbtn__boss"><span className="dg-stopbtn__bossn">{shown}</span> Boss</span>}
                  </span>
                  <span className="dg-stopbtn__label">
                    <span className="dg-stopbtn__name">{name}</span>
                    {state === 'done' && <span className="dg-stopbtn__line">{Math.round(rec.best * 100)}% popped</span>}
                    {state === 'open' && !tapHere && <span className="dg-stopbtn__line dg-stopbtn__go">{isNext ? 'Go down!' : 'Open'}</span>}
                    {state === 'tomorrow' && <span className="dg-stopbtn__line">Opens tomorrow</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="dg-cave__line">{flavour(line)}</p>
    </section>
  );
}
