/**
 * A pupil's device in Heads Up Numbers (docs/HEADSUP-PLAN.md). Everyone joins on their own device. Once the teacher has
 * made the teams, each team's first holder keeps theirs: it is the team's device, the only one with numbers on it.
 * Everyone else's says "Put your device down" and whose turn it is in their team.
 *
 * On the team's device: the holder's number, huge, and the clues to say (it faces the team: the holder has it on their
 * forehead or chest). A teammate taps Got it or Pass, and that's the turn: "Time to swap! Pass to Leo" with a 10 second
 * countdown, then Leo's name and number come up by themselves.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { SWAP_MS } from '../../../shared/classlive/headsup';
import type { HeadsUpKid, HeadsUpPublic, HeadsUpPublicTeam } from '../../../shared/classlive/headsupServer';
import type { RoomView } from '../../../shared/classlive/server';
import type { ClassLiveLink } from './link';
import './headsup.css';

function TeamList({ t, me }: { t: HeadsUpPublicTeam; me: string | null }) {
  return (
    <ol className="hu-pad-team" aria-label={`${t.name} team`}>
      {t.order.map((p) => (
        <li key={p.id} className={`${p.id === t.holder?.id ? 'hu-pad-team--on' : ''} ${p.id === me ? 'hu-pad-team--me' : ''}`}>
          {p.id === t.device?.id ? '📱 ' : ''}{p.name}{p.id === me ? ' (you)' : ''}
        </li>
      ))}
    </ol>
  );
}

function Scores({ g, mine }: { g: HeadsUpPublic; mine: number }) {
  const top = Math.max(0, ...g.teams.map((x) => x.score));
  const ties = g.teams.filter((x) => x.score === top).length;
  const order = g.teams.map((_, i) => i).sort((a, b) => g.teams[b].score - g.teams[a].score);
  return (
    <div className="hu-big hu-scores">
      <h1 className="hu-scores__head">{top > 0 && ties === 1 ? `🏆 ${g.teams[order[0]].name} team wins!` : '🤔 What a game!'}</h1>
      <ol>
        {order.map((i) => (
          <li key={i} style={{ borderColor: g.teams[i].colour }} className={i === mine ? 'hu-scores--me' : ''}>
            <b>{g.teams[i].name}{i === mine ? ' (your team)' : ''}</b>
            <span>{g.teams[i].score} {g.teams[i].score === 1 ? 'number' : 'numbers'}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HeadsUpPad({ link, room, view, setView, clock, me }: {
  link: ClassLiveLink;
  room: number | null;
  view: RoomView;
  setView: (v: RoomView) => void;
  clock: () => number;
  /** This pupil's id. */
  me: string | null;
}) {
  const g = view.game as HeadsUpPublic;
  const team = g.teams.findIndex((x) => x.order.some((p) => p.id === me));
  const t = team >= 0 ? g.teams[team] : undefined;
  const isDevice = !!t && !!me && t.device?.id === me;
  const [kid, setKid] = useState<HeadsUpKid | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [sureSkip, setSureSkip] = useState(false);
  const [flash, setFlash] = useState<{ got: boolean; at: number } | null>(null);
  const [now, setNow] = useState(() => clock());
  const live = view.state === 'live';

  useEffect(() => {
    const id = window.setInterval(() => setNow(clock()), 200);
    return () => window.clearInterval(id);
  }, [clock]);
  const st = view.startedAt === null ? 0 : Math.max(0, now - view.startedAt);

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

  const holder = t?.holder ?? null;
  const holding = !!t?.holding;
  const swapping = !!t && !t.holding && t.swapEnd !== null;
  const swapDone = swapping && st >= (t.swapEnd as number);
  // A card another reply moved on from isn't shown.
  const card = holding && kid?.holding && kid.id === holder?.id && kid.card?.n === t?.cards ? kid.card : null;

  // The team's device asks for the holder's number (every 2 s until it comes), and for the next one once the hand-over is done.
  const want = isDevice && live && holder && ((holding && !card) || swapDone) ? holder.id : null;
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!want || busy) return;
    let dead = false;
    const id = window.setTimeout(() => {
      void send({ action: 'ask', as: want }).then(() => { if (!dead) setAgain((n) => n + 1); });
    }, again === 0 ? 150 : 2000);
    return () => { dead = true; window.clearTimeout(id); };
  }, [want, busy, send, again]);

  // A new holder: their name, big, for a moment, so the team knows the device reached the right person.
  const [hello, setHello] = useState<string | null>(null);
  const lastHolder = useRef<string | null>(null);
  useEffect(() => {
    const id = holding ? holder?.id ?? null : null;
    if (id && id !== lastHolder.current && holder) {
      setHello(holder.name);
      const tm = window.setTimeout(() => setHello(null), 1600);
      lastHolder.current = id;
      return () => window.clearTimeout(tm);
    }
    if (!holding) lastHolder.current = null;
  }, [holding, holder]);

  useEffect(() => { setSureSkip(false); setProblem(''); }, [holder?.id]);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(null), 900);
    return () => window.clearTimeout(id);
  }, [flash]);

  const skip = async (id: string) => {
    setSureSkip(false);
    const out = await send({ action: 'play', do: 'skip', as: id });
    if (out.status !== 200) setProblem(String((out.body as { error?: string }).error ?? 'Try again.'));
  };
  const tap = async (got: boolean) => {
    if (!card || !holder || busy) return;
    setBusy(true);
    setFlash({ got, at: Date.now() });
    setKid((k) => (k ? { ...k, card: null } : k));
    const out = await send({ action: 'play', do: got ? 'got' : 'pass', as: holder.id, card: card.n });
    setBusy(false);
    if (out.status !== 200 && out.status !== 409) setProblem(String((out.body as { error?: string }).error ?? 'Try again.'));
  };

  // Not on a team yet: the teacher hasn't made them.
  if (!t) {
    return (
      <div className="hu-pad">
        <header className="hu-pad__top"><b>🤔 Heads Up Numbers</b></header>
        {view.state === 'over' ? <Scores g={g} mine={-1} /> : (
          <div className="hu-big">
            <p className="hu-up">You're in!</p>
            <h1 className="hu-name hu-name--mid">Waiting for the teams…</h1>
            <p className="hu-tip">Your teacher will make the teams. Keep your device for now.</p>
          </div>
        )}
      </div>
    );
  }

  const top = (
    <header className="hu-pad__top" style={{ background: t.colour }}>
      <b>🤔 {t.name} team · {t.score} {t.score === 1 ? 'number' : 'numbers'}</b>
    </header>
  );

  if (view.state === 'over') return <div className="hu-pad">{top}<Scores g={g} mine={team} /></div>;

  // Everyone but the team's device: put it down.
  if (!isDevice) {
    const nextUp = swapping ? holder : t.passTo;
    return (
      <div className="hu-pad">
        {top}
        <div className="hu-big hu-down" style={{ ['--c' as string]: t.colour }}>
          <div className="hu-down__icon" aria-hidden="true">📵</div>
          <h1 className="hu-name hu-name--mid">Put your device down</h1>
          <p className="hu-up">You're in <b style={{ color: t.colour }}>Team {t.name}</b>, waiting for your turn.</p>
          {t.device && <p className="hu-tip">📱 Your team plays on <b>{t.device.name}</b>'s device.</p>}
          {live && nextUp?.id === me && <p className="hu-you-next">⭐ You're next! Get ready to hold it.</p>}
          {live && holding && holder?.id === me && <p className="hu-you-next">🤳 It's your turn! Hold your team's device up.</p>}
          <TeamList t={t} me={me} />
        </div>
      </div>
    );
  }

  // The team's device, before the start.
  if (!live) {
    return (
      <div className="hu-pad">
        {top}
        <div className="hu-big">
          <p className="hu-up">You go first in Team {t.name}!</p>
          <h1 className="hu-name hu-name--mid">📱 Keep this device</h1>
          <p className="hu-tip">It's your team's only device. Everyone else in your team puts theirs away.</p>
          <TeamList t={t} me={me} />
          <p className="hu-wait">Waiting for your teacher to press Start…</p>
        </div>
      </div>
    );
  }

  // The hand-over: "Pass to Leo", 10 s.
  if (swapping && holder) {
    const left = Math.min(SWAP_MS / 1000, Math.max(0, Math.ceil(((t.swapEnd as number) - st) / 1000)));
    const k = Math.max(0, Math.min(1, ((t.swapEnd as number) - st) / SWAP_MS));
    return (
      <div className="hu-pad hu-pad--swap">
        {top}
        <div className="hu-big hu-swap">
          {t.last && <p className="hu-last">{t.last.got ? `✅ ${t.last.name} got it!` : `⏭ ${t.last.name} passed.`}</p>}
          <p className="hu-swap__word">Time to swap!</p>
          <p className="hu-up">Pass to</p>
          <h1 className="hu-name hu-swap__name" key={holder.id}>{holder.name}</h1>
          <div className="hu-ring" style={{ ['--k' as string]: k }} aria-label={`${left} seconds to pass it over`}>
            <b key={left}>{swapDone ? '…' : left}</b>
          </div>
          <p className="hu-tip">Hold it on your forehead or chest, screen facing your team. No peeking!</p>
          {problem && <p className="hu-problem" role="alert">{problem}</p>}
          {t.order.length > 2 && (sureSkip ? (
            <div className="hu-skip">
              <span>Skip {holder.name}?</span>
              <button type="button" onClick={() => void skip(holder.id)}>Yes, skip</button>
              <button type="button" onClick={() => setSureSkip(false)}>No</button>
            </div>
          ) : <button type="button" className="hu-skip-btn" onClick={() => setSureSkip(true)}>{holder.name} not here?</button>)}
        </div>
      </div>
    );
  }

  // Holding: the number and clues.
  return (
    <div className="hu-pad hu-pad--card">
      {top}
      <div className={`hu-card ${card && (card.ladder || card.clues.length > 0) ? '' : 'hu-card--solo'}`} aria-live="polite">
        <div className="hu-card__main">
          <p className="hu-holder">🤳 <b>{holder?.name ?? 'Holder'}</b> is guessing</p>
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
      {hello && <div className="hu-hello" style={{ ['--c' as string]: t.colour }} aria-hidden="true"><span>Your turn</span><b>{hello}</b></div>}
      {flash && <div className={`hu-flash ${flash.got ? 'hu-flash--got' : ''}`} key={flash.at} aria-hidden="true">{flash.got ? '✅ Got it!' : '⏭ Pass'}</div>}
    </div>
  );
}
