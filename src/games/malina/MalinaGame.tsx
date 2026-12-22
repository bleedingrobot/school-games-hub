/**
 * Malina (docs/MALINA-PLAN.md): two garden heroes, two devices, one raspberry bush. This page is the menu: the five lands'
 * battles, the Long Night, a friend's invitation, garden tools and goals. A battle is MalinaMatch.tsx. The shared `duo` server
 * function asks and marks the maths, keeps the save and counts finished battles.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import type { Seat } from '../../../shared/duo/types';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { GOLDS, TOOLS, WELL } from '../../../shared/malina/config';
import { LANDS, levelName, LEVELS, NIGHT, PER_LAND } from '../../../shared/malina/levels';
import { afterLevel, afterNight, canPlay, mergeSaves, newSave, nextLevel, openLevels, readSave, starsOf, type MalinaSave } from '../../../shared/malina/save';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Goals } from './Goals';
import { MalinaMatch, nightLine, type Finish, type Solo, type Way } from './MalinaMatch';
import { closePortraits, portrait } from './portrait';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './malina.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/malina.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/lands/*-800.webp', { eager: true, query: '?url', import: 'default' });
const LAND_IDS = ['garden', 'glade', 'orchard', 'ember', 'isle'];
const banner = (land: number) => BANNERS[`./art/lands/${LAND_IDS[land]}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'tools' | { level: number } | { friends: number };
interface Won { lv: number; mark: number; newStars: number; tools: number[]; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/malina', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'mal-stars mal-stars--big' : 'mal-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'mal-star mal-star--on' : 'mal-star'}>★</i>)}
    </span>
  );
}
/** Ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });
const Hero = ({ seat, tool, size }: { seat: Seat; tool: number; size: number }) => {
  const url = portrait(seat, tool);
  return url ? <img className="mal-hero" src={url} width={size} height={size} alt="" /> : <span className={`mal-hero mal-seat--${seat}`} style={{ width: size, height: size }} />;
};

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function MalinaGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<MalinaSave>(newSave);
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
  const keep = useCallback((next: MalinaSave) => {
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
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Malina couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => {
    stopSpeaking();
    closePortraits();
  }, []);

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
    setSolo({ lv, ease: lv === NIGHT ? 0 : saveRef.current.lost[lv - 1], go: ++go.current });
  };
  const ended = (f: Finish) => {
    const was = saveRef.current;
    if (f.lv === NIGHT) {
      const waves = f.end.best?.[f.seat].night ?? 0;
      setWon({ lv: NIGHT, mark: 0, newStars: 0, tools: [], best: waves > was.board.night });
      if (waves > was.board.night) keep(afterNight(was, waves));
      return;
    }
    const got = f.end.add?.[f.seat] ?? {};
    const r = afterLevel(was, f.lv, { mark: got.mark ?? 0, gold: got.gold ?? 0 });
    setWon({ lv: f.lv, mark: got.mark ?? 0, newStars: r.newStars, tools: r.tools, best: false });
    keep(openLevels(r.save, day.current));
    if (r.tools.length) setTimeout(() => say(CALLS.tool), 2200);
  };
  const home = () => {
    setSolo(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  /** Where a friends' match can go after a battle. */
  const after = (lv: number, wonIt: boolean): Way[] => {
    const s = saveRef.current;
    const to = (n: number, label: string): Way => ({ lv: n, ease: n === NIGHT ? 0 : s.lost[n - 1], label });
    const ways: Way[] = [];
    if (lv === NIGHT) return [to(NIGHT, 'Another night'), to(nextLevel(s) || 1, `Battle ${nextLevel(s) || 1}`)];
    if (wonIt && lv < LEVELS && canPlay(s, lv + 1)) ways.push(to(lv + 1, 'Next battle'));
    return [...ways, to(lv, wonIt ? 'Same again' : 'Try again'), to(NIGHT, 'The Long Night')];
  };

  if (!ready) {
    return (
      <div className="mal-window">
        <div className="mal-cover mal-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="mal-card" role="status">
            <h1 className="mal-logo">Malina</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Malina off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="mal-btn mal-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="mal-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'level' in panel ? panel.level : null;
  const soloNext = won && won.lv !== NIGHT && won.mark > 0 && won.lv < LEVELS && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="mal-cover mal-cover--soft">
      <div className="mal-card mal-end" role="dialog" aria-modal="true" aria-labelledby="mal-end-title">
        {f.lv === NIGHT ? (
          <>
            <h2 id="mal-end-title">The Long Night: {nightLine(f.end.best?.[f.seat].night ?? 0)}!</h2>
            <p>{won.best ? 'That is your longest night yet!' : `Your longest night is ${nightLine(save.board.night)}.`}</p>
          </>
        ) : f.won ? (
          <>
            <h2 id="mal-end-title">{f.lv % PER_LAND === 0 ? `${LANDS[f.lv / PER_LAND - 1]} is safe!` : 'The bush is safe!'}</h2>
            <Stars mark={won.mark} big />
            <ul className="mal-end__list">
              <li className="mal-end__got">Keep the bush</li>
              <li className={won.mark & 2 ? 'mal-end__got' : undefined}>Bush at {WELL} or more, never saved</li>
              <li className={won.mark & 4 ? 'mal-end__got' : undefined}>Golden Beetles: {f.end.add?.[f.seat].gold ?? 0} of {GOLDS}</li>
            </ul>
          </>
        ) : (
          <>
            <h2 id="mal-end-title">The bush needs a rest</h2>
            <p>So close! The nibblers will be a little weaker next time.</p>
          </>
        )}
        {won.tools.map((h) => (
          <div key={h} className="mal-gift">
            <Hero seat={f.seat} tool={h} size={96} />
            <div>
              <b>New tool: {TOOLS[h].name}!</b>
              <p>{TOOLS[h].what}</p>
              <button type="button" className="mal-btn" disabled={save.tool === h} onClick={() => keep({ ...saveRef.current, tool: h })}>{save.tool === h ? 'In your hand' : 'Use it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.lv !== NIGHT && next === 0 && save.board.won < LEVELS && <p>New battles open tomorrow! Go for more stars, or try the Long Night.</p>}
        {buttons ?? (
          <div className="mal-row">
            <button type="button" className="mal-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'mal-btn' : 'mal-btn mal-btn--main'} onClick={() => start(f.lv)}>{f.lv === NIGHT || f.won ? 'Play again' : 'Try again'}</button>
            {soloNext > 0 && <button type="button" className="mal-btn mal-btn--main" autoFocus onClick={() => start(soloNext)}>Next battle</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mal-window">
      {inMatch ? (
        <MalinaMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} tool={save.tool} tip={save.board.won < 2}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="mal-home">
          <header className="mal-top">
            <a className="mal-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="mal-logo">Malina</h1>
            <span className="mal-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'mal-dot mal-dot--on' : 'mal-dot'} />)}</span>
            <button type="button" className="mal-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="mal-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="mal-main">
            <section className="mal-you" aria-label="Play">
              <div className="mal-pair"><Hero seat={0} tool={save.tool} size={150} /><Hero seat={1} tool={0} size={110} /></div>
              {next > 0
                ? <button type="button" className="mal-btn mal-btn--main mal-btn--big" onClick={() => start(next)}>Play battle {next}</button>
                : <button type="button" className="mal-btn mal-btn--main mal-btn--big" onClick={() => start(NIGHT)}>Play the Long Night</button>}
              {next === 0 && <p className="mal-you__done">{save.board.won === LEVELS ? 'You won every battle! Go for all the stars.' : 'New battles open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="mal-btn mal-btn--friend mal-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="mal-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="mal-btn" onClick={() => setPanel('tools')}>Garden tools</button>
            </section>
            <section className="mal-map" aria-label="Battles">
              <button type="button" className="mal-rush" onClick={() => setPanel({ level: NIGHT })}>
                <b>The Long Night</b><span>The waves never stop. How many can you two hold off?</span><em>{save.board.night ? `Best: ${nightLine(save.board.night)}` : 'Try it!'}</em>
              </button>
              {LANDS.map((name, w) => (
                <div key={name} className={`mal-world mal-world--${w}`} style={banner(w) ? { backgroundImage: `linear-gradient(90deg, rgb(20 24 40 / 58%), rgb(20 24 40 / 10%)), url(${banner(w)})` } : undefined}>
                  <h2>{name} <small>{save.stars.slice(w * PER_LAND, (w + 1) * PER_LAND).reduce((n, m) => n + starsOf(m).filter(Boolean).length, 0)} of 18 stars</small></h2>
                  <ul>
                    {Array.from({ length: PER_LAND }, (_, i) => {
                      const lv = w * PER_LAND + i + 1;
                      const open = canPlay(save, lv);
                      return (
                        <li key={lv}>
                          <button type="button" className={lv === next ? 'mal-level mal-level--next' : 'mal-level'} disabled={!open} onClick={() => setPanel({ level: lv })} aria-label={open ? `Battle ${lv}: ${levelName(lv)}` : `Battle ${lv}, not open yet`}>
                            <b>{open ? lv : '🔒'}</b>
                            <span>{levelName(lv)}</span>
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
        <div className="mal-cover mal-cover--soft" onClick={() => setPanel(null)}>
          <div className="mal-card" role="dialog" aria-modal="true" aria-labelledby="mal-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="mal-level-title">{chosen === NIGHT ? '' : `Battle ${chosen}: `}{levelName(chosen)}</h2>
            {chosen === NIGHT ? <p>The nibblers get tougher every wave. Every few waves there are questions, and right answers give you berries.</p> : (
              <>
                <Stars mark={save.stars[chosen - 1]} big />
                <ul className="mal-end__list">
                  {['Keep the bush', `Bush at ${WELL} or more, never saved`, `Send home all ${GOLDS} Golden Beetles (best ${save.gold[chosen - 1]})`].map((t, i) => <li key={t} className={starsOf(save.stars[chosen - 1])[i] ? 'mal-end__got' : undefined}>{t}</li>)}
                </ul>
              </>
            )}
            <div className="mal-row">
              <button type="button" className="mal-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="mal-btn mal-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="mal-btn mal-btn--main" autoFocus onClick={() => start(chosen)}>With Brock</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="mal-cover mal-cover--soft"><div className="mal-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="mal-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="malina" setup={{ lv: panel.friends, ease: panel.friends === NIGHT ? 0 : save.lost[panel.friends - 1] }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'tools' && (
        <div className="mal-cover mal-cover--soft" onClick={() => setPanel(null)}>
          <div className="mal-card" role="dialog" aria-modal="true" aria-labelledby="mal-tools-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="mal-tools-title">Garden tools</h2>
            <p>You have {save.board.stars} stars. More stars win more tools!</p>
            <div className="mal-tools">
              {TOOLS.map((t, i) => {
                const mine = t.stars <= save.board.stars;
                return (
                  <button key={t.name} type="button" className={save.tool === i ? 'mal-tool mal-tool--on' : 'mal-tool'} disabled={!mine} aria-pressed={save.tool === i} onClick={() => keep({ ...saveRef.current, tool: i })}>
                    <Hero seat={0} tool={i} size={78} />
                    <b>{t.name}</b>
                    <span>{t.what}</span>
                    {!mine && <em>⭐ {t.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="mal-row"><button type="button" className="mal-btn mal-btn--main" onClick={() => setPanel(null)} ref={focusStill}>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="mal-cover mal-cover--soft">
          <div className="mal-card mal-guide" role="dialog" aria-modal="true" aria-labelledby="mal-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="mal-guide-title">{GUIDE[guide].title}</h2>
            <div className="mal-pair"><Hero seat={0} tool={0} size={110} /><Hero seat={1} tool={0} size={110} /></div>
            <p>{GUIDE[guide].say}</p>
            <div className="mal-row">
              <button type="button" className="mal-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="mal-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="mal-btn mal-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                // Came to play a friend: back to picking one.
                if (next > 0 && !panel) start(next);
                say(GUIDE_DONE);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="mal-earn">
          <AchievementPop games={['malina']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['malina']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="malina" />
    </div>
  );
}
