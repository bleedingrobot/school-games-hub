/** The Catch Book: tabs for the cards, sets, notes, trophy wall and aquarium. */
import { useEffect, useRef, useState } from 'react';
import { FISH, FISH_IDS, kindOf, type FishId } from '../../../shared/reel/fish';
import { speciesCount } from '../../../shared/reel/collection';
import { chances } from '../../../shared/reel/bites';
import { SPOT_IDS, TIMES, spotById, type Time } from '../../../shared/reel/config';
import type { PublicProgress } from './api';
import type { ReelBackend } from './backend';
import { CatchBook } from './CatchBook';
import { SetsTab } from './SetsTab';
import { NotesBook } from './NotesBook';
import { TrophyWall } from './TrophyWall';
import { Aquarium } from './Aquarium';
import './book.css';
import { HubButtons } from './HubButtons';

const WHEN: Record<Time, string> = { morning: 'in the morning', day: 'during the day', evening: 'in the evening', night: 'at night' };

/**
 * Where and when a fish bites best, for the "?" cards (James, 18 Dec 2026): the spot and time with the biggest share of bites,
 * plus a second time at that spot when it is nearly as good. Display only, from the same numbers the bites use.
 */
export function whereToFish(id: FishId): string {
  const kind = kindOf(id);
  if (id === 'gumboot') return 'Turns up anywhere now and then, more often at night';
  if (kind === 'legend') return 'Read the clue board on the wharf';
  if (id === 'chest') return 'Find all 4 map pieces';
  if (id === 'mermaid') return 'She appears in the Harbour, the Deep and at the Shipwreck';
  if (kind === 'junk') return 'Turns up now and then, anywhere you fish';
  if (kind === 'trash') return 'Turns up now and then, more often on windy days';
  if (kind === 'crab' || kind === 'critter') return FISH[id].season === 'spooky' ? 'Scoop it up in the Rock Pools, near Halloween' : 'Scoop it up in the Rock Pools';
  if (id === 'bottle') return 'Floats in now and then, anywhere you fish';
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

type Tab = 'book' | 'sets' | 'notes' | 'trophies' | 'tank';
const TABS: { id: Tab; label: string }[] = [
  { id: 'book', label: 'Catch Book' }, { id: 'sets', label: 'Sets' }, { id: 'notes', label: 'Notes' },
  { id: 'trophies', label: 'Trophy wall' }, { id: 'tank', label: 'Aquarium' },
];

export function FishLog({ progress, onBack, backend, onProgress }: {
  progress: PublicProgress; onBack: () => void; backend?: ReelBackend; onProgress?: (p: PublicProgress) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [tab, setTab] = useState<Tab>('book');
  useEffect(() => heading.current?.focus(), []);
  const n = speciesCount(progress as never);
  return (
    <section className="rb-log" aria-labelledby="rb-log-h">
      <header className="rb-top">
        <div className="rb-top__title">
          <h2 id="rb-log-h" className="rb-logo" tabIndex={-1} ref={heading}>Catch <span>book</span></h2>
          <p className="rb-next">{n} of {FISH_IDS.length} kinds. Bronze, silver and gold show how big your best one was.</p>
        </div>
        <div className="rb-top__buttons">
          <button type="button" className="rb-btn rb-btn--play" data-key="enter esc" onClick={onBack}>Back to the dock</button>
          <HubButtons />
        </div>
      </header>
      <div className="rb-tabs" role="tablist" aria-label="Catch book pages">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" id={`rb-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="rb-tabpanel"
            className="rb-tab" onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <div id="rb-tabpanel" role="tabpanel" aria-labelledby={`rb-tab-${tab}`} className="rb-tabpanel">
        {tab === 'book' && <CatchBook progress={progress} />}
        {tab === 'sets' && <SetsTab progress={progress} />}
        {tab === 'notes' && <NotesBook progress={progress} />}
        {tab === 'trophies' && <TrophyWall progress={progress} />}
        {tab === 'tank' && <Aquarium progress={progress} backend={backend} onProgress={onProgress} />}
      </div>
    </section>
  );
}
