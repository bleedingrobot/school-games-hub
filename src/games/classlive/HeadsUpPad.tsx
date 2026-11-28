/**
 * A team's iPad in Heads Up Numbers (docs/HEADSUP-PLAN.md). Between turns it says who holds it next and a teammate taps
 * Start. Then it shows the number, huge, and the clues to say (it faces the team: the holder has it on their forehead or
 * chest). A teammate taps Got it when the holder says the number, or Pass. When time is up it says who to pass it to.
 */
import { useCallback, useEffect, useState } from 'react';
import { READY_MS } from '../../../shared/classlive/headsup';
import type { HeadsUpKid, HeadsUpPublic } from '../../../shared/classlive/headsupServer';
import type { RoomView } from '../../../shared/classlive/server';
import type { ClassLiveLink } from './link';
import './headsup.css';

const teamKey = (room: number | null) => `headsup-team-${room ?? 0}`;
function savedTeam(room: number | null): number | null {
  try {
    const v = window.sessionStorage.getItem(teamKey(room));
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

export function HeadsUpPad({ link, room, view, setView, clock }: {
  link: ClassLiveLink;
  room: number | null;
  view: RoomView;
  setView: (v: RoomView) => void;
  clock: () => number;
}) {
  const g = view.game as HeadsUpPublic;
  const [team, setTeamState] = useState<number | null>(() => savedTeam(room));
  const [kid, setKid] = useState<HeadsUpKid | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [sureSkip, setSureSkip] = useState(false);
  const [flash, setFlash] = useState<{ got: boolean; at: number } | null>(null);
  const [now, setNow] = useState(() => clock());
  const live = view.state === 'live';
  const t = team !== null ? g.teams[team] : undefined;

  useEffect(() => {
    const id = window.setInterval(() => setNow(clock()), 200);
    return () => window.clearInterval(id);
  }, [clock]);
  const st = view.startedAt === null ? 0 : Math.max(0, now - view.startedAt);

  const setTeam = (n: number | null) => {
    setTeamState(n);
    setKid(null);
    try { if (n === null) window.sessionStorage.removeItem(teamKey(room)); else window.sessionStorage.setItem(teamKey(room), String(n)); } catch { /* private mode */ }
  };

  const send = useCallback(async (body: Record<string, unknown>) => {
    try {
      const out = await link.send({ room, team, ...body });
      const b = out.body as { view?: RoomView; kid?: HeadsUpKid };
      if (b.view) setView(b.view);
      if (out.status === 200 && b.kid) setKid(b.kid);
      return out;
    } catch {
      return { status: 0, body: { error: 'We lost the connection. Try again.' } as Record<string, unknown> };
    }
  }, [link, room, team, setView]);

  // The turn on this iPad: from the public view (who holds, until when), the card from the last reply.
  const holding = !!t?.holding && t.turnEnd !== null && st < t.turnEnd;
  const timeUp = !!t?.holding && t.turnEnd !== null && st >= t.turnEnd;
  const holder = t?.holder ?? null;
  // A card another iPad of the team moved on from (or an old reply) isn't shown.
  const card = holding && kid?.holding && kid.id === holder?.id && kid.card?.n === t?.cards ? kid.card : null;

  // Holding but no card here (a new card is coming, or this iPad was reloaded): ask for it, every 2 s until it comes.
  const want = live && holding && !card && holder ? holder.id : null;
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!want || busy) return;
    let dead = false;
    const id = window.setTimeout(() => {
      void send({ action: 'ask', as: want }).then(() => { if (!dead) setAgain((n) => n + 1); });
    }, again === 0 ? 300 : 2000);
    return () => { dead = true; window.clearTimeout(id); };
  }, [want, busy, send, again]);

  useEffect(() => { setSureSkip(false); setProblem(''); }, [holder?.id]);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(null), 900);
    return () => window.clearTimeout(id);
  }, [flash]);

  const start = async (id: string) => {
    setBusy(true);
    setProblem('');
    const out = await send({ action: 'play', do: 'start', as: id });
    setBusy(false);
    if (out.status !== 200) setProblem(String((out.body as { error?: string }).error ?? 'Try again.'));
  };
  const skip = async (id: string) => {
    setSureSkip(false);
    const out = await send({ action: 'play', do: 'skip', as: id });
    if (out.status !== 200) setProblem(String((out.body as { error?: string }).error ?? 'Try again.'));
  };
  const tap = async (got: boolean) => {
    if (!card || !holder || busy) return;
    setBusy(true);
    setFlash({ got, at: Date.now() });
    setKid((k) => (k ? { ...k, card: null, got: k.got + (got ? 1 : 0) } : k));
    const out = await send({ action: 'play', do: got ? 'got' : 'pass', as: holder.id, card: card.n });
    setBusy(false);
    if (out.status !== 200 && out.status !== 409) setProblem(String((out.body as { error?: string }).error ?? 'Try again.'));
  };

  if (team === null || !t) {
    return (
      <div className="hu-pad">
        <header className="hu-pad__top"><b>🤔 Heads Up Numbers</b></header>
        <p className="hu-ask">Which team is this iPad for?</p>
        <div className="hu-teams">
          {g.teams.map((x, i) => (
            <button key={x.name} type="button" className="hu-team" style={{ background: x.colour }} onClick={() => setTeam(i)}>
              <b>{x.name}</b>
              <span>{x.order.map((p) => p.name).join(', ')}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const left = t.turnEnd === null ? 0 : Math.max(0, Math.ceil((t.turnEnd - st) / 1000));
  const top = (
    <header className="hu-pad__top" style={{ background: t.colour }}>
      <b>🤔 {t.name} team · {t.score} {t.score === 1 ? 'number' : 'numbers'}</b>
      {holding ? <span className={`hu-clock ${left <= 10 ? 'hu-clock--low' : ''}`} aria-label={`${left} seconds left`}>⏱ {left}</span>
        : <button type="button" className="hu-change" onClick={() => setTeam(null)}>Change team</button>}
    </header>
  );

  if (!live) {
    return (
      <div className="hu-pad">
        {top}
        <p className="hu-ask">{view.state === 'lobby' ? 'Waiting for your teacher to start.' : 'The game has finished. Well done!'}</p>
      </div>
    );
  }

  if (holding && holder) {
    const ready = t.turnEnd !== null && st < t.turnEnd - g.turnSec * 1000;
    if (ready) {
      const n = Math.max(1, Math.ceil((t.turnEnd! - g.turnSec * 1000 - st) / 1000));
      return (
        <div className="hu-pad hu-pad--card">
          {top}
          <div className="hu-ready">
            <p>{holder.name}, hold me up! Screen to your team.</p>
            <b key={n} className="hu-count">{Math.min(n, Math.ceil(READY_MS / 1000))}</b>
          </div>
        </div>
      );
    }
    return (
      <div className="hu-pad hu-pad--card">
        {top}
        <div className={`hu-card ${card && (card.ladder || card.clues.length > 0) ? '' : 'hu-card--solo'}`} aria-live="polite">
          <div className="hu-card__main">
            <p className="hu-holder">{holder.name} is guessing · {t.got} got</p>
            {card ? <div className="hu-number" key={card.n}>{card.number}</div> : <div className="hu-number hu-number--wait">…</div>}
            <div className="hu-taps">
              <button type="button" className="hu-pass" disabled={!card || busy} onClick={() => void tap(false)}>⏭ Pass</button>
              <button type="button" className="hu-got" disabled={!card || busy} onClick={() => void tap(true)}>✅ Got it!</button>
            </div>
            {problem && <p className="hu-problem" role="alert">{problem}</p>}
          </div>
          {card && ((card.ladder || card.clues.length > 0) ? (
            <ol className="hu-clues" aria-label="Clues to say">
              <li className="hu-clues__head">Clues to say</li>
              {card.ladder && <li className="hu-clue hu-clue--own"><span aria-hidden="true">⭐</span>{card.ladder}</li>}
              {card.clues.map((c) => <li key={c} className="hu-clue">{c}</li>)}
            </ol>
          ) : <p className="hu-see">Clues are on the big screen.</p>)}
        </div>
        {flash && <div className={`hu-flash ${flash.got ? 'hu-flash--got' : ''}`} key={flash.at} aria-hidden="true">{flash.got ? '✅ Got it!' : '⏭ Pass'}</div>}
      </div>
    );
  }

  // Between turns. A turn that just ran out: the next one is whoever it passes to.
  const upNext = timeUp ? t.passTo ?? holder : holder;
  const last = timeUp && holder ? { name: holder.name, got: t.got } : t.last;
  return (
    <div className="hu-pad">
      {top}
      {upNext ? (
        <div className="hu-big">
          {last && <p className="hu-last">{timeUp ? '⏰ Time! ' : ''}{last.name} got {last.got}!</p>}
          <p className="hu-up">{last ? 'Pass the iPad to' : 'First to hold it'}</p>
          <h1 className="hu-name">{upNext.name}</h1>
          <p className="hu-tip">Hold it on your forehead or chest, screen facing your team. No peeking!</p>
          <button type="button" className="hu-start" disabled={busy} onClick={() => void start(upNext.id)}>{busy ? 'One moment…' : '▶ Start'}</button>
          {problem && <p className="hu-problem" role="alert">{problem}</p>}
          {sureSkip ? (
            <div className="hu-skip">
              <span>Skip {upNext.name}?</span>
              <button type="button" onClick={() => void skip(upNext.id)}>Yes, skip</button>
              <button type="button" onClick={() => setSureSkip(false)}>No</button>
            </div>
          ) : <button type="button" className="hu-skip-btn" onClick={() => setSureSkip(true)}>Not here today?</button>}
        </div>
      ) : <p className="hu-ask">Nobody on this team.</p>}
    </div>
  );
}
