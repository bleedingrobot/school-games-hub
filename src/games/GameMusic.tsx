/**
 * Background music behind the easy and complex maths games (James, 25 Nov 2026 NZ): one looping track per game, made
 * on James's PC with a local music model (src/games/classlive/music/game-<id>.mp3), kept on or off on this device (the
 * same switch as Class Live's music on iPads). A game with no track yet plays nothing and shows no button.
 *
 * The switch sits in each game's own top row of buttons, beside Hub and Sound (<MusicButton>), never floating over the
 * game (James, 2 Dec 2026: the old corner button sat at the bottom and covered game buttons). Where the device lets a
 * page set the volume, tapping 🎵 while it plays opens a small panel under it with an off switch and a volume slider;
 * while off, one tap turns it on. Elsewhere (iPhones) a tap just turns it on or off. Off shows the 🎵 crossed out,
 * so it never looks like a second sound button.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { canSetVolume, setMusic, trackUrl, useMusic, useMusicSettings, type Track } from './classlive/music';
import './classlive/music.css';

/** The game page now showing, so its <MusicButton>s (in the game's top row, or the hub bar above a game that keeps it) find the track. */
let pageId: string | null = null;
const listeners = new Set<() => void>();
const watch = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const usePageId = () => useSyncExternalStore(watch, () => pageId, () => null);

/** Plays the game's track and lets the page's <MusicButton>s find it. On the game page of every maths game. */
export function GameMusic({ id }: { id: string }) {
  const track: Track = `game-${id}`;
  const has = !!trackUrl(track);
  useMusic(has ? track : null, true, true);
  useEffect(() => {
    pageId = has ? id : null;
    listeners.forEach((fn) => fn());
    return () => { pageId = null; listeners.forEach((fn) => fn()); };
  }, [id, has]);
  return null;
}

/**
 * The music switch as a game sees it: whether there is a track to switch, whether it is playing, and the tap.
 */
export function useMusicSwitch(track?: Track) {
  const id = usePageId();
  const t: Track | null = track ?? (id ? `game-${id}` : null);
  const { on, volume } = useMusicSettings();
  const toggle = () => setMusic(on ? { on: false } : { on: true, volume: volume > 0 ? volume : 0.35 });
  return { has: !!t && !!trackUrl(t), playing: on, volume, toggle };
}

/**
 * The 🎵 switch for a game's top row. `className` is the game's own button style so it matches Hub and Sound.
 * `track` names a track outright (a game outside the hub page, or one with its own); otherwise the page's game track.
 */
export function MusicButton({ className, track }: { className: string; track?: Track }) {
  const { has, playing: on, volume, toggle } = useMusicSwitch(track);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!box.current?.contains(n) && !pop.current?.contains(n)) setOpen(false);
    };
    const shut = () => setOpen(false);
    document.addEventListener('pointerdown', away);
    window.addEventListener('resize', shut);
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('resize', shut); };
  }, [open]);
  if (!has) return null;
  // Off: one tap turns it on. On: a tap opens the panel (off switch + volume) where the device lets a page set the volume.
  const tap = () => {
    if (!on) { toggle(); return; }
    if (canSetVolume) setOpen(!open); else toggle();
  };
  // The panel goes on the page itself (not inside the game's top row), so no game panel can sit over it
  // (James, 3 Dec 2026: in Potion Shop it opened behind the coins panel). It opens under the button, towards the middle.
  const place = (): React.CSSProperties => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return {};
    const right = r.left + r.width / 2 > window.innerWidth / 2;
    return right ? { top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) } : { top: r.bottom + 6, left: Math.max(8, r.left) };
  };
  return (
    <span className="game-music-btn" ref={box}>
      <button
        type="button" className={`${className}${on ? '' : ' game-music-btn--off'}`} aria-pressed={on} aria-label="Music"
        aria-expanded={canSetVolume && on ? open : undefined} onClick={tap}
        title={on ? 'Music is on: tap for the volume' : 'Music is off: tap to turn it on'}
      >
        <span className="game-music-btn__note" aria-hidden="true">🎵</span>
      </button>
      {open && on && createPortal(
        <span ref={pop} className="game-music-pop" style={place()} role="group" aria-label="Music">
          <button type="button" className="game-music-pop__switch" aria-pressed={on} onClick={() => { toggle(); setOpen(false); }}>🔇 Turn music off</button>
          <input type="range" className="cl-music__vol" min={0} max={100} step={5} value={Math.round(volume * 100)} aria-label="Music volume"
            onChange={(e) => setMusic({ volume: Number(e.target.value) / 100 })} />
        </span>,
        document.body,
      )}
    </span>
  );
}
