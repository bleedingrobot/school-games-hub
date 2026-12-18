/**
 * The Dock, Reel Bay's home screen: the whole bay as one picture (drawn in code, or James's painting), the five spots as big
 * wooden signs on it, a time picker, the coins and fish log, Tama's tackle shed, and Gus with the next-step line. Locked spots
 * say what opens them. A sign picks the spot; "Go fishing" starts the trip.
 */
import { useEffect, useRef, useState } from 'react';
import { chances } from '../../../shared/reel/bites';
import { SPOTS, TIMES, type SpotId, type Time } from '../../../shared/reel/config';
import { FISH, FISH_IDS } from '../../../shared/reel/fish';
import { spotOpen, speciesCount, timeOpen } from '../../../shared/reel/collection';
import { CRAB_SPEED, MOANA_REWARD, WEATHERS } from '../../../shared/reel/extras';
import { isPoolSpot } from '../../../shared/reel/config';
import { GEAR, LOOK_IDS, type GearId } from '../../../shared/reel/gear';
import type { BaitId } from '../../../shared/reel/fish';
import { KeyBadge } from '../../kit';
import type { LoadReply, PublicProgress, ReelBackend } from './api';
import { artUrl, preload } from './art';
import { BaitPicker, rememberBait, savedBait } from './BaitPicker';
import { ClueBoard } from './ClueBoard';
import { CrabRace } from './CrabRace';
import { GusFace } from './Gus';
import { HubButtons } from './HubButtons';
import { BAY_POS, drawBay } from './renderer';
import { playSlice } from './sounds';
import { useSound } from '../../sound';
import { SPOT_BLURB, SPOT_LOCK, TIDE_NAME, TIME_ICON, TIME_NAME, WEATHER_ICON, nzClock } from './words';
import './dock.css';

type Pub = PublicProgress;

