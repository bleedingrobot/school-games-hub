/** The Notes tab: notes found in bottles, map pieces and the tide map. */
import { useState } from 'react';
import { NOTES } from '../../../shared/reel/extras';
import type { PublicProgress } from './api';
import { artUrl } from './art';

export function NotesBook({ progress }: { progress: PublicProgress }) {
  const [shown, setShown] = useState<string[]>([]);
  const found = NOTES.filter((n) => progress.notes.includes(n.id));
  const paper = artUrl('note');
  return (
    <div className="rb-notes">
      <p className="rb-next">{found.length} of {NOTES.length} notes found. Map pieces: {progress.mapPieces} of 4.</p>
      {found.length === 0 && <p className="rb-dim">No notes yet. Messages in bottles turn up when you fish.</p>}
      <ul className="rb-notelist">
        {found.map((n) => (
          <li key={n.id} className="rb-note" style={paper ? { backgroundImage: `url(${paper})` } : undefined}>
            {n.kind === 'map' && <p className="rb-note__tag">Map piece {n.id.replace('map', '')} of 4</p>}
            {n.kind === 'tidemap' && <p className="rb-note__tag">Tide map</p>}
            {(n.kind === 'joke' || n.kind === 'riddle' || n.kind === 'fact') && <p className="rb-note__tag">{n.kind === 'joke' ? 'Joke' : n.kind === 'riddle' ? 'Riddle' : 'Fun fact'}</p>}
            <p className="rb-note__text">{n.text}</p>
            {n.answer && (shown.includes(n.id)
              ? <p className="rb-note__answer">{n.answer}</p>
              : <button type="button" className="rb-btn rb-btn--ghost rb-btn--small" onClick={() => setShown((s) => [...s, n.id])}>Show answer</button>)}
          </li>
        ))}
      </ul>
    </div>
  );
}
