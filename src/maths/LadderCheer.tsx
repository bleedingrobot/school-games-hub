/**
 * The ladder pop-up (James, 5 Dec 2026): cheers a pupil's ladder moving (ladderCheers.ts), in any maths game, between
 * questions. It never shows while a question box is open, and it never blocks the game: it sits at the top of the screen,
 * taps go through it to the game (except its own close button), and it goes by itself after a few seconds.
 */
import { useEffect, useRef, useState } from 'react';
import { playSound } from '../games/sounds';
import { useSound } from '../sound';
import { openQuestion } from './questionLog';
import { cheerShown, useNextCheer } from './ladderWatch';
import type { Cheer } from './ladderCheers';
import './ladderCheer.css';

/** No question box for this long before a cheer shows (the game has moved on from the answer). */
export const QUIET_MS = 700;
/** How long a cheer stays: the big ones a little longer. */
export const SHOW_MS: Record<Cheer['kind'], number> = { halfway: 5000, secure: 6000, ticked: 7000, fluent: 7000 };
/** A cheer cut short by a new question before this shows again later. */
const SEEN_MS = 2500;
const POLL_MS = 250;

const CONFETTI = 18;

export function LadderCheer() {
  const waiting = useNextCheer();
  const [showing, setShowing] = useState<Cheer | null>(null);
  const { soundOn } = useSound();
  const shownAt = useRef(0);

  // Wait for a quiet moment between questions, then show.
  useEffect(() => {
    if (!waiting || showing) return;
    let quietSince = openQuestion() ? 0 : performance.now();
    const t = window.setInterval(() => {
      const now = performance.now();
      if (openQuestion()) {
        quietSince = 0;
        return;
      }
      if (!quietSince) quietSince = now;
      if (now - quietSince < QUIET_MS) return;
      window.clearInterval(t);
      shownAt.current = now;
      setShowing(waiting);
    }, POLL_MS);
    return () => window.clearInterval(t);
  }, [waiting, showing]);

  useEffect(() => {
    if (!showing || !soundOn) return;
    playSound(showing.kind === 'halfway' || showing.kind === 'secure' ? 'medal' : 'win');
  }, [showing, soundOn]);

  // Goes by itself, or steps aside when the next question opens (shown again later if it was cut very short).
  useEffect(() => {
    if (!showing) return;
    const done = window.setTimeout(() => close(true), SHOW_MS[showing.kind]);
    const t = window.setInterval(() => {
      if (openQuestion()) close(performance.now() - shownAt.current >= SEEN_MS);
    }, POLL_MS);
    return () => {
      window.clearTimeout(done);
      window.clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing]);

  function close(seen: boolean) {
    if (seen) cheerShown(showing);
    setShowing(null);
  }

  if (!showing) return null;
  return (
    <div className={`ladder-cheer ladder-cheer--${showing.kind}`} role="status" aria-live="polite">
      <div className="ladder-cheer__card">
        <div className="ladder-cheer__confetti" aria-hidden="true">
          {Array.from({ length: CONFETTI }, (_, i) => (
            <i key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>
        <span className="ladder-cheer__emoji" aria-hidden="true">
          {showing.emoji}
        </span>
        <div className="ladder-cheer__words">
          <strong className="ladder-cheer__title">{showing.title}</strong>
          <span className="ladder-cheer__line">{showing.line}</span>
          <span className="ladder-cheer__next">{showing.next}</span>
        </div>
        <button type="button" className="ladder-cheer__close" aria-label="Close" onClick={() => close(true)}>
          ✕
        </button>
      </div>
    </div>
  );
}
