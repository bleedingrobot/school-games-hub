/**
 * /#/station (and /#/station/<code> from the QR): a Real-life Four Corners jail station with nobody signed in ("Start
 * with my class", James, 16 Dec 2026 NZ; docs/JAIL-PLAN.md). The teacher types the code from the big screen once; the
 * iPad keeps it (this browser) until the game ends, then asks for a new code. Pupils who are out tap their name on it,
 * as on a signed-in station (JailPad).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import type { JailPublic } from '../../../shared/classlive/jailServer';
import type { RoomView } from '../../../shared/classlive/server';
import { useKeepAwake } from '../../lib/keepAwake';
import type { HuntPublic } from '../../../shared/classlive/huntServer';
import { HuntPad } from './HuntPad';
import { JailPad } from './JailPad';
import { PadGuard } from './PadGuard';
import { painted } from './paintedArt';
import { stationCall, stationLink, type StationSend } from './stationLink';
import './controller.css';
// The Go and "Type a new code" buttons (.cl-btn) are styled here; without it they were tiny grey browser buttons.
import './projector.css';
import './jail.css';

const KEPT = 'classlive-jail-station';
/** How often a station asks for the room (the jail list, the start, the end). */
const LOOK_MS = 2000;

/** `team`: a Code Hunt team iPad (huntStationStep), not a jail station. */
type Kept = { room: number; key: string; team?: number };

function readKept(): Kept | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEPT) ?? 'null') as Partial<Kept> | null;
    return v && Number.isSafeInteger(v.room) && typeof v.key === 'string'
      ? { room: v.room as number, key: v.key, ...(Number.isInteger(v.team) ? { team: v.team } : {}) } : null;
  } catch {
    return null;
  }
}
function keep(v: Kept | null) {
  try {
    if (v) localStorage.setItem(KEPT, JSON.stringify(v));
    else localStorage.removeItem(KEPT);
  } catch {
    // Private browsing: the station just forgets on reload.
  }
}

export function StationPage({ call = stationCall }: { call?: StationSend } = {}) {
  const { code: fromQr } = useParams();
  const [kept, setKept] = useState<Kept | null>(() => readKept());
  const [view, setView] = useState<RoomView | null>(null);
  const [typed, setTyped] = useState(fromQr ?? '');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  useKeepAwake(!!kept);

  const forget = useCallback((why = '') => {
    keep(null);
    setKept(null);
    setView(null);
    setProblem(why);
  }, []);

  const tryCode = useCallback(async (code: string) => {
    setBusy(true);
    setProblem('');
    const out = await call({ action: 'station', code: code.replace(/\s+/g, '') });
    setBusy(false);
    const b = out.body as { room?: number; key?: string; team?: number; view?: RoomView; error?: string };
    if (out.status !== 200 || !b.room || !b.key) { setProblem(String(b.error ?? 'That code didn’t work. Try again.')); return; }
    const k: Kept = { room: b.room, key: b.key, ...(typeof b.team === 'number' ? { team: b.team } : {}) };
    keep(k);
    setKept(k);
    if (b.view) setView(b.view);
  }, [call]);

  // From the QR: straight in, unless this iPad is already a station of that game.
  useEffect(() => {
    if (fromQr && (!kept || !fromQr.startsWith(String(kept.room)))) void tryCode(fromQr);
    // Only when the page opens.
  }, []);

  const link = useMemo(() => (kept ? stationLink(kept.room, kept.key, call) : null), [kept, call]);

  // The room every couple of seconds (nobody is signed in, so no live updates).
  useEffect(() => {
    if (!link) return;
    let dead = false;
    let timer = 0;
    const look = async () => {
      const out = await link.send({ action: 'look' });
      if (dead) return;
      const b = out.body as { view?: RoomView; reason?: string };
      if (out.status === 200 && b.view) setView(b.view);
      else if (out.status === 403 && b.reason === 'gone') { forget('That game has ended. Type the new code from the big screen.'); return; }
      timer = window.setTimeout(() => void look(), LOOK_MS);
    };
    void look();
    return () => { dead = true; window.clearTimeout(timer); };
  }, [link, forget]);

  const hunt = view?.game.kind === 'hunt' ? (view.game as HuntPublic) : null;
  if (link && kept && view && hunt) {
    // Code Hunt (James, 17 Dec 2026): this iPad is its team's device, nobody signed in.
    const device = hunt.teams[kept.team ?? -1]?.device?.id ?? null;
    return (
      <div className="cl-c">
        <div className="cl-c-body">
          <PadGuard><HuntPad link={link} room={kept.room} view={view} setView={setView} me={device} station /></PadGuard>
          {view.state === 'over' && <button type="button" className="cl-btn jl-station__new" onClick={() => forget()}>Type a new code</button>}
        </div>
      </div>
    );
  }
  const g = view?.game.kind === 'jail' ? (view.game as JailPublic) : null;
  const back = g ? painted('jail', `station-${g.map}`) ?? painted('corners', `jail-${g.map}`) ?? painted('corners', `back-${g.map}`) : null;

  if (link && kept && view && g) {
    return (
      <div className="cl-c cl-c--corners jl-station">
        {back && <div className="cl-c-back" style={{ backgroundImage: `url(${back})` }} aria-hidden="true" />}
        <div className="cl-c-body">
          <PadGuard><JailPad link={link} room={kept.room} view={view} setView={setView} /></PadGuard>
          {view.state === 'over' && (
            <button type="button" className="cl-btn jl-station__new" onClick={() => forget()}>Type a new code</button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="cl-c cl-c--corners jl-station">
      <div className="cl-c-body">
        <form
          className="jl-station__entry"
          onSubmit={(e) => { e.preventDefault(); if (!busy && typed.trim()) void tryCode(typed); }}
        >
          <h1>🔢 Type the code</h1>
          <p>Type the code from the big screen (a jail station or your Code Hunt team). Nobody needs to sign in on this iPad.</p>
          <input
            className="jl-station__input" inputMode="numeric" autoComplete="off" maxLength={14} value={typed}
            onChange={(e) => setTyped(e.target.value.replace(/[^\d]/g, ''))} aria-label="Station code" placeholder="Code" autoFocus
          />
          {problem && <p className="jl-problem" role="alert">{problem}</p>}
          <button type="submit" className="cl-btn cl-btn--go" disabled={busy || !typed.trim()}>{busy ? 'One moment…' : 'Go'}</button>
          {kept && !view && <p className="jl-wait">Finding the game…</p>}
        </form>
      </div>
    </div>
  );
}
