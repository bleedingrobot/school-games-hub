/**
 * One match of Dodgeball Duel on the screen: the court (stage.ts), the team talk's two questions, the score, the touch buttons
 * and what happened at the end. Everything that counts is decided by the shared rules (shared/dodge/duo.ts), on Cloudflare for a
 * friend's match and in this page against a League team.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import rulesOf, { type DodgePick, type DodgeView } from '../../../shared/dodge/duo';
import { LEAGUE, ROUNDS_TO_WIN, courtOf } from '../../../shared/dodge/config';
import { BREAK } from '../../../shared/duo/break';
import type { DuoEnd, DuoRules } from '../../../shared/duo/types';
import type { DuoBackend } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useDuoMatch } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { createControls, type Controls, type Stick } from './controls';
import { Portrait } from './Portrait';
import { music, play } from './sound';
import { MINE, Stage, THEIRS, type Hint } from './stage';
import { CALLS, VOICE_FOLDER } from './words';

const rules = rulesOf as DuoRules;

/** What a view says that the page draws with React (the rest goes straight to the canvas). */
interface Board {
  p: DodgeView['p'];
  /** Rounds started; with the phase it names a team talk. */
  n: number;
  w: [number, number];
  in: [number, number];
  shields: number;
  big: number;
  clock: number;
  holding: boolean;
  answered: number;
  theirsDone: boolean;
  secs: number;
  z: number;
  court: DodgeView['c'];
}
const readBoard = (v: DodgeView): Board => ({
  p: v.p, n: v.n, w: v.w, in: [0, 1].map((t) => v.r.filter((r, i) => r[3] & 1 && (i < 4 ? 0 : 1) === t).length) as [number, number],
  shields: v.r[v.m[0]][3] >> 3, big: v.m[2], clock: v.p === 'play' ? Math.ceil(v.l / 1000) : 60, holding: v.b.some((b) => b[4] === v.m[0]),
  answered: v.q?.[0] ?? 0, theirsDone: !!v.q?.[1], secs: Math.floor((v.q?.[2] ?? 0) / 1000), z: v.z, court: v.c,
});

const HINTS: Record<NonNullable<Hint>, [string, string]> = {
  fetch: ['Run to a ball with the arrow keys.', 'Slide your left thumb to run to a ball.'],
  throw: ['Press Space or click to throw!', 'Tap Throw!'],
  incoming: ['Ball coming! Run out of the way, or press Shift to catch it.', 'Ball coming! Run out of the way, or tap Catch.'],
  wait: ['Keep moving, and look out for throws!', 'Keep moving, and look out for throws!'],
};

export interface LeagueMatch { rival: number; soft: number }

