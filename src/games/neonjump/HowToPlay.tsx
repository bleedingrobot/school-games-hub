/** How to play, on its own page. Every number is read from the game's settings (shared/neonjump/config.ts via words.ts). */
import { useEffect, useRef } from 'react';
import { LEVELS } from '../../../shared/neonjump/levels';
import { PixelFace } from './Pixel';
import { howToPlay } from './words';

export function HowToPlay({ onBack, onReplayGuide, busy = false, talk }: { onBack: () => void; onReplayGuide: () => void; busy?: boolean; talk?: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="nj-howto" aria-labelledby="nj-how-h">
      <header className="nj-top">
        <div className="nj-top__title">
          <h2 id="nj-how-h" className="nj-logo" tabIndex={-1} ref={heading}>How to play</h2>
        </div>
        <div className="nj-top__buttons">
          <button type="button" className="nj-btn nj-btn--ghost" disabled={busy} onClick={onReplayGuide}><PixelFace size={26} /> Replay the guide</button>
          <button type="button" className="nj-btn" data-key="enter esc" onClick={onBack}>Back</button>
        </div>
      </header>
      <div className="nj-howto__body">
        {howToPlay().map((h) => (
          <section key={h.id} className="nj-howto__card">
            <h3 className="nj-h3">
              {h.title}
              {talk && <button type="button" className="nj-say" aria-label={`Read “${h.title}” to me`} onClick={() => talk(h.text)}>🔈</button>}
            </h3>
            <p>{h.text}</p>
            {h.id === 'levels' && (
              <ol className="nj-howto__levels">
                {LEVELS.map((l) => <li key={l.id}><strong>{l.name}.</strong> {l.newThing}</li>)}
              </ol>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}
