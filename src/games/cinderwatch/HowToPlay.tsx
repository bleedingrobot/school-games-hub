import { useEffect, useRef } from 'react';
import { speak } from '../../speech';
import { howToPlay, VOICE_FOLDER } from './words';

/** How to play, every number from shared/cinderwatch/config.ts. Each card can be read aloud. */
export function HowToPlay({ onClose }: { onClose: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), []);
  return (
    <div className="cw-sheet" role="dialog" aria-modal="true" aria-labelledby="cw-howto-title">
      <div className="cw-sheet__box">
        <h2 id="cw-howto-title" ref={head} tabIndex={-1}>How to play Cinderwatch</h2>
        <ul className="cw-howto">
          {howToPlay().map((h) => (
            <li key={h.title}>
              <strong>{h.title}</strong>
              <p>{h.text}</p>
              <button type="button" className="cw-btn cw-btn--small cw-btn--ghost" onClick={() => speak(h.text, VOICE_FOLDER)} aria-label={`Hear: ${h.title}`}>🔈 Hear it</button>
            </li>
          ))}
        </ul>
        <button type="button" className="cw-btn cw-btn--play" onClick={onClose}>Got it</button>
        <p className="cw-credit">Cinderwatch is an open-source game by kevintngo (MIT licence), changed for our school.</p>
      </div>
    </div>
  );
}
