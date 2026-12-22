/**
 * Tandem Drift (docs/TANDEM-PLAN.md): one car, two drivers, two devices. This page is the menu: the five worlds' tracks, the
 * Long Road, a friend's invitation, the garage and goals. A drive is TandemMatch.tsx. The shared `duo` server function asks and marks
 * the maths, keeps the save and counts finished drives.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { A_WORLD, COURSES, LONG, WORLDS } from '../../../shared/tandem/courses';
import type { Job } from '../../../shared/tandem/duo';
import { afterCourse, afterRoad, canPlay, CARS, mergeSaves, newSave, nextCourse, openCourses, readSave, starsOf, type TandemSave } from '../../../shared/tandem/save';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { focusStill, Goals } from './Goals';
import { courseName, JobIcon, km, mmss, TandemMatch, type Finish, type Solo } from './TandemMatch';
import { closePortraits, portrait } from './portrait';
import { CALLS, GUIDE, GUIDE_DONE, JOBS, OPENING, VOICE_FOLDER } from './words';
import './tandem.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/tandem.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/worlds/*-800.webp', { eager: true, query: '?url', import: 'default' });
const WORLD_IDS = ['farm', 'lake', 'snow', 'canyon', 'fair'];
const banner = (world: number) => BANNERS[`./art/worlds/${WORLD_IDS[world]}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'cars' | { course: number } | { friends: number };
interface Won { lv: number; mark: number; cars: number[]; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/tandem', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'tnd-stars tnd-stars--big' : 'tnd-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'tnd-star tnd-star--on' : 'tnd-star'}>★</i>)}
    </span>
  );
}
const Car = ({ car, size }: { car: number; size: number }) => {
  const url = portrait(car);
  return url ? <img className="tnd-car" src={url} width={size} height={size * 0.75} alt="" /> : <span className="tnd-car" style={{ width: size, height: size * 0.75 }} />;
};

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function TandemGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<TandemSave>(newSave);
  const [panel, setPanel] = useState<Panel>(null);
  const [solo, setSolo] = useState<Solo | null>(null);
  const [won, setWon] = useState<Won | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [visit, setVisit] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const address = useAddress();
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const day = useRef({ today: '', unlimited: false, double: false });
  const go = useRef(0);

  const say = useCallback((line: string) => { if (soundOn) speak(line, VOICE_FOLDER); }, [soundOn]);

  /** Keeps a change on the screen and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: TandemSave) => {
    saveRef.current = next;
    setSave(next);
    saving.current = saving.current.then(async () => {
      for (const pause of [0, 1500, 5000]) {
        if (pause) await new Promise((r) => setTimeout(r, pause));
        try {
          const r = await backend.save(version.current, saveRef.current as unknown as Record<string, unknown>);
          version.current = r.version;
          if (r.ok) return;
          saveRef.current = mergeSaves(saveRef.current, readSave(r.stash));
          setSave(saveRef.current);
        } catch {
          // Tried again, and the next change saves it too.
        }
      }
    });
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      day.current = { today: data.today, unlimited: data.unlimited, double: data.double };
      const kept = readSave(data.stash);
      const opened = openCourses(kept, day.current);
      saveRef.current = opened;
      setSave(opened);
      if (JSON.stringify(opened) !== JSON.stringify(kept)) keep(opened);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!opened.guided) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Tandem Drift couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => {
    stopSpeaking();
    closePortraits();
  }, []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  const next = useMemo(() => nextCourse(save), [save]);
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel({ friends: nextCourse(saveRef.current) || 1 });
  }, [ready, address.friends, address.match]);
  useEffect(() => {
    if (guide !== null && ready && !address.match) say(GUIDE[guide].say);
  }, [guide, ready, say, address.match]);

  const endGuide = () => {
    setGuide(null);
    if (!saveRef.current.guided) keep({ ...saveRef.current, guided: true });
  };
  const start = (lv: number) => {
    stopSpeaking();
    setPanel(null);
    setWon(null);
    setSolo({ lv, go: ++go.current });
  };
  const ended = (f: Finish) => {
    const was = saveRef.current;
    if (f.lv === LONG) {
      const road = f.end.best?.[f.seat].road ?? 0;
      setWon({ lv: LONG, mark: 0, cars: [], best: road > was.board.road });
      if (road > was.board.road) keep(afterRoad(was, road));
      return;
    }
    const r = afterCourse(was, f.lv, { wheels: f.end.add?.[f.seat].wheels ?? 0, ms: f.end.least?.[f.seat].ms ?? 3_600_000 });
    setWon({ lv: f.lv, mark: r.mark, cars: r.cars, best: r.best });
    keep(openCourses(r.save, day.current));
    if (r.cars.length) setTimeout(() => say(CALLS.car), 2200);
  };
  const home = () => {
    setSolo(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  /** Where a friends' match can go after a track. */
  const after = (lv: number) => {
    const s = saveRef.current;
    const ways: { lv: number; label: string }[] = [];
    if (lv !== LONG && lv < COURSES.length && canPlay(s, lv + 1)) ways.push({ lv: lv + 1, label: 'Next track' });
    ways.push({ lv, label: 'Same again' });
    if (lv === LONG) ways.push({ lv: nextCourse(s) || 1, label: `Track ${nextCourse(s) || 1}` });
    else ways.push({ lv: LONG, label: 'The Long Road' });
    return ways;
  };

  if (!ready) {
    return (
      <div className="tnd-window">
        <div className="tnd-cover tnd-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="tnd-card" role="status">
            <h1 className="tnd-logo">Tandem Drift</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Tandem Drift off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="tnd-btn tnd-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="tnd-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'course' in panel ? panel.course : null;
  const soloNext = won && won.lv !== LONG && won.lv < COURSES.length && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="tnd-cover tnd-cover--soft">
      <div className="tnd-card tnd-end" role="dialog" aria-modal="true" aria-labelledby="tnd-end-title">
        {f.lv === LONG ? (
          <>
            <h2 id="tnd-end-title">You drove {km(f.end.best?.[f.seat].road ?? 0)}!</h2>
            <p>{won.best ? 'That is your longest road yet!' : `Your longest road is ${km(save.board.road)}.`}</p>
          </>
        ) : (
          <>
            <h2 id="tnd-end-title">{f.lv % A_WORLD === 0 ? `${WORLDS[f.lv / A_WORLD - 1]} finished!` : 'You made it together!'}</h2>
            <Stars mark={won.mark} big />
            <ul className="tnd-end__list">
              <li className="tnd-end__got">Finish the track</li>
              <li className={won.mark & 2 ? 'tnd-end__got' : undefined}>Golden wheels: {f.end.add?.[f.seat].wheels ?? 0} of 3</li>
              <li className={won.mark & 4 ? 'tnd-end__got' : undefined}>Inside {mmss(COURSES[f.lv - 1].par)} (you took {mmss((f.end.least?.[f.seat].ms ?? 0) / 1000)})</li>
            </ul>
            {won.best && <p>Your fastest First Drive yet!</p>}
          </>
        )}
        {won.cars.map((h) => (
          <div key={h} className="tnd-gift">
            <Car car={h} size={120} />
            <div>
              <b>New car: {CARS[h].name}!</b>
              <button type="button" className="tnd-btn" disabled={save.car === h} onClick={() => keep({ ...saveRef.current, car: h })}>{save.car === h ? 'Picked' : 'Drive it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.lv !== LONG && next === 0 && save.board.courses < COURSES.length && <p>New tracks open tomorrow! Go for more stars, or try the Long Road.</p>}
        {buttons ?? (
          <div className="tnd-row">
            <button type="button" className="tnd-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'tnd-btn' : 'tnd-btn tnd-btn--main'} onClick={() => start(f.lv)}>Drive again</button>
            {soloNext > 0 && <button type="button" className="tnd-btn tnd-btn--main" autoFocus onClick={() => start(soloNext)}>Next track</button>}
          </div>
        )}
      </div>
    </div>
  );
  const jobs = (
    <div className="tnd-jobs" role="radiogroup" aria-label="Your job">
      {JOBS.map((j, i) => (
        <button key={j.name} type="button" role="radio" aria-checked={save.job === i} className={save.job === i ? 'tnd-pick tnd-pick--on' : 'tnd-pick'} onClick={() => keep({ ...saveRef.current, job: i as Job })}><JobIcon job={i as Job} /> {j.name}</button>
      ))}
    </div>
  );

  return (
    <div className="tnd-window">
      {inMatch ? (
        <TandemMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} car={save.car} job={save.job} tip={save.board.courses < 2}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} onJob={(job) => keep({ ...saveRef.current, job })} card={card}
        />
      ) : (
        <div className="tnd-home">
          <header className="tnd-top">
            <a className="tnd-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="tnd-logo">Tandem Drift</h1>
            <span className="tnd-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'tnd-dot tnd-dot--on' : 'tnd-dot'} />)}</span>
            <button type="button" className="tnd-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="tnd-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="tnd-main">
            <section className="tnd-you" aria-label="Play">
              <Car car={save.car} size={230} />
              {jobs}
              {next > 0
                ? <button type="button" className="tnd-btn tnd-btn--main tnd-btn--big" onClick={() => start(next)}>Drive track {next}</button>
                : <p className="tnd-you__done">{save.board.courses === COURSES.length ? 'You finished every track! Go for all the stars.' : 'New tracks open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="tnd-btn tnd-btn--friend tnd-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="tnd-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="tnd-btn" onClick={() => setPanel('cars')}>Garage</button>
            </section>
            <section className="tnd-map" aria-label="Tracks">
              <button type="button" className="tnd-long" onClick={() => setPanel({ course: LONG })}>
                <b>The Long Road</b><span>How far can you two drive before the clock runs out?</span><em>{save.board.road ? `Best: ${km(save.board.road)}` : 'Try it!'}</em>
              </button>
              {WORLDS.map((name, w) => (
                <div key={name} className={`tnd-world tnd-world--${w}`} style={banner(w) ? { backgroundImage: `linear-gradient(90deg, rgb(20 24 40 / 58%), rgb(20 24 40 / 10%)), url(${banner(w)})` } : undefined}>
                  <h2>{name} <small>{save.stars.slice(w * 6, w * 6 + 6).reduce((n, m) => n + starsOf(m).filter(Boolean).length, 0)} of 18 stars</small></h2>
                  <ul>
                    {COURSES.slice(w * 6, w * 6 + 6).map((l, i) => {
                      const lv = w * 6 + i + 1;
                      const open = canPlay(save, lv);
                      return (
                        <li key={l.name}>
                          <button type="button" className={lv === next ? 'tnd-level tnd-level--next' : 'tnd-level'} disabled={!open} onClick={() => setPanel({ course: lv })} aria-label={open ? courseName(lv) : `Track ${lv}, not open yet`}>
                            <b>{open ? lv : '🔒'}</b>
                            <span>{l.name}</span>
                            <Stars mark={save.stars[lv - 1]} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {!inMatch && chosen !== null && (
        <div className="tnd-cover tnd-cover--soft" onClick={() => setPanel(null)}>
          <div className="tnd-card" role="dialog" aria-modal="true" aria-labelledby="tnd-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="tnd-level-title">{courseName(chosen)}</h2>
            {chosen === LONG ? <p>The clock is ticking! Every bit of road and every right answer gives more time.</p> : (
              <>
                <Stars mark={save.stars[chosen - 1]} big />
                <ul className="tnd-end__list">
                  {['Finish the track', `Get all 3 golden wheels (best ${save.wheels[chosen - 1]})`, `Finish inside ${mmss(COURSES[chosen - 1].par)}`].map((t, i) => <li key={t} className={starsOf(save.stars[chosen - 1])[i] ? 'tnd-end__got' : undefined}>{t}</li>)}
                </ul>
              </>
            )}
            {jobs}
            <div className="tnd-row">
              <button type="button" className="tnd-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="tnd-btn tnd-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="tnd-btn tnd-btn--main" autoFocus onClick={() => start(chosen)}>With Dot</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="tnd-cover tnd-cover--soft"><div className="tnd-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="tnd-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="tandem" setup={{ lv: panel.friends }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'cars' && (
        <div className="tnd-cover tnd-cover--soft" onClick={() => setPanel(null)}>
          <div className="tnd-card" role="dialog" aria-modal="true" aria-labelledby="tnd-cars-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="tnd-cars-title">Garage</h2>
            <p>You have {save.board.stars} stars. More stars win more cars!</p>
            <div className="tnd-cars">
              {CARS.map((h, i) => {
                const mine = h.stars <= save.board.stars;
                return (
                  <button key={h.name} type="button" className={save.car === i ? 'tnd-slot tnd-slot--on' : 'tnd-slot'} disabled={!mine} aria-pressed={save.car === i} onClick={() => keep({ ...saveRef.current, car: i })}>
                    <Car car={i} size={120} />
                    <span>{h.name}</span>
                    {!mine && <em>⭐ {h.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="tnd-row"><button type="button" className="tnd-btn tnd-btn--main" onClick={() => setPanel(null)} ref={focusStill}>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="tnd-cover tnd-cover--soft">
          <div className="tnd-card tnd-guide" role="dialog" aria-modal="true" aria-labelledby="tnd-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="tnd-guide-title">{GUIDE[guide].title}</h2>
            <div className="tnd-pair">{guide === 1 ? <JobIcon job={0} size={110} /> : guide === 2 ? <JobIcon job={1} feet={1} size={110} /> : <Car car={guide === 4 ? 4 : 0} size={210} />}</div>
            <p>{GUIDE[guide].say}</p>
            <div className="tnd-row">
              <button type="button" className="tnd-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="tnd-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="tnd-btn tnd-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                // Here from the Lobby to play a friend: back to the friend picker, not off with the computer.
                if (!panel && !address.friends && next > 0) start(next);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="tnd-earn">
          <AchievementPop games={['tandem']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['tandem']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="tandem" />
    </div>
  );
}
