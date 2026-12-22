/**
 * Maze Duel (docs/MAZEDUEL-PLAN.md): two explorers race through the same maze for their keys and the gate. This page is the
 * menu: a friend's challenge, Maze Road's 30 rivals, Quick Duel, the Maze of the Day, explorers and goals. A match is
 * MazeMatch.tsx. The shared `duo` server function asks and marks the maths, keeps the save and counts matches.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import type { LoadReply } from '../../../shared/duo/server';
import { SET_QUESTIONS } from '../../../shared/duo/server';
import type { Seat } from '../../../shared/duo/types';
import { LEVELS, LOOKS, PER_WORLD, STARS_EACH, WORLDS, readSetup, starsIn } from '../../../shared/mazeduel/config';
import type { MazeView } from '../../../shared/mazeduel/duo';
import { AchievementPop } from '../../achievements/AchievementPop';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { MusicButton } from '../GameMusic';
import { Critter } from './Critter';
import { Goals } from './Goals';
import { MazeMatch, type Against } from './MazeMatch';
import { levelState, looksOpen, matchDone, mergeSaves, newLeft, newSave, readSave, type MazeSave, type Today } from './save';
import { GUIDE, OPENING, VOICE_FOLDER } from './words';
import './mazeduel.css';

const ART = import.meta.glob<string>('./art/worlds/*.webp', { eager: true, query: '?url', import: 'default' });
const COVER = Object.values(import.meta.glob<string>('../../assets/home/mazeduel.webp', { eager: true, query: '?url', import: 'default' }))[0];
const paintedWorld = (id: string) => ART[`./art/worlds/${id}-800.webp`] ?? ART[`./art/worlds/${id}.webp`];

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'looks' | 'friend' | 'quick' | { friends: number } | { guide: number };
const GAMES = ['mazeduel'];
type Playing = { kind: 'road'; level: number; ease: number } | { kind: 'quick'; world: number } | { kind: 'day'; day: string };

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : window.location.search;
  const go = router ? useNavigate() : null;
  return { match: matchInAddress(`#${search}`), friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/mazeduel', { replace: true }) };
}

function Stars({ bits, fresh = 0, big = false }: { bits: number; fresh?: number; big?: boolean }) {
  return (
    <span className={big ? 'mzd-stars mzd-stars--big' : 'mzd-stars'} role="img" aria-label={`${[1, 2, 4].filter((b) => bits & b).length} of 3 stars`}>
      {[1, 2, 4].map((b) => <i key={b} className={`${bits & b ? 'mzd-on' : ''}${fresh & b ? ' mzd-new' : ''}`}>★</i>)}
    </span>
  );
}

function WorldPicker({ title, onPick, onClose }: { title: string; onPick: (world: number) => void; onClose: () => void }) {
  return (
    <div className="mzd-cover">
      <section className="mzd-card mzd-card--wide" role="dialog" aria-modal="true" aria-labelledby="mzd-pick">
        <h2 id="mzd-pick">{title}</h2>
        <div className="mzd-worlds">
          {WORLDS.map((w, i) => (
            <button key={w.id} type="button" className={`mzd-worldbtn mzd-world--${w.id}`} style={paintedWorld(w.id) ? { backgroundImage: `linear-gradient(rgb(10 14 40 / 50%), rgb(10 14 40 / 72%)), url(${paintedWorld(w.id)})` } : undefined} onClick={() => onPick(i)}>
              <b><span aria-hidden="true">{w.emoji}</span> {w.name}</b><small>{w.about}</small>
            </button>
          ))}
        </div>
        <button type="button" className="mzd-btn" onClick={onClose}>Close</button>
      </section>
    </div>
  );
}

/** `trial`: the preview's own pretend server, so friends can be opened without the real one. */
export function MazeGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<MazeSave>(newSave);
  const [panel, setPanel] = useState<Panel>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [result, setResult] = useState<{ fresh: number; looks: string[] } | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [visit, setVisit] = useState(0);
  const [left, setLeft] = useState(false);
  const { soundOn, setSoundOn } = useSound();
  const address = useAddress();
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const day = useRef<Today>({ today: '', unlimited: false, double: false });

  const say = useCallback((line: string) => {
    if (soundOn) speak(line, VOICE_FOLDER);
  }, [soundOn]);

  /** Keeps a change here and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: MazeSave) => {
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
      saveRef.current = kept;
      setSave(kept);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!kept.met) setPanel({ guide: 0 });
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Maze Duel couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const ready = status.kind === 'ready';
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel('friend');
  }, [ready, address.friends, address.match]);
  useEffect(() => setLeft(false), [address.match]);
  const card = panel && typeof panel === 'object' && 'guide' in panel ? panel.guide : null;
  useEffect(() => {
    if (card !== null && ready && !address.match) say(GUIDE[card].say);
  }, [card, ready, say, address.match]);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  const home = () => {
    setPlaying(null);
    setResult(null);
    setPanel(null);
    setLeft(true);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const start = (p: Playing) => {
    stopSpeaking();
    setPanel(null);
    setResult(null);
    setPlaying(p);
  };
  const done = (v: MazeView, me: Seat) => {
    const about = playing?.kind === 'road' ? { level: playing.level } : playing?.kind === 'day' ? { day: playing.day } : {};
    const r = matchDone(saveRef.current, v, me, about, day.current);
    setResult(r);
    keep(r.save);
  };

  if (!ready) {
    return (
      <div className="mzd-window">
        <div className="mzd-home mzd-home--wait" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <section className="mzd-card" role="status">
            <h1 className="mzd-logo">Maze Duel</h1>
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Maze Duel off for now.</p>}
            {status.kind === 'failed' && <><p>{status.why}</p><button type="button" className="mzd-btn mzd-btn--main" onClick={() => void load()}>Try again</button></>}
            <a className="mzd-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          </section>
        </div>
      </div>
    );
  }

  const today = day.current;
  const states = LEVELS.map((_, i) => levelState(save, i, today));
  const next = states.findIndex((s) => s !== 'won');
  const stars = starsIn(save.stars);
  const open = looksOpen(save).map((l) => l.id);
  const nextLook = LOOKS.find((l) => l.stars > stars);
  const fresh = newLeft(save, today);
  const dayNumber = Number(today.today.replaceAll('-', '')) || 1;
  const dayDone = save.day.day === today.today && save.day.ms > 0;
  const friendsOn = status.data.friends || trial;
  const friend = left ? null : address.match;

  const endCard = (v: MazeView, me: Seat, again: () => void) => {
    const won = v.won[me] > v.won[me === 0 ? 1 : 0];
    const level = playing?.kind === 'road' ? playing.level : null;
    const bits = level !== null ? (save.stars[level] ?? 0) : 0;
    const follows = level !== null && level + 1 < LEVELS.length ? states[level + 1] : null;
    return (
      <div className="mzd-cover">
        <section className="mzd-card" role="dialog" aria-modal="true" aria-labelledby="mzd-end">
          <h2 id="mzd-end" data-testid="result">{won ? (level !== null ? `You beat ${LEVELS[level].rival}!` : 'You win!') : v.won[0] === v.won[1] ? 'It’s a draw!' : 'So close!'}</h2>
          {level !== null && (won || bits > 0) && <Stars bits={bits} fresh={result?.fresh} big />}
          {level !== null && won && bits !== 7 && <p>{!(bits & 4) ? 'Next star: find the diamond 💎 on your way.' : 'Next star: win without losing a maze.'}</p>}
          {!won && <p>Plan your way before you run, and use everything in your bag.</p>}
          {playing?.kind === 'day' && won && <p>Your best today: <b>{(save.day.ms / 1000).toFixed(1)} seconds</b></p>}
          {result?.looks.map((id) => (
            <div key={id} className="mzd-gift">
              <Critter look={id} size={110} />
              <div><b>New explorer: {LOOKS.find((l) => l.id === id)?.name}!</b><button type="button" className="mzd-btn" disabled={save.look === id} onClick={() => keep({ ...saveRef.current, look: id })}>{save.look === id ? 'Picked!' : 'Be this one'}</button></div>
            </div>
          ))}
          {won && follows === 'tomorrow' && <p>New rivals are waiting for you tomorrow. Go for more stars today!</p>}
          <div className="mzd-row">
            <button type="button" className="mzd-btn" onClick={home}>Back</button>
            {won && level !== null && (follows === 'open' || follows === 'won')
              ? <><button type="button" className="mzd-btn" onClick={() => { setResult(null); again(); }}>Again</button><button type="button" className="mzd-btn mzd-btn--main" onClick={() => start({ kind: 'road', level: level + 1, ease: 0 })}>Next: {LEVELS[level + 1].rival}</button></>
              : <button type="button" className="mzd-btn mzd-btn--main" onClick={() => { if (level !== null && !won) return start({ kind: 'road', level, ease: Math.min(6, (playing as { ease: number }).ease + 1) }); setResult(null); again(); }}>Race again</button>}
          </div>
        </section>
      </div>
    );
  };

  if (friend !== null || playing) {
    const setup = playing?.kind === 'road' ? { level: playing.level, ease: playing.ease } : playing?.kind === 'day' ? { day: dayNumber } : { world: playing?.kind === 'quick' ? playing.world : 0 };
    const quick = LOOKS[(dayNumber + (playing?.kind === 'quick' ? playing.world * 3 : 5)) % LOOKS.length];
    const against: Against | null = friend !== null || !playing ? null : playing.kind === 'road'
      ? { name: LEVELS[playing.level].rival, look: LEVELS[playing.level].look, setup } : { name: `Computer ${quick.name}`, look: quick.id === save.look ? 'robot' : quick.id, setup };
    return (
      <div className="mzd-window">
        <MazeMatch
          key={friend ?? JSON.stringify(playing)} backend={backend} friend={friend} against={against} look={save.look}
          world={readSetup(setup).world} help={playing?.kind === 'road' && playing.level < 3 ? 4 : 0} say={say} onDone={done} onCounted={counted} onLeave={home}
        >
          {endCard}
        </MazeMatch>
        <AchievementPop games={GAMES} watch={earnKey} />
        <TrophyWonLine games={GAMES} watch={earnKey} />
      </div>
    );
  }

  return (
    <div className="mzd-window">
      <div className="mzd-home" style={COVER ? { backgroundImage: `linear-gradient(rgb(16 20 60 / 45%), rgb(16 20 60 / 72%)), url(${COVER})` } : undefined}>
        <header className="mzd-top">
          <a className="mzd-btn mzd-btn--small" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          <h1 className="mzd-logo">Maze Duel</h1>
          <span className="mzd-visit" role="img" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS} answered`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'mzd-on' : ''} />)}</span>
          <button type="button" className="mzd-btn mzd-btn--small" onClick={() => setPanel('goals')}>Goals</button>
          <MusicButton className="mzd-btn mzd-btn--small" />
          <button type="button" className="mzd-btn mzd-btn--small" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          <PhoneFullScreenButton className="mzd-btn mzd-btn--small" />
        </header>
        <div className="mzd-main">
          <section className="mzd-you" aria-label="Play">
            <button type="button" className="mzd-me" onClick={() => setPanel('looks')} aria-label="Change your explorer"><Critter look={save.look} size={132} ring={MINE_RING} /><span>Change</span></button>
            {next === -1
              ? <p>You beat every rival on Maze Road! Now go for all {LEVELS.length * STARS_EACH} stars.</p>
              : states[next] === 'open'
                ? <button type="button" className="mzd-btn mzd-btn--main mzd-btn--big" onClick={() => start({ kind: 'road', level: next, ease: 0 })}>Race {LEVELS[next].rival}!</button>
                : <p>New rivals come tomorrow. Win more stars today!</p>}
            <button type="button" className="mzd-btn mzd-btn--friend mzd-btn--big" disabled={!friendsOn} onClick={() => setPanel('friend')}>Play a friend</button>
            {!friendsOn && <p>Friends’ games are off just now.</p>}
            <div className="mzd-row">
              <button type="button" className="mzd-btn" onClick={() => start({ kind: 'day', day: today.today })}>Maze of the Day{dayDone ? ` ✓ ${(save.day.ms / 1000).toFixed(1)}s` : ''}</button>
              <button type="button" className="mzd-btn" onClick={() => setPanel('quick')}>Quick Duel</button>
            </div>
          </section>
          <section className="mzd-road" aria-labelledby="mzd-road">
            <h2 id="mzd-road">Maze Road <small>★ {stars} of {LEVELS.length * STARS_EACH}{nextLook ? ` · ${nextLook.name} at ${nextLook.stars}` : ''}{fresh !== null && next >= 3 ? ` · ${fresh} new today` : ''}</small></h2>
            {WORLDS.map((w, wi) => (
              <div key={w.id} className={`mzd-place mzd-world--${w.id}`} style={paintedWorld(w.id) ? { backgroundImage: `linear-gradient(rgb(10 14 40 / 74%), rgb(10 14 40 / 68%) 48px, rgb(10 14 40 / 15%)), url(${paintedWorld(w.id)})` } : undefined}>
                <p><b><span aria-hidden="true">{w.emoji}</span> {w.name}</b> {w.about}</p>
                <ul>
                  {LEVELS.slice(wi * PER_WORLD, (wi + 1) * PER_WORLD).map((l, i) => {
                    const n = wi * PER_WORLD + i;
                    const state = states[n];
                    const can = state === 'won' || state === 'open';
                    return (
                      <li key={l.rival}>
                        <button type="button" className={`mzd-rival mzd-rival--${state}`} disabled={!can} onClick={() => start({ kind: 'road', level: n, ease: 0 })} aria-label={`${n + 1}. ${l.rival}${state === 'tomorrow' ? ', ready tomorrow' : state === 'locked' ? ', locked' : ''}`}>
                          <Critter look={l.look} size={46} /><b>{l.rival}</b>
                          {can ? <Stars bits={save.stars[n] ?? 0} /> : <small>{state === 'tomorrow' ? 'Tomorrow' : '🔒'}</small>}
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

      {panel === 'goals' && <Goals load={loadTallies} say={say} onClose={() => { stopSpeaking(); setPanel(null); }} onGuide={() => setPanel({ guide: 0 })} />}
      {panel === 'quick' && <WorldPicker title="Where will you race?" onPick={(world) => start({ kind: 'quick', world })} onClose={() => setPanel(null)} />}
      {panel === 'friend' && <WorldPicker title="Pick a maze to race a friend in" onPick={(friends) => setPanel({ friends })} onClose={() => setPanel(null)} />}
      {panel && typeof panel === 'object' && 'friends' in panel && <DuoFriends game="mazeduel" setup={{ world: panel.friends }} onClose={() => setPanel(null)} />}
      {panel === 'looks' && (
        <div className="mzd-cover">
          <section className="mzd-card mzd-card--wide" role="dialog" aria-modal="true" aria-labelledby="mzd-looks">
            <h2 id="mzd-looks">Pick your explorer</h2>
            <div className="mzd-looks">
              {LOOKS.map((l) => (
                <button key={l.id} type="button" className="mzd-look" aria-pressed={save.look === l.id} disabled={!open.includes(l.id)} onClick={() => keep({ ...saveRef.current, look: l.id })}>
                  <Critter look={l.id} size={84} /><b>{l.name}</b>{!open.includes(l.id) && <small>★ {l.stars}</small>}
                </button>
              ))}
            </div>
            <button type="button" className="mzd-btn mzd-btn--main" onClick={() => setPanel(null)}>Done</button>
          </section>
        </div>
      )}
      {card !== null && (
        <div className="mzd-cover">
          <section className="mzd-card" role="dialog" aria-modal="true" aria-labelledby="mzd-guide">
            <p className="mzd-guide__emoji" aria-hidden="true">{GUIDE[card].emoji}</p>
            <h2 id="mzd-guide">{GUIDE[card].title}</h2>
            <p>{GUIDE[card].say}</p>
            <div className="mzd-row">
              <button type="button" className="mzd-btn" onClick={() => { stopSpeaking(); setPanel(null); keep({ ...saveRef.current, met: true }); }}>Skip</button>
              {card + 1 < GUIDE.length
                ? <button type="button" className="mzd-btn mzd-btn--main" onClick={() => setPanel({ guide: card + 1 })}>Next</button>
                : <button type="button" className="mzd-btn mzd-btn--main" onClick={() => { keep({ ...saveRef.current, met: true }); start({ kind: 'road', level: 0, ease: 0 }); }}>Let’s race!</button>}
            </div>
          </section>
        </div>
      )}
      <AchievementPop games={GAMES} watch={earnKey} />
      <TrophyWonLine games={GAMES} watch={earnKey} />
    </div>
  );
}

const MINE_RING = '#1f8fff';
