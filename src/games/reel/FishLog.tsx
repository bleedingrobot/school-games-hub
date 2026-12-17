/** The fish log: every fish as a card. Fish not caught yet are dark shapes with a "?"; caught ones show how many, the best size and the size medal. */
import { useEffect, useRef } from 'react';
import { FISH, FISH_IDS } from '../../../shared/reel/fish';
import { speciesCount } from '../../../shared/reel/collection';
import type { PublicProgress } from './api';
import { FishPic } from './FishPic';
import { HubButtons } from './HubButtons';

export function FishLog({ progress, onBack }: { progress: PublicProgress; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const n = speciesCount(progress as never);
  return (
    <section className="rb-log" aria-labelledby="rb-log-h">
      <header className="rb-top">
        <div className="rb-top__title">
          <h2 id="rb-log-h" className="rb-logo" tabIndex={-1} ref={heading}>Fish <span>log</span></h2>
          <p className="rb-next">{n} of {FISH_IDS.length} kinds. Bronze, silver and gold show how big your best one was.</p>
        </div>
        <div className="rb-top__buttons">
          <button type="button" className="rb-btn rb-btn--play" data-key="enter esc" onClick={onBack}>Back to the dock</button>
          <HubButtons />
        </div>
      </header>
      <ul className="rb-logcards">
        {FISH_IDS.map((id) => {
          const e = progress.log[id];
          const f = FISH[id];
          return (
            <li key={id} className="rb-logcard" data-seen={e ? true : undefined}>
              <FishPic id={id} width={120} height={72} dark={!e} label={e ? f.name : undefined} />
              <p className="rb-logcard__name">{e ? f.name : '?'}</p>
              {e && f.reo && <p className="rb-logcard__reo">{f.reo}</p>}
              <p className="rb-logcard__line">
                {e ? <>{e.n} caught · best {(e.bestG / 1000).toFixed(e.bestG < 1000 ? 2 : 1)} kg <span className={`rb-medal rb-medal--${e.medal}`}>{e.medal}</span></> : <span className="rb-dim">Not caught yet</span>}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
