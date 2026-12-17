/** How to play, on its own page. Every number is read from the game's settings (shared/falcon config and gear via words.ts). */
import { useEffect, useRef } from 'react';
import { WAVES } from '../../../shared/falcon/waves';
import { KeaFace } from './Kea';
import { howToPlay } from './words';

export function HowToPlay({ onBack, onReplayGuide, busy = false, talk }: { onBack: () => void; onReplayGuide: () => void; busy?: boolean; talk?: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="ff-howto" aria-labelledby="ff-how-h">
      <header className="ff-top">
        <div className="ff-top__title">
          <h2 id="ff-how-h" className="ff-logo" tabIndex={-1} ref={heading}>How to play</h2>
        </div>
        <div className="ff-top__buttons">
          <button type="button" className="ff-btn ff-btn--ghost" disabled={busy} onClick={onReplayGuide}><KeaFace size={26} /> Replay the guide</button>
          <button type="button" className="ff-btn" data-key="enter esc" onClick={onBack}>Back</button>
        </div>
      </header>
      <div className="ff-howto__body">
        {howToPlay().map((h) => (
          <section key={h.id} className="ff-howto__card">
            <h3 className="ff-h3">
              {h.title}
              {talk && <button type="button" className="ff-say" aria-label={`Read “${h.title}” to me`} onClick={() => talk(h.text)}>🔈</button>}
            </h3>
            <p>{h.text}</p>
            {h.id === 'waves' && (
              <ol className="ff-howto__waves">
                {WAVES.map((w) => <li key={w.id}><strong>{w.name}.</strong> {w.news}</li>)}
              </ol>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}
