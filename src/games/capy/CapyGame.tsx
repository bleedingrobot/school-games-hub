/**
 * Capy Duel (docs/CAPY-PLAN.md): two capybaras bonk each other with a pool noodle or a pillow until one runs out of puff or falls
 * in the water. This page is the menu: Hot Spring Road's 20 rivals, a friend's challenge, looks and goals. A match is
 * CapyMatch.tsx. The shared `duo` server function asks and marks the maths, keeps the save and counts matches.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { COLOURS, HATS, HAT_NAMES, ISLANDS, KINDS, RIVALS, islandOf, type IslandId, type Kind, type Look } from '../../../shared/capy/config';
import { afterRival, canPlay, coloursWon, hatsWon, mergeSaves, newSave, openRivals, readSave, starsOf, type CapySave } from '../../../shared/capy/road';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import type { DuoEnd } from '../../../shared/duo/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { CapyMatch, type RivalMatch } from './CapyMatch';
import { DYES } from './draw/costumes.js';
import { Goals } from './Goals';
import { Portrait } from './Portrait';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import './capy.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/capy.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const BANNERS = import.meta.glob<string>('./art/islands/*-800.webp', { eager: true, query: '?url', import: 'default' });
const banner = (id: IslandId) => BANNERS[`./art/islands/${id}-800.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'looks' | 'island' | { friends: IslandId } | { rival: number };

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/capy', { replace: true }) };
}

function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  const names = ['won', 'no round lost', 'splash'];
  return (
    <span className={big ? 'cap-stars cap-stars--big' : 'cap-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars${s.some(Boolean) ? `: ${names.filter((_, i) => s[i]).join(', ')}` : ''}`}>
      {s.map((on, i) => <i key={i} className={on ? 'cap-star cap-star--on' : 'cap-star'}>★</i>)}
    </span>
  );
}

function KindPicker({ look, onPick }: { look: Look; onPick: (k: Kind) => void }) {
  return (
    <div className="cap-kinds" role="radiogroup" aria-label="Fight with">
      {(['noodle', 'pillow'] as const).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={look.kind === k} className={look.kind === k ? 'cap-kind cap-kind--on' : 'cap-kind'} onClick={() => onPick(k)}>
          <Portrait look={{ ...look, kind: k }} size={92} />
          <b>{KINDS[k].name}</b>
          <span>{KINDS[k].about}</span>
        </button>
      ))}
    </div>
  );
}

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function CapyGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<CapySave>(newSave);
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
  const keep = useCallback((next: CapySave) => {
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
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Capy Duel couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel('island');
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
  const rivalEnd = (end: DuoEnd) => {
    if (!playing) return;
    const was = saveRef.current;
    const r = afterRival(was, playing.rival, {
      won: end.winner === 0, lostRounds: end.add?.[1].rounds ?? 0, splashes: end.add?.[0].splash ?? 0, fast: end.least?.[0].fast ?? null,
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
  const setKind = (kind: Kind) => keep({ ...saveRef.current, look: { ...saveRef.current.look, kind } });

  if (!ready) {
    return (
      <div className="cap-window">
        <div className="cap-cover cap-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="cap-card" role="status">
            <h1 className="cap-logo">Capy Duel</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Capy Duel off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="cap-btn cap-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="cap-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const hats = hatsWon(save);
  const colours = coloursWon(save);
  const chosen = panel && typeof panel === 'object' && 'rival' in panel ? panel.rival : null;
  const inMatch = address.match !== null || playing !== null;
  const giftOf = (i: number) => {
    const g = RIVALS[i].gift;
    return 'hat' in g ? HAT_NAMES[g.hat] : `${g.colour[0].toUpperCase()}${g.colour.slice(1)} ${save.look.kind === 'noodle' ? 'scarf' : 'headband'}`;
  };
  const wearing = (i: number): Look => ({ ...save.look, ...RIVALS[i].gift });

  return (
    <div className="cap-window">
      {inMatch ? (
        <CapyMatch
          key={address.match ?? `r${playing?.rival}:${playing?.ease}`}
          backend={backend} friend={address.match} rival={address.match === null ? playing : null} look={save.look} tip={beaten < 2}
          picker={<KindPicker look={save.look} onPick={setKind} />} onRivalEnd={rivalEnd} onCounted={counted} onLeave={home}
        >
          {(end, again) => gift && (
            <div className="cap-cover cap-cover--soft">
              <div className="cap-card cap-end" role="dialog" aria-modal="true" aria-labelledby="cap-end-title">
                <h2 id="cap-end-title">{end.winner === 0 ? `You beat ${RIVALS[gift.rival].name}!` : end.winner === null ? CALLS.draw : `${RIVALS[gift.rival].name} wins this time`}</h2>
                {end.winner === 0 && <Stars mark={save.stars[gift.rival]} big />}
                {end.winner === 0 && save.stars[gift.rival] !== 7 && (
                  <p>{!(save.stars[gift.rival] & 2) ? 'Next star: win without losing a round.' : 'Next star: win a round with a splash.'}</p>
                )}
                {end.winner !== 0 && <p>So close! Get your snack break questions right for more oranges.</p>}
                {gift.gift && (
                  <div className="cap-gift">
                    <Portrait look={wearing(gift.rival)} size={130} />
                    <div>
                      <b>You won: {giftOf(gift.rival)}!</b>
                      <button type="button" className="cap-btn" onClick={() => keep({ ...saveRef.current, look: wearing(gift.rival) })} disabled={JSON.stringify(save.look) === JSON.stringify(wearing(gift.rival))}>
                        {JSON.stringify(save.look) === JSON.stringify(wearing(gift.rival)) ? 'Wearing it' : 'Wear it'}
                      </button>
                    </div>
                  </div>
                )}
                {gift.gift && next === -1 && beaten < RIVALS.length && <p>A new rival comes to the road tomorrow!</p>}
                <div className="cap-row">
                  <button type="button" className="cap-btn" onClick={home}>Back to the road</button>
                  {end.winner === 0 && next !== -1
                    ? <button type="button" className="cap-btn cap-btn--main" onClick={() => { setPlaying(null); setGift(null); setPanel({ rival: next }); }}>Next: {RIVALS[next].name}</button>
                    : <button type="button" className="cap-btn cap-btn--main" onClick={() => { if (saveRef.current.lost.times) start(gift.rival); else { setGift(null); again(); } }}>Play again</button>}
                </div>
              </div>
            </div>
          )}
        </CapyMatch>
      ) : (
        <div className="cap-home">
          <header className="cap-top">
            <a className="cap-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="cap-logo">Capy Duel</h1>
            <span className="cap-visit" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'cap-dot cap-dot--on' : 'cap-dot'} />)}</span>
            <button type="button" className="cap-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="cap-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="cap-main">
            <section className="cap-you" aria-label="Your capybara">
              <Portrait look={save.look} size={170} oranges={2} />
              <button type="button" className="cap-btn" onClick={() => setPanel('looks')}>Change your look</button>
              {next !== -1
                ? <button type="button" className="cap-btn cap-btn--main cap-btn--big" onClick={() => setPanel({ rival: next })}>Fight {RIVALS[next].name}!</button>
                : <p className="cap-you__done">{beaten === RIVALS.length ? 'You beat the whole road! Go for every star.' : 'A new rival comes tomorrow. Win more stars today!'}</p>}
              <button type="button" className="cap-btn cap-btn--friend cap-btn--big" onClick={() => setPanel('island')} disabled={!status.data.friends && !trial}>Play a friend</button>
              {!status.data.friends && !trial && <p className="cap-you__done">Friends’ games are off just now.</p>}
            </section>
            <section className="cap-road" aria-label="Hot Spring Road">
              <h2>Hot Spring Road <small>{save.board.stars} of {RIVALS.length * 3} stars</small></h2>
              {ISLANDS.map((isle) => (
                <div key={isle.id} className="cap-isle" style={banner(isle.id) ? { backgroundImage: `linear-gradient(90deg, rgb(30 24 16 / 62%), rgb(30 24 16 / 12%)), url(${banner(isle.id)})` } : undefined}>
                  <p><b>{isle.name}</b> {isle.about}</p>
                  <ul>
                    {RIVALS.map((r, i) => r.island === isle.id && (
                      <li key={r.name}>
                        <button type="button" className={i === next ? 'cap-rival cap-rival--next' : 'cap-rival'} disabled={!canPlay(save, i)} onClick={() => setPanel({ rival: i })}
                          aria-label={canPlay(save, i) ? `${r.name}, rival ${i + 1}` : `Rival ${i + 1}, not here yet`}>
                          <Portrait look={r} size={78} dark={!canPlay(save, i)} />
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
        <div className="cap-cover cap-cover--soft" onClick={() => setPanel(null)}>
          <div className="cap-card" role="dialog" aria-modal="true" aria-labelledby="cap-rival-title" onClick={(e) => e.stopPropagation()}>
            <div className="cap-meet">
              <Portrait look={RIVALS[chosen]} size={130} left />
              <div>
                <h2 id="cap-rival-title">{RIVALS[chosen].name}</h2>
                <p className="cap-says">“{RIVALS[chosen].says}” <button type="button" className="cap-say" onClick={() => speak(RIVALS[chosen].says, VOICE_FOLDER)} aria-label="Hear it">🔈</button></p>
                <p><b>{islandOf(RIVALS[chosen].island).name}.</b> {islandOf(RIVALS[chosen].island).about}</p>
                {!(save.stars[chosen] & 1) && <p>Win to get: <b>{giftOf(chosen)}</b></p>}
              </div>
            </div>
            <KindPicker look={save.look} onPick={setKind} />
            <div className="cap-row">
              <button type="button" className="cap-btn" onClick={() => setPanel(null)}>Back</button>
              <button type="button" className="cap-btn cap-btn--main" onClick={() => start(chosen)} autoFocus>Fight!</button>
            </div>
          </div>
        </div>
      )}
      {!inMatch && panel === 'island' && (
        <div className="cap-cover cap-cover--soft" onClick={() => setPanel(null)}>
          <div className="cap-card" role="dialog" aria-modal="true" aria-labelledby="cap-isle-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="cap-isle-title">Where will you play?</h2>
            <div className="cap-isles">
              {ISLANDS.map((isle) => (
                <button key={isle.id} type="button" onClick={() => setPanel({ friends: isle.id })} style={banner(isle.id) ? { backgroundImage: `linear-gradient(rgb(0 0 0 / 5%), rgb(20 14 8 / 78%)), url(${banner(isle.id)})` } : undefined}>
                  <b>{isle.name}</b>
                  <span>{isle.about}</span>
                </button>
              ))}
            </div>
            <div className="cap-row"><button type="button" className="cap-btn" onClick={() => { setPanel(null); address.clear(); }}>Back</button></div>
          </div>
        </div>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <div className="cap-cover cap-cover--soft"><div className="cap-card" role="dialog" aria-modal="true" aria-label="Play a friend"><p>Friends need the real hub. This is the preview.</p><button type="button" className="cap-btn" onClick={() => setPanel(null)}>Close</button></div></div>
        : <DuoFriends game="capy" setup={{ island: panel.friends }} onClose={() => { setPanel(null); address.clear(); }} />)}
      {!inMatch && panel === 'looks' && (
        <div className="cap-cover cap-cover--soft" onClick={() => setPanel(null)}>
          <div className="cap-card" role="dialog" aria-modal="true" aria-labelledby="cap-looks-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="cap-looks-title">Your look</h2>
            <KindPicker look={save.look} onPick={setKind} />
            <h3>Colour</h3>
            <div className="cap-swatches">
              {COLOURS.map((c) => (
                <button key={c} type="button" className={save.look.colour === c ? 'cap-swatch cap-swatch--on' : 'cap-swatch'} disabled={!colours.includes(c)} aria-label={colours.includes(c) ? c : `${c}, not won yet`} aria-pressed={save.look.colour === c}
                  style={{ background: c === 'rainbow' ? 'linear-gradient(90deg,#e2463b,#f5c832,#4daf4a,#2f86e0,#8e63d6)' : DYES[c][0] }} onClick={() => keep({ ...saveRef.current, look: { ...saveRef.current.look, colour: c } })}>{colours.includes(c) ? '' : '🔒'}</button>
              ))}
            </div>
            <h3>Hat</h3>
            <div className="cap-hats">
              {HATS.map((h) => (
                <button key={h} type="button" className={save.look.hat === h ? 'cap-hat cap-hat--on' : 'cap-hat'} disabled={!hats.includes(h)} aria-pressed={save.look.hat === h} onClick={() => keep({ ...saveRef.current, look: { ...saveRef.current.look, hat: h } })}>
                  <Portrait look={{ ...save.look, hat: h }} size={72} dark={!hats.includes(h)} />
                  <span>{hats.includes(h) ? HAT_NAMES[h] : '?'}</span>
                </button>
              ))}
            </div>
            <p>Beat rivals on Hot Spring Road to win more.</p>
            <div className="cap-row"><button type="button" className="cap-btn cap-btn--main" onClick={() => setPanel(null)} autoFocus>Done</button></div>
          </div>
        </div>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={() => setPanel(null)} onGuide={() => { setPanel(null); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="cap-cover cap-cover--soft">
          <div className="cap-card cap-guide" role="dialog" aria-modal="true" aria-labelledby="cap-guide-title">
            <p className="cap-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="cap-guide-title">{GUIDE[guide].title}</h2>
            <Portrait look={{ ...save.look, kind: guide % 2 ? 'pillow' : 'noodle', colour: guide % 2 ? 'red' : 'blue' }} size={120} oranges={guide === 3 ? 3 : 0} />
            <p>{GUIDE[guide].say}</p>
            <div className="cap-row">
              <button type="button" className="cap-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="cap-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="cap-btn cap-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                // Someone who came to play a friend carries on choosing the island.
                if (next !== -1 && panel === null) setPanel({ rival: next });
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="cap-earn">
          <AchievementPop games={['capy']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['capy']} watch={earnKey} off={trial} />
        </div>
      )}
      <TurnPhoneCard want="landscape" game="capy" />
    </div>
  );
}
