/**
 * Penalty Shootout (docs/PENALTY-PLAN.md): every screen. The match runs in the shared live room (or in this page against the
 * computer) and this only draws what it is sent and sends choices back; the questions, the save and the counting are the
 * shared ones (docs/game-guide/12-two-player-live.md). Screens: the menu, the Cup, the changing room, Goals, and a match.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Seat } from '../../../shared/duo/types';
import { DIVE_TIPS, GROUNDS, HEARTS, KICK_TIPS, KICKS_EACH, RIVALS, STAR_GOALS, type Spot } from '../../../shared/penalty/config';
import rules, { groundNow, readSetup, rivalWear, type PenaltyView, type Setup } from '../../../shared/penalty/duo';
import { comesTomorrow, finishRound, mergeSaves, nextLook, openNext, readSave, starsOf, streakScore, waitingLooks, winLook, type Outcome, type PenaltySave, type Today } from '../../../shared/penalty/save';
import { emptyTallies } from '../../../shared/duo/server';
import type { DuoRules } from '../../../shared/duo/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import type { DuoBackend } from '../../duo/backend';
import { DuoError } from '../../duo/backend';
import { DuoAgain, DuoCheers, DuoNotice, DuoWait } from '../../duo/DuoBits';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useBreakQuestions } from '../../duo/useBreakQuestions';
import { useDuoMatch, useMatchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { MusicButton } from '../GameMusic';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Face, KeepUp } from './Bits';
import { ChangingRoom } from './ChangingRoom';
import { arriveAt, STRIKE, type SceneState } from './draw/scene';
import { Goals } from './Goals';
import { Pitch } from './Pitch';
import { sound, warmSounds, type Sound } from './sounds';
import { GUIDE, OPENING, PLACES, TWO_PLACES, VOICE_FOLDER } from './words';
import './penalty.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/penalty.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const RULES = rules as DuoRules;
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const other = (s: Seat): Seat => (s === 0 ? 1 : 0);

type Screen = 'menu' | 'cup' | 'room' | 'goals' | 'friends';
type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; friends: boolean; today: Today };
/** A match with the computer: `go` makes each one new. */
type Solo = { setup: Setup; go: number };

