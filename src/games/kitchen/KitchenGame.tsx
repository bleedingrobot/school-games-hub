/**
 * Kitchen Sync (docs/KITCHEN-PLAN.md): two chefs, two devices, one kitchen. This page is the menu: the five places' kitchens,
 * Dinner Rush, a friend's invitation, hats, kitchen tools and goals. A go is KitchenMatch.tsx. The shared `duo` server function asks and marks
 * the maths, keeps the save and counts finished goes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import type { Seat } from '../../../shared/duo/types';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { RECIPES } from '../../../shared/kitchen/food';
import { LEVELS, PER_WORLD, RUSH, WORLDS } from '../../../shared/kitchen/levels';
import { afterGo, afterRush, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave, TOOLS, type KitchenSave } from '../../../shared/kitchen/save';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Goals } from './Goals';
import { chefPicture } from './draw/pictures';
import { KitchenMatch, levelName, mealPicture, PEPPER, type Finish, type Solo } from './KitchenMatch';
import { play } from './sound';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './kitchen.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/kitchen.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/places/*-800.webp', { eager: true, query: '?url', import: 'default' });
const PLACES = ['cafe', 'lodge', 'beach', 'market', 'palace'];
const banner = (world: number) => BANNERS[`./art/places/${PLACES[world]}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'kit' | { level: number } | { friends: number };
interface Won { lv: number; stars: number; hats: number[]; tools: number[]; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/kitchen', { replace: true }) };
}

function Stars({ n, big = false }: { n: number; big?: boolean }) {
  return (
    <span className={big ? 'ks-stars ks-stars--big' : 'ks-stars'} role="img" aria-label={`${n} of 3 stars`}>
      {[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'ks-star ks-star--on' : 'ks-star'}>★</i>)}
    </span>
  );
}
const Chef = ({ seat, hat, size }: { seat: Seat; hat: number; size: number }) => <img className="ks-chef" src={chefPicture(seat, hat)} width={size} height={size} alt="" />;
const TOOL_SIGNS = ['✋', '👟', '🔪', '🍽️', '🍋', '⏲️', '🕰️'];

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function KitchenGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<KitchenSave>(newSave);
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
  const keep = useCallback((next: KitchenSave) => {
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
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Kitchen Sync couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  const next = useMemo(() => nextLevel(save), [save]);
  useEffect(() => {
    if (ready && address.friends && !address.match && saveRef.current.guided) setPanel({ friends: nextLevel(saveRef.current) || 1 });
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
    const got = f.end.add?.[f.seat] ?? {};
    if (f.lv === RUSH) {
      const meals = got.meals ?? 0;
      setWon({ lv: RUSH, stars: 0, hats: [], tools: [], best: meals > was.board.rush });
      keep(afterRush(was, meals));
      return;
    }
    const r = afterGo(was, f.lv, { stars: got.stars ?? 0, points: got.points ?? 0, meals: got.meals ?? 0 });
    setWon({ lv: f.lv, stars: got.stars ?? 0, hats: r.hats, tools: r.tools, best: r.best });
    keep(openLevels(r.save, day.current));
    if (r.hats.length || r.tools.length) setTimeout(() => say(CALLS.prize), 2200);
  };
  const home = () => {
    // A first go that was a friend's challenge: they know how to play now, so no guide after it.
    if (address.match) endGuide();
    setSolo(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  /** Where a friends' match can go after a kitchen. */
  const after = (lv: number, stars: number) => {
    const s = saveRef.current;
    const again = { lv, label: lv === RUSH ? 'Rush again' : stars ? 'Same again' : 'Try again' };
    if (lv === RUSH) return [again, { lv: nextLevel(s) || 1, label: `Kitchen ${nextLevel(s) || 1}` }];
    const up = lv < LEVELS.length && canPlay(s, lv + 1) ? [{ lv: lv + 1, label: 'Next kitchen' }] : [];
    // Won with a friend who is further on: my own next kitchen is the other choice.
    const mine = !up.length && nextLevel(s) && nextLevel(s) !== lv ? [{ lv: nextLevel(s), label: `Kitchen ${nextLevel(s)}` }] : [];
    return [...(stars ? [...up, again] : [again, ...up]), ...mine, { lv: RUSH, label: 'Dinner Rush' }];
  };

  if (!ready) {
    return (
      <div className="ks-window">
        <div className="ks-cover ks-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="ks-card" role="status">
            <h1 className="ks-logo">Kitchen Sync</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Kitchen Sync off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="ks-btn ks-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="ks-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'level' in panel ? panel.level : null;
  const soloNext = won && won.lv !== RUSH && won.stars > 0 && won.lv < LEVELS.length && canPlay(save, won.lv + 1) ? won.lv + 1 : 0;

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="ks-cover ks-cover--soft">
      <div className="ks-card ks-end" role="dialog" aria-modal="true" aria-labelledby="ks-end-title">
        {f.lv === RUSH ? (
          <>
            <h2 id="ks-end-title">Dinner Rush: {f.end.add?.[f.seat].meals ?? 0} meals!</h2>
            <p>{won.best ? 'That is your longest rush yet!' : `Your best rush is ${save.board.rush} meals.`}</p>
          </>
        ) : (
          <>
            <h2 id="ks-end-title">{!won.stars ? 'So close!' : f.lv % PER_WORLD === 0 ? `${WORLDS[f.lv / PER_WORLD - 1]} finished!` : ['Good cooking!', 'Great cooking!', 'Perfect kitchen!'][won.stars - 1]}</h2>
            <Stars n={won.stars} big />
            <p><b>{f.end.add?.[f.seat].points ?? 0} points</b> from {f.end.add?.[f.seat].meals ?? 0} meals{won.best ? '. Your best yet!' : ''}</p>
            {!won.stars && (f.end.add?.[f.seat].points ?? 0) >= LEVELS[f.lv - 1].stars[0]
              ? <p>Your helper did the cooking. Cook too to win stars!</p>
              : won.stars < 3 && <p>{LEVELS[f.lv - 1].stars[won.stars]} points wins {won.stars ? 'the next star' : 'your first star'}.</p>}
          </>
        )}
        {won.hats.map((h) => (
          <div key={`hat${h}`} className="ks-gift">
            <Chef seat={f.seat} hat={h} size={96} />
            <div>
              <b>New hat: {HATS[h].name}!</b>
              <button type="button" className="ks-btn" disabled={save.hat === h} onClick={() => keep({ ...saveRef.current, hat: h })}>{save.hat === h ? 'Wearing it' : 'Wear it'}</button>
            </div>
          </div>
        ))}
        {won.tools.map((t) => (
          <div key={`tool${t}`} className="ks-gift">
            <span className="ks-gift__tool" aria-hidden="true">{TOOL_SIGNS[t]}</span>
            <div>
              <b>New tool: {TOOLS[t].name}!</b>
              <p>{TOOLS[t].about}</p>
              <button type="button" className="ks-btn" disabled={save.tool === t} onClick={() => keep({ ...saveRef.current, tool: t })}>{save.tool === t ? 'Using it' : 'Use it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.lv !== RUSH && next === 0 && save.board.levels < LEVELS.length && <p>New kitchens open tomorrow! Go for more stars, or try Dinner Rush.</p>}
        {buttons ?? (
          <div className="ks-row">
            <button type="button" className="ks-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext ? 'ks-btn' : 'ks-btn ks-btn--main'} onClick={() => start(f.lv)}>{f.lv === RUSH ? 'Rush again' : won.stars ? 'Play again' : 'Try again'}</button>
            {soloNext > 0 && <button type="button" className="ks-btn ks-btn--main" autoFocus onClick={() => start(soloNext)}>Next kitchen</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="ks-window">
      {inMatch ? (
        <KitchenMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} hat={save.hat} tool={save.tool} tip={save.board.levels < 2}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="ks-home">
          <header className="ks-top">
            <a className="ks-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="ks-logo">Kitchen Sync</h1>
            <span className="ks-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'ks-dot ks-dot--on' : 'ks-dot'} />)}</span>
            <button type="button" className="ks-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="ks-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="ks-main">
            <section className="ks-you" aria-label="Play">
              <div className="ks-pair"><Chef seat={0} hat={save.hat} size={140} /><Chef seat={1} hat={0} size={110} /></div>
              {next > 0
                ? <button type="button" className="ks-btn ks-btn--main ks-btn--big" onClick={() => start(next)}>Play kitchen {next}</button>
                : <p className="ks-you__done">{save.board.levels === LEVELS.length ? 'You cooked in every kitchen! Go for all the stars.' : 'New kitchens open tomorrow. Win more stars today!'}</p>}
              <button type="button" className="ks-btn ks-btn--friend ks-btn--big" onClick={() => setPanel({ friends: next || 1 })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="ks-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="ks-btn" onClick={() => setPanel('kit')}>Hats and tools</button>
            </section>
            <section className="ks-map" aria-label="Kitchens">
              <button type="button" className="ks-rush" onClick={() => setPanel({ level: RUSH })}>
                <b>Dinner Rush</b><span>How many meals can you two serve before the clock runs out?</span><em>{save.board.rush ? `Best: ${save.board.rush}` : 'Try it!'}</em>
              </button>
              {WORLDS.map((name, w) => (
                <div key={name} className={`ks-world ks-world--${w}`} style={banner(w) ? { backgroundImage: `linear-gradient(90deg, rgb(20 24 40 / 58%), rgb(20 24 40 / 10%)), url(${banner(w)})` } : undefined}>
                  <h2>{name} <small>{save.stars.slice(w * PER_WORLD, (w + 1) * PER_WORLD).reduce((n, m) => n + m, 0)} of 18 stars</small></h2>
                  <ul>
                    {LEVELS.slice(w * PER_WORLD, (w + 1) * PER_WORLD).map((l, i) => {
                      const lv = w * PER_WORLD + i + 1;
                      const open = canPlay(save, lv);
                      return (
                        <li key={l.name}>
                          <button type="button" className={lv === next ? 'ks-level ks-level--next' : 'ks-level'} disabled={!open} onClick={() => setPanel({ level: lv })} aria-label={open ? levelName(lv) : `Kitchen ${lv}, not open yet`}>
                            <b>{open ? lv : '🔒'}</b>
                            <span>{l.name}</span>
                            <Stars n={save.stars[lv - 1]} />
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
        <div className="ks-cover ks-cover--soft" onClick={() => setPanel(null)}>
          <div className="ks-card" role="dialog" aria-modal="true" aria-labelledby="ks-level-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ks-level-title">{levelName(chosen)}</h2>
            {chosen === RUSH ? <p>The clock is ticking! Every meal you serve and every right answer gives more time.</p> : (
              <>
                <ul className="ks-menu" aria-label="On the menu">
                  {LEVELS[chosen - 1].menu.map((r) => <li key={r}><img src={mealPicture(r)} width={64} height={64} alt="" />{RECIPES[r].name}</li>)}
                </ul>
                <ul className="ks-marks" aria-label="Points for each star">
                  {LEVELS[chosen - 1].stars.map((points, i) => <li key={points} className={i < save.stars[chosen - 1] ? 'ks-marks__got' : undefined}><i aria-hidden="true">{'★'.repeat(i + 1)}</i> {points} points</li>)}
                </ul>
                {save.best[chosen - 1] > 0 && <p>Your best: <b>{save.best[chosen - 1]}</b></p>}
              </>
            )}
            <div className="ks-row">
              <button type="button" className="ks-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="ks-btn ks-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="ks-btn ks-btn--main" autoFocus onClick={() => start(chosen)}>With {PEPPER} the computer chef</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="ks-cover ks-cover--soft"><div className="ks-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="ks-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="kitchen" setup={{ lv: panel.friends }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'kit' && (
        <div className="ks-cover ks-cover--soft" onClick={() => setPanel(null)}>
          <div className="ks-card" role="dialog" aria-modal="true" aria-labelledby="ks-kit-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ks-kit-title">Hats and tools</h2>
            <p>You have {save.board.stars} stars. More stars win more!</p>
            <div className="ks-hats">
              {HATS.map((h, i) => {
                const mine = h.stars <= save.board.stars;
                return (
                  <button key={h.name} type="button" className={save.hat === i ? 'ks-hat ks-hat--on' : 'ks-hat'} disabled={!mine} aria-pressed={save.hat === i} onClick={() => keep({ ...saveRef.current, hat: i })}>
                    <Chef seat={0} hat={i} size={78} />
                    <span>{h.name}</span>
                    {!mine && <em>⭐ {h.stars}</em>}
                  </button>
                );
              })}
            </div>
            <h3>Bring one tool</h3>
            <div className="ks-tools">
              {TOOLS.map((t, i) => {
                const mine = t.stars <= save.board.stars;
                return (
                  <button key={t.name} type="button" className={save.tool === i ? 'ks-tool ks-hat--on' : 'ks-tool'} disabled={!mine} aria-pressed={save.tool === i} onClick={() => keep({ ...saveRef.current, tool: i })}>
                    <i aria-hidden="true">{TOOL_SIGNS[i]}</i>
                    <span><b>{t.name}</b>{t.about}</span>
                    {!mine && <em>⭐ {t.stars}</em>}
                  </button>
                );
              })}
            </div>
            <div className="ks-row"><button type="button" className="ks-btn ks-btn--main" onClick={() => setPanel(null)}>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !inMatch && (
        <div className="ks-cover ks-cover--soft">
          <div className="ks-card ks-guide" role="dialog" aria-modal="true" aria-labelledby="ks-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="ks-guide-title">{GUIDE[guide].title}</h2>
            <div className="ks-pair"><Chef seat={0} hat={0} size={110} /><Chef seat={1} hat={0} size={110} /></div>
            <p>{GUIDE[guide].say}</p>
            <div className="ks-row">
              <button type="button" className="ks-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="ks-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="ks-btn ks-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                if (soundOn) play('serve');
                // Sent here by the Lobby to pick a friend: back to that, not off to a go with the computer.
                if (address.friends && !solo) return setPanel({ friends: next || 1 });
                if (next > 0) start(next);
                say(GUIDE_DONE);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="ks-earn">
          <AchievementPop games={['kitchen']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['kitchen']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="kitchen" />
    </div>
  );
}
