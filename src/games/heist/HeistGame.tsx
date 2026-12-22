/**
 * Carrot Heist (docs/HEIST-PLAN.md): two rabbits, two devices, one hamper. This page is the menu: the five places' gardens,
 * Midnight Raid, a friend's invitation, hats and goals. A go is HeistMatch.tsx. The shared `duo` server function asks and marks
 * the maths, keeps the save and counts finished goes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { QUICK } from '../../../shared/heist/duo';
import { LEVELS, PER_WORLD, RAID, WORLDS } from '../../../shared/heist/levels';
import { afterLevel, afterRaid, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave, starsOf, type HeistSave } from '../../../shared/heist/save';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Bunny } from './Bunny';
import { Goals } from './Goals';
import { HeistMatch, levelName, mmss, PARTNER, type Finish, type Solo } from './HeistMatch';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './heist.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/heist.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/places/*-800.webp', { eager: true, query: '?url', import: 'default' });
const PLACE_IDS = ['garden', 'windmill', 'farm', 'woods', 'market'];
const banner = (world: number) => BANNERS[`./art/places/${PLACE_IDS[world]}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'hats' | { level: number } | { friends: number };
interface Won { lv: number; ok: boolean; mark: number; newStars: number; hats: number[]; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/heist', { replace: true }) };
}

/** What the quick star asks for. */
const quickWords = (lv: number) => `${mmss(Math.floor(LEVELS[lv - 1].time * QUICK))} left when it’s full`;

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'hei-stars hei-stars--big' : 'hei-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'hei-star hei-star--on' : 'hei-star'}>★</i>)}
    </span>
  );
}

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function HeistGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<HeistSave>(newSave);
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
  const keep = useCallback((next: HeistSave) => {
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
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Carrot Heist couldn’t be reached. Check the internet and try again.' });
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
    setSolo({ lv, e: lv === RAID ? 0 : saveRef.current.miss[lv - 1], go: ++go.current });
  };
  const ended = (f: Finish) => {
    const was = saveRef.current;
    if (f.lv === RAID) {
      const hampers = f.end.best?.[f.seat].raid ?? 0;
      setWon({ lv: RAID, ok: true, mark: 0, newStars: 0, hats: [], best: hampers > was.board.raid });
      if (hampers > was.board.raid) keep(afterRaid(was, hampers));
      return;
    }
    const mark = f.end.add?.[f.seat].mark ?? 0;
    const r = afterLevel(was, f.lv, mark);
    setWon({ lv: f.lv, ok: mark > 0, mark, newStars: r.newStars, hats: r.hats, best: false });
    keep(openLevels(r.save, day.current));
    if (r.hats.length) setTimeout(() => say(CALLS.hat), 2200);
  };
  const home = () => {
    setSolo(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  /** Where a friends' match can go after a garden. */
  const after = (lv: number, ok: boolean) => {
    const s = saveRef.current;
    const ways: { lv: number; label: string }[] = [];
    if (ok && lv !== RAID && lv < LEVELS.length && canPlay(s, lv + 1)) ways.push({ lv: lv + 1, label: 'Next garden' });
    ways.push({ lv, label: lv === RAID ? 'Raid again' : ok ? 'Same again' : 'Try again' });
    if (lv === RAID) ways.push({ lv: nextLevel(s) || 1, label: `Garden ${nextLevel(s) || 1}` });
    else ways.push({ lv: RAID, label: 'Midnight Raid' });
    return ways;
  };

  if (!ready) {
    return (
      <div className="hei-window">
        <div className="hei-cover hei-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="hei-card" role="status">
            <h1 className="hei-logo">Carrot Heist</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Carrot Heist off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="hei-btn hei-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="hei-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'level' in panel ? panel.level : null;
  const soloNext = won && won.ok && won.lv !== RAID && won.lv < LEVELS.length && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="hei-cover hei-cover--soft">
      <div className="hei-card hei-end" role="dialog" aria-modal="true" aria-labelledby="hei-end-title">
        {f.lv === RAID ? (
          <>
            <h2 id="hei-end-title">Midnight Raid: {f.end.best?.[f.seat].raid ?? 0} hampers!</h2>
            <p>{won.best ? 'That is your biggest raid yet!' : `Your biggest raid is ${save.board.raid} hampers.`}</p>
          </>
        ) : (
          <>
            <h2 id="hei-end-title">{!won.ok ? 'So close!' : f.lv % PER_WORLD === 0 ? `${WORLDS[f.lv / PER_WORLD - 1]} finished!` : 'The hamper is full!'}</h2>
            {won.ok ? <Stars mark={won.mark} big /> : <p>The clock beat you this time. You get more time on the next try!</p>}
            {won.ok && (
              <ul className="hei-end__list">
                <li className="hei-end__got">Fill the hamper</li>
                <li className={won.mark & 2 ? 'hei-end__got' : undefined}>Bring the golden carrot home</li>
                <li className={won.mark & 4 ? 'hei-end__got' : undefined}>Be quick: {quickWords(f.lv)}</li>
              </ul>
            )}
            <p className="hei-team">🥕 You {f.end.add?.[f.seat].carrots ?? 0} and your mate {f.end.add?.[f.seat ? 0 : 1].carrots ?? 0}</p>
          </>
        )}
        {won.hats.map((h) => (
          <div key={h} className="hei-gift">
            <Bunny seat={f.seat} hat={h} size={96} />
            <div>
              <b>New hat: {HATS[h].name}!</b>
              <button type="button" className="hei-btn" disabled={save.hat === h} onClick={() => keep({ ...saveRef.current, hat: h })}>{save.hat === h ? 'Wearing it' : 'Wear it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.ok && won.lv !== RAID && next === 0 && save.board.levels < LEVELS.length && <p>New gardens open tomorrow! Go for more stars, or try Midnight Raid.</p>}
        {buttons ?? (
          <div className="hei-row">
            <button type="button" className="hei-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'hei-btn' : 'hei-btn hei-btn--main'} onClick={() => start(f.lv)}>{f.lv === RAID ? 'Raid again' : won.ok ? 'Play again' : 'Try again'}</button>
            {soloNext > 0 && <button type="button" className="hei-btn hei-btn--main" autoFocus onClick={() => start(soloNext)}>Next garden</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="hei-window">
      {inMatch ? (
        <HeistMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} hat={save.hat} tip={save.board.levels < 2}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="hei-home">
          <header className="hei-top">
            <a className="hei-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="hei-logo">Carrot Heist</h1>
            <span className="hei-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'hei-dot hei-dot--on' : 'hei-dot'} />)}</span>
            <button type="button" className="hei-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="hei-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="hei-main">
            <section className="hei-you" aria-label="Play">
              <div className="hei-pair"><Bunny seat={0} hat={save.hat} size={130} /><Bunny seat={1} hat={0} size={110} turned /></div>
              {next > 0
                ? <button type="button" className="hei-btn hei-btn--main hei-btn--big" onClick={() => start(next)}>Play garden {next}</button>
                : <p className="hei-you__done">{save.board.levels === LEVELS.length ? 'You finished every garden! Go for all the stars.' : 'New gardens open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="hei-btn hei-btn--friend hei-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="hei-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="hei-btn" onClick={() => setPanel('hats')}>Hats</button>
            </section>
            <section className="hei-map" aria-label="Gardens">
              <button type="button" className="hei-rush" onClick={() => setPanel({ level: RAID })}>
                <b>Midnight Raid</b><span>How many hampers can you two fill before the clock runs out?</span><em>{save.board.raid ? `Best: ${save.board.raid}` : 'Try it!'}</em>
              </button>
              {WORLDS.map((name, w) => (
                <div key={name} className={`hei-world hei-world--${w}`} style={banner(w) ? { backgroundImage: `linear-gradient(90deg, rgb(20 24 40 / 58%), rgb(20 24 40 / 10%)), url(${banner(w)})` } : undefined}>
                  <h2>{name} <small>{save.stars.slice(w * PER_WORLD, (w + 1) * PER_WORLD).reduce((n, m) => n + starsOf(m).filter(Boolean).length, 0)} of {PER_WORLD * 3} stars</small></h2>
                  <ul>
                    {LEVELS.slice(w * PER_WORLD, (w + 1) * PER_WORLD).map((l, i) => {
                      const lv = w * PER_WORLD + i + 1;
                      const open = canPlay(save, lv);
                      return (
                        <li key={l.name}>
                          <button type="button" className={lv === next ? 'hei-level hei-level--next' : 'hei-level'} disabled={!open} onClick={() => setPanel({ level: lv })} aria-label={open ? levelName(lv) : `Garden ${lv}, not open yet`}>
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
        <div className="hei-cover hei-cover--soft" onClick={() => setPanel(null)}>
          <div className="hei-card" role="dialog" aria-modal="true" aria-labelledby="hei-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="hei-level-title">{levelName(chosen)}</h2>
            {chosen === RAID ? <p>The clock is ticking! Every hamper you fill gives more time, and the garden keeps changing.</p> : (
              <>
                <Stars mark={save.stars[chosen - 1]} big />
                <ul className="hei-end__list">
                  {[`Bring ${LEVELS[chosen - 1].target} carrots home in ${mmss(LEVELS[chosen - 1].time)}`, 'Bring the golden carrot home', `Be quick: ${quickWords(chosen)}`].map((t, i) => <li key={t} className={starsOf(save.stars[chosen - 1])[i] ? 'hei-end__got' : undefined}>{t}</li>)}
                </ul>
              </>
            )}
            <div className="hei-row">
              <button type="button" className="hei-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="hei-btn hei-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="hei-btn hei-btn--main" autoFocus onClick={() => start(chosen)}>With {PARTNER}</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="hei-cover hei-cover--soft"><div className="hei-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="hei-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="heist" setup={{ lv: panel.friends }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'hats' && (
        <div className="hei-cover hei-cover--soft" onClick={() => setPanel(null)}>
          <div className="hei-card" role="dialog" aria-modal="true" aria-labelledby="hei-hats-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="hei-hats-title">Hats</h2>
            <p>You have {save.board.stars} stars. More stars win more hats!</p>
            <div className="hei-hats">
              {HATS.map((h, i) => {
                const mine = h.stars <= save.board.stars;
                return (
                  <button key={h.name} type="button" className={save.hat === i ? 'hei-hat hei-hat--on' : 'hei-hat'} disabled={!mine} aria-pressed={save.hat === i} onClick={() => keep({ ...saveRef.current, hat: i })}>
                    <Bunny seat={0} hat={i} size={78} />
                    <span>{h.name}</span>
                    {!mine && <em>⭐ {h.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="hei-row"><button type="button" className="hei-btn hei-btn--main" onClick={() => setPanel(null)} autoFocus>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="hei-cover hei-cover--soft">
          <div className="hei-card hei-guide" role="dialog" aria-modal="true" aria-labelledby="hei-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="hei-guide-title">{GUIDE[guide].title}</h2>
            <div className="hei-pair"><Bunny seat={0} hat={0} size={110} /><Bunny seat={1} hat={0} size={110} turned /></div>
            <p>{GUIDE[guide].say}</p>
            <div className="hei-row">
              <button type="button" className="hei-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="hei-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="hei-btn hei-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                // Somebody who came to play a friend goes on to the friend picker, not to the computer.
                if (panel === null && !address.friends && next > 0) start(next);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="hei-earn">
          <AchievementPop games={['heist']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['heist']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="heist" />
    </div>
  );
}
