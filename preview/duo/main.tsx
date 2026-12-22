/**
 * The smallest two-player game (shared/duo/example.ts), to try the match room and as the pattern for a new game's screen
 * (docs/game-guide/12-two-player-live.md). Against the computer it needs nothing:
 *
 *   PREVIEW=duo npx vite --config vite.game-preview.config.ts
 *
 * For two real browsers, run the rooms on this computer too (`npm run duo:rooms`), then open ?match=1&seat=0 in one browser
 * and ?match=1&seat=1 in the other. A new match number is a new match.
 */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { tug, type TugView } from '../../shared/duo/example';
import type { DuoRules } from '../../shared/duo/types';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../src/duo/DuoBits';
import { DuoQuestion } from '../../src/duo/DuoQuestion';
import { trialDuo } from '../../src/duo/trial';
import { useDuoMatch } from '../../src/duo/useDuoMatch';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || null;
const seat = params.get('seat') === '1' ? 1 : 0;
const { backend } = trialDuo('tug', { match: match ?? undefined, seat, rooms: params.get('rooms') ?? 'http://localhost:8787' });
const SOLO = { rival: 'Pip', me: 'You', setup: null };
const rules = tug as DuoRules;

function Tug() {
  const [view, setView] = useState<TugView | null>(null);
  const [asked, setAsked] = useState(0);
  const last = useRef(0);
  const duo = useDuoMatch({ backend, rules, match, solo: match ? null : SOLO, onView: (v) => setView(v as TugView) });
  const me = duo.info?.seat ?? 0;
  const playing = duo.info?.phase === 'play';
  const mine = view?.pause?.answered[me] ?? 0;
  // One question at a time while the break is on and I have some left.
  const asking = playing && !!view?.pause && mine < 2;
  const key = `${duo.info?.n}:${asked}`;
  if (view?.pause) last.current = view.pause.ms;
  return (
    <main style={{ position: 'fixed', inset: 0, background: '#bfe3c0', display: 'grid', placeItems: 'center' }}>
      <DuoNotice duo={duo} />
      <div style={{ width: 'min(700px, 92vw)', textAlign: 'center' }}>
        <div style={{ position: 'relative', height: 18, borderRadius: 9, background: '#c49a5a' }}>
          <i data-testid="ribbon" data-at={view?.at ?? 0} style={{ position: 'absolute', top: -14, left: `calc(${50 + (view?.at ?? 0) * (me ? -0.5 : 0.5)}% - 8px)`, width: 16, height: 46, background: '#d3302f', transition: 'left 80ms linear' }} />
        </div>
        <p>{duo.info?.seats.map((s) => s.name).join(' against ')}{view && !view.pause && ` · pull! ${Math.ceil(view.pullMs / 1000)}s`}</p>
        {view?.pause && !asking && playing && <p>Waiting for the other answers…</p>}
        <button type="button" className="duo-btn duo-btn--main" disabled={!playing || !!view?.pause} onPointerDown={() => duo.input('pull')}>Pull!</button>
        {duo.end && duo.info?.phase === 'over' && <h2 data-testid="result">{duo.end.winner === me ? 'You won!' : 'They won!'}</h2>}
        <DuoAgain duo={duo} onLeave={() => duo.leave()} />
      </div>
      {asking && <DuoQuestion key={key} duo={duo} game="tug" activity="pull" title="Get stronger!" note="Right answers make you pull harder." reward="Stronger!" onDone={() => setAsked((n) => n + 1)} />}
      <DuoCheers duo={duo} />
      <DuoWait duo={duo} title="Tug of war" onLeave={() => duo.leave()} />
    </main>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<Tug />);
