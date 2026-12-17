/**
 * The map: a flight path over the three Home Islands sectors (Sunny Bay, Bush Ranges, Fire Mountain) with the 12 waves as stops
 * along it (docs/FALCON-PLAN.md section 1). Once the Scrap King is beaten a second page, the Far Islands (areas 4 to 10, waves 13
 * to 40, docs/plans/falcon-areas/PLAN.md), opens, and two tabs switch between the pages (before that the Far Islands tab is
 * shown locked and says what opens it). A locked area says which boss opens it. Open stops glow, cleared ones show their medal,
 * the next one waits for tomorrow when one new wave has opened today, and a plane marks where you are. The next-step line always
 * says one thing to do.
 */
import { useEffect, useState } from 'react';
import { farIslandsOpen, golds, modesOpen, nextStep, opensTomorrow, readProgress, waveOpen, waveRecord, type Progress } from '../../../shared/falcon/collection';
import { STEPS_PER_SECOND } from '../../../shared/falcon/config';
import { MODE_IDS, RUSH_BOSSES, type ModeId } from '../../../shared/falcon/modes';
import { BOSSES } from '../../../shared/falcon/config';
import { FAR_FROM, SECTORS, WAVES } from '../../../shared/falcon/waves';
import { KeyBadge, PointingHand } from '../../kit';
import type { LoadReply } from './api';
import { islandUrl, screenUrl } from './art';
import { HubButtons } from './HubButtons';
import { KeaFace } from './Kea';
import { clock, KEA_MODE, MODE_INFO, SECTOR_LINE, SECTOR_NEW } from './words';

export const MEDAL_WORD = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' } as const;

/** The four stops of each sector sit along a curve inside its panel (percent of the panel). */
const SPOTS = [{ x: 16, y: 66 }, { x: 38, y: 30 }, { x: 62, y: 68 }, { x: 84, y: 32 }] as const;

const PATH = `M ${SPOTS[0].x} ${SPOTS[0].y} C 22 25, 28 20, ${SPOTS[1].x} ${SPOTS[1].y} S 52 78, ${SPOTS[2].x} ${SPOTS[2].y} S 80 22, ${SPOTS[3].x} ${SPOTS[3].y}`;

