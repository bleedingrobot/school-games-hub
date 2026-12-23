/**
 * Delivery Dash (docs/DASH-PLAN.md): two drivers race through a 3D city in gate races, parcel deliveries and stunt shows. This page is
 * the menu: Bay Road's 20 rivals, a friend's challenge, the garage and goals. A match is DashMatch.tsx. The shared `duo` server
 * function asks and marks the maths, keeps the save and counts matches.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { PLACES, RIVALS, KINDS, placeOf, type Look, type PlaceId } from '../../../shared/dash/config';
import { afterRival, canPlay, keepBests, mergeSaves, newSave, openRivals, readSave, starsOf, type DashSave } from '../../../shared/dash/league';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import type { DuoEnd } from '../../../shared/duo/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { MusicButton } from '../GameMusic';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { CarPicture } from './CarPicture';
import { focusAtTop } from './controls';
import { DashMatch, type MatchNotes, type RivalMatch } from './DashMatch';
import { Garage, giftName } from './Garage';
import { Goals } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './dash.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/dash.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const banner = (id: PlaceId) => {
  const [a, b] = placeOf(id).colours;
  return { backgroundImage: `linear-gradient(100deg, ${a}, ${b})` };
};

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'garage' | 'place' | { friends: PlaceId } | { rival: number };

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/dash', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  const names = ['won', 'no race lost', 'full tank'];
  return (
    <span className={big ? 'dd-stars dd-stars--big' : 'dd-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars${s.some(Boolean) ? `: ${names.filter((_, i) => s[i]).join(', ')}` : ''}`}>
      {s.map((on, i) => <i key={i} className={on ? 'dd-star dd-star--on' : 'dd-star'}>★</i>)}
    </span>
  );
}

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function DashGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<DashSave>(newSave);
  const [panel, setPanel] = useState<Panel>(null);
  const [playing, setPlaying] = useState<RivalMatch | null>(null);
  const [gift, setGift] = useState<{ rival: number; gift: boolean; newStars: number; before: number } | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [visit, setVisit] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const address = useAddress();
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const day = useRef({ today: '', unlimited: false, double: false });

  const say = useCallback((line: string) => { if (soundOn) speak(line, VOICE_FOLDER); }, [soundOn]);

  /** Keeps a change on the screen and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: DashSave) => {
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
      const opened = openRivals(kept, day.current);
      saveRef.current = opened;
      setSave(opened);
      if (JSON.stringify(opened) !== JSON.stringify(kept)) keep(opened);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!opened.guided) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Delivery Dash couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel('place');
  }, [ready, address.friends, address.match]);
  useEffect(() => {
    if (guide !== null && ready && !address.match) say(GUIDE[guide].say);
  }, [guide, ready, say, address.match]);

  const next = useMemo(() => save.stars.findIndex((m, i) => !(m & 1) && canPlay(save, i)), [save]);
  const beaten = save.board.rivals;

  const endGuide = () => {
    setGuide(null);
    if (!saveRef.current.guided) keep({ ...saveRef.current, guided: true });
  };
  const start = (rival: number) => {
    stopSpeaking();
    setPanel(null);
    setGift(null);
    setPlaying({ rival, ease: saveRef.current.lost.rival === rival ? saveRef.current.lost.times : 0 });
  };
  const friendEnd = (end: DuoEnd, seat: 0 | 1) => keep(keepBests(saveRef.current, { show: end.best?.[seat].show ?? 0, fast: end.least?.[seat].fast ?? null }));
  const rivalEnd = (end: DuoEnd, notes: MatchNotes) => {
    if (!playing) return;
    const was = saveRef.current;
    const r = afterRival(was, playing.rival, {
      won: end.winner === 0, lostLegs: end.add?.[1].legs ?? 0, full: notes.full, show: end.best?.[0].show ?? 0, fast: end.least?.[0].fast ?? null,
    });
    setGift({ rival: playing.rival, gift: r.gift, newStars: r.newStars, before: was.stars[playing.rival] });
    keep(day.current.unlimited ? openRivals(r.save, day.current) : r.save);
    if (r.gift) setTimeout(() => say(CALLS.gift), 1600);
  };
  const home = () => {
    setPlaying(null);
    setGift(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  const setLook = (look: Look) => keep({ ...saveRef.current, look });

  if (!ready) {
    return (
      <div className="dd-window">
        <div className="dd-cover dd-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="dd-card" role="status">
            <h1 className="dd-logo">Delivery Dash</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Delivery Dash off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="dd-btn dd-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="dd-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const chosen = panel && typeof panel === 'object' && 'rival' in panel ? panel.rival : null;
  const inMatch = address.match !== null || playing !== null;
  const wearing = (i: number): Look => ({ ...save.look, ...RIVALS[i].gift });

  return (
    <div className="dd-window">
      {inMatch ? (
        <DashMatch
          key={address.match ?? `r${playing?.rival}:${playing?.ease}`}
          backend={backend} friend={address.match} rival={address.match === null ? playing : null} look={save.look} tip={beaten < 2}
          picker={<Garage save={save} onLook={setLook} small />} onRivalEnd={rivalEnd} onFriendEnd={friendEnd} onCounted={counted} onLeave={home}
        >
          {(end, again) => gift && (
            <div className="dd-cover dd-cover--soft">
              <div className="dd-card dd-end" role="dialog" aria-modal="true" aria-labelledby="dd-end-title">
                <h2 id="dd-end-title">{end.winner === 0 ? `You beat ${RIVALS[gift.rival].name}!` : end.winner === null ? CALLS.draw : `${RIVALS[gift.rival].name} wins this time`}</h2>
                {end.winner === 0 && <Stars mark={save.stars[gift.rival]} big />}
                {end.winner === 0 && save.stars[gift.rival] !== 7 && (
                  <p>{!(save.stars[gift.rival] & 2) ? 'Next star: win without losing a race.' : 'Next star: win with both questions right at a fuel stop.'}</p>
                )}
                {end.winner !== 0 && <p>So close! Right answers at the fuel stop fill more turbo cells.</p>}
                {gift.gift && (
                  <div className="dd-gift">
                    <CarPicture look={wearing(gift.rival)} size={130} />
                    <div>
                      <b>You won: {giftName(gift.rival)}!</b>
                      <button type="button" className="dd-btn" onClick={() => keep({ ...saveRef.current, look: wearing(gift.rival) })} disabled={JSON.stringify(save.look) === JSON.stringify(wearing(gift.rival))}>
                        {JSON.stringify(save.look) === JSON.stringify(wearing(gift.rival)) ? 'On your car' : 'Put it on'}
                      </button>
                    </div>
                  </div>
                )}
                {gift.gift && next === -1 && beaten < RIVALS.length && <p>A new rival comes to Bay Road tomorrow!</p>}
                <div className="dd-row">
                  <button type="button" className="dd-btn" onClick={home}>Back to the road</button>
                  {end.winner === 0 && next !== -1
                    ? <button type="button" className="dd-btn dd-btn--main" onClick={() => { setPlaying(null); setGift(null); setPanel({ rival: next }); }}>Next: {RIVALS[next].name}</button>
                    : <button type="button" className="dd-btn dd-btn--main" onClick={() => { if (saveRef.current.lost.times) start(gift.rival); else { setGift(null); again(); } }}>Play again</button>}
                </div>
              </div>
            </div>
          )}
        </DashMatch>
      ) : (
        <div className="dd-home">
          <header className="dd-top">
            <a className="dd-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="dd-logo">Delivery Dash</h1>
            <span className="dd-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'dd-dot dd-dot--on' : 'dd-dot'} />)}</span>
            <button type="button" className="dd-btn" onClick={() => setPanel('goals')}>Goals</button>
            <MusicButton className="dd-btn" />
            <button type="button" className="dd-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="dd-main">
            <section className="dd-you" aria-label="Your car">
              <CarPicture look={save.look} size={200} />
              <button type="button" className="dd-btn" onClick={() => setPanel('garage')}>Garage</button>
              {next !== -1
                ? <button type="button" className="dd-btn dd-btn--main dd-btn--big" onClick={() => setPanel({ rival: next })}>Race {RIVALS[next].name}!</button>
                : <p className="dd-you__done">{beaten === RIVALS.length ? 'You beat the whole road! Go for every star.' : 'A new rival comes tomorrow. Win more stars today!'}</p>}
              <button type="button" className="dd-btn dd-btn--friend dd-btn--big" onClick={() => setPanel('place')} disabled={!status.data.friends && !trial}>Play a friend</button>
              {!status.data.friends && !trial && <p className="dd-you__done">Friends’ games are off just now.</p>}
            </section>
            <section className="dd-road" aria-label="Bay Road">
              <h2>Bay Road <small>{save.board.stars} of {RIVALS.length * 3} stars</small></h2>
              {PLACES.map((isle) => (
                <div key={isle.id} className="dd-isle" style={banner(isle.id)}>
                  <p><b>{isle.name}</b> {isle.about}</p>
                  <ul>
                    {RIVALS.map((r, i) => r.place === isle.id && (
                      <li key={r.name}>
                        <button type="button" className={i === next ? 'dd-rival dd-rival--next' : 'dd-rival'} disabled={!canPlay(save, i)} onClick={() => setPanel({ rival: i })}
                          aria-label={canPlay(save, i) ? `${r.name}, rival ${i + 1}` : `Rival ${i + 1}, not here yet`}>
                          <CarPicture look={r} size={78} dark={!canPlay(save, i)} />
                          <b>{canPlay(save, i) ? r.name : '?'}</b>
                          <Stars mark={save.stars[i]} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {!inMatch && chosen !== null && (
        <div className="dd-cover dd-cover--soft" onClick={() => setPanel(null)}>
          <div className="dd-card" role="dialog" aria-modal="true" aria-labelledby="dd-rival-title" onClick={(e) => e.stopPropagation()}>
            <div className="dd-meet">
              <CarPicture look={RIVALS[chosen]} size={150} />
              <div>
                <h2 id="dd-rival-title">{RIVALS[chosen].name}</h2>
                <p className="dd-says">“{RIVALS[chosen].says}” <button type="button" className="dd-say" onClick={() => speak(RIVALS[chosen].says, VOICE_FOLDER)} aria-label="Hear it">🔈</button></p>
                <p><b>{placeOf(RIVALS[chosen].place).name}.</b> {RIVALS[chosen].legs.map((k) => `${KINDS[k].emoji} ${KINDS[k].name}`).join(', ')}</p>
                {!(save.stars[chosen] & 1) && <p>Win to get: <b>{giftName(chosen)}</b></p>}
              </div>
            </div>
            <Garage save={save} onLook={setLook} small />
            <div className="dd-row">
              <button type="button" className="dd-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="dd-btn dd-btn--main" onClick={() => start(chosen)} ref={focusAtTop}>Race!</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel === 'place' && (
        <div className="dd-cover dd-cover--soft" onClick={() => setPanel(null)}>
          <div className="dd-card" role="dialog" aria-modal="true" aria-labelledby="dd-isle-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="dd-isle-title">Where will you race?</h2>
            <div className="dd-isles">
              {PLACES.map((isle) => (
                <button key={isle.id} type="button" onClick={() => setPanel({ friends: isle.id })} style={banner(isle.id)}>
                  <b>{isle.name}</b>
                  <span>{isle.about}</span>
                </button>
              ))}
            </div>
            <div className="dd-row"><button type="button" className="dd-btn" onClick={() => { setPanel(null); address.clear(); }}>Back</button></div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="dd-cover dd-cover--soft"><div className="dd-card" role="dialog" aria-modal="true" aria-label="Play a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="dd-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="dash" setup={{ place: panel.friends }} onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'garage' && (
        <div className="dd-cover dd-cover--soft" onClick={() => setPanel(null)}>
          <div className="dd-card" role="dialog" aria-modal="true" aria-labelledby="dd-looks-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="dd-looks-title">Garage</h2>
            <CarPicture look={save.look} size={190} />
            <Garage save={save} onLook={setLook} />
            <p>Beat rivals on Bay Road to win more.</p>
            <div className="dd-row"><button type="button" className="dd-btn dd-btn--main" onClick={() => setPanel(null)} ref={focusAtTop}>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="dd-cover dd-cover--soft">
          <div className="dd-card dd-guide" role="dialog" aria-modal="true" aria-labelledby="dd-guide-title">
            <p className="dd-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="dd-guide-title">{GUIDE[guide].title}</h2>
            <CarPicture look={save.look} size={150} />
            <p>{GUIDE[guide].say}</p>
            <div className="dd-row">
              <button type="button" className="dd-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="dd-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="dd-btn dd-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                if (next !== -1 && panel === null) setPanel({ rival: next });
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="dd-earn">
          <AchievementPop games={['dash']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['dash']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="dash" />
    </div>
  );
}
