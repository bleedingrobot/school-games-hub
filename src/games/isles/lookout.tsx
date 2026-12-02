/**
 * The Ladder Lookout (Century Club look, shared/century/unlocks.ts): a little tower the pupil can put on one free
 * decoration place. It is only a look, so the island saved on the server knows nothing about it: the place is kept on
 * this device (localStorage), free, never sold, and it changes no score, coin or turn.
 */
import { useSyncExternalStore } from 'react';
import { hasUnlock } from '../../../shared/century/unlocks';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import { lookoutArt } from './art';
import { Art } from './Island';

export const LOOKOUT_ID = 'isles-lookout';
const KEY = 'isles-lookout-place';
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Where the lookout stands (a decoration place number), or null for none. */
export function setLookoutPlace(place: number | null) {
  try {
    if (place === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, String(place));
  } catch {
    /* no storage: the look just isn't kept */
  }
  listeners.forEach((l) => l());
}

/** The place the pupil chose, shown only while the look is open to them (else null: the island looks as usual). */
export function useLookoutPlace(): number | null {
  const days = useCenturyDays();
  const raw = useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), read);
  const place = raw === null ? NaN : Number(raw);
  return Number.isInteger(place) && place >= 0 && hasUnlock(LOOKOUT_ID, days ?? 0) ? place : null;
}

/** The tower: the painted picture, or a drawn stand-in (stone tower, ladder up its side, a golden flag). */
export function LookoutPicture() {
  return (
    <Art
      src={lookoutArt()}
      fallback={(
        <svg className="si-lookout__drawn" viewBox="0 0 60 90" aria-hidden="true">
          <rect x="17" y="34" width="26" height="50" rx="2" fill="#c9b79a" stroke="#6b5a40" strokeWidth="2" />
          <path d="M13 36 L30 22 L47 36 Z" fill="#b5532f" stroke="#6b5a40" strokeWidth="2" />
          <rect x="25" y="42" width="10" height="9" rx="2" fill="#5a86a8" stroke="#6b5a40" strokeWidth="1.5" />
          <path d="M43 40 V84 M52 40 V84" stroke="#a9743a" strokeWidth="2.5" />
          {[46, 54, 62, 70, 78].map((y) => <path key={y} d={`M43 ${y} H52`} stroke="#a9743a" strokeWidth="2.5" />)}
          <path d="M30 22 V6" stroke="#6b5a40" strokeWidth="2" />
          <path d="M30 6 L44 10 L30 15 Z" fill="#f2c230" stroke="#b58a00" strokeWidth="1.5" />
        </svg>
      )}
    />
  );
}

/** The shelf's card for it: locked with the Century Club line, or where to stand it (free places only). */
export function LookoutCard({ free }: { free: number[] }) {
  const days = useCenturyDays();
  const place = useLookoutPlace();
  const open = hasUnlock(LOOKOUT_ID, days ?? 0);
  return (
    <li className="si-shelf__item">
      <span className="si-shelf__pic"><LookoutPicture /></span>
      <div className="si-shelf__words">
        <strong>Ladder Lookout</strong>
        <span>Free, just for you</span>
        <span className="si-shelf__does">Just pretty. Only you see it, on this device.</span>
        {!open && <CenturyLock unlock={LOOKOUT_ID} />}
        {open && place !== null && <span className="si-shelf__have">On place {place + 1}</span>}
      </div>
      {open && (
        <div className="si-places" role="group" aria-label="Where the Ladder Lookout goes">
          {free.filter((p) => p !== place).map((p) => (
            <button key={p} type="button" className="button button--light" onClick={() => setLookoutPlace(p)}>Place {p + 1}</button>
          ))}
          {place !== null && <button type="button" className="button button--light" onClick={() => setLookoutPlace(null)}>Take it down</button>}
        </div>
      )}
    </li>
  );
}
