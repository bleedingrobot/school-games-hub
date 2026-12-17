/** The Weekly Cup panel on the map (Expansion 2): this week's 3 levels, your time on each, and the class board. */
import { useEffect, useState } from 'react';
import { levelById } from '../../../shared/toonflap/levels';
import type { CupBoard } from './backend';
import { fmtSeconds, lookOf } from './MapScreen';

export function CupPanel({ load, onPlay, busy, outOfWins }: {
  load: () => Promise<CupBoard>;
  onPlay: (n: number) => void;
  busy: boolean;
  outOfWins: boolean;
}) {
  const [board, setBoard] = useState<CupBoard | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    load().then((b) => live && setBoard(b), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [load]);
  if (failed) return <p className="tf-error" role="alert">The Weekly Cup couldn’t load. Please try again soon.</p>;
  if (!board) return <p className="tf-loading" role="status">Loading the Cup…</p>;
  const mineShown = board.rows.some((r) => r.me);
  const rows = mineShown || !board.mine ? board.rows : [...board.rows, board.mine];
  const total = board.levels.reduce((sum, id) => sum + (board.times[id] ?? 0), 0);
  const flown = board.levels.filter((id) => board.times[id] !== undefined).length;
  return (
    <div className="tf-cup" role="region" aria-label="Weekly Cup">
      <p className="tf-cup__when" role="status">{board.open ? 'Closes Friday 3 pm' : 'Closed: results are in'}</p>
      <p className="tf-dim">{board.open ? 'Fly these 3 levels this week. Your best time on each one counts. Gentle wings flights do not count.' : 'A new Cup opens on Monday.'}</p>
      <ul className="tf-cup__levels">
        {board.levels.map((id) => {
          const def = levelById(id);
          if (!def) return null;
          const look = lookOf(def.n);
          const t = board.times[id];
          return (
            <li key={id}>
              <button type="button" className="tf-cup__level" style={{ ['--tf-a' as string]: look.a, ['--tf-b' as string]: look.b }} disabled={!board.open || busy || outOfWins} onClick={() => onPlay(def.n)} aria-label={`${def.name}${t !== undefined ? `, your time ${fmtSeconds(t)}` : ', not flown yet'}`}>
                <span className="tf-stop__node" aria-hidden="true"><span className="tf-stop__icon">{look.icon}</span></span>
                <span className="tf-stop__name">{def.name}</span>
                <span className="tf-stop__best">{t !== undefined ? fmtSeconds(t) : 'Not flown yet'}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {flown > 0 && <p className="tf-cup__total">{flown === board.levels.length ? `Your Cup time: ${fmtSeconds(total)}` : `${flown} of ${board.levels.length} flown. Fly all 3 to get on the board.`}</p>}
      {rows.length === 0 ? (
        <p className="tf-dim">Nobody in your class has flown all 3 yet. Be the first!</p>
      ) : (
        <table className="tf-table tf-board">
          <caption className="tf-h3">Class board this week</caption>
          <thead><tr><th scope="col">Place</th><th scope="col">Name</th><th scope="col">Time</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={`${r.place}-${i}`} className={r.me ? 'tf-board__me' : undefined}>
                <td>{r.place}</td>
                <td>{r.me && r.name !== 'You' ? `${r.name} (you)` : r.name}</td>
                <td>{fmtSeconds(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
