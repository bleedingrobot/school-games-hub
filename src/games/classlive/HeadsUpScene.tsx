/**
 * Heads Up Numbers on the big screen (docs/HEADSUP-PLAN.md): one panel per team with its score, who is holding the iPad
 * (and their time), and who to pass it to next. When the teacher picked "clues on the big screen", each panel also shows
 * its team's clues (never the number): holders face away from the screen.
 *
 * Turns end on the server's clock; this screen nudges the server (`onTick`) when one is due, as other games do.
 */
import { useEffect, useRef, useState } from 'react';
import { headsUpDeadline, headsUpPlaces, headsUpWinner, type HeadsUpGame } from '../../../shared/classlive/headsup';
import { headsUpPublic } from '../../../shared/classlive/headsupServer';
import type { ScreenView } from '../../../shared/classlive/server';
import { speak } from '../../speech';
import { painted } from './paintedArt';
import { next, VOICE_FOLDER } from './voiceLines';
import './headsup.css';

export function HeadsUpScene({ screen, game, over, muted, clock, onTick, onEnd, onAgain }: {
  screen: ScreenView;
  game: HeadsUpGame;
  over: boolean;
  muted: boolean;
  clock: () => number;
  onTick: () => void;
  onEnd: () => void;
  onAgain: () => void;
}) {
  const pub = headsUpPublic(game);
  const [now, setNow] = useState(() => clock());
  const [sureEnd, setSureEnd] = useState(false);
  const [pop, setPop] = useState<Record<number, number>>({});
  const ticked = useRef(0);
  const seen = useRef<number | null>(null);
  const said = useRef(0);
  const say = (text: string) => { if (!muted) speak(text, VOICE_FOLDER); };
  const shown = (name: string) => (screen.showNames ? name : '');

  useEffect(() => {
    const id = window.setInterval(() => setNow(clock()), 250);
    return () => window.clearInterval(id);
  }, [clock]);
  const t = screen.startedAt === null ? 0 : Math.max(0, now - screen.startedAt);

  // Nudge the server when a turn's time is up, so every iPad hears who is next.
  const due = over ? null : headsUpDeadline(game, screen.startedAt);
  useEffect(() => {
    if (due === null || t < due + 300) return;
    if (Date.now() - ticked.current < 1500) return;
    ticked.current = Date.now();
    onTick();
  }, [due, t, onTick]);

  useEffect(() => {
    const evs = screen.events as unknown as { type: string; seq: number; team?: number }[];
    if (seen.current === null) { seen.current = screen.seq; return; }
    const fresh = evs.filter((e) => e.seq > (seen.current as number));
    seen.current = screen.seq;
    for (const e of fresh) if (e.type === 'hu_got' && e.team !== undefined) setPop((p) => ({ ...p, [e.team as number]: Date.now() }));
    if (Date.now() - said.current < 7000) return;
    if (fresh.some((e) => e.type === 'hu_turn')) { said.current = Date.now(); say(next('huPass')); }
    else if (fresh.some((e) => e.type === 'hu_got')) { said.current = Date.now(); say(next('huGot')); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen.seq]);
  useEffect(() => { if (over) say(next('huEnd')); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const back = painted('headsup', 'back') ?? painted('stand', 'back') ?? painted('back', 'star-sky');
  const style = back ? { backgroundImage: `url(${back})` } : undefined;

  if (over) {
    const win = headsUpWinner(game);
    return (
      <div className="hu-stage" style={style}>
        <div className="hu-over">
          <h1>{win !== null ? `🏆 ${pub.teams[win].name} team wins!` : '🤔 What a game!'}</h1>
          <ol>
            {headsUpPlaces(game).map((i) => (
              <li key={i} style={{ borderColor: pub.teams[i].colour }}>
                <b>{pub.teams[i].name}</b>
                <span>{pub.teams[i].score} {pub.teams[i].score === 1 ? 'number' : 'numbers'} guessed</span>
              </li>
            ))}
          </ol>
          <button type="button" className="hu-btn hu-btn--go" onClick={onAgain}>Play again</button>
        </div>
      </div>
    );
  }

  const lead = Math.max(0, ...pub.teams.map((x) => x.score));
  return (
    <div className="hu-stage" style={style}>
      <header className="hu-top">
        <b>🤔 Heads Up Numbers</b>
        <span className="hu-chip">{game.level === 'junior' ? 'Junior clues' : 'Senior clues'} · {game.turnSec} s each</span>
        {screen.joinCode && <span className="hu-chip">Join code {screen.joinCode}</span>}
        <span className="hu-top__gap" />
        {sureEnd ? (
          <>
            <button type="button" className="hu-btn hu-btn--stop" onClick={onEnd}>Yes, end the game</button>
            <button type="button" className="hu-btn" onClick={() => setSureEnd(false)}>Keep playing</button>
          </>
        ) : <button type="button" className="hu-btn" onClick={() => setSureEnd(true)}>End</button>}
      </header>
      {game.cluesOn === 'screen' && <p className="hu-rule">Holders: face away from the big screen!</p>}
      <main className="hu-panels" style={{ gridTemplateColumns: `repeat(${Math.min(pub.teams.length, pub.teams.length > 4 ? 3 : pub.teams.length)}, minmax(0, 1fr))` }}>
        {pub.teams.map((x, i) => {
          const holding = x.holding && x.turnEnd !== null && t < x.turnEnd;
          const timeUp = x.holding && x.turnEnd !== null && t >= x.turnEnd;
          const left = holding ? Math.max(0, Math.ceil((x.turnEnd! - t) / 1000)) : 0;
          const k = holding ? Math.min(1, (x.turnEnd! - t) / (game.turnSec * 1000)) : 0;
          const upNext = timeUp ? x.passTo : holding ? x.passTo : x.holder;
          const card = holding ? game.teams[i].card : null;
          const popped = pop[i] && Date.now() - pop[i] < 1200;
          return (
            <section key={x.name} className={`hu-panel ${holding ? 'hu-panel--on' : ''} ${lead > 0 && x.score === lead ? 'hu-panel--lead' : ''}`} style={{ ['--c' as string]: x.colour }} aria-label={`${x.name} team`}>
              <header className="hu-panel__head">
                <b>{x.name}</b>
                <span className={`hu-score ${popped ? 'hu-score--pop' : ''}`} key={pop[i] ?? 0}>{x.score}</span>
              </header>
              {holding ? (
                <>
                  <p className="hu-now">🤳 {shown(x.holder?.name ?? '') || 'Holder'} · {x.got} got</p>
                  <div className="hu-time" aria-label={`${left} seconds left`}><i style={{ width: `${k * 100}%` }} /><span>{left} s</span></div>
                </>
              ) : (
                <p className="hu-now hu-now--wait">{timeUp ? `⏰ Time! ${shown(x.holder?.name ?? '') || 'They'} got ${x.got}.` : x.last ? `${shown(x.last.name) || 'Last holder'} got ${x.last.got}.` : 'Getting ready…'}</p>
              )}
              {game.cluesOn === 'screen' && holding && (
                card ? (
                  <ol className="hu-clues hu-clues--screen" aria-label={`${x.name} team's clues`}>
                    {card.ladder && <li className="hu-clue hu-clue--own"><span aria-hidden="true">⭐</span>{card.ladder}</li>}
                    {card.clues.map((c) => <li key={c} className="hu-clue">{c}</li>)}
                  </ol>
                ) : <p className="hu-now hu-now--wait">New number coming…</p>
              )}
              {upNext && <p className="hu-pass-to">{holding ? 'Next: ' : 'Pass the iPad to '}<b>{shown(upNext.name) || 'the next person'}</b></p>}
            </section>
          );
        })}
      </main>
    </div>
  );
}
