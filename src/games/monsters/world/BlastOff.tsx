import { useEffect, useState } from 'react';
import type { LaunchTo } from '../../../../shared/monsters/world/planet';
import { scenePic } from '../art/painted';
import './blast-off.css';

/**
 * The rocket blast-off (alien world plan AW.2): a countdown from 10, the rocket shakes and lifts off through the
 * stars, then the other world. People who asked their computer for less motion get a short still card instead.
 * Tapping skips it.
 */
export function BlastOff({ to, onDone }: { to: LaunchTo; onDone: () => void }) {
  const still = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [count, setCount] = useState(still ? 0 : 10);
  const [flying, setFlying] = useState(still);
  useEffect(() => {
    if (flying) {
      const t = window.setTimeout(onDone, still ? 1600 : 3200);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => (count <= 1 ? setFlying(true) : setCount(count - 1)), 420);
    return () => window.clearTimeout(t);
  }, [count, flying, still, onDone]);
  const where = to === 'numora' ? 'Planet Numora' : 'Earth';
  return (
    <div className={`bo bo--${to}${flying ? ' is-flying' : ''}${still ? ' is-still' : ''}`} onClick={onDone} role="dialog" aria-label={`Blast off to ${where}`}>
      <div className="bo__stars" aria-hidden="true" />
      <div className="bo__planet" aria-hidden="true" />
      <div className="bo__rocket" aria-hidden="true">
        <svg viewBox="0 0 60 120" width="60" height="120">
          <path d="M30 4 C46 22 48 52 46 84 L14 84 C12 52 14 22 30 4Z" fill="#e8edf5" stroke="#3a4560" strokeWidth="3" />
          <circle cx="30" cy="40" r="9" fill="#7fd6ff" stroke="#3a4560" strokeWidth="3" />
          <path d="M14 62 L2 92 L16 86Z M46 62 L58 92 L44 86Z" fill="#ff6b5b" stroke="#3a4560" strokeWidth="3" />
          <path d="M20 84 L40 84 L36 94 L24 94Z" fill="#6b7590" />
          <path className="bo__flame" d="M22 94 Q30 128 38 94Z" fill="#ffb02e" />
        </svg>
      </div>
      <p className="bo__count" role="status" aria-live="assertive">
        {flying ? `Off to ${where}!` : count}
      </p>
      <p className="bo__skip">Tap to skip</p>
    </div>
  );
}

/**
 * The ending (alien world plan AW.5): the Star Keeper is beaten or caught and both moons light up again.
 * Tapping closes it; it closes by itself after a few seconds.
 */
export function MoonsLit({ onDone }: { onDone: () => void }) {
  const { wide, small } = scenePic('moons-lit');
  const pic = (typeof window !== 'undefined' && window.innerWidth < 700 ? small : wide) ?? wide;
  useEffect(() => {
    const t = window.setTimeout(onDone, 6000);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div
      className={`bo bo--ending${pic ? ' is-painted' : ''}`}
      style={pic ? { backgroundImage: `url(${pic})` } : undefined}
      onClick={onDone}
      role="dialog"
      aria-label="The moons shine again"
    >
      {!pic && <div className="bo__stars" aria-hidden="true" />}
      {!pic && <div className="bo__moon bo__moon--a" aria-hidden="true" />}
      {!pic && <div className="bo__moon bo__moon--b" aria-hidden="true" />}
      <p className="bo__count bo__ending" role="status">The moons shine again!</p>
      <p className="bo__skip">Tap to go on</p>
    </div>
  );
}
