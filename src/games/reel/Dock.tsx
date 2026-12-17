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
import { KeyBadge } from '../../kit';
import type { LoadReply, PublicProgress } from './api';
import { preload } from './art';
import { GusFace } from './Gus';
import { HubButtons } from './HubButtons';
import { BAY_POS, drawBay } from './renderer';
import { playSlice } from './sounds';
import { useSound } from '../../sound';
import { SPOT_BLURB, SPOT_LOCK, TIME_ICON, TIME_NAME } from './words';

type Pub = PublicProgress;

export function Dock({ loaded, onGo, onShed, onLog, onHowTo, busy, error, voice, talk, guideLine }: {
  loaded: LoadReply;
  onGo: (spot: SpotId, time: Time) => void;
  onShed: () => void;
  onLog: () => void;
  onHowTo: () => void;
  busy: boolean;
  error: string | null;
  voice?: { on: boolean; setOn: (on: boolean) => void; available: boolean };
  talk?: (text: string) => void;
  /** Gus's line for a first visit (said once, shown under the next-step line). */
  guideLine?: string | null;
}) {
  const p = loaded.progress as Pub;
  const first = p.trips === 0;
  const [spot, setSpot] = useState<SpotId>(() => (spotOpen(p as never, p.lastSpot) ? p.lastSpot : 'wharf'));
  const [time, setTime] = useState<Time>(() => (timeOpen(p as never, p.lastTime) ? p.lastTime : 'morning'));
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
  const list = p.gear.finder > 0 ? chances(chosenSpot, chosenTime).slice(0, 6) : [];
  const logged = speciesCount(p as never);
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
          <span className="rb-wallet" aria-label={`${p.coins} coins to spend, ${logged} of ${FISH_IDS.length} fish in your fish log`}>
            <span><span className="rb-ico rb-ico--coin" aria-hidden="true" />{p.coins}</span>
          </span>
          <button type="button" className="rb-btn" data-key="s" onClick={onShed}>Tackle shed</button>
          <button type="button" className="rb-btn" data-key="l" onClick={onLog}>Fish log {logged}/{FISH_IDS.length}</button>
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
        {list.length > 0 && (
          <p className="rb-finder" aria-label={`Fish finder at ${spotLabel}`}>
            <span aria-hidden="true">📡</span> Biting now: {list.map((c) => `${FISH[c.fish].name} ${Math.round(c.share * 100)}%`).join(' · ')}
          </p>
        )}
        <button type="button" className="rb-btn rb-btn--play rb-btn--big rb-go" data-key="enter" disabled={busy} onClick={() => onGo(chosenSpot, chosenTime)}>
          {busy ? 'Getting the rod…' : `Go fishing: ${spotLabel}, ${TIME_NAME[chosenTime]}`}
        </button>
      </div>
    </section>
  );
}
