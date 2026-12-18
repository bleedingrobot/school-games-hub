/** The Aquarium tab: pick caught kinds and owned decorations, then save. */
import { useEffect, useState } from 'react';
import { TANK_SIZE } from '../../../shared/reel/extras';
import { FISH, FISH_IDS, type FishId } from '../../../shared/reel/fish';
import { DECO_IDS, GEAR, type GearId } from '../../../shared/reel/gear';
import type { PublicProgress } from './api';
import type { ReelBackend } from './backend';
import { artUrl } from './art';
import { FishPic } from './FishPic';

export function Aquarium({ progress, backend, onProgress }: { progress: PublicProgress; backend?: ReelBackend; onProgress?: (p: PublicProgress) => void }) {
  const [fish, setFish] = useState<FishId[]>(progress.tank?.fish ?? []);
  const [deco, setDeco] = useState<GearId[]>(progress.tank?.deco ?? []);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  useEffect(() => { setFish(progress.tank?.fish ?? []); setDeco(progress.tank?.deco ?? []); }, [progress.tank]);
  const caught = FISH_IDS.filter((id) => progress.log[id]);
  const owned = DECO_IDS.filter((id) => (progress.gear[id] ?? 0) > 0);
  const toggle = <T,>(list: T[], v: T, set: (l: T[]) => void, max = 99) => {
    setState('idle');
    set(list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);
  };
  const save = async () => {
    if (!backend) return;
    setState('saving');
    try {
      const p = await backend.setTank(fish, deco);
      onProgress?.(p);
      setState('saved');
    } catch { setState('error'); }
  };
  const back = artUrl('tank');
  return (
    <div className="rb-aqua">
      <div className="rb-tank" style={back ? { backgroundImage: `url(${back})` } : undefined} role="img" aria-label={`Your aquarium with ${fish.length} fish`}>
        {fish.map((id, i) => (
          <span key={id} className="rb-swimmer" style={{ top: `${8 + (i % 3) * 24}%`, animationDuration: `${9 + i * 2}s`, animationDelay: `${-i * 3}s` }}>
            <FishPic id={id} width={72} height={44} />
          </span>
        ))}
        <span className="rb-decos">
          {deco.map((id) => {
            const url = artUrl(id);
            return url ? <img key={id} src={url} alt="" className="rb-deco" /> : <span key={id} className="rb-deco rb-deco--text">{GEAR[id].name}</span>;
          })}
        </span>
      </div>
      <p className="rb-next">Fish in the tank: {fish.length} of {TANK_SIZE}. Tap a catch to add it or take it out.</p>
      {caught.length === 0 && <p className="rb-dim">Catch something first, then you can put it in your tank.</p>}
      <ul className="rb-pick">
        {caught.map((id) => (
          <li key={id}>
            <button type="button" className="rb-pickbtn" aria-pressed={fish.includes(id)} onClick={() => toggle(fish, id, setFish, TANK_SIZE)}>
              <FishPic id={id} width={56} height={34} />
              <span>{FISH[id].name}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="rb-next">Decorations</p>
      {owned.length === 0 && <p className="rb-dim">Buy decorations at the tackle shed to put them in your tank.</p>}
      <ul className="rb-pick">
        {owned.map((id) => (
          <li key={id}>
            <button type="button" className="rb-pickbtn" aria-pressed={deco.includes(id)} onClick={() => toggle(deco, id, setDeco)}>
              {artUrl(id) && <img src={artUrl(id)} alt="" width={40} height={40} />}
              <span>{GEAR[id].name}</span>
            </button>
          </li>
        ))}
      </ul>
      {backend && <button type="button" className="rb-btn rb-btn--play" disabled={state === 'saving'} onClick={save}>{state === 'saving' ? 'Saving...' : 'Save my tank'}</button>}
      <p role="status" className="rb-next">{state === 'saved' ? 'Saved!' : state === 'error' ? 'Could not save. Try again.' : ''}</p>
    </div>
  );
}
