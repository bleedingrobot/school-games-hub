/**
 * Hearthlight, the big screen (docs/HEARTH-PLAN.md). The game itself (public/hearthlight, MIT, by the Hearthlight
 * authors) fills the screen in a frame and hosts the party; the crews' steering pads reach it through the Class Live
 * Cloudflare room (shared/classlive/hearthRelay.ts). This page passes it the boons the server handed out (each once) and
 * shows a strip of crews under it: their hero's health and the boons their maths sent.
 */
import { useEffect, useRef, useState } from 'react';
import { BOON_WORDS, CREW_WORDS, type HearthGame } from '../../../shared/classlive/hearth';
import type { ScreenView } from '../../../shared/classlive/server';
import { useEdgeHearth } from './edgeLink';
import { hearthPage } from './HearthPad';
import type { ClassLiveLink } from './link';
import './hearth.css';

type HeroState = { crew: number; name: string; hp: number | null; max: number | null; down: boolean; connected: boolean };

const clockText = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function HearthScene({ screen, game, link, room, over, leftMs, onEnd, onAgain }: {
  screen: ScreenView; game: HearthGame; link: ClassLiveLink; room: number | null; over: boolean;
  leftMs: number | null; onEnd: () => void; onAgain: () => void;
}) {
  const { url } = useEdgeHearth(link, room, !over);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [heroes, setHeroes] = useState<HeroState[]>([]);
  const [sureEnd, setSureEnd] = useState(false);
  const [fly, setFly] = useState<{ n: number; text: string } | null>(null);
  const flyN = useRef(0);
  // The game's own address, fixed once the room's ticket is here (a new src would restart the game).
  const [src, setSrc] = useState('');
  useEffect(() => { if (url && !src) setSrc(hearthPage('index.html', `${url}&role=host`)); }, [url, src]);

  // Boons: each one the server handed out goes to the game once. Those from before this page opened were sent already.
  const posted = useRef<Set<number> | null>(null);
  useEffect(() => {
    if (posted.current === null) {
      posted.current = new Set(game.sent.map((b) => b.id));
      return;
    }
    const win = frame.current?.contentWindow;
    for (const b of game.sent) {
      if (posted.current.has(b.id) || !win) continue;
      const by = screen.people.find((p) => p.id === b.by)?.name ?? '';
      win.postMessage({ hl: 'boon', id: `${screen.startedAt ?? 0}:${b.id}`, crew: b.crew, kind: b.kind, by }, window.location.origin);
      posted.current.add(b.id);
      const w = BOON_WORDS[b.kind];
      setFly({ n: ++flyN.current, text: `${w.emoji} ${w.name} for ${CREW_WORDS[b.crew]?.name ?? 'a crew'}!` });
    }
  }, [game.sent, screen.people, screen.startedAt]);

  // The heroes' health, from the game.
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== window.location.origin) return;
      const m = e.data as { hl?: string; crews?: HeroState[] };
      if (m?.hl === 'state' && Array.isArray(m.crews)) setHeroes(m.crews);
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);

  if (over) {
    return (
      <div className="hl-screen hl-screen--over">
        <div className="cl-c-center">
          <h1 className="cl-c-title">🏮 Well played, everyone!</h1>
          <p className="cl-c-say">Your adventure is saved on this computer. Pick Hearthlight again next time to carry on.</p>
          <ul className="fc-pad-stats">
            {game.crews.map((c) => (
              <li key={c.n}><span aria-hidden="true">{CREW_WORDS[c.n]?.emoji}</span> <b>{CREW_WORDS[c.n]?.name}</b>: {c.boons} {c.boons === 1 ? 'boon' : 'boons'} from maths</li>
            ))}
          </ul>
          <button type="button" className="cl-btn" onClick={onAgain}>Back to Class Live</button>
        </div>
      </div>
    );
  }

  return (
    <div className="hl-screen">
      {src ? <iframe data-own-music ref={frame} className="hl-screen__game" title="Hearthlight" src={src} allow="autoplay; fullscreen; gamepad" /> : <div className="cl-c-center"><p className="cl-c-say">Opening Hearthlight…</p></div>}
      {fly && <div key={fly.n} className="hl-boonfly" aria-live="polite">{fly.text}</div>}
      <div className="hl-screen__crews">
        {game.crews.map((c) => {
          const h = heroes.find((x) => x.crew === c.n);
          const pct = h && h.max ? Math.round((100 * Math.max(0, h.hp ?? 0)) / h.max) : 100;
          return (
            <div key={c.n} className={`hl-crew ${h?.down ? 'is-down' : ''}`}>
              <span>{CREW_WORDS[c.n]?.emoji} {CREW_WORDS[c.n]?.name} <small>· {c.members.length}</small></span>
              <span className="hl-crew__hp" aria-label={h?.down ? 'knocked out' : `${pct}% health`}><i style={{ width: `${pct}%` }} /></span>
              <small>{h ? (h.connected ? (h.down ? 'Knocked out! Send a heal!' : `✨ ${c.boons} boons`) : 'Swapping steerer…') : 'Waiting to join…'}</small>
            </div>
          );
        })}
        <div className="hl-crew hl-crew--end">
          {leftMs !== null && <span role="timer">⏱ {clockText(leftMs)}</span>}
          {sureEnd ? (
            <>
              <button type="button" className="cl-btn cl-btn--small cl-btn--danger" onClick={onEnd}>Yes, end the game</button>
              <button type="button" className="cl-btn cl-btn--small" onClick={() => setSureEnd(false)}>Keep playing</button>
            </>
          ) : <button type="button" className="cl-btn cl-btn--small" onClick={() => setSureEnd(true)}>End game</button>}
        </div>
      </div>
    </div>
  );
}
