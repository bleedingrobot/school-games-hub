/** The noticeboard on the wharf: one clue card for each legend fish, ticked once you have caught it. */
import { useEffect, useRef } from 'react';
import { LEGENDS, LEGEND_CLUES } from '../../../shared/reel/extras';
import { FISH } from '../../../shared/reel/fish';
import type { PublicProgress } from './api';
import { artUrl } from './art';
import { FishPic } from './FishPic';

export function ClueBoard({ progress, onClose }: { progress: PublicProgress; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  const board = artUrl('noticeboard');
  return (
    <div className="rb-pop" role="dialog" aria-modal="true" aria-labelledby="rb-clue-h" onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <div className="rb-pop__card rb-clues" style={board ? { backgroundImage: `url(${board})` } : undefined}>
        <h3 id="rb-clue-h" className="rb-pop__h">Clue board</h3>
        <p className="rb-dim rb-pop__sub">Five legend fish live in the bay. Read the clues and go and find them.</p>
        <ul className="rb-cluelist">
          {LEGENDS.map((id) => {
            const got = progress.log[id] !== undefined;
            return (
              <li key={id} className="rb-clue" data-got={got}>
                <FishPic id={id} width={72} height={46} dark={!got} />
                <div>
                  <strong>{got ? FISH[id].name : 'A legend fish'}{got && <span aria-label=" caught"> ✅</span>}</strong>
                  <p>{LEGEND_CLUES[id]}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <button ref={closeRef} type="button" className="rb-btn rb-btn--play" data-key="esc" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
