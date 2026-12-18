/** The fish log: every fish as a card. Fish not caught yet are dark shapes with a "?"; caught ones show how many, the best size and the size medal. */
import { useEffect, useRef } from 'react';
import { FISH, FISH_IDS, type FishId } from '../../../shared/reel/fish';
import { speciesCount } from '../../../shared/reel/collection';
import { chances } from '../../../shared/reel/bites';
import { SPOT_IDS, TIMES, spotById, type Time } from '../../../shared/reel/config';
import type { PublicProgress } from './api';
import { FishPic } from './FishPic';
import { HubButtons } from './HubButtons';

const WHEN: Record<Time, string> = { morning: 'in the morning', day: 'during the day', evening: 'in the evening', night: 'at night' };

/**
 * Where and when a fish bites best, for the "?" cards (James, 18 Dec 2026): the spot and time with the biggest share of bites,
 * plus a second time at that spot when it is nearly as good. Display only, from the same numbers the bites use.
 */
export function whereToFish(id: FishId): string {
  if (id === 'gumboot') return 'Turns up anywhere now and then, more often at night';
  let best: { spot: string; time: Time; share: number } | null = null;
  for (const spot of SPOT_IDS) for (const time of TIMES) {
    const share = chances(spot, time).find((c) => c.fish === id)?.share ?? 0;
    if (!best || share > best.share) best = { spot, time, share };
  }
  if (!best || best.share <= 0) return 'Keep fishing!';
  const b = best;
  const next = TIMES.filter((t) => t !== b.time)
    .map((time) => ({ time, share: chances(b.spot as never, time).find((c) => c.fish === id)?.share ?? 0 }))
    .sort((x, y) => y.share - x.share)[0];
  const name = (spotById(b.spot)?.name ?? '').replace(/^The /, 'the ');
  const both = next && next.share >= b.share * 0.9 ? [b.time, next.time].sort((x, y) => TIMES.indexOf(x) - TIMES.indexOf(y)) : null;
  const when = !both ? WHEN[b.time]
    : both[0] === 'morning' && both[1] === 'evening' ? 'in the morning or evening'
      : `${WHEN[both[0]]} or ${WHEN[both[1]]}`;
  return `Try ${name} ${when}`;
}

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
              {!e && <p className="rb-logcard__hint">{whereToFish(id)}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
