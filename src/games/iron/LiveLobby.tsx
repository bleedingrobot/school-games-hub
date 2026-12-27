/**
 * Iron Thunder's live races, before the race (docs/IRON-PLAN.md, section 8): start a live race (a 4-digit code to share)
 * or join one by its code, then the waiting room: each racer's car portrait and a tick once their pit crew is done, and
 * your own pit crew, 5 maths questions at your own pace (right: a weapon loaded; quick: three; wrong: an oil slick). The
 * host starts the race once a friend is in; the crates then hand out the loads with no questions, so nobody waits.
 */
import { useEffect, useRef, useState } from 'react';
import { ARENA_LIVES, type ArenaMode } from '../../../shared/iron/arena';
import { carById } from '../../../shared/iron/config';
import { LIVE_MAX, loadOf, PIT_QUESTIONS } from '../../../shared/iron/live';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { endOf, factOr } from '../../maths/shownQuestion';
import { factText } from '../archery/factText';
import type { IronBackend, LiveJoinReply } from './backend';
import { openRoom, type LinkState, type RoomLink } from './liveLink';
import { LiveSession } from './liveSession';
import { carArt } from './paintings';

/** A live race handed to the race screen: the session, the room line, when the countdown starts and the racers' names. */
export interface LiveRun {
  session: LiveSession;
  link: RoomLink;
  /** performance.now() when race step 0 (the countdown's start) is. */
  goAt: number;
  join: LiveJoinReply;
  names: Record<number, string>;
  /** Garage item ids each racer's car wears (garage.ts lookOfWorn). */
  wear: Record<number, unknown>;
  /** Where the room's messages go from now on, and line drops. */
  listen(hear: (m: Record<string, unknown>) => void, state: (s: LinkState) => void): void;
}

type Racer = { racer: number; car: string; name: string; ready: boolean; here: boolean; wear: unknown };

const LOAD_ICON = ['🛢️', '🚀', '🚀🚀🚀'];
/** What the host can start: a race or one of the arena games (Stage 7b). */
type LiveMode = 'race' | ArenaMode;
const LIVE_MODES: readonly { id: LiveMode; name: string; icon: string; about: string }[] = [
  { id: 'race', name: 'Race', icon: '🏁', about: '3 laps · first over the line wins' },
  { id: 'derby', name: 'Derby', icon: '🔥', about: `${ARENA_LIVES} lives · last car running wins` },
  { id: 'ffa', name: 'Free-for-all', icon: '🎯', about: '3 minutes · a point for every hit' },
  { id: 'flag', name: 'Flag Raid', icon: '🚩', about: 'Red v Blue · grab their flag' },
];
const LOAD_TEXT = ['oil slick', 'weapon', 'triple weapon'];

