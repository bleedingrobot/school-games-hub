/**
 * The small parts every two-player game shows round its own screen (docs/game-guide/12-two-player-live.md). Each takes the
 * match from `useDuoMatch`. Colours come from CSS variables the game sets on its own wrapper (duo.css).
 */
import { useEffect, useState } from 'react';
import { CHEERS } from '../../shared/duo/types';
import type { DuoMatchState } from './useDuoMatch';
import './duo.css';

/** Seconds until a wait ends, counted down from the room's last word. */
function useCountdown(ms: number | null): number | null {
  const [left, setLeft] = useState(ms);
  useEffect(() => {
    setLeft(ms);
    if (ms === null) return;
    const from = performance.now();
    const t = setInterval(() => setLeft(Math.max(0, ms - (performance.now() - from))), 250);
    return () => clearInterval(t);
  }, [ms]);
  return left === null ? null : Math.ceil(left / 1000);
}

/**
 * Before the first round with a friend: who is here, and the Ready button. `children` is anything to choose (a fighter, a
 * colour); `pick` is what is chosen so far. The computer starts for a friend who doesn't come in time.
 */
export function DuoWait({ duo, pick, title, children, onLeave }: { duo: DuoMatchState; pick?: unknown; title: string; children?: React.ReactNode; onLeave: () => void }) {
  const secs = useCountdown(duo.info?.startsIn ?? null);
  const info = duo.info;
  if (info && info.phase !== 'wait') return null;
  const me = info?.seats[info.seat];
  const them = info?.seats[info.seat === 0 ? 1 : 0];
  return (
    <div className="duo-cover">
      <section className="duo-card" role="dialog" aria-modal="true" aria-labelledby="duo-wait-title">
        <h2 id="duo-wait-title">{title}</h2>
        {duo.state === 'failed' ? <p role="alert">{duo.problem}</p> : !me || !them ? <p role="status">Joining the game…</p> : (
          <>
            {children}
            <ul className="duo-seats">
              {[me, them].map((s, i) => (
                <li key={i} className={s.ready ? 'duo-seats__ready' : undefined}>
                  <strong>{i === 0 ? 'You' : s.name}</strong>
                  <span>{s.ready ? 'Ready!' : s.gone ? 'Left' : i === 0 ? 'Press Ready' : 'Getting ready…'}</span>
                </li>
              ))}
            </ul>
            {secs !== null && !(me.ready && them.ready) && <p role="status">{me.ready ? `If ${them.name} isn’t here in ${secs}s, the computer starts for them.` : `${them.name} is ready! Starting in ${secs}s.`}</p>}
          </>
        )}
        <div className="duo-row">
          <button type="button" className="duo-btn" onClick={onLeave}>Leave</button>
          {me && !me.ready && duo.state !== 'failed' && <button type="button" className="duo-btn duo-btn--main" onClick={() => duo.ready(pick)}>Ready!</button>}
        </div>
      </section>
    </div>
  );
}

/** One line at the top when something is up with the wifi (mine or theirs); nothing when all is well. */
export function DuoNotice({ duo }: { duo: DuoMatchState }) {
  const info = duo.info;
  const them = info && info.seats[info.seat === 0 ? 1 : 0];
  const words = duo.state === 'failed' ? duo.problem
    : duo.state === 'back' ? 'Your wifi dropped. The computer is playing for you until you’re back…'
      : duo.friends && info?.phase === 'play' && them?.computer ? (them.gone ? `${them.name} had to go. The computer is playing for them.` : `${them.name}’s wifi dropped. The computer is playing for now.`)
        : null;
  return words ? <p className="duo-notice" role="status">{words}</p> : null;
}

/** The set cheers (no typing), and the newest from each player as a bubble. `side` puts the bubbles left and right by seat. */
export function DuoCheers({ duo, seconds = 3 }: { duo: DuoMatchState; seconds?: number }) {
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!duo.cheers.length) return;
    const t = setTimeout(() => tick((n) => n + 1), seconds * 1000 + 50);
    return () => clearTimeout(t);
  }, [duo.cheers, seconds]);
  const mine = duo.info?.seat ?? 0;
  if (!duo.friends) return null;
  return (
    <>
      {duo.cheers.filter((c) => Date.now() - c.key < seconds * 1000).map((c) => (
        <div key={c.key} className={`duo-bubble duo-bubble--${c.seat === mine ? 'me' : 'them'}`} role="status">
          <span aria-hidden="true">{CHEERS[c.cheer].emoji}</span> {CHEERS[c.cheer].words}
        </div>
      ))}
      <div className={`duo-cheers${open ? ' duo-cheers--open' : ''}`}>
        {open && CHEERS.map((c, i) => (
          <button key={c.words} type="button" className="duo-cheers__one" onClick={() => { duo.cheer(i); setOpen(false); }}>
            <span aria-hidden="true">{c.emoji}</span> {c.words}
          </button>
        ))}
        <button type="button" className="duo-cheers__tab" aria-expanded={open} aria-label={open ? 'Close cheers' : 'Send a cheer'} onClick={() => setOpen(!open)}>{open ? '✕' : '💬'}</button>
      </div>
    </>
  );
}

/** After a round: play again (both must want to) or leave. */
export function DuoAgain({ duo, onLeave, label = 'Play again' }: { duo: DuoMatchState; onLeave: () => void; label?: string }) {
  const info = duo.info;
  if (!info || info.phase !== 'over') return null;
  const me = info.seats[info.seat];
  const them = info.seats[info.seat === 0 ? 1 : 0];
  return (
    <div className="duo-again">
      {duo.friends && <p role="status">{them.gone || them.computer ? `${them.name} has gone. The computer will play for them.` : them.again ? `${them.name} wants another go!` : me.again ? `Waiting for ${them.name}…` : ''}</p>}
      <div className="duo-row">
        <button type="button" className="duo-btn" onClick={onLeave}>Leave</button>
        <button type="button" className="duo-btn duo-btn--main" disabled={me.again} onClick={duo.again}>{label}</button>
      </div>
    </div>
  );
}
