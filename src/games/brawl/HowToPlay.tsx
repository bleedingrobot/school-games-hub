/** How to play, on its own page. Every number is read from the game's settings (shared/brawl config and garage via words.ts). */
import { useEffect, useRef } from 'react';
import { SueFace } from './Sue';
import { howToPlay } from './words';

export function HowToPlay({ onBack, onReplayGuide, busy = false, talk }: { onBack: () => void; onReplayGuide: () => void; busy?: boolean; talk?: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="bb-howto" aria-labelledby="bb-how-h">
      <header className="bb-top">
        <div className="bb-top__title">
          <h2 id="bb-how-h" className="bb-logo" tabIndex={-1} ref={heading}>How to play</h2>
        </div>
        <div className="bb-top__buttons">
          <button type="button" className="bb-btn bb-btn--ghost" disabled={busy} onClick={onReplayGuide}><SueFace size={26} /> Replay the guide</button>
          <button type="button" className="bb-btn" data-key="enter esc" onClick={onBack}>Back</button>
        </div>
      </header>
      <div className="bb-howto__body">
        {howToPlay().map((h) => (
          <section key={h.id} className="bb-howto__card">
            <h3 className="bb-h3">
              {h.title}
              {talk && <button type="button" className="bb-say" aria-label={`Read “${h.title}” to me`} onClick={() => talk(h.text)}>🔈</button>}
            </h3>
            <p>{h.text}</p>
          </section>
        ))}
      </div>
    </section>
  );
}
