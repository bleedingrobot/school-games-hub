/**
 * Toot Together (docs/TOOT-PLAN.md): two hippos, two devices, one raft. This page is the menu: the eight rivers' levels, Wild
 * River, a friend's invitation, hats and goals. A go is TootMatch.tsx. The shared `duo` server function asks and marks the
 * maths, keeps the save and counts finished goes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import type { Seat } from '../../../shared/duo/types';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { LEVELS, WILD } from '../../../shared/toot/levels';
import { afterLevel, afterWild, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave, starsOf, type TootSave } from '../../../shared/toot/save';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Goals } from './Goals';
import { levelName, TootMatch, mmss, type Finish, type Solo } from './TootMatch';
import { portraitKey, usePortraits } from './portraits';
import { CALLS, GUIDE, GUIDE_DONE, HIPPOS, OPENING, TIPS, VOICE_FOLDER, WILD_TIP } from './words';
import './toot.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/toot.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const RIVERS = [...new Set(LEVELS.map((l) => l.river))];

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
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/toot', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'tog-stars tog-stars--big' : 'tog-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'tog-star tog-star--on' : 'tog-star'}>★</i>)}
    </span>
  );
}
/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function TootGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<TootSave>(newSave);
  const [panel, setPanel] = useState<Panel>(null);
  const [solo, setSolo] = useState<Solo | null>(null);
  const [won, setWon] = useState<Won | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [visit, setVisit] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const pictures = usePortraits();
  const address = useAddress();
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const day = useRef({ today: '', unlimited: false, double: false });
  const go = useRef(0);

  const hippo = (seat: Seat, hat: number, size: number) => {
    const url = pictures.get(portraitKey(seat, hat));
    return url ? <img className="tog-hippo" src={url} width={size} height={size} alt="" /> : <span className="tog-hippo" style={{ width: size, height: size }} />;
  };
  const say = useCallback((line: string) => { if (soundOn) speak(line, VOICE_FOLDER); }, [soundOn]);

  /** Keeps a change on the screen and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: TootSave) => {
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
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Toot Together couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  const next = useMemo(() => nextLevel(save), [save]);
  useEffect(() => {
    // From the Lobby's tile: after the guide, a first-timer still gets the friend list they came for.
    if (ready && address.friends && !address.match && guide === null) setPanel({ friends: nextLevel(saveRef.current) || 1 });
  }, [ready, address.friends, address.match, guide]);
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
    if (f.lv === WILD) {
      const far = f.end.best?.[f.seat].wild ?? 0;
      setWon({ lv: WILD, mark: 0, newStars: 0, hats: [], best: far > was.board.wild });
      if (far > was.board.wild) keep(afterWild(was, far));
      return;
    }
    const got = f.end.add?.[f.seat] ?? {};
    if (got.levels === 0) {
      setWon({ lv: f.lv, mark: 0, newStars: 0, hats: [], best: false });
      return;
    }
    const r = afterLevel(was, f.lv, { ducks: got.ducks ?? 0, stars: got.stars ?? 1 });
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
    if (lv !== WILD && lv < LEVELS.length && canPlay(s, lv + 1)) ways.push({ lv: lv + 1, label: 'Next level' });
    ways.push({ lv, label: lv === WILD ? 'Wild River again' : 'Same again' });
    if (lv === WILD) ways.push({ lv: nextLevel(s) || 1, label: `Level ${nextLevel(s) || 1}` });
    else ways.push({ lv: WILD, label: 'Wild River' });
    return ways;
  };

  if (!ready) {
    return (
      <div className="tog-window">
        <div className="tog-cover tog-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="tog-card" role="status">
            <h1 className="tog-logo">Toot Together</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Toot Together off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="tog-btn tog-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="tog-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'level' in panel ? panel.level : null;
  const soloNext = won && won.lv !== WILD && won.lv < LEVELS.length && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="tog-cover tog-cover--soft">
      <div className="tog-card tog-end" role="dialog" aria-modal="true" aria-labelledby="tog-end-title">
        {f.lv === WILD ? (
          <>
            <h2 id="tog-end-title">Wild River: {f.end.best?.[f.seat].wild ?? 0} metres!</h2>
            <p>{won.best ? 'That is your longest ride yet!' : `Your longest ride is ${save.board.wild} metres.`}</p>
          </>
        ) : !won.mark ? (
          <>
            <h2 id="tog-end-title">You only watched!</h2>
            <p>Steer, puff or toot yourself to finish the level and win stars.</p>
          </>
        ) : (
          <>
            <h2 id="tog-end-title">{f.lv % 3 === 0 ? `${LEVELS[f.lv - 1].river} finished!` : 'You did it together!'}</h2>
            <Stars mark={won.mark} big />
            <ul className="tog-end__list">
              <li className="tog-end__got">Finish the level</li>
              <li className={won.mark & 2 ? 'tog-end__got' : undefined}>Golden ducks: {f.end.add?.[f.seat].ducks ?? 0} of 3</li>
              <li className={won.mark & 4 ? 'tog-end__got' : undefined}>Inside {mmss(LEVELS[f.lv - 1].par)}</li>
            </ul>
          </>
        )}
        {won.hats.map((h) => (
          <div key={h} className="tog-gift">
            {hippo(f.seat, h, 96)}
            <div>
              <b>New hat: {HATS[h].name}!</b>
              <button type="button" className="tog-btn" disabled={save.hat === h} onClick={() => keep({ ...saveRef.current, hat: h })}>{save.hat === h ? 'Wearing it' : 'Wear it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.lv !== WILD && next === 0 && save.board.levels < LEVELS.length && <p>New levels open tomorrow! Go for more stars, or try Wild River.</p>}
        {buttons ?? (
          <div className="tog-row">
            <button type="button" className="tog-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'tog-btn' : 'tog-btn tog-btn--main'} onClick={() => start(f.lv)}>{f.lv === WILD ? 'Ride again' : 'Play again'}</button>
            {soloNext > 0 && <button type="button" className="tog-btn tog-btn--main" autoFocus onClick={() => start(soloNext)}>Next level</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="tog-window">
      {inMatch ? (
        <TootMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} hat={save.hat} tip={save.board.levels < 3}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="tog-home">
          <header className="tog-top">
            <a className="tog-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="tog-logo">Toot Together</h1>
            <span className="tog-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'tog-dot tog-dot--on' : 'tog-dot'} />)}</span>
            <button type="button" className="tog-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="tog-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="tog-main">
            <section className="tog-you" aria-label="Play">
              <div className="tog-pair">{hippo(0, save.hat, 150)}{hippo(1, 0, 110)}</div>
              {next > 0
                ? <button type="button" className="tog-btn tog-btn--main tog-btn--big" onClick={() => start(next)}>Play level {next}</button>
                : <p className="tog-you__done">{save.board.levels === LEVELS.length ? 'You finished every level! Go for all the stars.' : 'New levels open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="tog-btn tog-btn--friend tog-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="tog-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="tog-btn" onClick={() => setPanel('hats')}>Hats</button>
            </section>
            <section className="tog-map" aria-label="Levels">
              <button type="button" className="tog-wild" onClick={() => setPanel({ level: WILD })}>
                <b>Wild River</b><span>How far can you two get before the clock runs out?</span><em>{save.board.wild ? `Best: ${save.board.wild} m` : 'Try it!'}</em>
              </button>
              <div className="tog-rivers">
                {RIVERS.map((name, w) => (
                  <div key={name} className={`tog-river tog-river--${LEVELS[w * 3].theme}${name.startsWith('Dragon') ? ' tog-river--dragon' : ''}`}>
                    <h2>{name} <small>{save.stars.slice(w * 3, w * 3 + 3).reduce((n, m) => n + starsOf(m).filter(Boolean).length, 0)}/9 ★</small></h2>
                    <ul>
                      {LEVELS.slice(w * 3, w * 3 + 3).map((l, i) => {
                        const lv = w * 3 + i + 1;
                        const open = canPlay(save, lv);
                        return (
                          <li key={l.name}>
                            <button type="button" className={lv === next ? 'tog-level tog-level--next' : 'tog-level'} disabled={!open} onClick={() => setPanel({ level: lv })} aria-label={open ? levelName(lv) : `Level ${lv}, not open yet`}>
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
              </div>
            </section>
          </div>
        </div>
      )}

      {!inMatch && chosen !== null && (
        <div className="tog-cover tog-cover--soft" onClick={() => setPanel(null)}>
          <div className="tog-card" role="dialog" aria-modal="true" aria-labelledby="tog-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="tog-level-title">{levelName(chosen)}</h2>
            {chosen === WILD ? <p>{WILD_TIP} Right answers do too.</p> : (
              <>
                <p>{TIPS[chosen - 1]}</p>
                <Stars mark={save.stars[chosen - 1]} big />
                <ul className="tog-end__list">
                  {['Finish the level', `Get all 3 golden ducks (best ${save.ducks[chosen - 1]})`, `Finish inside ${mmss(LEVELS[chosen - 1].par)}`].map((t, i) => <li key={t} className={starsOf(save.stars[chosen - 1])[i] ? 'tog-end__got' : undefined}>{t}</li>)}
                </ul>
              </>
            )}
            <div className="tog-row">
              <button type="button" className="tog-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="tog-btn tog-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="tog-btn tog-btn--main" autoFocus onClick={() => start(chosen)}>With {HIPPOS[1]} the computer</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="tog-cover tog-cover--soft"><div className="tog-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="tog-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="toot" setup={{ lv: panel.friends }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'hats' && (
        <div className="tog-cover tog-cover--soft" onClick={() => setPanel(null)}>
          <div className="tog-card" role="dialog" aria-modal="true" aria-labelledby="tog-hats-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="tog-hats-title">Hats</h2>
            <p>You have {save.board.stars} stars. More stars win more hats!</p>
            <div className="tog-hats">
              {HATS.map((h, i) => {
                const mine = h.stars <= save.board.stars;
                return (
                  <button key={h.name} type="button" className={save.hat === i ? 'tog-hat tog-hat--on' : 'tog-hat'} disabled={!mine} aria-pressed={save.hat === i} onClick={() => keep({ ...saveRef.current, hat: i })}>
                    {hippo(0, i, 78)}
                    <span>{h.name}</span>
                    {!mine && <em>⭐ {h.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="tog-row"><button type="button" className="tog-btn tog-btn--main" onClick={() => setPanel(null)} autoFocus>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="tog-cover tog-cover--soft">
          <div className="tog-card tog-guide" role="dialog" aria-modal="true" aria-labelledby="tog-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="tog-guide-title">{GUIDE[guide].title}</h2>
            <div className="tog-pair">{hippo(0, 0, 110)}{hippo(1, 0, 110)}</div>
            <p>{GUIDE[guide].say}</p>
            <div className="tog-row">
              <button type="button" className="tog-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="tog-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="tog-btn tog-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                if (next > 0 && !address.friends) start(next);
                say(GUIDE_DONE);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="tog-earn">
          <AchievementPop games={['toot']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['toot']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="toot" />
    </div>
  );
}
