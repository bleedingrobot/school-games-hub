/** How to play, on its own page. Every number is read from the game's settings (shared/deepglow via words.ts). */
import { useEffect, useRef } from 'react';
import { FLOORS } from '../../../shared/deepglow/floors';
import { PipFace } from './Pip';
import { RARITY_COLOUR, type RarityName } from './items';
import { rarityLabel } from './Portraits';
import { DEEPER_WORDS, howToPlay } from './words';

const RARITIES: RarityName[] = ['common', 'magic', 'rare', 'epic'];

export function HowToPlay({ onBack, onReplayGuide, busy = false, talk }: { onBack: () => void; onReplayGuide: () => void; busy?: boolean; talk?: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="dg-howto" aria-labelledby="dg-how-h">
      <header className="dg-top">
        <div className="dg-top__title">
          <h2 id="dg-how-h" className="dg-logo" tabIndex={-1} ref={heading}>How to play</h2>
        </div>
        <div className="dg-top__buttons">
          <button type="button" className="dg-btn dg-btn--ghost" disabled={busy} onClick={onReplayGuide}><PipFace size={26} /> Replay the guide</button>
          <button type="button" className="dg-btn" data-key="enter esc" onClick={onBack}>Back</button>
        </div>
      </header>
      <div className="dg-howto__body">
        {howToPlay().map((h) => (
          <section key={h.id} className="dg-howto__card">
            <h3 className="dg-h3">
              {h.title}
              {talk && <button type="button" className="dg-say" aria-label={`Read “${h.title}” to me`} onClick={() => talk(h.text)}>🔈</button>}
            </h3>
            <p>{h.text}</p>
            {h.id === 'loot' && (
              <ul className="dg-rarities" aria-label="Treasure kinds">
                {RARITIES.map((r) => <li key={r} style={{ color: RARITY_COLOUR[r] }}>{rarityLabel(r)}</li>)}
              </ul>
            )}
            {h.id === 'floors' && (
              <ol className="dg-howto__floors">
                {FLOORS.map((f) => <li key={f.id}><strong>{f.name}.</strong> {f.news}</li>)}
              </ol>
            )}
            {h.id === 'floors' && <p><strong>{DEEPER_WORDS.title}.</strong> {DEEPER_WORDS.howTo}</p>}
          </section>
        ))}
      </div>
    </section>
  );
}