export function PenaltyGame({ backend, friends, trial = false }: {
  backend: DuoBackend;
  /** The hub's friend picker (previews have none). */
  friends?: (setup: Setup, close: () => void) => ReactNode;
  trial?: boolean;
}) {
  const match = useMatchInAddress();
  const { soundOn, setSoundOn } = useSound();
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [screen, setScreen] = useState<Screen>(() => (/[?&]open=friends/.test(window.location.hash) ? 'friends' : 'menu'));
  const [save, setSave] = useState<PenaltySave>(() => readSave(null, ''));
  const [solo, setSolo] = useState<Solo | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [scout, setScout] = useState<number | null>(null);
  const [view, setView] = useState<PenaltyView | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [double, setDouble] = useState<'offer' | 'ask' | 'won' | 'lost' | null>(null);
  const [power, setPower] = useState(false);
  const [point, setPoint] = useState<Spot | null>(null);
  const [earned, setEarned] = useState<number | null>(null);
  /** What is shown after the ball lands: until then the new score would give the kick away. */
  const [landed, setLanded] = useState(-1);
  const [banner, setBanner] = useState<{ words: string; kind: string; key: number } | null>(null);

  const viewRef = useRef<PenaltyView | null>(null);
  const kickAt = useRef<{ n: number; at: number } | null>(null);
  const hover = useRef<Spot | null>(null);
  const pointRef = useRef<Spot | null>(null);
  const saveRef = useRef(save);
  const seatRef = useRef<Seat>(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sounds = useRef(soundOn);
  sounds.current = soundOn;

  // ---------------------------------------------------------------- the save
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const keep = useCallback((next: PenaltySave) => {
    saveRef.current = next;
    setSave(next);
    saving.current = saving.current.then(async () => {
      for (let tries = 0; tries < 3; tries++) {
        try {
          const r = await backend.save(version.current, saveRef.current as unknown as Record<string, unknown>);
          version.current = r.version;
          if (r.ok) return;
          // Another device saved: keep the best of both and save that.
          saveRef.current = mergeSaves(saveRef.current, readSave(r.stash ?? null, saveRef.current.day));
          setSave(saveRef.current);
        } catch {
          return; // Not kept this time: the next change saves everything again.
        }
      }
    });
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const d = await backend.load();
      if (!d.enabled) return setStatus({ kind: 'off' });
      const today: Today = { today: d.today, unlimited: d.unlimited, double: d.double };
      version.current = d.version;
      const had = readSave(d.stash && Object.keys(d.stash).length ? d.stash : null, d.today);
      const now = openNext(had, today);
      saveRef.current = now;
      setSave(now);
      if (now.open !== had.open) keep(now);
      if (!now.guide) setGuide(0);
      setStatus({ kind: 'ready', friends: d.friends, today });
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Penalty Shootout couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  const today = status.kind === 'ready' ? status.today : null;

  // ---------------------------------------------------------------- the match
  const flash = useCallback((words: string, kind: string) => setBanner({ words, kind, key: Date.now() }), []);
  const later = (ms: number, run: () => void) => timers.current.push(setTimeout(run, ms));
  const play = (name: Sound) => sounds.current && sound(name);

  const onView = useCallback((raw: unknown) => {
    const v = raw as PenaltyView;
    const before = viewRef.current;
    viewRef.current = v;
    setView(v);
    if (v.ph === 'kick' && v.k && kickAt.current?.n !== v.n) {
      kickAt.current = { n: v.n, at: performance.now() };
      const k = v.k;
      later(STRIKE, () => play('kick'));
      later(arriveAt(k), () => {
        setLanded(v.n);
        play(k.goal ? 'goal-net' : 'save');
        play(k.goal ? 'crowd-cheer' : 'crowd-groan');
        const mine = k.by === seatRef.current;
        if (k.goal) flash(k.rocket ? 'ROCKET GOAL!' : mine ? 'GOAL!' : 'They scored!', mine ? 'good' : 'bad');
        else flash(mine ? 'Saved!' : k.gloves ? 'GIANT SAVE!' : 'GREAT SAVE!', mine ? 'bad' : 'good');
      });
    }
    if (v.ph === 'pick' && (before?.ph !== 'pick' || before.n !== v.n)) {
      setPower(false);
      setPoint(null);
      pointRef.current = null;
      setLanded(v.n);
      flash(v.by === seatRef.current ? 'You kick!' : 'You save!', v.by === seatRef.current ? 'kick' : 'save');
      play(before?.ph === 'pick' || before?.ph === 'kick' ? 'role-whoosh' : 'whistle');
    }
  }, [flash]);

  const soloAbout = useMemo(() => {
    if (match || !solo) return null;
    const rival = solo.setup.mode === 'cup' ? RIVALS[solo.setup.rival].name : 'Rivals';
    return { rival, me: 'You', setup: { ...solo.setup, go: solo.go } };
  }, [match, solo]);
  const duo = useDuoMatch({ backend, rules: RULES, match: status.kind === 'ready' ? match : null, solo: soloAbout, onView, onCounted: () => setEarned((n) => (n ?? 0) + 1) });
  const info = duo.info;
  const me: Seat = info?.seat ?? 0;
  seatRef.current = me;
  const inMatch = match !== null || solo !== null;
  const playing = info?.phase === 'play';

  // A new match (or none): nothing of the last one stays on the screen.
  const matchKey = `${match}:${solo?.go ?? ''}`;
  useEffect(() => {
    viewRef.current = null;
    kickAt.current = null;
    setView(null);
    setOutcome(null);
    setDouble(null);
    setBanner(null);
    setLanded(-1);
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [matchKey]);
  // Another round in the same match.
  useEffect(() => {
    if (!playing) return;
    setOutcome(null);
    setDouble(null);
    kickAt.current = null;
  }, [playing, info?.n]);
  // Against the computer there is nobody to wait for.
  const { ready: sayReady, warm, input } = duo;
  useEffect(() => {
    if (!match && info?.phase === 'wait') sayReady(saveRef.current.wear);
  }, [match, info?.phase, sayReady]);
  useEffect(() => {
    if (status.kind === 'ready' && (inMatch || screen === 'cup')) warm();
  }, [status.kind, inMatch, screen, warm]);
  useEffect(() => { if (soundOn) warmSounds(); }, [soundOn]);
  useEffect(() => () => stopSpeaking(), []);

  // The round is over: fans, stars, bests.
  const end = duo.end;
  const paid = useRef('');
  useEffect(() => {
    const v = viewRef.current;
    if (!end || !v || v.ph !== 'over' || !today) return;
    const key = match ? `${match}:${end.n}` : `solo${solo?.go}:${end.n}`;
    if (paid.current === key || (match && saveRef.current.last === key)) return;
    paid.current = key;
    if (end.computer[seatRef.current] > 0.5) return;
    const setup: Setup = match ? { mode: 'friend', ground: v.gr } : (solo?.setup ?? readSetup(null));
    const o = finishRound(saveRef.current, setup, v, seatRef.current, today);
    if (match) o.save.last = key;
    setOutcome(o);
    setDouble(match ? null : 'offer');
    keep(o.save);
    if (sounds.current) sound(v.w === seatRef.current ? 'crowd-cheer' : 'whistle');
  }, [end, today, match, solo, keep, view]);

  // ---------------------------------------------------------------- questions
  const pauseKey = `${matchKey}:${info?.n}:${view?.n}`;
  const { asking, n: doneHere, next: nextQuestion } = useBreakQuestions(playing && !!view?.br, pauseKey, view?.br?.a[me] ?? 0);

  // ---------------------------------------------------------------- choosing
  const mayPick = playing && view?.ph === 'pick' && !view.me && (guide === null || !!match);
  const kicking = view?.by === me;
  const canPower = (view?.pw[me] ?? 0) > 0;
  const choose = useCallback((at: Spot) => {
    const v = viewRef.current;
    if (!mayPick || !v) return;
    input({ go: at, power, n: v.n });
    hover.current = null;
  }, [mayPick, power, input]);
  const bluff = (at: Spot) => {
    setPoint(at);
    pointRef.current = at;
    input({ point: at, n: view?.n });
  };
  useEffect(() => {
    if (!mayPick) return;
    const key = (e: KeyboardEvent) => {
      const at = { ArrowLeft: 0, ArrowUp: 1, ArrowDown: 1, ArrowRight: 2, 1: 0, 2: 1, 3: 2 }[e.key];
      if (at !== undefined) choose(at as Spot);
      else if ((e.key === ' ' || e.key === 'p') && canPower) setPower((p) => !p);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [mayPick, choose, canPower]);

  // ---------------------------------------------------------------- drawing
  const nextRival = useMemo(() => {
    const open = Array.from({ length: save.open }, (_, i) => i);
    return open.find((i) => !((save.cup[i] ?? 0) & 1)) ?? open.reduce((best, i) => (starsOf(save, i) < starsOf(save, best) ? i : best), 0);
  }, [save]);
  const idle = useMemo<PenaltyView>(() => ({
    ph: 'pick', n: 0, by: 0, sc: [0, 0], mk: [], pw: [0, 0], s: 0, me: { at: 1, power: false }, them: false, pt: null, k: null, br: null, h: 0, rv: nextRival,
    t: { goals: 0, saves: 0, rockets: 0, gloves: 0, power: 0, spots: 0, row: 0, bestRow: 0 }, w: null, wear: [save.wear, rivalWear(scout ?? nextRival)],
    gr: groundNow({ mode: 'cup', rival: scout ?? nextRival, ease: 0 }, 0),
  }), [save.wear, nextRival, scout]);
  const sceneRef = useRef<() => SceneState>(() => ({ view: null, kickMs: null, ground: 0, fans: 0, me: 0, hover: null, point: null, calm: false }));
  sceneRef.current = () => {
    const v = viewRef.current ?? idle;
    const k = kickAt.current;
    return {
      view: v, kickMs: v.ph === 'kick' && k?.n === v.n ? performance.now() - k.at : null, ground: v.gr, fans: saveRef.current.fans, me: seatRef.current,
      hover: mayPick && !(power && !kicking) ? hover.current : null, point: pointRef.current, calm: calm(),
    };
  };

  // ---------------------------------------------------------------- moving about
  const start = (setup: Setup) => {
    warmSounds();
    setScout(null);
    setScreen('menu');
    setSolo({ setup, go: Date.now() });
  };
  const startCup = (rival: number) => start({ mode: 'cup', rival, ease: Math.min(4, saveRef.current.lost[rival] ?? 0) });
  const leave = () => {
    duo.leave();
    setSolo(null);
    if (match) window.location.hash = '#/penalty';
  };
  const endGuide = () => {
    setGuide(null);
    stopSpeaking();
    if (!saveRef.current.guide) keep({ ...saveRef.current, guide: true });
  };
  useEffect(() => {
    if (guide !== null && !match && soundOn && status.kind === 'ready') speak(GUIDE[guide].say, VOICE_FOLDER);
  }, [guide, match, soundOn, status.kind]);
  const tallies = useCallback(async () => (await backend.load()).tallies ?? emptyTallies(), [backend]);

  if (status.kind !== 'ready') {
    return (
      <div className="pen-window">
        <div className="pen-cover pen-cover--opening" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <section className="pen-card" role="status">
            <h1 className="pen-logo">Penalty Shootout</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Penalty Shootout off for now.</p>}
            {status.kind === 'failed' && <><p>{status.why}</p><button type="button" className="pen-btn pen-btn--main" onClick={() => void load()}>Try again</button></>}
            <a className="pen-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          </section>
        </div>
      </div>
    );
  }

  const them = other(me);
  const rivalN = view && view.rv >= 0 ? view.rv : null;
  const rival = rivalN !== null ? RIVALS[rivalN] : null;
  const theirName = rival?.name ?? info?.seats[them].name ?? 'Your friend';
  const streak = solo?.setup.mode === 'streak';
  const waiting = waitingLooks(save);
  const coming = nextLook(save);
  const over = info?.phase === 'over' && !!end;

  // The score as it was until the ball lands.
  const secret = !!view && view.ph === 'kick' && landed !== view.n && !!view.k;
  const score: [number, number] = view ? [...view.sc] : [0, 0];
  const marks = view ? [...view.mk] : [];
  if (secret && view?.k) {
    if (view.k.goal) score[view.k.by]--;
    marks.pop();
  }
  const taken = view ? view.n - (secret ? 1 : 0) : 0;
  const first: Seat = view ? ((view.ph === 'kick' ? view.n - 1 : view.n) % 2 === 0 ? view.by : other(view.by)) : 0;
  const marksOf = (seat: Seat) => {
    const all = marks.map((m, i) => ({ m, by: (taken - marks.length + i) % 2 === 0 ? first : other(first) })).filter((x) => x.by === seat).map((x) => x.m);
    const shown = all.length > KICKS_EACH ? all.slice(-KICKS_EACH) : all;
    return Array.from({ length: KICKS_EACH }, (_, i) => shown[i] ?? null);
  };

  return (
    <div className="pen-window">
      <Pitch
        scene={sceneRef}
        low={(w, h) => (h < 480 ? 6 : !inMatch ? (w > h ? 40 : h * 0.42) : w > h * 1.25 ? 26 : 214)}
        onSpot={(s) => { if (!(power && !kicking)) choose(s); }}
        onHover={(s) => { hover.current = s; }}
      />

      {!inMatch && screen === 'menu' && (
        <main className="pen-menu">
          <header className="pen-top">
            <a className="pen-btn pen-btn--small" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <span className="pen-fans" title="Fans"><span aria-hidden="true">📣</span> {save.fans.toLocaleString('en-NZ')} fans</span>
            <MusicButton className="pen-btn pen-btn--small" />
            <button type="button" className="pen-btn pen-btn--small" onClick={() => setSoundOn(!soundOn)} aria-pressed={soundOn}>{soundOn ? '🔊' : '🔇'}<span className="pen-hide"> Sound {soundOn ? 'on' : 'off'}</span></button>
          </header>
          <h1 className="pen-logo">Penalty Shootout</h1>
          <div className="pen-menu__box">
            <button type="button" className="pen-btn pen-btn--main pen-btn--big" onClick={() => setScout(nextRival)}>
              <Face animal={rivalWear(nextRival).animal} size={52} /> <span>Play {RIVALS[nextRival].name}<small>Cup rival {nextRival + 1} of {RIVALS.length}</small></span>
            </button>
            {status.friends && friends && <button type="button" className="pen-btn pen-btn--friend pen-btn--big" onClick={() => setScreen('friends')}><b aria-hidden="true">🤝</b> <span>Play a friend<small>Double fans!</small></span></button>}
            <div className="pen-menu__grid">
              <button type="button" className="pen-btn" onClick={() => setScreen('cup')}>🏆 The Cup<small>{save.stars} of {RIVALS.length * 3} stars</small></button>
              <button type="button" className="pen-btn" onClick={() => start({ mode: 'streak' })}>❤️ Streak Run<small>{save.streak ? `Best: ${save.streak}` : 'How long can you last?'}</small></button>
              <button type="button" className={`pen-btn${waiting.length ? ' pen-btn--new' : ''}`} onClick={() => setScreen('room')}>👕 Changing room<small>{waiting.length ? `${waiting.length} new to win!` : 'Animals, shirts, balls'}</small></button>
              <button type="button" className="pen-btn" onClick={() => setScreen('goals')}>⭐ Goals<small>And how to play</small></button>
            </div>
            <p className="pen-next">
              {waiting.length ? `Your fans brought something new. Win it in the changing room!`
                : comesTomorrow(save) ? 'You beat every open rival! A new one comes tomorrow. Go for more stars today.'
                  : coming ? `${(coming.fans - save.fans).toLocaleString('en-NZ')} more fans for the ${coming.name.toLowerCase()} ${coming.kind}.` : 'You have won everything to wear!'}
            </p>
          </div>
        </main>
      )}

      {!inMatch && screen === 'cup' && (
        <div className="pen-cover">
          <section className="pen-card pen-card--wide" role="dialog" aria-modal="true" aria-labelledby="pen-cup-title">
            <header className="pen-card__head"><h2 id="pen-cup-title">The Cup</h2><span>⭐ {save.stars} of {RIVALS.length * 3}</span><button type="button" className="pen-btn" onClick={() => setScreen('menu')}>Back</button></header>
            {GROUNDS.map((g, gi) => (
              <section key={g.id} className={`pen-ground pen-ground--${g.id}`}>
                <h3>{g.name}</h3>
                <ul>
                  {RIVALS.slice(gi * 5, gi * 5 + 5).map((r, j) => {
                    const i = gi * 5 + j;
                    const open = i < save.open;
                    return (
                      <li key={r.name}>
                        <button type="button" className={`pen-rival${i === nextRival ? ' pen-rival--next' : ''}`} disabled={!open} onClick={() => setScout(i)}>
                          {open ? <Face animal={rivalWear(i).animal} size={60} mood={starsOf(save, i) ? 'sad' : undefined} /> : <span className="pen-lock" aria-hidden="true">🔒</span>}
                          <b>{open ? r.name : i === save.open ? (comesTomorrow(save) ? 'Tomorrow' : 'Next') : '?'}</b>
                          <Stars n={starsOf(save, i)} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            {comesTomorrow(save) && <p>A new rival comes tomorrow. You can play these again for more stars.</p>}
          </section>
        </div>
      )}

      {!inMatch && scout !== null && (
        <div className="pen-cover">
          <section className="pen-card pen-scout" role="dialog" aria-modal="true" aria-labelledby="pen-scout-title">
            <Face animal={rivalWear(scout).animal} size={110} />
            <h2 id="pen-scout-title">{RIVALS[scout].name}</h2>
            <ul className="pen-tips">
              {[['⚽', KICK_TIPS[RIVALS[scout].kicks]], ['🧤', DIVE_TIPS[RIVALS[scout].dives]]].map(([emoji, tip]) => (
                <li key={emoji}><span aria-hidden="true">{emoji}</span><span>{tip}</span><button type="button" className="pen-say" onClick={() => speak(tip, VOICE_FOLDER)} aria-label="Hear this tip">🔈</button></li>
              ))}
            </ul>
            <StarList bits={save.cup[scout] ?? 0} rival={scout} />
            <div className="pen-row">
              <button type="button" className="pen-btn" onClick={() => setScout(null)}>Back</button>
              <button type="button" className="pen-btn pen-btn--main" onClick={() => startCup(scout)} autoFocus>Kick off!</button>
            </div>
          </section>
        </div>
      )}

      {!inMatch && screen === 'room' && <ChangingRoom save={save} duo={duo} onSave={keep} onWon={(id) => keep(winLook(saveRef.current, id))} onEarn={() => setEarned((n) => (n ?? 0) + 1)} onClose={() => setScreen('menu')} />}
      {!inMatch && screen === 'goals' && <Goals load={tallies} onClose={() => setScreen('menu')} onGuide={() => { setScreen('menu'); setGuide(0); }} />}
      {!inMatch && screen === 'friends' && (friends && status.friends ? (
        <FriendGround ground={save.ground} onGround={(ground) => keep({ ...saveRef.current, ground })}>
          {friends({ mode: 'friend', ground: save.ground }, () => setScreen('menu'))}
        </FriendGround>
      ) : (
        <div className="pen-cover"><section className="pen-card"><h2>Play a friend</h2><p>Friends’ matches are paused just now. You can still play the Cup.</p><button type="button" className="pen-btn pen-btn--main" onClick={() => setScreen('menu')}>OK</button></section></div>
      ))}

      {inMatch && (
        <>
          <header className="pen-hud">
            <button type="button" className="pen-btn pen-btn--small" onClick={leave} aria-label="Leave the match">✕</button>
            {view && (streak ? (
              <div className="pen-score pen-score--streak">
                <span className="pen-hearts" aria-label={`${view.h} hearts left`}>{Array.from({ length: HEARTS }, (_, i) => <i key={i}>{i < view.h + (secret && view.k && view.k.goal !== (view.k.by === 0) ? 1 : 0) ? '❤️' : '🤍'}</i>)}</span>
                <b className="pen-streak">{streakScore(view) - (secret && view.k && view.k.goal === (view.k.by === 0) ? 1 : 0)}</b>
                <span>against {theirName}</span>
              </div>
            ) : (
              <div className="pen-score">
                {([me, them] as const).map((seat, i) => (
                  <div key={seat} className={`pen-side${i ? ' pen-side--them' : ''}`}>
                    <Face animal={view.wear[seat].animal} size={40} />
                    <span className="pen-side__name">{i ? theirName : 'You'}<span className="pen-marks" aria-hidden="true">{marksOf(seat).map((m, j) => <i key={j} className={m === null ? '' : m ? 'on' : 'off'}>{m === null ? '' : m ? '⚽' : '✕'}</i>)}</span></span>
                    <b>{score[seat]}</b>
                  </div>
                ))}
              </div>
            ))}
            <MusicButton className="pen-btn pen-btn--small" />
            <button type="button" className="pen-btn pen-btn--small" onClick={() => setSoundOn(!soundOn)} aria-pressed={soundOn} aria-label={soundOn ? 'Sound on' : 'Sound off'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>

          {view && view.ph === 'pick' && playing && (
            <aside className={`pen-read${view.pt !== null ? ' pen-read--look' : ''}`}>
              <Face animal={view.wear[them].animal} size={92} look={view.pt === null ? 0 : view.pt - 1} />
              {duo.friends
                ? <p>{view.pt === null ? (view.them ? `${theirName} has chosen!` : `${theirName} is thinking…`) : <>“I’m going <b>{PLACES[view.pt].toLowerCase()}</b>!”</>}</p>
                : rival && <p>{kicking ? DIVE_TIPS[rival.dives] : KICK_TIPS[rival.kicks]}</p>}
            </aside>
          )}

          {banner && (view?.ph === 'pick' || view?.ph === 'kick') && <p key={banner.key} className={`pen-banner pen-banner--${banner.kind}`} role="status">{banner.words}</p>}

          {view && view.ph === 'pick' && playing && (
            <section className={`pen-pick pen-pick--${kicking ? 'kick' : 'save'}`} aria-label={kicking ? 'You kick' : 'You save'}>
              <p className="pen-pick__title">
                {view.me ? <>Locked in! {duo.friends && !view.them ? `Waiting for ${theirName}…` : ''}</> : kicking ? 'Where will you kick?' : 'Where will you dive?'}
                <span className={`pen-clock${view.s <= 3 ? ' pen-clock--low' : ''}`}>{view.s}</span>
              </p>
              <div className="pen-pick__places">
                {(power && !kicking ? TWO_PLACES : PLACES).map((words, i) => (
                  <button key={words} type="button" className={`pen-place${view.me?.at === i ? ' pen-place--mine' : ''}`} disabled={!mayPick} onClick={() => choose(i as Spot)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') hover.current = i as Spot; }} onPointerLeave={() => { hover.current = null; }}>
                    <PlaceIcon n={i} two={power && !kicking} /> {words}
                  </button>
                ))}
              </div>
              <div className="pen-pick__more">
                <button type="button" className={`pen-power${power || view.me?.power ? ' pen-power--on' : ''}`} aria-pressed={power} disabled={!mayPick || !canPower} onClick={() => setPower(!power)}>
                  {kicking ? '🚀 Rocket shot' : '🧤 Giant gloves'} <span className="pen-power__left">{Array.from({ length: Math.max(1, view.pw[me]) }, (_, i) => <i key={i} className={view.pw[me] ? 'on' : ''} />)}</span>
                </button>
                {duo.friends && (
                  <span className="pen-bluff" role="group" aria-label="Point, to help or to trick them">
                    <span>Point:</span>
                    {['👈', '👆', '👉'].map((hand, i) => <button key={hand} type="button" className={point === i ? 'on' : ''} onClick={() => bluff(i as Spot)} aria-label={`Point ${PLACES[i].toLowerCase()}`}>{hand}</button>)}
                  </span>
                )}
                {view.pw[them] > 0 && <span className="pen-theirs">{theirName}: {view.pw[them]} power</span>}
              </div>
            </section>
          )}

          {view?.br && playing && !asking && (
            <div className="pen-cover pen-cover--soft">
              <section className="pen-card" role="status">
                <h2>{['No power this time', 'You won 2 power!', 'You won 3 power!'][view.br.r[me]] ?? 'Ready!'}</h2>
                <p>{duo.friends ? `${theirName} is still answering. Back in ${view.br.s} seconds at most.` : `${theirName} is nearly ready…`}</p>
                {duo.friends && <KeepUp ball={save.wear.ball} />}
              </section>
            </div>
          )}
          {asking && (
            <DuoQuestion
              key={`${pauseKey}:${doneHere}`} duo={duo} game="penalty" activity="power"
              title={view?.n ? `Half time! Question ${doneHere + 1} of 2` : `Warm-up! Question ${doneHere + 1} of 2`}
              note="Right answers win rocket shots and giant gloves." reward="Power!"
              secondsLeft={duo.friends ? view?.br?.s : null}
              onDone={(reply) => {
                if (!reply) input({ skip: view?.n });
                nextQuestion(reply ? doneHere + 1 : 2);
              }}
            />
          )}

          {over && view && !asking && (
            <div className="pen-cover pen-cover--soft">
              <section className="pen-card pen-result" role="dialog" aria-modal="true" aria-labelledby="pen-result-title">
                <h2 id="pen-result-title">{streak ? `You lasted ${streakScore(view)}!` : view.w === null ? 'It’s a draw!' : view.w === me ? 'You win!' : `${theirName} wins this one!`}</h2>
                {!streak && <p className="pen-result__score">{view.sc[me]} – {view.sc[them]}</p>}
                {streak && <p>{outcome?.bestStreak ? 'Your best ever!' : `Your best is ${save.streak}.`}</p>}
                {outcome && solo?.setup.mode === 'cup' && <StarList bits={outcome.stars} rival={solo.setup.rival} fresh={outcome.newStars} />}
                {outcome && (
                  <>
                    <p className="pen-result__fans">+{(outcome.fans * (double === 'won' ? 2 : 1)).toLocaleString('en-NZ')} fans</p>
                    <p className="pen-small">{outcome.lines.map((l) => `${l.words} +${l.fans}`).join(' · ')}</p>
                  </>
                )}
                {outcome?.opened != null && <p><b>New rival: {RIVALS[outcome.opened].name}!</b></p>}
                {double === 'offer' && outcome && <button type="button" className="double-offer" onClick={() => setDouble('ask')}>📣 Double your fans!<small>One right answer</small></button>}
                {double === 'won' && <p className="pen-good">Fans doubled!</p>}
                {double === 'lost' && <p>No double this time. You keep your fans.</p>}
                <AchievementPop games={['penalty']} watch={earned} off={trial} />
                <TrophyWonLine games={['penalty']} watch={earned} off={trial} />
                {match ? <DuoAgain duo={duo} onLeave={leave} label="Rematch!" /> : (
                  <div className="pen-row">
                    <button type="button" className={double === 'offer' ? 'pen-btn double-skip' : 'pen-btn'} onClick={leave}>Menu</button>
                    <button type="button" className={double === 'offer' ? 'pen-btn double-skip' : 'pen-btn pen-btn--main'} onClick={() => (streak ? start({ mode: 'streak' }) : solo?.setup.mode === 'cup' && startCup(solo.setup.rival))}>Play again</button>
                    {!streak && view.w === me && solo?.setup.mode === 'cup' && nextRival !== solo.setup.rival && (
                      <button type="button" className={double === 'offer' ? 'pen-btn double-skip' : 'pen-btn pen-btn--main'} onClick={() => { leave(); setScout(nextRival); }}>Next: {RIVALS[nextRival].name}</button>
                    )}
                  </div>
                )}
              </section>
            </div>
          )}
          {double === 'ask' && outcome && (
            <DuoQuestion
              duo={duo} game="penalty" activity="double" title="Double your fans!" note="A right answer brings twice as many." reward="Fans doubled!"
              onDone={(r) => {
                const right = !!r?.correct;
                setDouble(right ? 'won' : 'lost');
                if (right) keep({ ...saveRef.current, fans: saveRef.current.fans + outcome.fans });
                setEarned((n) => (n ?? 0) + 1);
              }}
            />
          )}
          <DuoNotice duo={duo} />
          <DuoCheers duo={duo} />
          {match && <DuoWait duo={duo} pick={save.wear} title="Penalty Shootout" onLeave={leave}><p>Kick, dive and bluff. Good luck!</p></DuoWait>}
        </>
      )}

      {guide !== null && !match && (
        <div className="pen-cover pen-cover--soft">
          <section className="pen-card pen-guide" role="dialog" aria-modal="true" aria-labelledby="pen-guide-title">
            <p className="pen-guide__emoji" aria-hidden="true">{GUIDE[guide].emoji}</p>
            <h2 id="pen-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="pen-row">
              <button type="button" className="pen-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>🔈 Hear it</button>
              {guide < GUIDE.length - 1 && <button type="button" className="pen-btn" onClick={endGuide}>Skip</button>}
              <button type="button" className="pen-btn pen-btn--main" onClick={() => (guide < GUIDE.length - 1 ? setGuide(guide + 1) : (endGuide(), setScout(nextRival)))} autoFocus>{guide < GUIDE.length - 1 ? 'Next' : 'Let’s play!'}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Stars({ n }: { n: number }) {
  return <span className="pen-stars" role="img" aria-label={`${n} of 3 stars`}>{[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''}>★</i>)}</span>;
}

/** The three stars against a rival, and what each is for. */
function StarList({ bits, rival, fresh = 0 }: { bits: number; rival: number; fresh?: number }) {
  return (
    <ul className="pen-starlist">
      {['Win', 'Save 2 kicks', STAR_GOALS[RIVALS[rival].star]].map((words, i) => {
        const on = !!(bits & (1 << i));
        return <li key={words} className={on ? 'on' : ''}><i aria-hidden="true">★</i> {words}{fresh & (1 << i) ? <b> New!</b> : null}<span className="pen-hide">{on ? ' (done)' : ''}</span></li>;
      })}
    </ul>
  );
}

function PlaceIcon({ n, two }: { n: number; two: boolean }) {
  const lit = two ? [[0, 1], [0, 2], [1, 2]][n] : [n];
  return (
    <svg viewBox="0 0 48 26" width="58" height="32" aria-hidden="true">
      <path d="M3 25 V3 H45 V25" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => <rect key={i} x={6 + i * 12.6} y="6" width="10.8" height="18" rx="2.5" fill="currentColor" opacity={lit.includes(i) ? 1 : 0.16} />)}
    </svg>
  );
}

/** The friend picker, with the ground to play on above it. */
function FriendGround({ ground, onGround, children }: { ground: number; onGround: (n: number) => void; children: ReactNode }) {
  return (
    <div className="pen-friends">
      <div className="pen-friends__ground" role="group" aria-label="Where to play">
        {GROUNDS.map((g, i) => <button key={g.id} type="button" className={`pen-btn pen-btn--small${ground === i ? ' pen-btn--main' : ''}`} aria-pressed={ground === i} onClick={() => onGround(i)}>{g.name}</button>)}
      </div>
      {children}
    </div>
  );
}
