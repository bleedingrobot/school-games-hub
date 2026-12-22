/**
 * Tied Together (docs/TIED-PLAN.md): tall Noodle and small Bean, one rope, two devices. This page is the menu: the five worlds'
 * levels, Rope Rush, a friend's invitation, ropes and goals. A go is TiedMatch.tsx. The shared `duo` server function asks and
 * marks the maths, keeps the save and counts finished goes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { LEVELS, RUSH, RUSH_ROOMS, WORLDS } from '../../../shared/tied/levels';
import { afterLevel, afterRush, canPlay, mergeSaves, newSave, nextLevel, openLevels, readSave, ROPES, starsOf, type TiedSave } from '../../../shared/tied/save';
import type { Role } from '../../../shared/tied/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Goals } from './Goals';
import { portrait, ropePicture } from './heroes';
import { levelName, mmss, TiedMatch, WHO_NAME, type Finish, type Solo } from './TiedMatch';
import { WORLD_IDS } from './stage';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './tied.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/tied.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/worlds/*-800.webp', { eager: true, query: '?url', import: 'default' });
const banner = (world: number) => BANNERS[`./art/worlds/${WORLD_IDS[world]}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'ropes' | { level: number } | { friends: number };
interface Won { lv: number; mark: number; newStars: number; ropes: number[]; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/tied', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'tie-stars tie-stars--big' : 'tie-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'tie-star tie-star--on' : 'tie-star'}>★</i>)}
    </span>
  );
}
const Hero = ({ who, size }: { who: Role; size: number }) => <img className="tie-hero" src={portrait(who)} width={size} height={Math.round((size * 7) / 6)} alt="" />;

/** Which of the two I play. */
function Who({ who, onPick }: { who: Role; onPick: (r: Role) => void }) {
  return (
    <div className="tie-ways" role="radiogroup" aria-label="Who will you be?">
      {([0, 1] as const).map((r) => (
        <button key={r} type="button" role="radio" aria-checked={who === r} className={who === r ? 'tie-pick tie-pick--on' : 'tie-pick'} onClick={() => onPick(r)}>
          <Hero who={r} size={44} /> <span>Be {WHO_NAME[r]}<small>{r ? 'small, jumps high' : 'tall and strong'}</small></span>
        </button>
      ))}
    </div>
  );
}

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function TiedGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<TiedSave>(newSave);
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
  /** Who I play next with the computer: the other one from last time, unless I say. */
  const [who, setWho] = useState<Role>(0);

  const say = useCallback((line: string) => { if (soundOn) speak(line, VOICE_FOLDER); }, [soundOn]);

  /** Keeps a change on the screen and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: TiedSave) => {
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
      const opened = openLevels(kept, day.current);
      saveRef.current = opened;
      setSave(opened);
      if (JSON.stringify(opened) !== JSON.stringify(kept)) keep(opened);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!opened.guided) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Tied Together couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  const next = useMemo(() => nextLevel(save), [save]);
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel({ friends: nextLevel(saveRef.current) || 1 });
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
    setSolo({ lv, go: ++go.current, who });
    setWho(who ? 0 : 1);
  };
  const ended = (f: Finish) => {
    const was = saveRef.current;
    if (f.lv === RUSH) {
      const rooms = f.end.best?.[f.seat].rush ?? 0;
      setWon({ lv: RUSH, mark: 0, newStars: 0, ropes: [], best: rooms > was.board.rush });
      if (rooms > was.board.rush) keep(afterRush(was, rooms));
      return;
    }
    const got = f.end.add?.[f.seat] ?? {};
    const r = afterLevel(was, f.lv, { beads: got.beads ?? 0, stars: got.stars ?? 1, tenths: Math.round(f.ms / 100) });
    setWon({ lv: f.lv, mark: r.mark, newStars: r.newStars, ropes: r.ropes, best: f.lv === 1 && was.board.first > 0 && r.save.board.first < was.board.first });
    keep(openLevels(r.save, day.current));
    if (r.ropes.length) setTimeout(() => say(CALLS.rope), 2200);
  };
  const home = () => {
    setSolo(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  /** Where a friends' match can go after a level. */
  const after = (lv: number) => {
    const s = saveRef.current;
    const ways: { lv: number; label: string }[] = [];
    if (lv !== RUSH && lv < LEVELS.length && canPlay(s, lv + 1)) ways.push({ lv: lv + 1, label: 'Next level' });
    ways.push({ lv, label: lv === RUSH ? 'Rush again' : 'Same again' });
    if (lv === RUSH) ways.push({ lv: nextLevel(s) || 1, label: `Level ${nextLevel(s) || 1}` });
    else ways.push({ lv: RUSH, label: 'Rope Rush' });
    return ways;
  };

  if (!ready) {
    return (
      <div className="tie-window">
        <div className="tie-cover tie-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="tie-card" role="status">
            <h1 className="tie-logo">Tied Together</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Tied Together off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="tie-btn tie-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="tie-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'level' in panel ? panel.level : null;
  const soloNext = won && won.lv !== RUSH && won.lv < LEVELS.length && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="tie-cover tie-cover--soft">
      <div className="tie-card tie-end" role="dialog" aria-modal="true" aria-labelledby="tie-end-title">
        {f.lv === RUSH ? (
          <>
            <h2 id="tie-end-title">Rope Rush: {f.end.best?.[f.seat].rush ?? 0} rooms!</h2>
            <p>{won.best ? 'That is your longest rush yet!' : `Your longest rush is ${save.board.rush} rooms.`}</p>
          </>
        ) : (
          <>
            <h2 id="tie-end-title">{f.lv % 6 === 0 ? `${WORLDS[f.lv / 6 - 1]} finished!` : 'You did it together!'}</h2>
            <Stars mark={won.mark} big />
            <ul className="tie-end__list">
              <li className="tie-end__got">Finish the level</li>
              <li className={won.mark & 2 ? 'tie-end__got' : undefined}>Golden beads: {f.end.add?.[f.seat].beads ?? 0} of 3</li>
              <li className={won.mark & 4 ? 'tie-end__got' : undefined}>Inside {mmss(LEVELS[f.lv - 1].par)} (yours: {mmss(f.ms / 1000)}{won.best ? ', your best!' : ''})</li>
            </ul>
          </>
        )}
        {won.ropes.map((h) => (
          <div key={h} className="tie-gift">
            <img src={ropePicture(h)} width={110} height={44} alt="" />
            <div>
              <b>New rope: {ROPES[h].name}!</b>
              <button type="button" className="tie-btn" disabled={save.rope === h} onClick={() => keep({ ...saveRef.current, rope: h })}>{save.rope === h ? 'Using it' : 'Use it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.lv !== RUSH && next === 0 && save.board.levels < LEVELS.length && <p>New levels open tomorrow! Go for more stars, or try Rope Rush.</p>}
        {buttons ?? (
          <div className="tie-row">
            <button type="button" className="tie-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'tie-btn' : 'tie-btn tie-btn--main'} onClick={() => start(f.lv)}>{f.lv === RUSH ? 'Rush again' : 'Play again'}</button>
            {soloNext > 0 && <button type="button" className="tie-btn tie-btn--main" autoFocus onClick={() => start(soloNext)}>Next level</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="tie-window">
      {inMatch ? (
        <TiedMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} rope={save.rope} tip={save.board.levels < 2}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="tie-home">
          <header className="tie-top">
            <a className="tie-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="tie-logo">Tied Together</h1>
            <span className="tie-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'tie-dot tie-dot--on' : 'tie-dot'} />)}</span>
            <button type="button" className="tie-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="tie-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="tie-main">
            <section className="tie-you" aria-label="Play">
              <img className="tie-both" src={portrait('pair', save.rope)} width={252} height={162} alt="Noodle and Bean, tied together" />
              {next > 0
                ? <button type="button" className="tie-btn tie-btn--main tie-btn--big" onClick={() => start(next)}>Play level {next}</button>
                : <p className="tie-you__done">{save.board.levels === LEVELS.length ? 'You finished every level! Go for all the stars.' : 'New levels open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="tie-btn tie-btn--friend tie-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="tie-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="tie-btn" onClick={() => setPanel('ropes')}>Ropes</button>
            </section>
            <section className="tie-map" aria-label="Levels">
              <button type="button" className="tie-rush" onClick={() => setPanel({ level: RUSH })}>
                <b>Rope Rush</b><span>How many rooms can you two get through before the clock runs out?</span><em>{save.board.rush ? `Best: ${save.board.rush} of ${RUSH_ROOMS}` : 'Try it!'}</em>
              </button>
              {WORLDS.map((name, w) => (
                <div key={name} className={`tie-world tie-world--${w}`} style={banner(w) ? { backgroundImage: `linear-gradient(90deg, rgb(20 24 40 / 58%), rgb(20 24 40 / 10%)), url(${banner(w)})` } : undefined}>
                  <h2>{name} <small>{save.stars.slice(w * 6, w * 6 + 6).reduce((n, m) => n + starsOf(m).filter(Boolean).length, 0)} of 18 stars</small></h2>
                  <ul>
                    {LEVELS.slice(w * 6, w * 6 + 6).map((l, i) => {
                      const lv = w * 6 + i + 1;
                      const open = canPlay(save, lv);
                      return (
                        <li key={l.name}>
                          <button type="button" className={lv === next ? 'tie-level tie-level--next' : 'tie-level'} disabled={!open} onClick={() => setPanel({ level: lv })} aria-label={open ? levelName(lv) : `Level ${lv}, not open yet`}>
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
        <div className="tie-cover tie-cover--soft" onClick={() => setPanel(null)}>
          <div className="tie-card" role="dialog" aria-modal="true" aria-labelledby="tie-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="tie-level-title">{levelName(chosen)}</h2>
            {chosen === RUSH ? <p>The clock is ticking! Every room and every right answer gives more time.</p> : (
              <>
                <Stars mark={save.stars[chosen - 1]} big />
                <ul className="tie-end__list">
                  {['Finish the level', `Get all 3 golden beads (best ${save.beads[chosen - 1]})`, `Finish inside ${mmss(LEVELS[chosen - 1].par)}`].map((t, i) => <li key={t} className={starsOf(save.stars[chosen - 1])[i] ? 'tie-end__got' : undefined}>{t}</li>)}
                </ul>
              </>
            )}
            <Who who={who} onPick={setWho} />
            <div className="tie-row">
              <button type="button" className="tie-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="tie-btn tie-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="tie-btn tie-btn--main" autoFocus onClick={() => start(chosen)}>With the computer</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="tie-cover tie-cover--soft"><div className="tie-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="tie-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="tied" setup={{ lv: panel.friends, who }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'ropes' && (
        <div className="tie-cover tie-cover--soft" onClick={() => setPanel(null)}>
          <div className="tie-card" role="dialog" aria-modal="true" aria-labelledby="tie-ropes-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="tie-ropes-title">Ropes</h2>
            <p>You have {save.board.stars} stars. More stars win more ropes! With a friend, half the rope is yours and half is theirs.</p>
            <div className="tie-ropes">
              {ROPES.map((h, i) => {
                const mine = h.stars <= save.board.stars;
                return (
                  <button key={h.name} type="button" className={save.rope === i ? 'tie-rope tie-rope--on' : 'tie-rope'} disabled={!mine} aria-pressed={save.rope === i} onClick={() => keep({ ...saveRef.current, rope: i })}>
                    <img src={ropePicture(i)} width={100} height={40} alt="" />
                    <span>{h.name}</span>
                    {!mine && <em>⭐ {h.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="tie-row"><button type="button" className="tie-btn tie-btn--main" onClick={() => setPanel(null)} autoFocus>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="tie-cover tie-cover--soft">
          <div className="tie-card tie-guide" role="dialog" aria-modal="true" aria-labelledby="tie-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="tie-guide-title">{GUIDE[guide].title}</h2>
            <div className="tie-pair">{typeof GUIDE[guide].show === 'number' ? <Hero who={GUIDE[guide].show as Role} size={124} /> : GUIDE[guide].show === 'balloon' ? <span className="tie-guide__balloon" aria-hidden="true">🎈</span> : <img src={portrait('pair')} width={224} height={144} alt="" />}</div>
            <p>{GUIDE[guide].say}</p>
            <div className="tie-row">
              <button type="button" className="tie-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="tie-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="tie-btn tie-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                // Someone who came from the Lobby to play a friend goes back to choosing the friend.
                if (address.friends) setPanel({ friends: next || 1 });
                else if (next > 0) start(next);
                say(GUIDE_DONE);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="tie-earn">
          <AchievementPop games={['tied']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['tied']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="tied" />
    </div>
  );
}
