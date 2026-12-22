/**
 * Toon Flap Relay on the big screen (docs/RELAY-PLAN.md): the race header and clock, the painted race track (relayTrack.ts:
 * one sky lane a team, each bird played back a moment behind from its flyer's saved flaps), effect toasts, Bella
 * the commentator, the standings after each race and the finish. Bella only ever names team colours, never a pupil, and
 * never calls out a bump. The race runs on the server's clock: this asks the server (`onTick`) just after each deadline.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FX_WORDS, isTrouble, RACE_MS, relayCourse, relayDeadline, relayPodium, TEAM_WORDS, TURN_STEPS, type RelayGame,
} from '../../../shared/classlive/relay';
import type { ScreenView } from '../../../shared/classlive/server';
import type { ClassLiveSound } from './audio';
import type { ClassLiveLink } from './link';
import { LanePlayer } from './relayDraw';
import { fxFrac, TRACK, TrackPainter, type TrackTeam } from './relayTrack';
import { SKY } from '../../../shared/toonflap/config';
import { relayLine } from './relayLines';
import { FxIcon } from './RelayCard';

type Person = ScreenView['people'][number];

const reducedMotion = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

export function RelayScene({ screen, game, clock, sound, say, onTick, over, onAgain }: {
  screen: ScreenView; game: RelayGame; link: ClassLiveLink; room: number | null;
  clock: () => number;
  sound: ClassLiveSound; say: (text: string, delay?: number) => void;
  onTick: () => void;
  over: boolean;
  onAgain: () => void;
}) {
  const t = screen.startedAt === null ? 0 : clock() - screen.startedAt;
  const clockRef = useRef(clock);
  clockRef.current = clock;
  const r = game.race;
  // The track is one canvas drawn every frame without React; React only redraws the words (clock, tags) 4 times a second.
  const [, setFrame] = useState(0);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const players = useRef<LanePlayer[]>([]);
  const painter = useRef<TrackPainter | null>(null);
  const raceKey = r ? `${r.n}:${r.seed}` : '';
  const seenRace = useRef('');
  if (seenRace.current !== raceKey) {
    seenRace.current = raceKey;
    players.current = [];
    painter.current?.reset();
  }
  const gameRef = useRef(game);
  gameRef.current = game;
  const namesRef = useRef<(id: string | undefined) => string | null>(() => null);
  const startRef = useRef(screen.startedAt);
  startRef.current = screen.startedAt;

  // Bella: a line at a time, the small ones skipped when she has just spoken.
  const saidAt = useRef(0);
  const talk = (key: string, delay = 0, small = false) => {
    const now = Date.now();
    if (small && now - saidAt.current < 4000) return;
    const line = relayLine(key);
    if (!line) return;
    saidAt.current = now;
    say(line, delay);
  };

  useEffect(() => {
    if (over) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 1_000_000), 250);
    return () => window.clearInterval(id);
  }, [over]);

  // The track: every team's bird, played back a moment behind from its flyer's saved flaps (LanePlayer).
  useEffect(() => {
    if (over) return;
    let id = 0;
    let last = performance.now();
    const reduced = reducedMotion();
    const tp = (painter.current ??= new TrackPainter());
    const loop = (ts: number) => {
      const dt = Math.min(0.25, (ts - last) / 1000);
      last = ts;
      const cv = canvas.current;
      const g = gameRef.current;
      const race = g.race;
      const w = cv?.clientWidth ?? 0, h = cv?.clientHeight ?? 0;
      const c = cv && w && h ? cv.getContext('2d') : null;
      if (cv && c) {
        // Big screens are often 4K: 1.5x is plenty for a picture seen from across a classroom.
        const k = Math.min(1.5, window.devicePixelRatio || 1);
        if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) {
          cv.width = Math.round(w * k);
          cv.height = Math.round(h * k);
        }
        c.setTransform(k, 0, 0, k, 0, 0);
        const base = race ? relayCourse(race.n, race.seed) : null;
        const nest = base?.nestX ?? 1;
        const st = startRef.current;
        const racing = !!race && race.endT === null && st !== null && clockRef.current() - st >= race.goT;
        const fr = g.teams.map((tm, i) => {
          let x = tm.x, height = 0.5, vy = 0, flying = false, dizzy = false;
          if (base) {
            const lp = (players.current[i] ??= new LanePlayer());
            const s = lp.update(base, tm.effects, tm.turn, tm.x, dt * 60);
            if (tm.turn) {
              x = Math.max(tm.x, s.x);
              height = Math.max(0, Math.min(1, s.y / SKY));
              vy = s.vy;
              flying = racing && s.mode !== 'hover';
              dizzy = s.mode === 'hover' && s.hover === 'bump';
            }
            if (lp.lastEvent === 'bump') dizzy = true;
            lp.lastEvent = null;
          }
          return { tm, frac: tm.finishT !== null ? 1 : Math.min(1, x / nest), height, vy, flying, dizzy };
        });
        const best = Math.max(0, ...fr.map((f) => f.frac));
        const leaders = fr.filter((f) => f.frac === best);
        const teams: TrackTeam[] = fr.map((f) => ({
          name: TEAM_WORDS[f.tm.colour].name,
          colour: TEAM_WORDS[f.tm.colour].colour,
          frac: f.frac,
          height: f.height,
          vy: f.vy,
          flying: f.flying,
          dizzy: f.dizzy,
          atNest: f.tm.finishT !== null,
          leader: best > 0.03 && leaders.length === 1 && leaders[0] === f,
          flyer: f.tm.turn ? namesRef.current(f.tm.turn.flyer) : null,
          effects: fxFrac(f.tm.effects, nest),
        }));
        tp.draw(c, w, h, ts / 1000, dt, teams, reduced);
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [over]);

  // Ask the server to move the game on just after each deadline (and now and then while a race is on).
  const deadline = relayDeadline(game, screen.startedAt) ?? 4000;
  const tick = useRef(onTick);
  tick.current = onTick;
  useEffect(() => {
    if (over || screen.startedAt === null) return;
    const wait = Math.max(50, deadline - t + 150);
    const id = window.setTimeout(() => tick.current(), wait);
    const again = window.setTimeout(() => tick.current(), wait + 2500);
    return () => { window.clearTimeout(id); window.clearTimeout(again); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deadline, over, screen.startedAt]);
  useEffect(() => {
    if (over) return;
    const id = window.setInterval(() => tick.current(), 4000);
    return () => window.clearInterval(id);
  }, [over]);

  const phase = !r ? 'ready' : r.endT !== null ? 'show' : t < r.goT ? 'count' : 'race';
  const countLeft = r && phase === 'count' ? Math.max(1, Math.ceil((r.goT - t) / 1000)) : null;
  const raceLeft = r && phase === 'race' ? Math.max(0, Math.ceil((r.goT + RACE_MS - t) / 1000)) : null;
  const lastCount = useRef<number | null>(null);
  useEffect(() => {
    if (countLeft === null || countLeft === lastCount.current) return;
    lastCount.current = countLeft;
    if (countLeft <= 3) sound.play(countLeft === 1 ? 'tickLast' : 'tick');
  }, [countLeft, sound]);
  const lastRaceTick = useRef<number | null>(null);
  useEffect(() => {
    if (raceLeft === null || raceLeft === lastRaceTick.current) return;
    lastRaceTick.current = raceLeft;
    if (raceLeft <= 5 && raceLeft > 0) sound.play(raceLeft <= 3 ? 'tickLast' : 'tick');
  }, [raceLeft, sound]);

  // Nearly at the nest: once a race.
  const nestX = r ? relayCourse(r.n, r.seed).nestX : 1;
  const leadFrac = Math.max(0, ...game.teams.map((tm) => tm.x / nestX));
  const lastSaid = useRef('');
  useEffect(() => {
    if (!r || phase !== 'race' || leadFrac < 0.85 || lastSaid.current === raceKey) return;
    lastSaid.current = raceKey;
    talk('relayLast', 0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadFrac >= 0.85, phase, raceKey]);

  const seenSeq = useRef<number | null>(null);
  const [toasts, setToasts] = useState<{ key: number; team: number; text: string; bad: boolean; kind?: keyof typeof FX_WORDS }[]>([]);
  useEffect(() => {
    if (seenSeq.current === null) { seenSeq.current = screen.seq; return; }
    const fresh = screen.events.filter((e) => e.seq > (seenSeq.current as number));
    if (!fresh.length) return;
    seenSeq.current = fresh[fresh.length - 1].seq;
    const add: typeof toasts = [];
    for (const e of fresh) {
      if (e.type === 'relay_race') talk(e.n === 1 ? 'relayStart' : 'relayRace', 300);
      else if (e.type === 'relay_go') { sound.play('start'); talk('relayGo'); }
      else if (e.type === 'relay_turn') {
        sound.play('join');
        if (gameRef.current.teams[e.team]?.turns > 1) talk('relayTurn', 0, true);
      } else if (e.type === 'relay_fx') {
        const bad = isTrouble(e.kind);
        sound.play(bad ? 'storm' : 'power');
        const to = TEAM_WORDS[gameRef.current.teams[e.to]?.colour ?? 0].name;
        add.push({ key: e.seq, team: e.to, bad, kind: e.kind, text: bad ? `${FX_WORDS[e.kind].name} hits ${to}!` : `${FX_WORDS[e.kind].name} for ${to}!` });
        talk(`relay${e.kind[0].toUpperCase()}${e.kind.slice(1)}`, 200, true);
      } else if (e.type === 'relay_lead') {
        const c = TEAM_WORDS[gameRef.current.teams[e.team]?.colour ?? 0].name;
        talk(`relayLead${c}`, 0, true);
      } else if (e.type === 'relay_nest') sound.play('reveal');
      else if (e.type === 'relay_end') {
        sound.play('over');
        const g = gameRef.current;
        if (e.winner !== null && g.teams[e.winner]) talk(`relayWin${TEAM_WORDS[g.teams[e.winner].colour].name}`, 900);
        else talk('relayTime', 600);
      }
    }
    if (add.length) {
      setToasts((p) => [...p, ...add].slice(-8));
      window.setTimeout(() => setToasts((p) => p.filter((x) => !add.includes(x))), 2600);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen.events, screen.seq, sound]);

  const byId = useMemo(() => new Map(screen.people.map((p) => [p.id, p] as [string, Person])), [screen.people]);
  // The screen's names are already the live names (shared/liveNames.ts once PR #868 lands): shown as they come.
  const flyerName = (id: string | undefined) => (screen.showNames && id ? (byId.get(id)?.name ?? null) : null);
  namesRef.current = flyerName;
  const standings = r?.standings ?? null;
  const n = game.teams.length;

  return (
    <div className="tr-scene">
      <header className="tr-head">
        <div className="tr-head__race">{r ? `Race ${r.n} of ${game.races}` : 'Get ready!'}</div>
        <div className="tr-head__wins" aria-label="Races won">
          {game.wins.map((w, c) => (w > 0 ? <span key={c} className="tr-win" style={{ background: TEAM_WORDS[c].colour }}>{TEAM_WORDS[c].name} {'🏆'.repeat(Math.min(w, 5))}</span> : null))}
        </div>
        {raceLeft !== null && <div className={`tr-head__clock ${raceLeft <= 10 ? 'is-low' : ''}`} role="timer">{Math.floor(raceLeft / 60)}:{String(raceLeft % 60).padStart(2, '0')}</div>}
      </header>

      <div className="tr-track" aria-label="Race to the nest">
        <canvas ref={canvas} className="tr-track__canvas" />
        {game.teams.map((tm, i) => {
          const tw = TEAM_WORDS[tm.colour];
          const turn = tm.turn;
          const left = turn ? Math.max(0, Math.ceil((TURN_STEPS - turn.at) / 60)) : null;
          const place = standings ? standings.indexOf(i) + 1 : null;
          const top = `${(TRACK.top + ((i + 0.5) * (TRACK.bottom - TRACK.top)) / n) * 100}%`;
          return (
            <div key={i} style={{ top, ['--team' as string]: tw.colour }} className={`tr-tag ${tm.finishT !== null ? 'tr-tag--nest' : ''}`} aria-label={`${tw.name} team`}>
              <b>{tw.name}</b>
              <span className="tr-tag__row">
                {place !== null && <span className="tr-tag__place">{place === 1 ? '🥇' : place === 2 ? '🥈' : place === 3 ? '🥉' : `#${place}`}</span>}
                {tm.finishT !== null ? <span className="tr-tag__done">🪺 Home!</span> : left !== null && phase === 'race' && <span className={`tr-tag__left ${left <= 5 ? 'is-low' : ''}`}>⏱ {left}s</span>}
              </span>
            </div>
          );
        })}
        {toasts.map((x) => (
          <div key={x.key} style={{ top: `${(TRACK.top + ((x.team + 0.5) * (TRACK.bottom - TRACK.top)) / n) * 100}%` }} className={`tr-toast ${x.bad ? 'tr-toast--bad' : ''}`}>{x.kind && <FxIcon kind={x.kind} />} {x.text}</div>
        ))}
      </div>

      {!over && (phase === 'ready' || phase === 'count') && (
        <div className="fc-count tr-count" key={countLeft ?? 'ready'} role="timer">
          {phase === 'ready' || countLeft === null || countLeft > 3 ? (r ? <><small>Race {r.n}</small> Find your team!</> : 'Get ready…') : countLeft}
        </div>
      )}
      {!over && phase === 'show' && r && standings && (
        <div className="tr-results" role="status">
          <h2>{r.winner !== null ? `${TEAM_WORDS[game.teams[r.winner].colour].name} team wins race ${r.n}!` : `Race ${r.n} is over!`}</h2>
          <ol>
            {standings.map((ti) => {
              const tm = game.teams[ti];
              return (
                <li key={ti} style={{ ['--team' as string]: TEAM_WORDS[tm.colour].colour }}>
                  <b>{TEAM_WORDS[tm.colour].name}</b>
                  <span>{tm.finishT !== null ? '🪺 Reached the nest' : `${Math.round((tm.x / nestX) * 100)}% of the way`}</span>
                </li>
              );
            })}
          </ol>
          {r.n < game.races && <p>Next race soon. New teams, so check your iPad!</p>}
        </div>
      )}
      {over && <RelayFinish screen={screen} game={game} onAgain={onAgain} />}
    </div>
  );
}

/** Races won by each colour, the pupils who won the most races (names only when shown), and a few true shout-outs. */
function RelayFinish({ screen, game, onAgain }: { screen: ScreenView; game: RelayGame; onAgain: () => void }) {
  const ids = screen.people.map((p) => p.id);
  const top = relayPodium(game, ids);
  const byId = (id: string) => screen.people.find((p) => p.id === id);
  const m = (id: string) => game.mine[id];
  const names = (list: string[]) => {
    const n = list.map((id) => byId(id)?.name).filter(Boolean) as string[];
    return n.length > 3 ? `${n.slice(0, 3).join(', ')} and ${n.length - 3} more` : n.join(' and ');
  };
  const award = (emoji: string, title: string, f: (id: string) => number | undefined, sayIt: (v: number) => string) => {
    let v: number | null = null;
    for (const id of ids) { const x = f(id); if (x !== undefined && x > 0 && (v === null || x > v)) v = x; }
    return v === null ? null : { emoji, title, who: names(ids.filter((id) => f(id) === v)), what: sayIt(v) };
  };
  const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const best = (id: string) => { const x = m(id); return x && x.flights > 0 ? Math.round(x.flown / x.flights) : undefined; };
  const awards = screen.showNames ? [
    award('🐦', 'Far flyer', best, () => 'flew the furthest each turn'),
    award('✨', 'Team helper', (id) => m(id)?.perks, (v) => `${plural(v, 'perk')} for their flyers`),
    award('🌪️', 'Trouble maker', (id) => m(id)?.troubles, (v) => `${plural(v, 'trouble')} sent`),
    award('🧮', 'Spark maker', (id) => m(id)?.right, (v) => plural(v, 'right answer')),
    award('🔥', 'Hot streak', (id) => ((m(id)?.bestStreak ?? 0) >= 3 ? m(id)?.bestStreak : undefined), (v) => `${v} right in a row`),
  ].filter((x): x is { emoji: string; title: string; who: string; what: string } => !!x) : [];
  const sum = (f: (id: string) => number | undefined) => ids.reduce((n, id) => n + (f(id) ?? 0), 0);
  const facts = [
    `🏁 ${plural(game.race?.n ?? 0, 'race')}`,
    sum((id) => m(id)?.flights) > 0 && `🐦 ${plural(sum((id) => m(id)?.flights), 'turn')} flown`,
    sum((id) => m(id)?.perks) > 0 && `✨ ${plural(sum((id) => m(id)?.perks), 'perk')}`,
    sum((id) => m(id)?.troubles) > 0 && `🌪️ ${plural(sum((id) => m(id)?.troubles), 'trouble')}`,
    sum((id) => m(id)?.right) > 0 && `🧮 ${plural(sum((id) => m(id)?.right), 'right answer')}`,
  ].filter(Boolean) as string[];
  const wins = game.wins.map((w, c) => ({ w, c })).filter((x) => x.w > 0).sort((a, b) => b.w - a.w);
  return (
    <div className="cl-finish fc-finish tr-finish" role="dialog" aria-label="Finish">
      <h2 className="cl-finish__title">What a relay!</h2>
      {wins.length > 0 && (
        <div className="tr-finish__wins">
          {wins.map((x) => <span key={x.c} style={{ background: TEAM_WORDS[x.c].colour }}><b>{TEAM_WORDS[x.c].name}</b> won {plural(x.w, 'race')}</span>)}
        </div>
      )}
      {/* One winning step only (everyone won as many races): list the names, not a podium with two empty steps. */}
      {screen.showNames && top.length > 0 && top.every((x) => x.place === 1) && (
        <p className="fc-facts">🏆 {top.map((x) => byId(x.player)?.name).filter(Boolean).join(', ')}</p>
      )}
      {screen.showNames && top.some((x) => x.place !== 1) && (
        <div className="fc-podium">
          {([2, 1, 3] as const).map((place) => (
            <div key={place} className={`fc-podium__step fc-podium__step--${place}`}>
              <div className="fc-podium__who">
                {top.filter((x) => x.place === place).slice(0, 5).map((x) => <span key={x.player}><b>{byId(x.player)?.name}</b></span>)}
              </div>
              <div className="fc-podium__block">{place}</div>
            </div>
          ))}
        </div>
      )}
      {facts.length > 0 && <p className="fc-facts">{facts.map((f, i) => <span key={i}>{f}</span>)}</p>}
      {awards.length > 0 && (
        <ul className="fc-awards">
          {awards.map((a, i) => (
            <li key={a.title} style={{ animationDelay: `${0.4 + i * 0.12}s` }}>
              <span className="fc-awards__emoji" aria-hidden="true">{a.emoji}</span>
              <span className="fc-awards__title">{a.title}</span>
              <b className="fc-awards__who">{a.who}</b>
              {a.what && <span className="fc-awards__what">{a.what}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="cl-finish__row">
        <button type="button" className="cl-btn cl-btn--go cl-btn--big" onClick={onAgain}>Back to Class Live</button>
      </div>
    </div>
  );
}