export function DodgeMatch({ backend, friend, league, pick, picker, tip, onLeagueEnd, onCounted, onLeave, children }: {
  backend: DuoBackend;
  /** A friend's match number, or null for a League team. */
  friend: number | null;
  league: LeagueMatch | null;
  pick: DodgePick;
  /** Choosing an animal, on the waiting card of a friend's match. */
  picker?: React.ReactNode;
  /** A first-time player is told what to do next as they play. */
  tip: boolean;
  onLeagueEnd: (end: DuoEnd) => void;
  onCounted: () => void;
  onLeave: () => void;
  /** What a League match gave, shown at the end. */
  children?: (end: DuoEnd, again: () => void) => React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const controls = useRef<Controls | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [touch, setTouch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [stick, setStick] = useState<Stick | null>(null);
  const [hint, setHint] = useState<Hint>(null);
  /** How many of this team talk's questions are over, feedback and all. */
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const { soundOn } = useSound();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const latest = useRef<DodgeView | null>(null);

  const onView = useCallback((raw: unknown) => {
    const v = raw as DodgeView;
    latest.current = v;
    stage.current?.show(v);
    const next = readBoard(v);
    setBoard((b) => (b && JSON.stringify(b) === JSON.stringify(next) ? b : next));
  }, []);
  const solo = league ? { rival: LEAGUE[league.rival].name, me: 'You', setup: league } : null;
  const duo = useDuoMatch({ backend, rules, match: friend, solo: friend === null ? solo : null, onView, onCounted });
  const duoRef = useRef(duo);
  duoRef.current = duo;
  const info = duo.info;
  const phase = info?.phase;
  const me = info?.seat ?? 0;
  const other = me ? 0 : 1;

  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    // Nothing on top of the court (a hidden card on the page doesn't count).
    const open = () => ![...document.querySelectorAll('[role="dialog"]')].some((d) => d.getClientRects().length > 0);
    const c = createControls(el, {
      open, toss: (at) => stage.current?.toss(at), grab: () => stage.current?.grab(), stick: (s) => setStick(s && { ...s }), touch: () => setTouch(true),
    });
    controls.current = c;
    stage.current = new Stage({
      canvas: el, controls: c, send: (m) => duoRef.current.input(m), sound: (s) => soundRef.current && play(s), hint: setHint, lag: () => duoRef.current.lag(),
      calm: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    });
    (window as unknown as { __dodge?: unknown }).__dodge = new URLSearchParams(window.location.search).has('debug') ? { stage: stage.current, duo: () => duoRef.current } : undefined;
    return () => {
      c.close();
      stage.current?.close();
      stage.current = null;
    };
  }, []);

  // A League team is ready at once. A friend's match waits on its card.
  useEffect(() => {
    if (phase === 'wait' && friend === null) duoRef.current.ready(pick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, friend]);

  // Who is in the match, for the canvas.
  const court = board?.court ?? 'gym';
  const picks = info ? JSON.stringify([info.seats[0].pick, info.seats[1].pick, info.n, court]) : '';
  const looks = info ? ([0, 1].map((i) => rules.readPick(info.seats[i].pick, i as 0 | 1, league ?? {})) as [DodgePick, DodgePick]) : null;
  if (looks && league) looks[1] = { animal: LEAGUE[league.rival].id, ball: 'red' };
  const animals = looks ? [looks[me].animal, looks[other].animal] : ['cat', 'dog'];
  useEffect(() => {
    if (!info || !looks) return;
    stage.current?.reset();
    stage.current?.players(info.seat, [looks[0].animal, looks[1].animal], [looks[0].ball, looks[1].ball], court);
    if (latest.current) stage.current?.show(latest.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picks]);

  // ---- the team talk
  const talking = phase === 'play' && (board?.p === 'break' || board?.p === 'set');
  const talkKey = talking ? `${info?.n}:${board?.n}` : '';
  // Back in the middle of a talk (a reload): questions already answered aren't asked again.
  const mine = asked.key === talkKey ? asked.n : board?.answered ?? 0;
  useEffect(() => {
    if (talkKey) setAsked((a) => (a.key === talkKey ? a : { key: talkKey, n: board?.answered ?? 0 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [talkKey]);
  // Time can run out on a question, but one that has been answered stays until its feedback is closed.
  const [marked, setMarked] = useState('');
  useEffect(() => {
    if (talkKey && board && board.answered > mine) setMarked(`${talkKey}:${mine}`);
  }, [talkKey, board, mine]);
  const asking = talking && mine < BREAK.each && (board?.p === 'break' || marked === `${talkKey}:${mine}`);
  useEffect(() => {
    if (asking) controls.current?.drop();
    else if (talkKey) duoRef.current.input('go');
  }, [asking, talkKey]);
  // The next questions are fetched while the round is still on.
  useEffect(() => {
    if (board?.p === 'play' || phase === 'wait') duoRef.current.warm();
  }, [board?.p, phase]);

  // ---- said aloud
  const say = useCallback((line: string) => soundRef.current && speak(line, VOICE_FOLDER), []);
  const roundOver = phase === 'play' && board?.p === 'point' ? `${info?.n}:${board.n}` : '';
  useEffect(() => {
    if (roundOver && board) say(board.z === 2 ? CALLS.roundEven : board.z === me ? CALLS.roundWon : CALLS.roundLost);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundOver]);
  const end = phase === 'over' ? duo.end : null;
  const ended = useRef('');
  useEffect(() => {
    if (!end || ended.current === `${end.m}:${end.n}`) return;
    ended.current = `${end.m}:${end.n}`;
    if (soundRef.current) play(end.winner === me ? 'win' : 'lose');
    say(end.winner === null ? CALLS.draw : end.winner === me ? CALLS.won : CALLS.lost);
    if (friend === null) onLeagueEnd(end);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  useEffect(() => {
    music(soundOn && (!!end || phase === 'play'), asking);
  }, [soundOn, asking, phase, end]);
  useEffect(() => () => music(false), []);

  const names = info ? ['You', info.seats[other].name] : ['You', ''];
  const leave = () => {
    duo.leave();
    onLeave();
  };
  const live = phase === 'play' && (board?.p === 'play' || board?.p === 'count' || board?.p === 'point');

  return (
    <div className="ddg-match">
      <canvas ref={canvas} className="ddg-canvas" data-testid="dodge-canvas" data-round={board?.n ?? 0} data-part={board?.p ?? ''} />
      {info && phase !== 'wait' && board && (
        <header className="ddg-score">
          {([me, other] as const).map((seat, i) => (
            <div key={i} className={`ddg-side${i ? ' ddg-side--them' : ''}`}>
              <Portrait animal={animals[i]} size={44} shirt={(i ? THEIRS : MINE).shirt} trim={(i ? THEIRS : MINE).trim} left={!!i} />
              <strong>{names[i]}</strong>
              <span className="ddg-pips" role="img" aria-label={`${board.w[seat]} of ${ROUNDS_TO_WIN} rounds`}>{Array.from({ length: ROUNDS_TO_WIN }, (_, k) => <i key={k} className={k < board.w[seat] ? 'ddg-pip ddg-pip--on' : 'ddg-pip'} />)}</span>
              <b className="ddg-left" aria-label={`${board.in[seat]} still in`}>{board.in[seat]}</b>
            </div>
          ))}
          {(board.p === 'count' || board.p === 'play') && <span className={board.clock <= 10 ? 'ddg-clock ddg-clock--low' : 'ddg-clock'} role="timer">{board.clock > 0 ? board.clock : 'Next out wins!'}</span>}
        </header>
      )}
      <button type="button" className="ddg-btn ddg-exit" onClick={leave}>Leave</button>
      <DuoNotice duo={duo} />

      {live && board && (board.shields > 0 || board.big > 0) && (
        <p className="ddg-powers" role="status">{board.shields > 0 && <span>🛡️ Shield</span>}{board.big > 0 && <span>☄️ Super throw</span>}</p>
      )}
      {tip && phase === 'play' && board?.p === 'play' && hint && <p className="ddg-tip">{HINTS[hint][touch ? 1 : 0]}</p>}
      {touch && live && (
        <>
          {stick
            ? <div className="ddg-stick" style={{ left: stick.x, top: stick.y }} aria-hidden="true"><i style={{ transform: `translate(${stick.dx * 38}px, ${stick.dy * 38}px)` }} /></div>
            : <div className="ddg-stick ddg-stick--rest" aria-hidden="true"><i /></div>}
          <div className="ddg-touch">
            {/* With a ball the big button throws it; without one it catches. */}
            <button type="button" className={board?.holding ? 'ddg-touch__throw' : 'ddg-touch__catch'}
              onPointerDown={(e) => { e.preventDefault(); if (board?.holding) stage.current?.toss(null); else stage.current?.grab(); }}>
              {board?.holding ? 'Throw' : 'Catch'}
            </button>
          </div>
        </>
      )}

      {asking && (
        <DuoQuestion
          key={`${talkKey}:${mine}`} duo={duo} game="dodge" activity="talk" title={CALLS.talk}
          note={mine ? 'One more! Both right wins a super throw too.' : 'Get it right to start with a shield!'}
          reward={mine ? 'Super!' : 'Yes!'} secondsLeft={friend === null || board?.p !== 'break' ? null : Math.max(0, Math.round(BREAK.longestMs / 1000) - board.secs)}
          onDone={(r) => {
            if (!r) duo.input('skip');
            setAsked({ key: talkKey, n: mine + 1 });
          }}
        />
      )}
      {talking && !asking && <p className="ddg-tip" role="status">{friend !== null && board?.p === 'break' && !board.theirsDone ? `${names[1]} is still thinking…` : CALLS.wait}</p>}
      {roundOver && board && (
        <p className="ddg-round" role="status">
          <strong>{board.z === 2 ? 'All square!' : board.z === me ? 'Your round!' : `${names[1]} won that one`}</strong>
          <span>{board.z === 2 ? 'A point each.' : `${board.w[me]} – ${board.w[other]}`}</span>
        </p>
      )}

      {end && (friend === null ? children?.(end, duo.again) : (
        <div className="ddg-cover ddg-cover--soft">
          <div className="ddg-card ddg-end" role="dialog" aria-modal="true" aria-labelledby="ddg-end-title">
            <h2 id="ddg-end-title">{end.winner === null ? CALLS.draw : end.winner === me ? 'You won the match!' : `${names[1]} won the match!`}</h2>
            <div className="ddg-end__row">
              <Portrait animal={animals[0]} size={96} hands={end.winner === me ? 'cheer' : 'down'} />
              <p className="ddg-end__score">{end.add?.[me].rounds ?? 0} – {end.add?.[other].rounds ?? 0}</p>
              <Portrait animal={animals[1]} size={96} shirt={THEIRS.shirt} trim={THEIRS.trim} left hands={end.winner === other ? 'cheer' : 'down'} />
            </div>
            <p>You got {end.add?.[me].outs ?? 0} out and caught {end.add?.[me].catches ?? 0}.</p>
            <DuoAgain duo={duo} onLeave={leave} />
          </div>
        </div>
      ))}
      {friend !== null && (
        <>
          <DuoCheers duo={duo} />
          <DuoWait duo={duo} pick={pick} title={board ? `Dodgeball at ${courtOf(court).name}` : 'Dodgeball Duel'} onLeave={leave}>{picker}</DuoWait>
        </>
      )}
    </div>
  );
}
