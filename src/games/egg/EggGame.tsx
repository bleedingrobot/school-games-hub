/**
 * Egg Attack (docs/EGG-PLAN.md): two T-rexes, two devices, one egg to look after. This page is the menu: the eight lands' nests,
 * the Egg Watch, a friend's invitation, the T-rex family, hats and goals. A go is EggMatch.tsx. The shared `duo` server function
 * asks and marks the maths, keeps the save and counts finished goes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import { HAPPY_STAR, HATS, LANDS, LAND_OF_THREE, NESTS, REXES, WATCH, rexOf, type RexId } from '../../../shared/egg/config';
import { afterNest, afterWatch, canPlay, familyOf, homeOf, mergeSaves, newSave, nextNest, openNests, readSave, softOf, starsOf, type EggSave } from '../../../shared/egg/nests';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { still } from './art';
import { EggMatch, mmss, nestName, starWords, type Finish, type Solo } from './EggMatch';
import { Goals } from './Goals';
import { backdropOf } from './stage';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './egg.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/egg.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'hats' | 'family' | { nest: number } | { friends: number };
interface Won { nest: number; mark: number; hats: string[]; rex: RexId | null; best: boolean }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/egg', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'egg-stars egg-stars--big' : 'egg-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars`}>
      {s.map((on, i) => <i key={i} className={on ? 'egg-star egg-star--on' : 'egg-star'}>★</i>)}
    </span>
  );
}
const Pic = ({ of, size, flip = false }: { of: Parameters<typeof still>[0]; size: number; flip?: boolean }) => <img className={flip ? 'egg-pic egg-pic--flip' : 'egg-pic'} src={still(of)} width={size} height={size} alt="" />;

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function EggGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<EggSave>(newSave);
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
  const keep = useCallback((next: EggSave) => {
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
      const opened = openNests(kept, day.current);
      saveRef.current = opened;
      setSave(opened);
      if (JSON.stringify(opened) !== JSON.stringify(kept)) keep(opened);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!opened.guided) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Egg Attack couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  const next = useMemo(() => nextNest(save), [save]);
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel({ friends: Math.max(0, nextNest(saveRef.current)) });
  }, [ready, address.friends, address.match]);
  // The guide never stands in the way of a friend's match: it waits until afterwards.
  useEffect(() => {
    if (guide !== null && ready && !address.match) say(GUIDE[guide].say);
  }, [guide, ready, say, address.match]);

  const start = (nest: number) => {
    stopSpeaking();
    setPanel(null);
    setWon(null);
    setSolo({ nest, soft: softOf(saveRef.current, nest), go: ++go.current });
  };
  const endGuide = (play: boolean) => {
    const first = !saveRef.current.guided;
    setGuide(null);
    if (first) keep({ ...saveRef.current, guided: true });
    // Someone who came to play a friend goes back to picking one.
    const picking = panel !== null && typeof panel === 'object' && 'friends' in panel;
    if (play && first && !picking && next >= 0) start(next);
  };
  const ended = (f: Finish) => {
    const was = saveRef.current;
    if (f.nest < 0) {
      const waves = f.end.best?.[f.seat].waves ?? 0;
      setWon({ nest: -1, mark: 0, hats: [], rex: null, best: waves > was.board.watch });
      if (waves > was.board.watch) keep(afterWatch(was, waves));
      return;
    }
    const got = f.end.add?.[f.seat] ?? {};
    const r = afterNest(was, f.nest, {
      won: (got.won ?? 0) > 0, fed: got.fed ?? 0, shooed: got.shooed ?? 0, downs: got.downs ?? 0, low: f.end.best?.[f.seat].low ?? 0, secs: f.end.least?.[f.seat].secs ?? 9999,
    });
    setWon({ nest: f.nest, mark: r.mark, hats: r.hats, rex: r.rex, best: false });
    keep(openNests(r.save, day.current));
    if (r.rex || r.hats.length) setTimeout(() => say(r.rex ? CALLS.family : CALLS.hat), 3200);
  };
  const home = () => {
    setSolo(null);
    setWon(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  /** Where a friends' match can go after a nest. */
  const after = (nest: number, didIt: boolean) => {
    const s = saveRef.current;
    const ways: { nest: number; soft: number; label: string }[] = [];
    const add = (n: number, label: string) => {
      if (!ways.some((w) => w.nest === n)) ways.push({ nest: n, soft: softOf(s, n), label });
    };
    const on = Math.max(0, nextNest(s));
    if (nest >= 0 && didIt && nest + 1 < NESTS.length && canPlay(s, nest + 1)) add(nest + 1, 'Next nest');
    add(nest, nest < 0 ? 'Watch again' : didIt ? 'Same again' : 'Try again');
    add(on, `Nest ${on + 1}`);
    if (canPlay(s, -1)) add(-1, 'Egg Watch');
    return ways;
  };

  if (!ready) {
    return (
      <div className="egg-window">
        <div className="egg-cover egg-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="egg-card" role="status">
            <h1 className="egg-logo">Egg Attack</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Egg Attack off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="egg-btn egg-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="egg-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const inMatch = address.match !== null || solo !== null;
  const friendsOn = status.data.friends || trial;
  const chosen = panel && typeof panel === 'object' && 'nest' in panel ? panel.nest : null;
  const family = familyOf(save);
  const soloNext = won && won.mark && won.nest + 1 < NESTS.length && canPlay(save, won.nest + 1) ? won.nest + 1 : -1;
  const mine = { rex: save.rex, hat: save.hat };
  const mateRex: RexId = save.rex === 'rex' ? 'dash' : 'rex';

  /** Choosing a T-rex: the whole family, and where the others are still growing up. */
  const rexes = (small: boolean) => (
    <div className={small ? 'egg-rexes egg-rexes--small' : 'egg-rexes'} role="radiogroup" aria-label="Your T-rex">
      {REXES.filter((r) => !small || family.includes(r.id)).map((r) => {
        const has = family.includes(r.id);
        return (
          <button key={r.id} type="button" role="radio" aria-checked={save.rex === r.id} disabled={!has} className={save.rex === r.id ? 'egg-rex egg-rex--on' : 'egg-rex'} onClick={() => keep({ ...saveRef.current, rex: r.id })}>
            <Pic of={{ rex: r.id, hat: has ? save.hat : 'none' }} size={small ? 48 : 78} />
            <b>{r.name}</b>
            {!small && <span>{has ? r.about : `Save nest ${homeOf(r.id) + 1}`}</span>}
          </button>
        );
      })}
    </div>
  );

  const card = (f: Finish, buttons: React.ReactNode) => won && (
    <div className="egg-cover egg-cover--soft">
      <div className="egg-card egg-end" role="dialog" aria-modal="true" aria-labelledby="egg-end-title">
        {f.nest < 0 ? (
          <>
            <h2 id="egg-end-title">You kept it happy for {f.end.best?.[f.seat].waves ?? 0} waves!</h2>
            <p>{won.best ? 'That is your longest Egg Watch yet!' : `Your longest Egg Watch is ${save.board.watch} waves.`}</p>
          </>
        ) : won.mark ? (
          <>
            <h2 id="egg-end-title">{f.nest % 3 === 2 ? `${LANDS[NESTS[f.nest].land].name} is safe!` : 'You saved the nest!'}</h2>
            <Stars mark={won.mark} big />
            <ul className="egg-end__list">
              {starWords(f.nest, HAPPY_STAR).map((t, i) => <li key={t} className={starsOf(won.mark)[i] ? 'egg-end__got' : undefined}>{t}</li>)}
            </ul>
            <p className="egg-end__did">Your part: {f.end.add?.[f.seat].shooed ?? 0} shooed, {f.end.add?.[f.seat].fed ?? 0} meals. Time {mmss(f.end.least?.[f.seat].secs ?? 0)}.</p>
          </>
        ) : (f.end.add?.[f.seat].won ?? 0) > 0 ? (
          <>
            <h2 id="egg-end-title">Your mate saved the nest!</h2>
            <Pic of={{ baby: NESTS[f.nest].baby }} size={72} />
            <p>Shoo a dinosaur or bring a meal yourself to win stars.</p>
          </>
        ) : (
          <>
            <h2 id="egg-end-title">So close!</h2>
            <Pic of={{ baby: NESTS[f.nest].baby }} size={72} />
            <p>{softOf(save, f.nest) > 0 ? 'The baby needs a cuddle. The dinosaurs will be a bit gentler next time.' : 'The baby needs a cuddle.'}</p>
          </>
        )}
        {won.rex && (
          <div className="egg-gift">
            <Pic of={{ rex: won.rex }} size={92} />
            <div>
              <b>{rexOf(won.rex).name} joined your family!</b>
              <p>{rexOf(won.rex).about}.</p>
              <button type="button" className="egg-btn" disabled={save.rex === won.rex} onClick={() => won.rex && keep({ ...saveRef.current, rex: won.rex })}>{save.rex === won.rex ? 'Playing as this one' : `Play as ${rexOf(won.rex).name}`}</button>
            </div>
          </div>
        )}
        {won.hats.map((h) => (
          <div key={h} className="egg-gift">
            <Pic of={{ rex: save.rex, hat: h }} size={84} />
            <div>
              <b>New hat: {HATS.find((x) => x.id === h)?.name}!</b>
              <button type="button" className="egg-btn" disabled={save.hat === h} onClick={() => keep({ ...saveRef.current, hat: h })}>{save.hat === h ? 'Wearing it' : 'Wear it'}</button>
            </div>
          </div>
        ))}
        {!buttons && won.mark > 0 && next < 0 && save.board.nests < NESTS.length && <p>A new nest opens tomorrow! Go for more stars, or try the Egg Watch.</p>}
        {buttons ?? (
          <div className="egg-row">
            <button type="button" className="egg-btn" onClick={home}>Map</button>
            <button type="button" className={soloNext >= 0 ? 'egg-btn' : 'egg-btn egg-btn--main'} onClick={() => start(f.nest)}>{f.nest < 0 ? 'Watch again' : won.mark ? 'Play again' : 'Try again'}</button>
            {soloNext >= 0 && <button type="button" className="egg-btn egg-btn--main" autoFocus onClick={() => start(soloNext)}>Next nest</button>}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="egg-window">
      {inMatch ? (
        <EggMatch
          key={address.match ?? 'solo'} backend={backend} friend={address.match} solo={address.match === null ? solo : null} mine={mine} tip={save.board.nests < 4} picker={rexes(true)}
          next={after} onEnd={ended} onCounted={counted} onLeave={home} card={card}
        />
      ) : (
        <div className="egg-home">
          <header className="egg-top">
            <a className="egg-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="egg-logo">Egg Attack</h1>
            <span className="egg-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'egg-dot egg-dot--on' : 'egg-dot'} />)}</span>
            <button type="button" className="egg-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="egg-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="egg-main">
            <section className="egg-you" aria-label="Play">
              <div className="egg-pair"><Pic of={{ rex: save.rex, hat: save.hat }} size={120} /><Pic of={{ baby: 0 }} size={44} /><Pic of={{ rex: mateRex }} size={92} flip /></div>
              {next >= 0
                ? <button type="button" className="egg-btn egg-btn--main egg-btn--big" onClick={() => start(next)}>Play nest {next + 1}</button>
                : <p className="egg-you__done">{save.board.nests === NESTS.length ? 'You saved every nest! Go for all the stars.' : 'A new nest opens tomorrow. Win more stars today!'}</p>}
              <button type="button" className="egg-btn egg-btn--friend egg-btn--big" onClick={() => setPanel({ friends: Math.max(0, next) })} disabled={!friendsOn}>Play with a friend</button>
              {!friendsOn && <p className="egg-you__done">Friends’ games are off just now.</p>}
              <div className="egg-row egg-row--tight">
                <button type="button" className="egg-btn" onClick={() => setPanel('family')}>T-rexes {family.length}/{REXES.length}</button>
                <button type="button" className="egg-btn" onClick={() => setPanel('hats')}>Hats</button>
              </div>
            </section>
            <section className="egg-map" aria-label="Nests">
              <button type="button" className="egg-watch" disabled={!canPlay(save, -1)} onClick={() => setPanel({ nest: -1 })}>
                <b>The Egg Watch</b><span>{canPlay(save, -1) ? 'The waves never stop. How long can you two last?' : `Save ${WATCH.opensAfter} nests to open it.`}</span><em>{canPlay(save, -1) ? (save.board.watch ? `Best: ${save.board.watch} waves` : 'Try it!') : '🔒'}</em>
              </button>
              {NESTS.map((n, i) => (i % 3 ? null : (
                <div key={n.land} className="egg-land" style={{ backgroundImage: `linear-gradient(90deg, rgb(12 10 22 / 62%), rgb(12 10 22 / 15%)), url(${backdropOf(n.land)})` }}>
                  <h2>{LANDS[n.land].name} <small>{save.stars.slice(i, i + 3).reduce((t, m) => t + starsOf(m).filter(Boolean).length, 0)} of 9 stars</small></h2>
                  <ul>
                    {NESTS.slice(i, i + 3).map((x, j) => {
                      const nest = i + j;
                      const open = canPlay(save, nest);
                      return (
                        <li key={x.name}>
                          <button type="button" className={nest === next ? 'egg-nest egg-nest--next' : 'egg-nest'} disabled={!open} onClick={() => setPanel({ nest })} aria-label={open ? nestName(nest) : `Nest ${nest + 1}, not open yet`}>
                            {open ? <Pic of={{ baby: save.stars[nest] & 1 ? j + 1 : j }} size={40} /> : <b>🔒</b>}
                            <span><b>{nest + 1}</b> {x.name}</span>
                            <Stars mark={save.stars[nest]} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )))}
            </section>
          </div>
        </div>
      )}

      {!inMatch && chosen !== null && (
        <div className="egg-cover egg-cover--soft" onClick={() => setPanel(null)}>
          <div className="egg-card" role="dialog" aria-modal="true" aria-labelledby="egg-nest-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="egg-nest-title">{nestName(chosen)}</h2>
            {chosen < 0 ? <p>Wave after wave comes for the egg. After every {WATCH.breakEvery} waves you both get two more questions.</p> : (
              <>
                <p>{NESTS[chosen].says}</p>
                <Stars mark={save.stars[chosen]} big />
                <ul className="egg-end__list">
                  {starWords(chosen, HAPPY_STAR).map((t, i) => <li key={t} className={starsOf(save.stars[chosen])[i] ? 'egg-end__got' : undefined}>{t}</li>)}
                </ul>
                {chosen % 3 === 2 && !family.includes(REXES[LAND_OF_THREE(chosen) + 2].id) && <p>Save it and {REXES[LAND_OF_THREE(chosen) + 2].name} joins your family!</p>}
              </>
            )}
            <div className="egg-row">
              <button type="button" className="egg-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="egg-btn egg-btn--friend" disabled={!friendsOn} onClick={() => setPanel({ friends: chosen })}>With a friend</button>
              <button type="button" className="egg-btn egg-btn--main" autoFocus onClick={() => start(chosen)}>With {rexOf(mateRex).name}</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="egg-cover egg-cover--soft"><div className="egg-card" role="dialog" aria-modal="true" aria-label="Play with a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="egg-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="egg" setup={{ nest: panel.friends, soft: softOf(save, panel.friends) }} invite="Invite" onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && (panel === 'hats' || panel === 'family') && (
        <div className="egg-cover egg-cover--soft" onClick={() => setPanel(null)}>
          <div className="egg-card" role="dialog" aria-modal="true" aria-labelledby="egg-hats-title" onClick={(e) => e.stopPropagation()}>
            {panel === 'family' ? (
              <>
                <h2 id="egg-hats-title">Your T-rex family</h2>
                {rexes(false)}
              </>
            ) : (
              <>
                <h2 id="egg-hats-title">Hats</h2>
                <p>You have {save.board.stars} stars. More stars win more hats!</p>
                <div className="egg-rexes">
                  {HATS.map((h) => {
                    const has = h.stars <= save.board.stars;
                    return (
                      <button key={h.id} type="button" className={save.hat === h.id ? 'egg-rex egg-rex--on' : 'egg-rex'} disabled={!has} aria-pressed={save.hat === h.id} onClick={() => keep({ ...saveRef.current, hat: h.id })}>
                        <Pic of={{ rex: save.rex, hat: h.id }} size={78} />
                        <b>{h.name}</b>
                        {!has && <span>⭐ {h.stars}</span>}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            <div className="egg-row"><button type="button" className="egg-btn egg-btn--main" onClick={() => setPanel(null)} autoFocus>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="egg-cover egg-cover--soft egg-cover--guide">
          <div className="egg-card egg-guide" role="dialog" aria-modal="true" aria-labelledby="egg-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="egg-guide-title">{GUIDE[guide].title}</h2>
            <div className="egg-pair">
              {GUIDE[guide].show === 'pair' && <><Pic of={{ rex: 'rex' }} size={104} /><Pic of={{ baby: 0 }} size={44} /><Pic of={{ rex: 'dash' }} size={104} flip /></>}
              {GUIDE[guide].show === 'raiders' && <><Pic of={{ rex: 'rex' }} size={104} /><Pic of={{ kind: 'compsognathus' }} size={56} flip /><Pic of={{ kind: 'velociraptor' }} size={72} flip /></>}
              {GUIDE[guide].show === 'boss' && <><Pic of={{ rex: 'dash' }} size={96} /><b className="egg-mark">!</b><Pic of={{ kind: 'spinosaurus' }} size={116} flip /></>}
              {GUIDE[guide].show === 'food' && <>{[0, 1, 2, 3, 4].map((f) => <Pic key={f} of={{ food: f }} size={52} />)}</>}
              {GUIDE[guide].show === 'baby' && <><Pic of={{ baby: 1 }} size={72} /><Pic of={{ baby: 2 }} size={84} /><Pic of={{ baby: 4 }} size={104} /></>}
            </div>
            <p>{GUIDE[guide].say}</p>
            <div className="egg-row">
              <button type="button" className="egg-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="egg-btn" onClick={() => endGuide(false)}>Skip</button>
              <button type="button" className="egg-btn egg-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide(true);
                say(GUIDE_DONE);
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="egg-earn">
          <AchievementPop games={['egg']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['egg']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="egg" />
    </div>
  );
}