export function Dock({ loaded, onGo, onShed, onLog, onHowTo, busy, error, voice, talk, guideLine, backend, onProgress }: {
  loaded: LoadReply;
  onGo: (spot: SpotId, time: Time, bait: BaitId) => void;
  onShed: () => void;
  onLog: () => void;
  onHowTo: () => void;
  busy: boolean;
  error: string | null;
  voice?: { on: boolean; setOn: (on: boolean) => void; available: boolean };
  talk?: (text: string) => void;
  /** Gus's line for a first visit (said once, shown under the next-step line). */
  guideLine?: string | null;
  /** For the crab pot, crab races and the boat look (left out, those buttons are hidden). */
  backend?: ReelBackend;
  /** The new progress after a pot, a race or a look change. */
  onProgress?: (p: PublicProgress) => void;
}) {
  const p = loaded.progress as Pub;
  const first = p.trips === 0;
  const [spot, setSpot] = useState<SpotId>(() => (spotOpen(p as never, p.lastSpot) ? p.lastSpot : 'wharf'));
  const [time, setTime] = useState<Time>(() => (timeOpen(p as never, p.lastTime) ? p.lastTime : 'morning'));
  const [bait, setBait] = useState<BaitId>(() => savedBait(p.gear));
  const [panel, setPanel] = useState(false);
  const [overlay, setOverlay] = useState<'clues' | 'race' | null>(null);
  const [potDone, setPotDone] = useState<string | null>(null);
  const [potBusy, setPotBusy] = useState(false);
  const [panelMsg, setPanelMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(time);
  const spotRef = useRef(spot);
  timeRef.current = first ? 'morning' : time;
  spotRef.current = first ? 'wharf' : spot;
  const { soundOn } = useSound();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => talk?.(loaded.nextStep), [loaded.nextStep, talk]);
  useEffect(() => {
    if (guideLine) talk?.(guideLine);
  }, [guideLine, talk]);
  useEffect(() => {
    preload(['dock-bay', 'gus']);
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !wrap || !ctx) return;
    let w = 1;
    let h = 1;
    let dpr = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      drawBay(ctx, w, h, dpr, timeRef.current, (now - t0) / 1000, spotRef.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, []);
  // A gull calls now and then on the dock.
  useEffect(() => {
    if (!soundOn) return;
    const id = setInterval(() => { if (Math.random() < 0.4 && !document.hidden) playSlice('gull', { vol: 0.25 }); }, 14000);
    return () => clearInterval(id);
  }, [soundOn]);

  const chosenSpot: SpotId = first ? 'wharf' : spot;
  const chosenTime: Time = first ? 'morning' : time;
  const logged = speciesCount(p as never);
  const pools = isPoolSpot(chosenSpot);
  const chosenBait: BaitId = bait === 'plain' || p.gear[bait as GearId] > 0 ? bait : 'plain';
  const list = p.gear.finder > 0 ? chances(chosenSpot, chosenTime, { day: loaded.today, bait: chosenSpot === 'pools' ? 'plain' : chosenBait, boost: loaded.boost }).filter((c) => FISH[c.fish].kind !== 'legend').slice(0, 6) : [];
  const weather = loaded.weather?.[chosenTime];
  const tide = loaded.tide;
  const moana = loaded.moana;
  const moanaN = p.moana && p.moana.day === loaded.today ? p.moana.n : 0;
  const moanaDone = !!p.moana && p.moana.day === loaded.today && p.moana.done;
  const hasCrab = (Object.keys(CRAB_SPEED) as string[]).some((id) => p.log[id as keyof typeof p.log] !== undefined);
  const ownedLooks = LOOK_IDS.filter((id) => p.gear[id] > 0);
  const potReady = loaded.potReady && !potDone;
  const todayHas = !first;
  const spotLabel = SPOTS.find((s) => s.id === chosenSpot)?.name ?? '';

  return (
    <section className="rb-dock" aria-labelledby="rb-dock-h">
      <div className="rb-dock__scene" ref={wrapRef}>
        <canvas ref={canvasRef} className="rb-dock__canvas" aria-hidden="true" />
      </div>
      <header className="rb-top">
        <div className="rb-top__title">
          <h2 id="rb-dock-h" className="rb-logo" tabIndex={-1} ref={heading}>Reel <span>Bay</span></h2>
          <p className="rb-next" role="status"><GusFace size={30} /> {loaded.nextStep}</p>
        </div>
        <div className="rb-top__buttons">
          <span className="rb-wallet" aria-label={`${p.coins} coins to spend${p.pearls > 0 ? `, ${p.pearls} pearls` : ''}, ${logged} of ${FISH_IDS.length} fish in your fish log`}>
            <span><span className="rb-ico rb-ico--coin" aria-hidden="true" />{p.coins}</span>
            {p.pearls > 0 && <span><span aria-hidden="true">🦪</span> {p.pearls}</span>}
          </span>
          {todayHas && (
            <button type="button" className="rb-btn" data-key="t" aria-expanded={panel} aria-controls="rb-today" onClick={() => setPanel((v) => !v)}>
              Today in the bay{(potReady || (!moanaDone && moana)) && <span className="rb-dot" aria-label=" (news)" />}
            </button>
          )}
          <button type="button" className="rb-btn" data-key="s" onClick={onShed}>Tackle shed</button>
          <button type="button" className="rb-btn" data-key="l" onClick={onLog}>Catch book {logged}/{FISH_IDS.length}</button>
          <button type="button" className="rb-btn rb-btn--ghost" data-key="i" onClick={onHowTo} aria-label="How to play"><span className="rb-hide-phone">How to play</span><span className="rb-show-phone" aria-hidden="true">?</span></button>
        </div>
        <div className="rb-top__hub">
          {voice?.available && (
            <button
              type="button" className="rb-btn rb-btn--ghost rb-hubbtn" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}
              aria-label="Read aloud" title={voice.on ? 'Read aloud is on: click to turn off' : 'Read aloud is off: click to turn on'}
            >
              <span aria-hidden="true">{voice.on ? '🗣️' : '🔈'}</span>
            </button>
          )}
          <HubButtons />
        </div>
      </header>

      {error && <p className="rb-error" role="alert">{error}</p>}


      {todayHas && panel && (
        <aside id="rb-today" className="rb-today" aria-label="Today in the bay">
          {weather && <p className="rb-today__row"><span aria-hidden="true">{WEATHER_ICON[weather]}</span> <strong>{TIME_NAME[chosenTime]}: {WEATHERS[weather].name}.</strong> {WEATHERS[weather].what}</p>}
          {tide && <p className="rb-today__row"><span aria-hidden="true">🌊</span> <strong>{TIDE_NAME[tide.tide]}.</strong> Next low tide at {nzClock(tide.nextLow)}.</p>}
          {moana && (
            <div className="rb-today__card">
              <img className="rb-today__face" src={artUrl('moana')} alt="" aria-hidden="true" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <div>
                <strong>Aunty Moana asks</strong>
                <p>{moana.text}</p>
                <p className="rb-today__sub">{moanaDone ? '✅ Done! Thank you.' : `${Math.min(moanaN, moana.n)} of ${moana.n} so far.`} Reward: {MOANA_REWARD.coins} coins and {MOANA_REWARD.pearls} pearl.</p>
              </div>
            </div>
          )}
          {loaded.cleanBay && (
            <p className="rb-today__row"><span aria-hidden="true">♻️</span> <strong>Clean Bay: {Math.min(loaded.cleanBay.n, loaded.cleanBay.goal)} of {loaded.cleanBay.goal}.</strong> Recycle trash to fill the meter.{loaded.boost && ' Rare fish bite more today!'}</p>
          )}
          {!loaded.cleanBay && loaded.boost && <p className="rb-today__row"><span aria-hidden="true">♻️</span> Rare fish bite more today!</p>}
          <div className="rb-today__btns">
            <button type="button" className="rb-btn rb-btn--small" onClick={() => setOverlay('clues')}>Clue board</button>
            {backend && hasCrab && <button type="button" className="rb-btn rb-btn--small" onClick={() => setOverlay('race')}>Crab races</button>}
            {backend && potReady && (
              <button
                type="button" className="rb-btn rb-btn--small rb-btn--play" disabled={potBusy}
                onClick={async () => {
                  setPotBusy(true);
                  setPanelMsg(null);
                  try {
                    const r = await backend.pullPot();
                    onProgress?.(r.progress);
                    setPotDone(r.catches.length === 0 ? 'The pot was empty. Try again next time!' : `You pulled up ${r.catches.map((c) => FISH[c.fish].name).join(', ')}.${r.coins > 0 ? ` That is ${r.coins} coins.` : ''}${r.newSpecies.length > 0 ? ' New ones for your catch book!' : ''}`);
                  } catch (e) {
                    setPanelMsg(e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.');
                  }
                  setPotBusy(false);
                }}
              >
                {potBusy ? '…' : 'Pull up the crab pot'}
              </button>
            )}
          </div>
          {potDone && <p className="rb-today__row" role="status"><span aria-hidden="true">🦀</span> {potDone}</p>}
          {panelMsg && <p className="rb-error" role="alert">{panelMsg}</p>}
          {backend && ownedLooks.length > 0 && (
            <div className="rb-looks" role="group" aria-label="Boat look">
              <strong>Boat look</strong>
              {[('' as GearId | ''), ...ownedLooks].map((id) => {
                const pic = id ? artUrl(`boat-${id}`) : artUrl('boat');
                return (
                  <button
                    key={id || 'plain'} type="button" className="rb-look" aria-pressed={p.look === id}
                    onClick={() => { backend.setLook(id).then((np) => onProgress?.(np), (e) => setPanelMsg(e instanceof Error ? e.message : 'That didn’t work.')); }}
                  >
                    {pic ? <img src={pic} alt="" width={40} height={28} aria-hidden="true" /> : <span aria-hidden="true">⛵</span>}
                    <span>{id ? GEAR[id].name : 'Plain'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      )}
      {overlay === 'clues' && <ClueBoard progress={p} onClose={() => setOverlay(null)} />}
      {overlay === 'race' && backend && <CrabRace progress={p} backend={backend} today={loaded.today} onProgress={(np) => onProgress?.(np)} onClose={() => setOverlay(null)} />}

      <ul className="rb-signs" aria-label="Fishing spots">
        {SPOTS.map((s, i) => {
          const open = spotOpen(p as never, s.id);
          const chosen = chosenSpot === s.id;
          const pos = BAY_POS[s.id];
          const locked = !open;
          const later = !locked && first && s.id !== 'wharf';
          const disabled = locked || later;
          return (
            <li key={s.id} className="rb-signwrap" style={{ ['--lx' as string]: `${pos.l[0]}%`, ['--ly' as string]: `${pos.l[1]}%`, ['--px' as string]: `${pos.p[0]}%`, ['--py' as string]: `${pos.p[1]}%` }}>
              <button
                type="button" className="rb-sign" data-state={locked ? 'locked' : later ? 'later' : chosen ? 'chosen' : 'open'} aria-pressed={chosen} disabled={disabled || busy}
                data-key={String(i + 1)} aria-label={`${s.name}${locked ? `. Locked: ${SPOT_LOCK[s.id]}` : later ? '. Opens after your first trip' : chosen ? ', chosen' : ''}`}
                onClick={() => setSpot(s.id)}
              >
                {!disabled && <KeyBadge k={String(i + 1)} />}
                <span className="rb-sign__name">{locked ? '🔒 ' : ''}{s.name}</span>
                <span className="rb-sign__line">{locked ? SPOT_LOCK[s.id] : later ? 'After your first trip' : chosen ? 'Chosen!' : SPOT_BLURB[s.id]}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="rb-dockbar">
        {first ? (
          <p className="rb-dockbar__first"><GusFace size={34} /> Your first trip is at the Wharf in the morning. Tap Go fishing!</p>
        ) : (
          <div className="rb-times" role="group" aria-label="Time of day">
            {TIMES.map((t) => {
              const open = timeOpen(p as never, t);
              return (
                <button
                  key={t} type="button" className="rb-time" aria-pressed={time === t} disabled={!open || busy} onClick={() => setTime(t)}
                  aria-label={`${TIME_NAME[t]}${open ? '' : '. Locked: needs the lantern'}`}
                >
                  <span aria-hidden="true">{open ? TIME_ICON[t] : '🔒'}</span>
                  <span>{TIME_NAME[t]}</span>
                  {!open && <small>Needs the lantern</small>}
                </button>
              );
            })}
          </div>
        )}
        {!first && !pools && (
          <BaitPicker gear={p.gear} value={chosenBait} onPick={(b) => { setBait(b); rememberBait(b); }} disabled={busy} />
        )}
        {list.length > 0 && (
          <p className="rb-finder" aria-label={`Fish finder at ${spotLabel}`}>
            <span aria-hidden="true">📡</span> Biting now: {list.map((c) => `${FISH[c.fish].name} ${Math.round(c.share * 100)}%`).join(' · ')}
          </p>
        )}
        <button type="button" className="rb-btn rb-btn--play rb-btn--big rb-go" data-key="enter" disabled={busy} onClick={() => onGo(chosenSpot, chosenTime, first || pools ? 'plain' : chosenBait)}>
          {busy ? 'Getting the rod…' : `Go fishing: ${spotLabel}, ${TIME_NAME[chosenTime]}`}
        </button>
      </div>
    </section>
  );
}
