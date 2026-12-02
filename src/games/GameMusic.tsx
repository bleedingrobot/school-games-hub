/**
 * Background music behind the easy and complex maths games (James, 25 Nov 2026 NZ): one looping track per game, made
 * on James's PC with a local music model (src/games/classlive/music/game-<id>.mp3), kept on or off on this device (the
 * same switch as Class Live's music on iPads). A game with no track yet plays nothing and shows no button.
 *
 * The switch sits in each game's own top row of buttons, beside Hub and Sound (<MusicButton>), never floating over the
 * game (James, 2 Dec 2026: the old corner button sat at the bottom and covered game buttons). Where the device lets a
 * page set the volume, tapping 🎵 opens a small panel under it with the on/off switch and a volume slider; elsewhere
 * (iPhones) the tap just turns it on or off.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
  useMusic(has ? track : null, true);
  useEffect(() => {
    pageId = has ? id : null;
    listeners.forEach((fn) => fn());
    return () => { pageId = null; listeners.forEach((fn) => fn()); };
  }, [id, has]);
  return null;
}

/**
 * The 🎵 switch for a game's top row. `className` is the game's own button style so it matches Hub and Sound.
 * `track` names a track outright (a game outside the hub page, or one with its own); otherwise the page's game track.
 */
export function MusicButton({ className, track }: { className: string; track?: Track }) {
  const id = usePageId();
  const t: Track | null = track ?? (id ? `game-${id}` : null);
  const { on, volume } = useMusicSettings();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  if (!t || !trackUrl(t)) return null;
  // The panel opens towards the middle of the screen, so it never runs off the edge.
  const rightSide = () => { const r = box.current?.getBoundingClientRect(); return !!r && r.left + r.width / 2 > window.innerWidth / 2; };
  const toggle = () => setMusic(on ? { on: false } : { on: true, volume: volume > 0 ? volume : 0.35 });
  return (
    <span className="game-music-btn" ref={box}>
      <button
        type="button" className={`${className}${on ? '' : ' game-music-btn--off'}`} aria-pressed={on} aria-label="Music"
        aria-expanded={canSetVolume ? open : undefined} onClick={canSetVolume ? () => setOpen(!open) : toggle}
        title={on ? 'Music is on' : 'Music is off'}
      >
        <span aria-hidden="true">{on ? '🎵' : '🔇'}</span>
      </button>
      {open && (
        <span className={`game-music-pop${rightSide() ? ' game-music-pop--right' : ''}`} role="group" aria-label="Music">
          <button type="button" className="game-music-pop__switch" aria-pressed={on} onClick={toggle}>{on ? '🎵 Music on' : '🔇 Music off'}</button>
          {on && (
            <input type="range" className="cl-music__vol" min={0} max={100} step={5} value={Math.round(volume * 100)} aria-label="Music volume"
              onChange={(e) => setMusic({ volume: Number(e.target.value) / 100 })} />
          )}
        </span>
      )}
    </span>
  );
}
