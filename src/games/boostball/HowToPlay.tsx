/** How to play, on its own page: the rules (read aloud on tap), the cups and the keys. */
import { useEffect, useRef } from 'react';
import { CUPS } from '../../../shared/boostball/config';
import { CONTROLS, CUP_LINES, howToPlay } from './words';

export function HowToPlay({ onBack, talk }: { onBack: () => void; talk: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="bb-panel bb-panel--wide bb-howto" aria-labelledby="bb-how-h">
      <div className="bb-top">
        <h2 id="bb-how-h" className="bb-title" tabIndex={-1} ref={heading}>❓ How to play</h2>
        <button type="button" className="bb-btn" onClick={onBack}>Back</button>
      </div>
      <ul className="bb-rules">
        {howToPlay().map((h) => (
          <li key={h.text} className="bb-rule">
            <span className="bb-rule__icon" aria-hidden="true">{h.icon}</span>
            <span>{h.text}</span>
            <button type="button" className="bb-say" aria-label="Read it to me" onClick={() => talk(h.text)}>🔊</button>
          </li>
        ))}
      </ul>
      <h3 className="bb-h3">The cups</h3>
      <ol className="bb-rules">
        {CUPS.map((c, i) => (
          <li key={c.id} className="bb-rule">
            <span className="bb-rule__icon" aria-hidden="true">🏆</span>
            <span><strong>{c.name}</strong> ({c.size} v {c.size}). {c.blurb}</span>
            <button type="button" className="bb-say" aria-label="Read it to me" onClick={() => talk(CUP_LINES[i])}>🔊</button>
          </li>
        ))}
      </ol>
      <h3 className="bb-h3 kb-only">Keys</h3>
      <table className="bb-keys kb-only">
        <tbody>
          {CONTROLS.map((c) => <tr key={c.keys}><th scope="row"><kbd>{c.keys}</kbd></th><td>{c.does}</td></tr>)}
        </tbody>
      </table>
      <p className="bb-small touch-only">On an iPad: the stick on the left drives and steers. Tap Boost, Jump and Slide on the right.</p>
    </main>
  );
}