export function LiveLobby({ backend, carId, trackId, trackName, onBack, onGo, play }: {
  backend: IronBackend;
  carId: string;
  trackId: string;
  trackName(id: string): string;
  onBack(): void;
  onGo(run: LiveRun): void;
  play(s: 'click' | 'arm' | 'oops'): void;
}) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [join, setJoin] = useState<LiveJoinReply | null>(null);
  const [racers, setRacers] = useState<Racer[]>([]);
  const [host, setHost] = useState(-1);
  const [loads, setLoads] = useState<(0 | 1 | 2 | null)[]>([]);
  const [asking, setAsking] = useState<PublicQuestion | null>(null);
  const [line, setLine] = useState<LinkState | 'opening'>('opening');
  const [starting, setStarting] = useState(false);
  const [liveMode, setLiveMode] = useState<LiveMode>('race');
  const linkRef = useRef<RoomLink | null>(null);
  const handed = useRef(false);
  const hearRef = useRef<(m: Record<string, unknown>) => void>(() => undefined);
  const stateRef = useRef<(s: LinkState) => void>(() => undefined);
  const loadsRef = useRef(loads);
  loadsRef.current = loads;
  const joinRef = useRef(join);
  joinRef.current = join;
  const hostRef = useRef(-1);
  const racersRef = useRef(racers);
  racersRef.current = racers;

  // Leaving the waiting room (not into the race) closes the line.
  useEffect(() => () => {
    if (!handed.current) linkRef.current?.close();
  }, []);

  const enter = (j: LiveJoinReply) => {
    setJoin(j);
    setLoads(j.loads.slice(0, PIT_QUESTIONS));
    hearRef.current = (m) => {
      if (Array.isArray(m.l)) {
        setRacers(m.l.filter(Array.isArray).map((x) => ({ racer: Number(x[0]), car: String(x[1]), name: String(x[2]), ready: x[3] === 1, here: x[4] === 1, wear: x[5] })));
      }
      if (typeof m.h === 'number') {
        hostRef.current = m.h;
        setHost(m.h);
      }
      const go = m.go as { s?: unknown; in?: unknown } | undefined;
      if (go && typeof go === 'object' && go.s && !handed.current) {
        const jj = joinRef.current!;
        const session = new LiveSession(go.s as LiveSession['setup'], jj.racer, hostRef.current === jj.racer, loadsRef.current.map((x) => x ?? 3), (msg) => linkRef.current?.send(msg));
        session.hear(m);
        handed.current = true;
        onGo({
          session, link: linkRef.current!, goAt: performance.now() + (Number(go.in) || 0), join: jj,
          names: Object.fromEntries(racersRef.current.map((r) => [r.racer, r.name])),
          wear: Object.fromEntries(racersRef.current.map((r) => [r.racer, r.wear])),
          listen(hear, state) {
            hearRef.current = hear;
            stateRef.current = state;
          },
        });
      }
    };
    stateRef.current = setLine;
    linkRef.current = openRoom(j.room, (m) => hearRef.current(m), (s) => stateRef.current(s));
  };

  const open = async () => {
    play('click');
    setBusy(true);
    setProblem('');
    try {
      enter(await backend.liveOpen(carId, trackId));
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'That didn’t work. Try again.');
    } finally {
      setBusy(false);
    }
  };
  const joinByCode = async () => {
    play('click');
    if (!/^[0-9]{4}$/.test(code)) {
      setProblem('A race code is 4 numbers.');
      return;
    }
    setBusy(true);
    setProblem('');
    try {
      const j = await backend.liveJoin(code, carId);
      if (j.started) setProblem('That race has started: you can watch it.');
      enter(j);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'That didn’t work. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const next = join ? loads.findIndex((x) => x === null) : -1;
  const pitDone = !!join && (join.questions.length === 0 || next < 0);
  const mark = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const j = join!;
    const q = asking!;
    const reply = await backend.answer({ seed: j.seed, slot: q.slot, answer: value, ms });
    const load = loadOf(reply) as 0 | 1 | 2;
    setLoads((l) => l.map((x, i) => (i === q.slot ? load : x)));
    play(load === 0 ? 'oops' : 'arm');
    return {
      ...endOf(reply),
      correct: reply.right,
      fact: factOr(q, reply.answer, `${factText(q, reply.answer)}. An oil slick loaded.`),
      boxBefore: 0,
      boxAfter: 0,
      answer: reply.answer,
      ...(reply.right ? { reward: load === 2 ? `${q.literacy ? '' : 'Quick! '}TRIPLE weapon loaded!` : 'Weapon loaded!' } : {}),
    };
  };
  // Everyone sees a tick once your pit crew is done.
  const toldReady = useRef(false);
  useEffect(() => {
    if (pitDone && line === 'open' && !toldReady.current) {
      toldReady.current = true;
      linkRef.current?.send('{"rd":1}');
    }
  }, [pitDone, line]);

  const start = async () => {
    if (!join) return;
    play('click');
    setStarting(true);
    setProblem('');
    try {
      const { setup } = await backend.liveStart(join.id, liveMode);
      linkRef.current?.send(JSON.stringify({ go: setup }));
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'The race couldn’t start.');
      setStarting(false);
    }
  };

  if (!join) {
    return (
      <div className="ir-live">
        <h1 className="ir-title"><span>LIVE</span> <span>RACE</span></h1>
        <p className="ir-live__about">Race up to 3 friends. Answer your pit crew’s maths in the waiting room to load your weapons, then smash crates in the race to use them.</p>
        <div className="ir-live__cards">
          <div className="ir-live__card">
            <h2>Start a race</h2>
            <p>{carById(carId).name} · {trackName(trackId)}</p>
            <button type="button" className="ir-bigbtn" onClick={() => void open()} disabled={busy}>
              {busy ? 'Opening…' : 'Get a race code'}
              <small>then tell your friends the code</small>
            </button>
          </div>
          <div className="ir-live__card">
            <h2>Join a race</h2>
            <label className="ir-live__code">
              <span>Race code</span>
              <input
                inputMode="numeric" pattern="[0-9]*" maxLength={4} autoComplete="off" value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                onKeyDown={(e) => e.key === 'Enter' && void joinByCode()}
                aria-label="Race code (4 numbers)"
              />
            </label>
            <button type="button" className="ir-glass" onClick={() => void joinByCode()} disabled={busy || code.length !== 4}>
              {busy ? 'Joining…' : 'Join'}
            </button>
          </div>
        </div>
        {problem && <p className="ir-problem" role="alert">{problem}</p>}
        <button type="button" className="ir-glass ir-live__back" onClick={onBack}>← Garage</button>
      </div>
    );
  }

  const here = racers.filter((r) => r.here);
  const amHost = host === join.racer;
  return (
    <div className="ir-live ir-live--wait">
      <p className="ir-live__codebig">Race code <b>{join.code}</b></p>
      <p className="ir-live__about">{trackName(join.track)} · 3 laps · {LIVE_MAX} racers at most, computer cars fill the grid</p>
      <ul className="ir-live__racers" aria-label="Racers">
        {racers.map((r) => (
          <li key={r.racer} className={`${r.here ? '' : 'is-gone '}${r.racer === join.racer ? 'is-you' : ''}`}>
            <img src={carArt(r.car, true)} alt="" />
            <span className="ir-live__name">{r.racer === join.racer ? 'You' : r.name || 'A racer'}</span>
            <small>{carById(r.car).name}{r.racer === host ? ' · host' : ''}</small>
            <span className="ir-live__tick" aria-label={r.ready ? 'pit crew done' : 'pit crew working'}>{r.ready ? '✅' : '🔧'}</span>
          </li>
        ))}
        {Array.from({ length: Math.max(0, LIVE_MAX - racers.length) }, (_, i) => <li key={`e${i}`} className="is-empty"><span>Waiting for a friend…</span></li>)}
      </ul>
      <div className="ir-live__pit">
        <h2>🔧 Your pit crew</h2>
        {join.questions.length === 0 ? (
          <p>No maths today: your crates give plain weapons.</p>
        ) : (
          <>
            <ol className="ir-live__loads" aria-label="Weapons loaded">
              {loads.map((l, i) => (
                <li key={i} className={l === null ? 'is-open' : `is-${l}`} title={l === null ? 'not answered yet' : LOAD_TEXT[l]}>
                  {l === null ? '?' : LOAD_ICON[l]}
                </li>
              ))}
            </ol>
            {next >= 0 ? (
              <button type="button" className="ir-bigbtn" onClick={() => setAsking(join.questions[next])}>
                Answer question {next + 1} of {join.questions.length}
                <small>right: {join.questions[next].literacy ? 'three weapons' : 'a weapon · quick: three!'} · wrong: an oil slick</small>
              </button>
            ) : (
              <p>All loaded! Each crate in the race gives you the next one.</p>
            )}
          </>
        )}
      </div>
      {line !== 'open' && line !== 'opening' && <p className="ir-problem" role="status">{line === 'lost' ? 'Signal lost: reconnecting…' : 'The race room closed. Try again.'}</p>}
      {problem && <p className="ir-problem" role="alert">{problem}</p>}
      {amHost && (
        <div className="ir-modes ir-live__modes" role="radiogroup" aria-label="Choose the game">
          {LIVE_MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={m.id === liveMode} className={`ir-mode${m.id === liveMode ? ' is-on' : ''}`} onClick={() => setLiveMode(m.id)} title={m.about}>
              <span className="ir-mode__icon" aria-hidden="true">{m.icon}</span>
              {m.name}
            </button>
          ))}
        </div>
      )}
      <div className="ir-live__btns">
        {amHost ? (
          <button type="button" className="ir-bigbtn" onClick={() => void start()} disabled={starting || here.length < 2}>
            {starting ? 'Starting…' : here.length < 2 ? 'Waiting for a friend' : liveMode === 'race' ? 'Start the race!' : `Start ${LIVE_MODES.find((m) => m.id === liveMode)?.name}!`}
            <small>{here.length < 2 ? `Tell them the code: ${join.code}` : 'unanswered questions: spin out + oily tyres for 30 s'}</small>
          </button>
        ) : (
          <p className="ir-live__wait">Waiting for {racers.find((r) => r.racer === host)?.name || 'the host'} to pick the game and start…</p>
        )}
        <button type="button" className="ir-glass" onClick={onBack}>Leave</button>
      </div>
      {asking && (
        <QuestionModal
          key={asking.slot}
          question={{ ...asking, id: asking.slot }}
          title={`Pit crew ${asking.slot + 1} of ${join.questions.length}`}
          note={`Right: ${asking.literacy ? 'three weapons' : 'a weapon'} loaded${asking.literacy ? '' : ' (quick: three!)'}. Wrong: an oil slick.`}
          onSubmit={mark}
          onDone={() => setAsking(null)}
          spot="iron-pit"
        />
      )}
    </div>
  );
}
