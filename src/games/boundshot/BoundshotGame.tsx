/**
 * Boundshot (docs/BOUNDSHOT-PLAN.md): the menu (the Boom Road, Hill King, friends, the garage and goals), the pupil's save, and the
 * match on show. Battle.tsx is a match; the room, questions and counting are the shared two-player parts (src/duo).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BATTLES, EASE_MOST, HILL_AFTER, PLACES, TANKS } from '../../../shared/boundshot/config';
import { battleState, finishRound, hillOpen, mergeStash, readStash, type Day, type Stash } from '../../../shared/boundshot/road';
import type { DuoEnd } from '../../../shared/duo/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { PhoneFullScreenButton, TurnPhoneCard } from '../../components/PhoneKit';
import type { DuoBackend, LoadReply } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { useMatchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { MusicButton } from '../GameMusic';
import { Battle, type Mode } from './Battle';
import { drawGround, drawPlace } from './draw';
import { Garage } from './Garage';
import { Goals } from './Goals';
import { TankPicture } from './TankPicture';
import { GUIDE, GUIDE_DONE, VOICE_FOLDER } from './words';
import { makeGround } from '../../../shared/boundshot/field';
import './boundshot.css';

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

const dropMatch = () => {
  const [path] = window.location.hash.split('?');
  if (window.location.hash.includes('?')) window.location.hash = path;
};

/** `trial`: the preview's pretend backend, so nothing is asked of the server for new achievements. */
export function BoundshotGame({ backend, trial = false, match: given }: { backend: DuoBackend; trial?: boolean; match?: number | null }) {
  const inAddress = useMatchInAddress();
  const [leftTrial, setLeftTrial] = useState(false);
  const match = given === undefined ? inAddress : leftTrial ? null : given;
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [stash, setStash] = useState<Stash>(() => readStash(null));
  const [mode, setMode] = useState<Mode | null>(null);
  const [go, setGo] = useState(0);
  const [open, setOpen] = useState<'garage' | 'goals' | 'friends' | null>(() => (/[?&]open=friends/.test(window.location.hash) ? 'friends' : null));
  const [guide, setGuide] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const { soundOn, setSoundOn } = useSound();
  const kept = useRef(stash);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      kept.current = readStash(data.stash);
      setStash(kept.current);
      setStatus({ kind: 'ready', data });
      if (!kept.current.seen) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof Error ? e.message : 'Boundshot couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  /** Keeps a change: one save at a time; a clash with another device keeps the best of both. */
  const keep = useCallback((s: Stash) => {
    kept.current = s;
    setStash(s);
    saving.current = saving.current.then(async () => {
      for (const pause of [0, 1500, 5000]) {
        await new Promise((r) => setTimeout(r, pause));
        try {
          const r = await backend.save(version.current, { ...kept.current });
          version.current = r.version;
          if (r.ok) return;
          kept.current = mergeStash(kept.current, readStash(r.stash));
          setStash(kept.current);
        } catch {
          // No internet just now: tried again, then with the next change.
        }
      }
    });
  }, [backend]);

  const day: Day = status.kind === 'ready' ? { today: status.data.today, unlimited: status.data.unlimited, double: status.data.double } : { today: '', unlimited: false, double: false };
  const modeNow = match !== null ? 'friend' as const : mode;
  const modeRef = useRef(modeNow);
  modeRef.current = modeNow;
  const dayRef = useRef(day);
  dayRef.current = day;
  const onFinished = useCallback((end: DuoEnd, seat: 0 | 1) => {
    const { stash: s, gained } = finishRound(kept.current, modeRef.current ?? 'friend', end, seat, dayRef.current.today);
    keep(s);
    return gained;
  }, [keep]);
  const onCounted = useCallback(() => setEarnKey((k) => (k ?? 0) + 1), []);

  const play = (battle: number) => {
    setMode({ battle, ease: stash.stars[battle] ? 0 : Math.min(EASE_MOST, kept.current.lost) });
    setGo((g) => g + 1);
  };
  const leave = () => {
    setMode(null);
    if (given !== undefined) setLeftTrial(true);
    dropMatch();
  };
  const nextOpen = BATTLES.findIndex((_, i) => battleState(stash, i, day) === 'open');
  const nextUp = BATTLES.findIndex((_, i) => !stash.stars[i]);

  // The road opens at the place the pupil is up to.
  const road = useCallback((el: HTMLElement | null) => {
    const place = el?.children[BATTLES[Math.max(0, BATTLES.findIndex((_, i) => !kept.current.stars[i]))].place] as HTMLElement | undefined;
    if (el && place) el.scrollLeft = place.offsetLeft - 2;
  }, []);

  const guideTo = (n: number | null) => {
    setGuide(n);
    if (n === null && !kept.current.seen) keep({ ...kept.current, seen: true });
    if (n === null) stopSpeaking();
  };
  useEffect(() => {
    // It waits for the menu: a pupil whose first go is a friend's challenge plays first.
    if (guide !== null && !modeNow && soundOn) speak(GUIDE[guide].say, VOICE_FOLDER);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide, !modeNow, soundOn]);

  const buttons = (
    <>
      <MusicButton className="bsh-btn bsh-btn--small" />
      <button type="button" className="bsh-btn bsh-btn--small" aria-pressed={soundOn} aria-label="Sound" title={soundOn ? 'Sound is on' : 'Sound is off'} onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
      <PhoneFullScreenButton className="bsh-btn bsh-btn--small" />
    </>
  );

  if (status.kind !== 'ready') {
    return (
      <div className="bsh-window">
        <MenuPicture place={0} />
        <div className="bsh-cover bsh-cover--clear">
          <section className="bsh-card">
            <h1 className="bsh-logo">Boundshot</h1>
            {status.kind === 'loading' && <p role="status">Rolling out the tanks…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Boundshot off for now.</p>}
            {status.kind === 'failed' && <p role="alert">{status.why}</p>}
            <div className="bsh-row">
              <a className="bsh-btn" href="#/">⌂ Hub</a>
              {status.kind === 'failed' && <button type="button" className="bsh-btn bsh-btn--main" onClick={() => void load()}>Try again</button>}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="bsh-window">
      {modeNow ? (
        <>
        {match !== null && <MenuPicture place={0} />}
        <Battle
          key={match !== null ? `m${match}` : `s${go}`} backend={backend} match={match} mode={modeNow} stash={stash} soundOn={soundOn}
          onPick={(p) => keep({ ...kept.current, ...p })} onFinished={onFinished} onCounted={onCounted} onLeave={leave}
          again={() => { if (typeof modeNow === 'object') play(modeNow.battle); else setGo((g) => g + 1); }}
          next={typeof modeNow === 'object' && nextOpen >= 0 && nextOpen !== modeNow.battle && stash.stars[modeNow.battle] ? { label: 'Next battle', go: () => play(nextOpen) } : null}
        >{buttons}</Battle>
        </>
      ) : (
        <>
          <MenuPicture place={nextUp < 0 ? 5 : BATTLES[nextUp].place} />
          <main className="bsh-menu">
            <header className="bsh-menu__top">
              <a className="bsh-btn bsh-btn--small" href="#/">⌂ Hub</a>
              {buttons}
              <span className="bsh-total">⭐ {stash.total} of {BATTLES.length * 3}</span>
            </header>
            <div className="bsh-hero">
              <TankPicture tank={stash.tank} paint={stash.paint} size={120} />
              <div>
                <h1 className="bsh-logo">Boundshot</h1>
                <p>{nextOpen >= 0 ? `Next: ${BATTLES[nextOpen].rival} at ${PLACES[BATTLES[nextOpen].place].name}` : nextUp < 0 ? 'You won the whole Boom Road!' : 'A new battle opens tomorrow!'}</p>
              </div>
            </div>
            <div className="bsh-go">
              {nextOpen >= 0 && <button type="button" className="bsh-btn bsh-btn--main bsh-btn--big" onClick={() => play(nextOpen)}>▶ Play</button>}
              <button type="button" className={nextOpen >= 0 ? 'bsh-btn bsh-btn--big' : 'bsh-btn bsh-btn--main bsh-btn--big'} onClick={() => setOpen('friends')}>🤝 Play a friend</button>
              <button type="button" className="bsh-btn bsh-btn--big" disabled={!hillOpen(stash)} onClick={() => { setMode('hill'); setGo((g) => g + 1); }}>
                👑 Hill King {hillOpen(stash) ? (stash.hill ? <small>Best {stash.hill}</small> : null) : <small>🔒 Win {HILL_AFTER} battles</small>}
              </button>
              <button type="button" className="bsh-btn bsh-btn--big" onClick={() => setOpen('garage')}>🔧 Garage</button>
              <button type="button" className="bsh-btn bsh-btn--big" onClick={() => setOpen('goals')}>🏆 Goals</button>
            </div>
            <section className="bsh-road" aria-label="The Boom Road" ref={road}>
              {PLACES.map((p, pi) => (
                <div key={p.id} className="bsh-place-card" style={{ background: `linear-gradient(${p.sky[0]}, ${p.sky[1]} 48%, ${p.grass} 49%, ${p.dirt[0]} 58%, ${p.dirt[1]})` }}>
                  <h2>{p.name}</h2>
                  <ol>
                    {BATTLES.map((b, i) => {
                      if (b.place !== pi) return null;
                      const st = battleState(stash, i, day);
                      const words = st === 'tomorrow' ? 'Opens tomorrow' : st === 'locked' ? 'Win the one before first' : `${stash.stars[i] ?? 0} of 3 stars`;
                      return (
                        <li key={b.rival}>
                          <button type="button" className={`bsh-stop bsh-stop--${st}${b.boss ? ' bsh-stop--boss' : ''}`} disabled={st === 'locked' || st === 'tomorrow'} onClick={() => play(i)} aria-label={`Battle ${i + 1}: ${b.rival}, ${TANKS[b.tank].name}. ${words}`}>
                            <TankPicture tank={b.tank} paint={0} size={b.boss ? 54 : 44} locked={st === 'locked' || st === 'tomorrow'} left />
                            <b>{b.rival}</b>
                            <span aria-hidden="true">{st === 'won' ? '★'.repeat(stash.stars[i]) + '☆'.repeat(3 - stash.stars[i]) : st === 'open' ? 'Play!' : st === 'tomorrow' ? 'Tomorrow' : '🔒'}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </section>
          </main>
        </>
      )}

      {earnKey !== null && (
        <div className="bsh-earn">
          <AchievementPop games={['boundshot']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['boundshot']} watch={earnKey} off={trial} />
        </div>
      )}
      {!modeNow && open === 'garage' && <Garage stash={stash} onPick={(p) => keep({ ...kept.current, ...p })} onClose={() => setOpen(null)} />}
      {!modeNow && open === 'goals' && <Goals load={async () => (await backend.load()).tallies} onClose={() => setOpen(null)} onGuide={() => { setOpen(null); setGuide(0); }} />}
      {!modeNow && open === 'friends' && <DuoFriends game="boundshot" setup={{ mode: 'friend', place: null }} onClose={() => { setOpen(null); dropMatch(); }} />}
      {guide !== null && !modeNow && (
        <div className="bsh-cover">
          <section className="bsh-card" role="dialog" aria-modal="true" aria-labelledby="bsh-guide">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="bsh-guide">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="bsh-row">
              <button type="button" className="bsh-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>🔈 Hear it</button>
              <button type="button" className="bsh-btn" onClick={() => guideTo(null)}>Skip</button>
              <button type="button" className="bsh-btn bsh-btn--main" autoFocus onClick={() => guideTo(guide >= GUIDE.length - 1 ? null : guide + 1)}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </section>
        </div>
      )}
      <TurnPhoneCard want="landscape" game="boundshot" />
    </div>
  );
}

/** The menu's view: the next battle's hills. */
function MenuPicture({ place }: { place: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const draw = () => {
      const c = canvas?.getContext('2d');
      if (!canvas || !c || !canvas.clientWidth) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      const k = Math.max(canvas.width / 1400, canvas.height / 720);
      c.setTransform(k, 0, 0, k, (canvas.width - 1400 * k) / 2, canvas.height - 720 * k);
      let n = 7;
      const { ground } = makeGround(place, () => (n = (n * 16807) % 2147483647) / 2147483647);
      drawPlace(c, place, 0, 1400, 0);
      drawGround(c, place, ground, 0, 1400, 720);
    };
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [place]);
  return <canvas ref={ref} className="bsh-field" aria-hidden="true" />;
}
