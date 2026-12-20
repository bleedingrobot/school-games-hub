/**
 * The shared phone parts every game uses (James, 30 Nov 2026: every game reviewed on a phone, each with its own way round).
 *
 * - PhoneFullScreenButton: the ⛶ switch for a game's own button row (on phones that can go full screen; not iPhones).
 * - TurnPhoneCard: a friendly "Turn your phone sideways" (or upright) card, shown only on a phone held the wrong way for
 *   that game. Computers, Chromebooks and iPads never see it: it lives behind phone-only screen sizes.
 * - useTouchScreen: puts `is-touch` on the page while a touch screen is in use, so keyboard hints (`.kb-hint`, `kbd`)
 *   can hide there.
 */
import { useEffect, useState } from 'react';
import { canFullScreen, enterFullScreen, exitFullScreen, useFullScreen } from './phoneFullScreen';

type LockableOrientation = ScreenOrientation & { lock?: (way: string) => Promise<void> };
/** Android phones can turn a full-screen page round for the player; iPhones can't (no full screen, no lock). */
const canLockTurn = () => canFullScreen() && typeof screen !== 'undefined' && typeof (screen.orientation as LockableOrientation | undefined)?.lock === 'function';

/** Goes full screen, then locks the screen the game's way round (Android). Must run straight after a tap. */
function turnForMe(want: PhoneWay) {
  enterFullScreen();
  // The lock only works once full screen has begun, so wait for it a moment.
  const lock = () => (screen.orientation as LockableOrientation).lock?.(want).catch(() => {});
  if (document.fullscreenElement) lock();
  else document.addEventListener('fullscreenchange', lock, { once: true });
}
import './phoneKit.css';

export function PhoneFullScreenButton({ className = '' }: { className?: string }) {
  const full = useFullScreen();
  if (!canFullScreen()) return null;
  return (
    <button
      type="button" className={`phone-fullbtn ${className}`} aria-pressed={full} onClick={() => (full ? exitFullScreen() : enterFullScreen())}
      title={full ? 'Leave full screen' : 'Full screen'}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {full
          ? <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" />
          : <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />}
      </svg>
      <span className="sr-only">{full ? 'Leave full screen' : 'Full screen'}</span>
    </button>
  );
}

/** The way round a game plays best on a phone. */
export type PhoneWay = 'landscape' | 'portrait';

/**
 * On Android phones a "Turn it for me" button goes full screen and locks the screen the right way round.
 * Shown over the game only on a phone held the wrong way: a landscape game on a narrow upright phone (max-width 480px),
 * or a portrait game on a short sideways phone (max-height 520px). "Play anyway" hides it until the game is opened again;
 * with `game` set it stays hidden for that game until the browser tab closes (so a menu shown again and again asks once).
 */
export function TurnPhoneCard({ want, game }: { want: PhoneWay; game?: string }) {
  const key = game ? `turn-phone-shut:${game}` : '';
  const [shut, setShut] = useState(() => {
    try { return !!key && sessionStorage.getItem(key) === '1'; } catch { return false; }
  });
  if (shut) return null;
  return (
    <div className={`turn-phone turn-phone--want-${want}`} role="dialog" aria-label={want === 'landscape' ? 'Turn your phone sideways' : 'Turn your phone upright'}>
      <div className="turn-phone__card">
        <span className="turn-phone__phone" aria-hidden="true"><span /></span>
        <p className="turn-phone__title">{want === 'landscape' ? 'Turn your phone sideways' : 'Turn your phone upright'}</p>
        <p className="turn-phone__why">This game fits your screen best that way round.</p>
        {canLockTurn() && (
          <button type="button" className="turn-phone__turn" onClick={() => turnForMe(want)}>Turn it for me</button>
        )}
        <button type="button" className="turn-phone__anyway" onClick={() => {
          setShut(true);
          try { if (key) sessionStorage.setItem(key, '1'); } catch { /* private mode: it just asks again next time */ }
        }}>Play anyway</button>
      </div>
    </div>
  );
}

const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** Marks the page `is-touch` on a touch screen (and after any touch), and takes it off again after a real mouse move. */
export function useTouchScreen() {
  useEffect(() => {
    const root = document.documentElement;
    const set = (on: boolean) => root.classList.toggle('is-touch', on);
    set(coarse());
    const touched = (e: PointerEvent) => { if (e.pointerType === 'touch' || e.pointerType === 'pen') set(true); };
    const moused = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !coarse()) set(false); };
    window.addEventListener('pointerdown', touched, true);
    window.addEventListener('pointermove', moused, true);
    return () => {
      window.removeEventListener('pointerdown', touched, true);
      window.removeEventListener('pointermove', moused, true);
      set(false);
    };
  }, []);
}
