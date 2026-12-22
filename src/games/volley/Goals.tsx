/** Blobby Beach Volley's Goals: every achievement and the trophy with how far along the pupil is, and How to play. */
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The same goals as the migration (_volley.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number; trophy?: boolean }[] = [
  { emoji: '🏐', name: 'First Serve', how: 'Finish your first match.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Beach Buddies', how: 'Finish a match with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '⭐', name: 'Star Catcher', how: 'Get 20 questions right in the star breaks.', have: (t) => t.won.stars ?? 0, goal: 20 },
  { emoji: '🕶️', name: 'Beach Style', how: 'Win 3 new looks.', have: (t) => t.won.look ?? 0, goal: 3 },
  { emoji: '🌟', name: 'Golden Touch', how: 'Win 6 gold stars on the Beach Tour.', have: (t) => t.won.gold ?? 0, goal: 6 },
  { emoji: '🏖️', name: 'Sandy Toes', how: 'Finish 30 matches.', have: (t) => t.finishes, goal: 30 },
  { emoji: '📅', name: 'Beach Every Day', how: 'Finish a match on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '🥇', name: 'Tour Champion', how: 'Win 24 gold stars on the Beach Tour.', have: (t) => t.won.gold ?? 0, goal: 24 },
  { emoji: '👑', name: 'Best Dressed Blob', how: 'Win 20 new looks.', have: (t) => t.won.look ?? 0, goal: 20 },
  { emoji: '🏆', name: 'Golden Beach Ball Trophy', how: 'Finish a match on 20 different days.', have: (t) => t.finishDays, goal: 20, trophy: true },
];

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies | null; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="vol-cover" onClick={onClose}>
      <div className="vol-card" role="dialog" aria-modal="true" aria-labelledby="vol-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="vol-goals-title">Goals</h2>
        <ul className="vol-goals">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.have(tallies)) : 0;
            const done = have >= g.goal;
            return (
              <li key={g.name} className={`${done ? 'vol-goals__done' : ''}${g.trophy ? ' vol-goals__trophy' : ''}`}>
                <span className="vol-goals__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="vol-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="vol-goals__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span>{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="vol-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="vol-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="vol-row">
          <button type="button" className="vol-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="vol-btn vol-btn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