export function MapScreen({ loaded, gentle, onGentle, onPlay, onMode, onHangar, onHowTo, busy, error, voice, talk }: {
  loaded: LoadReply;
  gentle: boolean;
  onGentle: (on: boolean) => void;
  onPlay: (n: number) => void;
  /** Starts Boss Rush or Endless Skies (open once the Swarm Queen is beaten). */
  onMode?: (id: ModeId) => void;
  onHangar: () => void;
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
  const open = (n: number) => waveOpen(progress, n, today, unlimited, double);
  const next = WAVES.find((w) => waveRecord(progress, w.id).clears === 0 && open(w.n));
  const tomorrow = opensTomorrow(progress, today, unlimited, double) ? WAVES.find((w) => !open(w.n)) : undefined;
  const never = progress.flights === 0 && WAVES.every((w) => waveRecord(progress, w.id).clears === 0);
  const goldCount = golds(progress);
  const canGentle = !loaded.gentle;
  const far = farIslandsOpen(progress);
  const goldOf = far ? WAVES.length : FAR_FROM - 1;
  // Opens on the page where the next wave is.
  const [page, setPage] = useState<'home' | 'far'>(() => (far && (next === undefined || next.n >= FAR_FROM) ? 'far' : 'home'));
  const showing = far ? page : 'home';
  const back = (showing === 'far' && screenUrl('map-far', true)) || screenUrl('map', true);
  const farSector = WAVES.find((w) => w.n === FAR_FROM)?.sector ?? SECTORS.length + 1;
  const homeCleared = WAVES.filter((w) => w.n < FAR_FROM && waveRecord(progress, w.id).clears > 0).length;
  const farCleared = WAVES.filter((w) => w.n >= FAR_FROM && waveRecord(progress, w.id).clears > 0).length;
  const sectors = SECTORS.map((name, si) => ({ name, sector: si + 1 })).filter((x) => (showing === 'far' ? x.sector >= farSector : x.sector < farSector));
  /** What opens an area: the boss before it (the Scrap King for the first Far Islands area), or tomorrow. */
  const lockOf = (sector: number): string | null => {
    const first = WAVES.find((w) => w.sector === sector);
    if (!first || waveRecord(progress, first.id).clears > 0 || open(first.n)) return null;
    const before = WAVES.find((w) => w.n === first.n - 1);
    if (before && waveRecord(progress, before.id).clears > 0) return 'A new wave opens tomorrow.';
    const boss = WAVES.find((w) => w.sector === sector - 1 && w.boss) ?? WAVES.find((w) => w.n === FAR_FROM - 1);
    return boss?.boss ? `Beat the ${BOSSES[boss.boss.kind].name} to open this area.` : null;
  };
  return (
    <section className={`ff-map${showing === 'far' ? ' ff-map--far' : ''}`} aria-labelledby="ff-map-h" style={back ? { ['--ff-back' as string]: `url(${back})` } : undefined}>
      <header className="ff-top">
        <div className="ff-top__title">
          <h2 id="ff-map-h" className="ff-logo">Falcon <span>Flight</span></h2>
          <p className="ff-next" role="status"><KeaFace size={26} /> {loaded.goesLeft === 0 ? 'That’s all your flights for today. Come back tomorrow!' : step}</p>
          {loaded.goesLeft !== null && loaded.goesLeft > 0 && <p className="ff-goes">{loaded.goesLeft} {loaded.goesLeft === 1 ? 'flight' : 'flights'} left today</p>}
        </div>
        <div className="ff-top__buttons">
          <span className="ff-wallet" aria-label={`${progress.stars} stars to spend, ${goldCount} of ${goldOf} gold medals`}>
            <span><span className="ff-ico ff-ico--star" aria-hidden="true" />{progress.stars}</span>
            <span><span className="ff-ico ff-ico--medal" aria-hidden="true" />{goldCount}/{goldOf}</span>
          </span>
          <button type="button" className="ff-btn" data-key="h" onClick={onHangar}>Hangar</button>
          <button type="button" className="ff-btn ff-btn--ghost" data-key="i" onClick={onHowTo}>How to play</button>
          {voice?.available && (
            <button type="button" className="ff-btn ff-btn--ghost" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}>
              {voice.on ? '🗣️ Voice on' : '🔈 Voice off'}
            </button>
          )}
          <HubButtons />
        </div>
      </header>

      {error && <p className="ff-error" role="alert">{error}</p>}

      <div className="ff-tabs" role="group" aria-label="Which islands">
        <button type="button" className="ff-tab" aria-pressed={showing === 'home'} onClick={() => setPage('home')}>
          <span className="ff-tab__name">Home Islands</span>
          <span className="ff-tab__count">{homeCleared}/{FAR_FROM - 1}</span>
        </button>
        <button type="button" className="ff-tab ff-tab--far" aria-pressed={showing === 'far'} aria-disabled={!far || undefined} onClick={() => far && setPage('far')}>
          <span className="ff-tab__name">{far ? '🏝️' : '🔒'} Far Islands</span>
          <span className="ff-tab__count">{far ? `${farCleared}/${WAVES.length - FAR_FROM + 1}` : `Beat the ${BOSSES.king.name}`}</span>
        </button>
      </div>
      {!far && <p className="ff-tabnote">Beat the {BOSSES.king.name} at the end of the Home Islands to open seven new areas.</p>}

      <div className={`ff-sectors${showing === 'far' ? ' ff-sectors--far' : ''}`}>
        {sectors.map(({ name, sector }) => {
          const si = sector - 1;
          const waves = WAVES.filter((w) => w.sector === si + 1);
          const cleared = waves.filter((w) => waveRecord(progress, w.id).clears > 0).length;
          const lock = lockOf(si + 1);
          return (
            <section key={name} className={`ff-sector ff-sector--${si + 1}`} data-locked={lock ? true : undefined} aria-label={`${name}, ${cleared} of ${waves.length} waves cleared${lock ? `. ${lock}` : ''}`}>
              <header className="ff-sector__head">
                <h3 className="ff-sector__name">{name}</h3>
                <span className="ff-sector__count">{cleared}/{waves.length}</span>
              </header>
              <p className="ff-sector__line">{SECTOR_LINE[si + 1]}</p>
              {SECTOR_NEW[si + 1] && <p className="ff-sector__new">{SECTOR_NEW[si + 1]}</p>}
              {lock && <p className="ff-sector__lock" role="note"><span aria-hidden="true">🔒</span> {lock}</p>}
              <div className="ff-sector__board">
                {islandUrl(si + 1) ? (
                  <img className="ff-island ff-island--painted" src={islandUrl(si + 1)} alt="" aria-hidden="true" loading="lazy" />
                ) : (
                  <span className="ff-island" aria-hidden="true" />
                )}
                <svg className="ff-sector__trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={PATH} className="ff-trace ff-trace--base" vectorEffect="non-scaling-stroke" />
                </svg>
                <ol className="ff-stops">
                  {waves.map((w, i) => {
                    const rec = waveRecord(progress, w.id);
                    const isOpen = open(w.n);
                    const isNext = next?.n === w.n;
                    const isTomorrow = tomorrow?.n === w.n;
                    const state = rec.clears > 0 ? 'done' : isOpen ? 'open' : isTomorrow ? 'tomorrow' : 'locked';
                    const tapHere = isNext && never && w.n === 1;
                    return (
                      <li key={w.id} className="ff-stop" style={{ left: `${SPOTS[i].x}%`, top: `${SPOTS[i].y}%` }}>
                        <button
                          type="button"
                          className="ff-stopbtn"
                          data-state={state}
                          data-next={isNext || undefined}
                          data-key={[w.n <= 9 ? String(w.n) : '', isNext ? 'enter' : ''].filter(Boolean).join(' ') || undefined}
                          disabled={!isOpen || busy}
                          onClick={() => onPlay(w.n)}
                          aria-label={`Wave ${w.n}, ${w.name}${w.boss ? ', boss' : ''}${isOpen ? '' : isTomorrow ? ', opens tomorrow' : ', locked'}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ''}`}
                        >
                          {w.n <= 9 && isOpen && <KeyBadge k={String(w.n)} />}
                          <span className="ff-stopbtn__dot" aria-hidden="true">
                            <span className="ff-stopbtn__n">{isOpen ? w.n : '🔒'}</span>
                            {rec.medal && <span className={`ff-medal ff-medal--${rec.medal}`} />}
                            {isNext && !never && <span className="ff-stopbtn__plane">✈️</span>}
                          </span>
                          <span className="ff-stopbtn__name">{w.name}</span>
                          <span className="ff-stopbtn__line">
                            {state === 'done' && <span className="ff-stopbtn__best">{Math.round(rec.best * 100)}% popped</span>}
                            {state === 'open' && !tapHere && <span className="ff-stopbtn__go">{isNext ? 'Fly!' : 'Open'}</span>}
                            {state === 'tomorrow' && <span className="ff-stopbtn__dim">Opens tomorrow</span>}
                            {w.boss && state !== 'done' && <span className="ff-stopbtn__boss">Boss!</span>}
                          </span>
                          {tapHere && <span className="ff-tapplay"><PointingHand prefix="ff" /> Tap to fly</span>}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          );
        })}
      </div>

      {showing === 'far' && <ModesPanel progress={progress as Progress} onMode={onMode} busy={busy} />}

      <div className="ff-mapfoot">
        <label className="ff-gentle">
          <input type="checkbox" checked={gentle || loaded.gentle} disabled={!canGentle} onChange={(e) => onGentle(e.target.checked)} />
          <span>
            <strong>Gentle mode 🪶</strong>
            <small>{canGentle ? 'Slower, softer red shots. Gold needs normal mode.' : 'Your teacher has gentle mode on for the class.'}</small>
          </span>
        </label>
        <p className="ff-mapfoot__note">
          {loaded.unlimited ? '♾️ Unlimited today: the next wave opens as soon as you clear one.' : double ? '2️⃣ Double Turns Day: two new waves and twice the flights today.' : 'One new wave opens each day. Replays are always free.'}
        </p>
      </div>
    </section>
  );
}

/** The Far Islands map's Modes panel: Boss Rush and Endless Skies with their bests, locked (and saying so) until the Swarm Queen is beaten. */
function ModesPanel({ progress, onMode, busy }: { progress: Progress; onMode?: (id: ModeId) => void; busy: boolean }) {
  const open = modesOpen(progress);
  const { rush, endless } = readProgress(progress).modes;
  const best: Record<ModeId, string> = {
    rush: rush.finished > 0 ? `Best time ${clock(rush.best / STEPS_PER_SECOND)}` : rush.goes > 0 ? `Most bosses: ${rush.bosses} of ${RUSH_BOSSES.length}` : 'Not flown yet',
    endless: endless.goes > 0 ? `Best: ${clock(endless.best)} in the air` : 'Not flown yet',
  };
  return (
    <section className="ff-modes" aria-labelledby="ff-modes-h" data-locked={open ? undefined : true}>
      <header className="ff-sector__head">
        <h3 id="ff-modes-h" className="ff-sector__name">Modes</h3>
        {!open && <span className="ff-sector__count" aria-hidden="true">🔒</span>}
      </header>
      {!open && <p className="ff-sector__lock" role="note"><span aria-hidden="true">🔒</span> {KEA_MODE.locked}</p>}
      <div className="ff-modes__list">
        {MODE_IDS.map((id) => (
          <div key={id} className={`ff-mode ff-mode--${id}`}>
            <p className="ff-mode__name"><span aria-hidden="true">{MODE_INFO[id].icon}</span> {MODE_INFO[id].name}</p>
            <p className="ff-mode__blurb">{MODE_INFO[id].blurb}</p>
            {open && <p className="ff-mode__best">{best[id]}</p>}
            <button type="button" className="ff-btn ff-btn--play" disabled={!open || busy || !onMode} onClick={() => onMode?.(id)}
              aria-label={open ? `Fly ${MODE_INFO[id].name}` : `${MODE_INFO[id].name}, locked`}>
              {open ? 'Fly!' : 'Locked'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
