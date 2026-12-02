import { useState } from 'react';
import { hasUnlock } from '../../../shared/century/unlocks';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import { centuryBannerArt } from './art';

const KEY = 'cq-century-banner';
const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

/** Century Club "Ladder banner" look: a pick kept on this device only, shown only in the pupil's own village. */
export function useCenturyBanner() {
  const days = useCenturyDays();
  const open = hasUnlock('clan-banner', days ?? 0);
  const [picked, setPicked] = useState(read);
  const set = (on: boolean) => { setPicked(on); try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* just not remembered */ } };
  // A pick while locked falls back to no banner.
  return { open, on: open && picked, set };
}

/** The banner hanging in the village corner (a look only). Painted picture when there is one, else drawn here. */
export function CenturyBannerHang() {
  const art = centuryBannerArt();
  return (
    <div className="cq-cbanner" aria-hidden="true">
      {art ? <img src={art} alt="" /> : <span className="cq-cbanner__cloth"><span>100</span></span>}
    </div>
  );
}

/** The switch under the village, with the lock note until it is earned. */
export function CenturyBannerToggle({ open, on, set }: { open: boolean; on: boolean; set: (on: boolean) => void }) {
  return (
    <p className="cq-cbanner-pick">
      <label>
        <input type="checkbox" checked={on} disabled={!open} onChange={(ev) => set(ev.target.checked)} /> Hang the Ladder banner in my village
      </label>{' '}
      {!open && <CenturyLock unlock="clan-banner" />}
    </p>
  );
}
