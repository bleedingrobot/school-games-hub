/**
 * Code Hunt on the big screen (docs/HUNT-PLAN.md): the school map with a pin for each team at the last poster it found,
 * and a race panel per team (posters found, who is solving, finished places). Never a team's next square.
 */
import { useEffect, useRef, useState } from 'react';
import { HUNT_POSTERS, huntPlaces, type HuntGame } from '../../../shared/classlive/hunt';
import { huntPublic } from '../../../shared/classlive/huntServer';
import type { ScreenView } from '../../../shared/classlive/server';
import { speak } from '../../speech';
import { HuntMap } from './HuntPad';
import { next, VOICE_FOLDER } from './voiceLines';
import './hunt.css';

export function HuntScene({ screen, game, over, muted, clock, onEnd, onAgain }: {
  screen: ScreenView;
  game: HuntGame;
  over: boolean;
  muted: boolean;
  clock: () => number;
  onEnd: () => void;
  onAgain: () => void;
}) {
  const pub = huntPublic(game);
  const [now, setNow] = useState(() => clock());
  const [sureEnd, setSureEnd] = useState(false);
  const [pop, setPop] = useState<Record<number, number>>({});
  const seen = useRef<number | null>(null);
  const said = useRef(0);
  const say = (text: string) => { if (!muted) speak(text, VOICE_FOLDER); };
  const shown = (name: string | null | undefined) => (screen.showNames && name ? name : '');

  useEffect(() => {
    const id = window.setInterval(() => setNow(clock()), 500);
    return () => window.clearInterval(id);
  }, [clock]);
  const t = screen.startedAt === null ? 0 : Math.max(0, now - screen.startedAt);

  useEffect(() => {
    const evs = screen.events as unknown as { type: string; seq: number; team?: number }[];
    if (seen.current === null) { seen.current = screen.seq; return; }
    const fresh = evs.filter((e) => e.seq > (seen.current as number));
    seen.current = screen.seq;
    for (const e of fresh) if (e.type === 'hunt_found' && e.team !== undefined) setPop((p) => ({ ...p, [e.team as number]: Date.now() }));
    if (Date.now() - said.current < 6000) return;
    if (fresh.some((e) => e.type === 'hunt_done')) { said.current = Date.now(); say(next('huntDone')); }
    else if (fresh.some((e) => e.type === 'hunt_found')) { said.current = Date.now(); say(next('huntFound')); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen.seq]);
  useEffect(() => { if (over) say(next('huntEnd')); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  // A pin per team at its last poster (teams at one poster sit side by side). Teams that found none yet aren't shown.
  const pins = pub.teams.flatMap((x, i) => {
    if (x.lastPoster === null) return [];
    const p = HUNT_POSTERS[x.lastPoster];
    const same = pub.teams.slice(0, i).filter((y) => y.lastPoster === x.lastPoster).length;
    return [{ x: p.x + same * 0.025, y: p.y, colour: x.colour, label: x.name }];
  });

  if (over) {
    const order = huntPlaces(game);
    const first = game.finished[0];
    return (
      <div className="ch-stage">
        <div className="hu-over">
          <h1>{first !== undefined ? `🏆 ${pub.teams[first].name} team wins!` : '🗺️ What a hunt!'}</h1>
          <ol>
            {order.map((i) => (
              <li key={i} style={{ borderColor: pub.teams[i].colour }}>
                <b>{pub.teams[i].name}</b>
                <span>{pub.teams[i].place ? `Finished ${pub.teams[i].place === 1 ? 'first' : `in place ${pub.teams[i].place}`}` : `${pub.teams[i].stop} of ${pub.teams[i].of} posters`}</span>
              </li>
            ))}
          </ol>
          <button type="button" className="hu-btn hu-btn--go" onClick={onAgain}>Play again</button>
        </div>
      </div>
    );
  }

  const gameLeft = screen.lengthMin > 0 && screen.startedAt !== null ? Math.max(0, Math.ceil((screen.lengthMin * 60_000 - t) / 1000)) : null;
  return (
    <div className="ch-stage">
      <header className="hu-top">
        <b>🗺️ Code Hunt</b>
        <span className="hu-chip">{game.stops} posters each · walk, don't run!</span>
        {gameLeft !== null && <span className={`hu-chip ${gameLeft <= 60 ? 'hu-chip--low' : ''}`} aria-label={`${gameLeft} seconds left`}>⏱ {Math.floor(gameLeft / 60)}:{String(gameLeft % 60).padStart(2, '0')}</span>}
        {screen.joinCode && <span className="hu-chip">Join code {screen.joinCode}</span>}
        <span className="hu-top__gap" />
        {sureEnd ? (
          <>
            <button type="button" className="hu-btn hu-btn--stop" onClick={onEnd}>Yes, end the hunt</button>
            <button type="button" className="hu-btn" onClick={() => setSureEnd(false)}>Keep going</button>
          </>
        ) : <button type="button" className="hu-btn" onClick={() => setSureEnd(true)}>End</button>}
      </header>
      <main className="ch-race">
        <div className="ch-race__map"><HuntMap square={null} help={0} pins={pins} /></div>
        <ol className="ch-race__teams">
          {pub.teams.map((x, i) => {
            const popped = pop[i] && Date.now() - pop[i] < 1500;
            return (
              <li key={x.name} className={`ch-team ${x.place ? 'ch-team--done' : ''} ${popped ? 'ch-team--pop' : ''}`} style={{ ['--c' as string]: x.colour }}>
                <header>
                  <b>{x.name}</b>
                  <span>{x.place ? (x.place === 1 ? '🏆 1st' : `🎉 ${x.place}${x.place === 2 ? 'nd' : x.place === 3 ? 'rd' : 'th'}`) : `${x.stop}/${x.of}`}</span>
                </header>
                <div className="ch-dots" aria-label={`${x.stop} of ${x.of} posters found`}>
                  {Array.from({ length: x.of }, (_, k) => <i key={k} className={k < x.stop ? 'on' : ''} />)}
                </div>
                {!x.place && <p>{x.phase === 'chest' ? '🧰 Opening the chest' : x.phase === 'solve' ? `✏️ ${shown(x.solver?.name) || 'Solving'}${shown(x.solver?.name) ? ' is solving' : ''}` : '🔎 Hunting for the poster'}</p>}
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
