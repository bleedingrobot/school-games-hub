/**
 * Kuma & Tora (docs/KUMA-PLAN.md): a big bear and a small tiger, two devices, one team. This page is the menu: the five worlds' levels,
 * Lantern Trek, a friend's invitation, hats and goals. A go is KumaMatch.tsx. The shared `duo` server function asks and marks
 * the maths, keeps the save and counts finished goes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { LEVELS, TREK, TREK_STAGES, WORLDS } from '../../../shared/kuma/levels';
import { afterLevel, afterTrek, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave, starsOf, type KumaSave } from '../../../shared/kuma/save';
import { KUMA, TORA, type Who } from '../../../shared/kuma/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Goals } from './Goals';
import { Animals, KumaMatch, levelName, mmss, NAMES, type Finish, type Solo } from './KumaMatch';
import { portrait } from './animals';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './kuma.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/kuma.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/worlds/*-800.webp', { eager: true, query: '?url', import: 'default' });
const WORLD_IDS = ['hill', 'forest', 'cliffs', 'frost', 'river'];
const banner = (world: number) => BANNERS[`./art/worlds/${WORLD_IDS[world]}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'hats' | { level: number } | { friends: number };
interface Won { lv: number; mark: number; newStars: number; hats: number[]; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/kuma', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'km-stars km-stars--big' : 'km-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'km-star km-star--on' : 'km-star'}>★</i>)}
    </span>
  );
}
const Pal = ({ who, hat, size }: { who: Who; hat: number; size: number }) => <img className="km-pal" src={portrait(who, hat)} width={size} height={size} alt="" />;

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function KumaGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<KumaSave>(newSave);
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
  const keep = useCallback((next: KumaSave) => {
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
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Kuma & Tora couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => stopSpeaking, []);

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
  const be = (who: Who) => keep({ ...saveRef.current, who });
  const start = (lv: number) => {
    stopSpeaking();
    setPanel(null);
    setWon(null);
    setSolo({ lv, go: ++go.current });
  };
  const ended = (f: Finish) => {
    const was = saveRef.current;
    if (f.lv === TREK) {
      const stages = f.end.best?.[f.seat].trek ?? 0;
      setWon({ lv: TREK, mark: 0, newStars: 0, hats: [], best: stages > was.board.trek });
      if (stages > was.board.trek) keep(afterTrek(was, stages));
      return;
    }
    const got = f.end.add?.[f.seat] ?? {};
    const r = afterLevel(was, f.lv, { lamps: got.lamps ?? 0, stars: got.stars ?? 1 });
    setWon({ lv: f.lv, mark: r.mark, newStars: r.newStars, hats: r.hats, best: false });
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
  /** Where a friends' match can go after a level. */
  const after = (lv: number) => {
    const s = saveRef.current;
    const ways: { lv: number; label: string }[] = [];
    if (lv !== TREK && lv < LEVELS.length && canPlay(s, lv + 1)) ways.push({ lv: lv + 1, label: 'Next level' });
    ways.push({ lv, label: lv === TREK ? 'Trek again' : 'Same again' });
    if (lv === TREK) ways.push({ lv: nextLevel(s) || 1, label: `Level ${nextLevel(s) || 1}` });
    else ways.push({ lv: TREK, label: 'Lantern Trek' });
    return ways;
  };

  if (!ready) {
    return (
      <div className="km-window">
        <div className="km-cover km-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="km-card" role="status">
            <h1 className="km-logo">Kuma & Tora</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Kuma & Tora off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="km-btn km-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="km-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'level' in panel ? panel.level : null;
  const soloNext = won && won.lv !== TREK && won.lv < LEVELS.length && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="km-cover km-cover--soft">
      <div className="km-card km-end" role="dialog" aria-modal="true" aria-labelledby="km-end-title">
        {f.lv === TREK ? (
          <>
            <h2 id="km-end-title">Lantern Trek: {f.end.best?.[f.seat].trek ?? 0} stages!</h2>
            <p>{won.best ? 'That is your longest trek yet!' : `Your longest trek is ${save.board.trek} stages.`}</p>
          </>
        ) : (
          <>
            <h2 id="km-end-title">{f.lv % 6 === 0 ? `${WORLDS[f.lv / 6 - 1]} finished!` : 'You did it together!'}</h2>
            <Stars mark={won.mark} big />
            <ul className="km-end__list">
              <li className="km-end__got">Finish the level</li>
              <li className={won.mark & 2 ? 'km-end__got' : undefined}>Lanterns: {f.end.add?.[f.seat].lamps ?? 0} of 3</li>
              <li className={won.mark & 4 ? 'km-end__got' : undefined}>Inside {mmss(LEVELS[f.lv - 1].par)}</li>
            </ul>
          </>
        )}
        {won.hats.map((h) => (
          <div key={h} className="km-gift">
            <Pal who={save.who} hat={h} size={96} />
            <div>
              <b>New hat: {HATS[h].name}!</b>
              <button type="button" className="km-btn" disabled={save.hat === h} onClick={() => keep({ ...saveRef.current, hat: h })}>{save.hat === h ? 'Wearing it' : 'Wear it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.lv !== TREK && next === 0 && save.board.levels < LEVELS.length && <p>New levels open tomorrow! Go for more stars, or try Lantern Trek.</p>}
        {buttons ?? (
          <div className="km-row">
            <button type="button" className="km-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'km-btn' : 'km-btn km-btn--main'} onClick={() => start(f.lv)}>{f.lv === TREK ? 'Trek again' : 'Play again'}</button>
            {soloNext > 0 && <button type="button" className="km-btn km-btn--main" autoFocus onClick={() => start(soloNext)}>Next level</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="km-window">
      {inMatch ? (
        <KumaMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} hat={save.hat} who={save.who} onWho={be} tip={save.board.levels < 2}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="km-home">
          <header className="km-top">
            <a className="km-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="km-logo">Kuma & Tora</h1>
            <span className="km-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'km-dot km-dot--on' : 'km-dot'} />)}</span>
            <button type="button" className="km-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="km-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="km-main">
            <section className="km-you" aria-label="Play">
              {COVER && <img className="km-you__picture" src={COVER} alt="" />}
              <Animals who={save.who} hat={save.hat} onWho={be} />
              {next > 0
                ? <button type="button" className="km-btn km-btn--main km-btn--big" onClick={() => start(next)}>Play level {next}</button>
                : <p className="km-you__done">{save.board.levels === LEVELS.length ? 'You finished every level! Go for all the stars.' : 'New levels open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="km-btn km-btn--friend km-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="km-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="km-btn" onClick={() => setPanel('hats')}>Hats</button>
            </section>
            <section className="km-map" aria-label="Levels">
              <button type="button" className="km-trek" onClick={() => setPanel({ level: TREK })}>
                <b>🏮 Lantern Trek</b><span>How far can you two walk before the clock runs out?</span><em>{save.board.trek ? `Best: ${save.board.trek} of ${TREK_STAGES}` : 'Try it!'}</em>
              </button>
              {WORLDS.map((name, w) => (
                <div key={name} className={`km-world km-world--${w}`} style={banner(w) ? { backgroundImage: `linear-gradient(90deg, rgb(20 24 40 / 58%), rgb(20 24 40 / 10%)), url(${banner(w)})` } : undefined}>
                  <h2>{name} <small>{save.stars.slice(w * 6, w * 6 + 6).reduce((n, m) => n + starsOf(m).filter(Boolean).length, 0)} of 18 stars</small></h2>
                  <ul>
                    {LEVELS.slice(w * 6, w * 6 + 6).map((l, i) => {
                      const lv = w * 6 + i + 1;
                      const open = canPlay(save, lv);
                      return (
                        <li key={l.name}>
                          <button type="button" className={lv === next ? 'km-level km-level--next' : 'km-level'} disabled={!open} onClick={() => setPanel({ level: lv })} aria-label={open ? levelName(lv) : `Level ${lv}, not open yet`}>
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
        <div className="km-cover km-cover--soft" onClick={() => setPanel(null)}>
          <div className="km-card" role="dialog" aria-modal="true" aria-labelledby="km-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="km-level-title">{levelName(chosen)}</h2>
            {chosen === TREK ? <p>The clock is ticking! Every stage you both finish and every right answer gives more time.</p> : (
              <>
                <Stars mark={save.stars[chosen - 1]} big />
                <ul className="km-end__list">
                  {['Finish the level', `Light all 3 lanterns (best ${save.lamps[chosen - 1]})`, `Finish inside ${mmss(LEVELS[chosen - 1].par)}`].map((t, i) => <li key={t} className={starsOf(save.stars[chosen - 1])[i] ? 'km-end__got' : undefined}>{t}</li>)}
                </ul>
              </>
            )}
            <div className="km-row">
              <button type="button" className="km-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="km-btn km-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="km-btn km-btn--main" autoFocus onClick={() => start(chosen)}>With {NAMES[save.who === KUMA ? TORA : KUMA]}</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="km-cover km-cover--soft"><div className="km-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="km-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="kuma" setup={{ lv: panel.friends }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'hats' && (
        <div className="km-cover km-cover--soft" onClick={() => setPanel(null)}>
          <div className="km-card" role="dialog" aria-modal="true" aria-labelledby="km-hats-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="km-hats-title">Hats</h2>
            <p>You have {save.board.stars} stars. More stars win more hats!</p>
            <div className="km-hats">
              {HATS.map((h, i) => {
                const mine = h.stars <= save.board.stars;
                return (
                  <button key={h.name} type="button" className={save.hat === i ? 'km-hat km-hat--on' : 'km-hat'} disabled={!mine} aria-pressed={save.hat === i} autoFocus={save.hat === i} onClick={() => keep({ ...saveRef.current, hat: i })}>
                    <Pal who={save.who} hat={i} size={78} />
                    <span>{h.name}</span>
                    {!mine && <em>⭐ {h.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="km-row"><button type="button" className="km-btn km-btn--main" onClick={() => setPanel(null)}>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="km-cover km-cover--soft">
          <div className="km-card km-guide" role="dialog" aria-modal="true" aria-labelledby="km-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="km-guide-title">{GUIDE[guide].title}</h2>
            <div className="km-pair"><Pal who={KUMA} hat={0} size={120} /><Pal who={TORA} hat={0} size={96} /></div>
            <p>{GUIDE[guide].say}</p>
            <div className="km-row">
              <button type="button" className="km-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="km-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="km-btn km-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                // Here to play a friend: their list is already open underneath.
                if (next > 0 && !(panel && typeof panel === 'object' && 'friends' in panel)) start(next);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="km-earn">
          <AchievementPop games={['kuma']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['kuma']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="kuma" />
    </div>
  );
}
