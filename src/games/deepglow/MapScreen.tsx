/**
 * The cave map (docs/DEEPGLOW-PLAN.md section 1): a path winding down through the three caves (Mossglow Caves, Crystal Deep,
 * Ember Depths) with the 12 floors as stops. Open stops glow, cleared ones show their medal, the next one waits for tomorrow
 * when one new floor has opened today, and a lantern marks where you are. The next-step line always says one thing to do.
 * Once floor 12 is cleared a "Deeper" row of the same three caves (darker) shows the 12 deeper floors, opening one a day too.
 */
import { useEffect } from 'react';
import { deeperGolds, deeperOpen, floorOpen, floorRecord, golds, nextStep } from '../../../shared/deepglow/collection';
import { ALL_FLOORS, CAVES, DEEPER, FLOORS, type FloorDef } from '../../../shared/deepglow/floors';
import { KeyBadge, PointingHand } from '../../kit';
import type { LoadReply } from './api';
import { screenUrl } from './art';
import { HubButtons } from './HubButtons';
import { PipFace } from './Pip';
import { CAVE_LINE, DEEPER_WORDS } from './words';

export const MEDAL_WORD = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' } as const;

/** The four stops of each cave wind down its panel (percent of the panel). */
const SPOTS = [{ x: 16, y: 26 }, { x: 40, y: 64 }, { x: 62, y: 28 }, { x: 84, y: 66 }] as const;
const PATH = `M ${SPOTS[0].x} ${SPOTS[0].y} C 22 60, 30 70, ${SPOTS[1].x} ${SPOTS[1].y} S 54 22, ${SPOTS[2].x} ${SPOTS[2].y} S 78 74, ${SPOTS[3].x} ${SPOTS[3].y}`;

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
  const showDeeper = deeperOpen(p);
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

      {showDeeper && (
        <section className="dg-deeper" aria-labelledby="dg-deeper-h">
          <header className="dg-deeper__head">
            <h3 id="dg-deeper-h" className="dg-deeper__title">{DEEPER_WORDS.title}</h3>
            <p className="dg-deeper__line">{DEEPER_WORDS.line}</p>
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

/** One cave's panel: its four stops on a winding path (the deeper row uses the same panels, darker). */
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
  return (
    <section className={`dg-cave dg-cave--${cave.n}${deep ? ' dg-cave--deep' : ''}`} data-locked={locked || undefined} aria-label={`${deep ? DEEPER_WORDS.caveName[cave.n] : cave.name}, ${cleared} of ${floors.length} floors cleared`}>
      <header className="dg-cave__head">
        <h3 className="dg-cave__name">{deep ? DEEPER_WORDS.caveName[cave.n] : cave.name}</h3>
        <span className="dg-cave__count">{cleared}/{floors.length}</span>
      </header>
      <p className="dg-cave__line">{line}</p>
      <div className="dg-cave__board">
        <span className="dg-cave__rock" aria-hidden="true" />
        <svg className="dg-cave__trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={PATH} className="dg-trace" vectorEffect="non-scaling-stroke" />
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
            return (
              <li key={f.id} className="dg-stop" style={{ left: `${SPOTS[i].x}%`, top: `${SPOTS[i].y}%` }}>
                <button
                  type="button"
                  className="dg-stopbtn"
                  data-state={state}
                  data-next={isNext || undefined}
                  data-key={[key, isNext ? 'enter' : ''].filter(Boolean).join(' ') || undefined}
                  disabled={!isOpen || busy}
                  onClick={() => onPlay(f.n)}
                  aria-label={`${deep ? 'Deeper floor' : 'Floor'} ${shown}, ${name}${f.boss ? ', boss' : ''}${isOpen ? '' : isTomorrow ? ', opens tomorrow' : ', locked'}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}
                >
                  {key && isOpen && <KeyBadge k={key} />}
                  <span className="dg-stopbtn__dot" aria-hidden="true">
                    <span className="dg-stopbtn__n">{isOpen ? shown : '🔒'}</span>
                    {rec.medal && <span className={`dg-medal dg-medal--${rec.medal}`} />}
                    {isNext && !never && <span className="dg-stopbtn__lamp">🏮</span>}
                  </span>
                  <span className="dg-stopbtn__name">{name}</span>
                  <span className="dg-stopbtn__line">
                    {state === 'done' && <span>{Math.round(rec.best * 100)}% popped</span>}
                    {state === 'open' && !tapHere && <span className="dg-stopbtn__go">{isNext ? 'Go down!' : 'Open'}</span>}
                    {state === 'tomorrow' && <span>Opens tomorrow</span>}
                    {f.boss && state !== 'done' && <span className="dg-stopbtn__boss">Boss!</span>}
                  </span>
                  {tapHere && <span className="dg-tapplay"><PointingHand prefix="dg" /> Tap to go down</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
