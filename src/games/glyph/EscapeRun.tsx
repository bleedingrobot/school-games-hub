/**
 * The Escape run (docs/GLYPH-PLAN.md, stage 7): walls from the temples passed, one after another, while sand slowly
 * fills the room. The walls work as in a temple (lens, arrows, show-why). No numbers tick down and nothing beeps; when the
 * sand is full the run just ends, and the walls opened still count. The server times the run.
 */
import { useEffect, useRef, useState } from 'react';
import { ESCAPE_MS } from '../../../shared/glyph/config';
import { judgeGo, type WallPlay } from '../../../shared/glyph/play';
import { noteQuestion } from '../../maths/questionLog';
import type { StartReply } from './backend';
import type { Say } from './voice';
import { WallScreen } from './WallScreen';
import { sandWords } from './words';

export function EscapeRun({ start, onEnd, say }: {
  start: StartReply;
  /** The goes made; `left`: the pupil chose to leave. */
  onEnd: (plays: WallPlay[], left: boolean) => void;
  say: Say;
}) {
  const [plays, setPlays] = useState<WallPlay[]>([]);
  const [sand, setSand] = useState(0);
  const done = useRef<WallPlay[]>([]);
  /** The wall on screen, once it has had a go. */
  const current = useRef<WallPlay | null>(null);
  const over = useRef(false);
  const end = useRef(onEnd);
  end.current = onEnd;
  const idx = plays.length;

  const finish = (left: boolean) => {
    if (over.current) return;
    over.current = true;
    // The wall on screen goes too if it has had a go, so its first go counts like any other.
    const half = current.current;
    // Left mid-wall, it's still a question answered (a wall that opened or showed its answer has noted itself).
    if (half && half.goes.length === 1 && judgeGo(start.walls[done.current.length], half.goes[0]).outcome !== 'open') {
      noteQuestion({ spot: 'Glyph wall', skipped: false, ms: half.goes[0].ms });
    }
    end.current(half ? [...done.current, half] : done.current, left);
  };
  const timeUp = useRef(finish);
  timeUp.current = finish;

  useEffect(() => {
    // The clock on the wall, not a count of ticks, so a sleeping iPad doesn't stretch the run.
    const t0 = Date.now();
    const tick = window.setInterval(() => {
      const gone = Date.now() - t0;
      setSand(Math.min(1, gone / ESCAPE_MS));
      if (gone >= ESCAPE_MS) timeUp.current(false);
    }, 1000);
    return () => window.clearInterval(tick);
  }, []);

  const marks = plays.map((p) => (p.goes.length === 1 && p.goes[0].pick !== null ? 'first' : 'help') as 'first' | 'help');
  return (
    <div className="gg-escape">
      <div className="gg-sand" role="img" aria-label={`Sand timer: ${sandWords(sand)}`}>
        <span className="gg-sand__fill" style={{ width: `${Math.round(sand * 100)}%` }} />
        <span className="gg-sand__words" aria-hidden="true">⏳ {sandWords(sand)}</span>
      </div>
      <WallScreen
        key={idx}
        wall={start.walls[idx]}
        index={idx}
        total={start.walls.length}
        leaveLabel="Leave run"
        templeName="Escape run"
        help={start.help}
        marks={marks}
        onGo={(play) => (current.current = play)}
        onDone={(play) => {
          if (over.current) return;
          done.current = [...done.current, play as WallPlay];
          current.current = null;
          setPlays(done.current);
          if (done.current.length >= start.walls.length) finish(false);
        }}
        onLeave={() => finish(true)}
        say={say}
      />
    </div>
  );
}
