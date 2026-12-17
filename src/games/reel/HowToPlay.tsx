/** How to play, on its own page. Every number is read from the game's settings (shared/reel config and gear via words.ts). */
import { useEffect, useRef } from 'react';
import { GusFace } from './Gus';
import { howToPlay } from './words';

export function HowToPlay({ onBack, onReplayGuide, busy = false, talk }: { onBack: () => void; onReplayGuide: () => void; busy?: boolean; talk?: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="rb-howto" aria-labelledby="rb-how-h">
      <header className="rb-top">
        <div className="rb-top__title">
          <h2 id="rb-how-h" className="rb-logo" tabIndex={-1} ref={heading}>How to play</h2>
        </div>
        <div className="rb-top__buttons">
          <button type="button" className="rb-btn rb-btn--ghost" disabled={busy} onClick={onReplayGuide}><GusFace size={28} /> Replay the guide</button>
          <button type="button" className="rb-btn" data-key="enter esc" onClick={onBack}>Back</button>
        </div>
      </header>
      <div className="rb-howto__body">
        {howToPlay().map((h) => (
          <section key={h.id} className="rb-howto__card">
            <h3 className="rb-h3">
              {h.title}
              {talk && <button type="button" className="rb-say" aria-label={`Read “${h.title}” to me`} onClick={() => talk(h.text)}>🔈</button>}
            </h3>
            <p>{h.text}</p>
          </section>
        ))}
      </div>
    </section>
  );
}
