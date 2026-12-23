/**
 * Cuttle Cove (docs/CUTTLE-PLAN.md): the chart of rivals, the Deep Dive, friends, looks and goals round one match at a time (Match.tsx).
 * Two pupils play on their own devices through the shared match room (docs/game-guide/12-two-player-live.md).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { AIR, BACKS, LOW_STAR, METRES, MOST_AIR, MOST_HELP, MOST_PEARLS, newPowers, RIVALS, SEAS, TABLES } from '../../../shared/cuttle/config';
import type { Setup } from '../../../shared/cuttle/duo';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import type { DuoBackend, LoadReply } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useMatchInAddress, type DuoMatchState } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { CardBack, CardFace, Face, seaPicture } from './Cards';
import { calmFocus, Goals } from './Goals';
import { endWords, Match, type Foe, type MatchEnd } from './Match';
import { beat, Keeper, LOOKS, newToday, nextRival, openRival, owns, quicker, readSave, starCount, type CuttleSave, type MyLook, type Today } from './save';
import { playCue } from './sound';
import { GUIDE, GUIDE_DONE, OPENING, powerSay, VOICE_FOLDER } from './words';
import './cuttle.css';

/** Divers met on the Deep Dive, one after another. */
const DIVERS = [['Bubbles', '🐟'], ['Captain Snail', '🐌'], ['The Shrimp Twins', '🦐'], ['Slippy', '🐧'], ['Granny Whelk', '🐚'], ['Mr Pinch', '🦞'], ['Dizzy Dolphin', '🐬'], ['Sir Sucker', '🐙'], ['Moon Jelly', '🪼'], ['Big Gulp', '🐳']] as const;

function Stars({ got, big }: { got: number; big?: boolean }) {
  return <span className={`cuttle-stars${big ? ' cuttle-stars--big' : ''}`} role="img" aria-label={`${starCount(got)} of 3 stars`}>{[1, 2, 4].map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>;
}
const Air = ({ n }: { n: number }) => <span className="cuttle-air" role="img" aria-label={`${n} of ${MOST_AIR} breaths of air`}>{Array.from({ length: MOST_AIR }, (_, i) => <i key={i} className={i < n ? 'on' : undefined}>🫧</i>)}</span>;

type Dive = NonNullable<CuttleSave['dive']>;
const NEW_DIVE: Dive = { dive: 1, air: AIR, pearls: 0 };
/** `n`: which go this is, so the same dive tried again is a new match. */
type Playing = { setup: Setup; foe: Foe; n: number };
let goes = 0;
const lookOf = (n: number, mine: MyLook): MyLook => {
  const back = (n * 3 + 1) % BACKS.length;
  return { back: back === mine.back ? (back + 1) % BACKS.length : back, table: 0 };
};
const rivalMatch = (rival: number, save: CuttleSave): Playing => ({
  setup: { kind: 'rival', rival, help: Math.min(MOST_HELP, save.losses[rival] ?? 0) },
  foe: { name: RIVALS[rival].name, rival, emoji: RIVALS[rival].emoji, look: lookOf(rival, save.look) }, n: ++goes,
});
const diveMatch = (d: Dive, save: CuttleSave): Playing => {
  const [name, emoji] = DIVERS[(d.dive - 1) % DIVERS.length];
  return { setup: { kind: 'dive', dive: d.dive, pearls: d.pearls }, foe: { name, emoji, look: lookOf(d.dive + 2, save.look) }, n: ++goes };
};
interface Won { stars: number; fresh: number; looks: string[]; best: boolean }
const NOTHING: Won = { stars: 0, fresh: 0, looks: [], best: false };

export function CuttleGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const match = useMatchInAddress();
  const navigate = useNavigate();
  const search = new URLSearchParams(useLocation().search);
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [problem, setProblem] = useState('');
  const [save, setSave] = useState<CuttleSave | null>(null);
  const keeper = useRef<Keeper | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [panel, setPanel] = useState<'friends' | 'goals' | 'looks' | 'guide' | null>(null);
  const [easy, setEasy] = useState(true);
  /** A rival with cards the pupil hasn’t met: shown before the match. */
  const [meet, setMeet] = useState<number | null>(null);
  const { soundOn, setSoundOn } = useSound();

  const load = useCallback(async () => {
    setProblem('');
    try {
      const r = await backend.load();
      setLoaded(r);
      if (keeper.current) return;
      const s = readSave(r.stash);
      keeper.current = new Keeper(backend, r.version, s, setSave);
      setSave(s);
      if (r.enabled && !s.guided) setPanel('guide');
    } catch (e) {
      if (!keeper.current) setProblem(e instanceof Error ? e.message : 'Cuttle Cove couldn’t open.');
    }
  }, [backend]);
  useEffect(() => { void load(); }, [load]);
  const openFriends = search.get('open') === 'friends';
  useEffect(() => { if (openFriends && loaded?.friends) setPanel('friends'); }, [openFriends, loaded?.friends]);
  // A friend's match opened while something else is on: go to it.
  useEffect(() => { if (match !== null) { setPlaying(null); setPanel(null); } }, [match]);

  const today: Today = useMemo(() => ({ date: loaded?.today ?? '', unlimited: !!loaded?.unlimited, double: !!loaded?.double }), [loaded]);
  /** What the last match won, for the end card. */
  const [won, setWon] = useState<Won>(NOTHING);

  const onEnd = (e: MatchEnd) => {
    const k = keeper.current;
    if (!k) return;
    const setup = playing?.setup;
    const s = k.save;
    const next: CuttleSave = { ...s, quick: e.won === 'me' ? quicker(s.quick, e.turns) : s.quick };
    let w = NOTHING;
    if (setup?.kind === 'rival') {
      const r = setup.rival;
      const had = s.stars[r] ?? 0;
      if (e.won === 'me') {
        const got = 1 | (e.theirs < LOW_STAR ? 2 : 0) | (e.turns <= RIVALS[r].turns ? 4 : 0);
        next.stars = { ...s.stars, [r]: had | got };
        next.total = Object.values(next.stars).reduce((n, x) => n + starCount(x), 0);
        next.losses = { ...s.losses, [r]: 0 };
        if (!(had & 1) && r >= 3) next.day = { date: today.date, n: (s.day.date === today.date ? s.day.n : 0) + 1 };
        w = { ...NOTHING, stars: had | got, fresh: got & ~had, looks: LOOKS.filter((l) => owns(next, l) && !owns(s, l)).map((l) => l.name) };
      } else {
        if (e.won === 'them') next.losses = { ...s.losses, [r]: Math.min(MOST_HELP, (s.losses[r] ?? 0) + 1) };
        w = { ...NOTHING, stars: had };
      }
    } else if (setup?.kind === 'dive') {
      const d = s.dive ?? NEW_DIVE;
      if (e.won === 'me') {
        next.deep = Math.max(s.deep, setup.dive);
        next.dive = { dive: setup.dive + 1, air: d.air, pearls: Math.min(MOST_PEARLS, e.pearls) };
        w = { ...NOTHING, best: setup.dive > s.deep };
      } else {
        const air = d.air - (e.won === 'them' ? 1 : 0);
        next.dive = air > 0 ? { ...d, air } : null;
      }
    }
    setWon(w);
    k.put(() => next);
  };
  const goRival = (r: number) => {
    // The first time, meet the new cards before the match.
    if (!beat(save as CuttleSave, r) && newPowers(r).length && meet !== r) {
      setPlaying(null);
      setMeet(r);
      return;
    }
    setMeet(null);
    setPlaying(rivalMatch(r, save as CuttleSave));
  };
  const goDive = (d: Dive) => {
    keeper.current?.put((s) => ({ ...s, dive: d }));
    setPlaying(diveMatch(d, save as CuttleSave));
  };
  const leave = () => {
    setPlaying(null);
    if (match !== null) navigate('/cuttle', { replace: true });
    void load();
  };

  if (problem || !loaded || !save) {
    return (
      <div className="cuttle-window cuttle-window--mid">
        <div className="cuttle-panelcard">
          <h2>🦑 Cuttle Cove</h2>
          <p role="status">{problem || OPENING}</p>
          <div className="cuttle-row"><a className="cuttle-btn" href="#/">⌂ Hub</a>{problem && <button type="button" className="cuttle-btn cuttle-btn--main" onClick={() => void load()}>Try again</button>}</div>
        </div>
      </div>
    );
  }
  if (!loaded.enabled) {
    return <div className="cuttle-window cuttle-window--mid"><div className="cuttle-panelcard"><h2>🦑 Cuttle Cove</h2><p>Your teacher has turned this game off for now.</p><a className="cuttle-btn cuttle-btn--main" href="#/">⌂ Hub</a></div></div>;
  }
  if (match !== null) {
    return <div className="cuttle-window"><Match key={`m${match}`} backend={backend} match={match} setup={null} foe={null} look={save.look} onEnd={onEnd} onLeave={leave} /></div>;
  }
  if (playing) {
    const { setup } = playing;
    return (
      <div className="cuttle-window">
        <Match
          key={playing.n} backend={backend} match={null} setup={setup} foe={playing.foe} look={save.look} onEnd={onEnd} onLeave={leave} tips={save.beaten === 0}
          end={(e, _again, duo) => (setup.kind === 'rival'
            ? <RivalEnd e={e} rival={setup.rival} won={won} save={save} today={today} onAgain={() => setPlaying(rivalMatch(setup.rival, save))} onNext={goRival} onLeave={leave} />
            : <DiveEnd e={e} at={setup.kind === 'dive' ? setup.dive : 1} dive={save.dive} best={won.best} name={playing.foe.name} duo={duo}
              onAir={() => keeper.current?.put((s) => (s.dive ? { ...s, dive: { ...s.dive, air: Math.min(MOST_AIR, s.dive.air + 1) } } : s))} onGo={goDive} onLeave={leave} />)}
        />
      </div>
    );
  }
  if (meet !== null) {
    return (
      <div className="cuttle-window cuttle-window--mid">
        <section className="cuttle-panelcard" role="dialog" aria-labelledby="cuttle-meet">
          <Face rival={meet} size={84} />
          <h2 id="cuttle-meet">{newPowers(meet).length > 1 ? 'Two new cards!' : 'A new card!'}</h2>
          {newPowers(meet).map((k) => (
            <div key={k} className="cuttle-newcard">
              <span className="cuttle-newcard__card"><CardFace c={26 + k} power /></span>
              <p>{powerSay(k)}</p>
              <button type="button" className="cuttle-say" onClick={() => speak(powerSay(k), VOICE_FOLDER)} aria-label="Hear it">🔈</button>
            </div>
          ))}
          <div className="cuttle-row">
            <button type="button" className="cuttle-btn" onClick={() => { setMeet(null); void load(); }}>Back</button>
            <button type="button" className="cuttle-btn cuttle-btn--main" onClick={() => goRival(meet)} ref={calmFocus}>Play {RIVALS[meet].name}</button>
          </div>
        </section>
      </div>
    );
  }

  const next = nextRival(save);
  const state = next === null ? null : openRival(save, next, today);
  const left = newToday(save, today);
  const hero = next !== null && state === 'open' ? next : null;
  const stars = save.total;
  const nextLook = LOOKS.filter((l) => !owns(save, l)).sort((a, b) => (a.stars ?? 0) - (b.stars ?? 0))[0];
  return (
    <div className="cuttle-window">
      <div className="cuttle-menu">
        <header className="cuttle-menu__top">
          <a className="cuttle-chip" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          <h1>Cuttle Cove</h1>
          <span className="cuttle-menu__btns">
            <button type="button" className="cuttle-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
            <PhoneFullScreenButton className="cuttle-chip" />
            <button type="button" className="cuttle-chip" onClick={() => setPanel('goals')}>🏅 Goals</button>
          </span>
        </header>
        <section className="cuttle-hero">
          {hero !== null ? (
            <button type="button" className="cuttle-hero__go" onClick={() => goRival(hero)}>
              <Face rival={hero} size={92} />
              <span><small>Next rival</small><b>{RIVALS[hero].name}</b><em>“{RIVALS[hero].hello}”</em></span>
              <strong>Play ▶</strong>
            </button>
          ) : (
            <div className="cuttle-hero__rest">
              <span aria-hidden="true">{next === null ? '👑' : '🌙'}</span>
              <p><b>{next === null ? 'You beat every rival!' : `${RIVALS[next].name} arrives tomorrow.`}</b> {next === null ? 'Can you get every star?' : 'Today: win more stars, go on a Deep Dive or play a friend.'}</p>
            </div>
          )}
          <div className="cuttle-modes">
            {(loaded.friends || trial) && <button type="button" className="cuttle-mode cuttle-mode--friend" onClick={() => setPanel('friends')}><span aria-hidden="true">🤝</span><b>Play a friend</b><small>Live, each on your own screen</small></button>}
            <button type="button" className="cuttle-mode" onClick={() => goDive(save.dive ?? NEW_DIVE)}><span aria-hidden="true">🤿</span><b>{save.dive && save.dive.dive > 1 ? `Deep Dive: ${save.dive.dive * METRES} m` : 'Deep Dive'}</b><small>{save.deep ? `Your best: ${save.deep * METRES} m` : 'How deep can you go?'}</small></button>
            <button type="button" className="cuttle-mode" onClick={() => setPanel('looks')}><span aria-hidden="true">🎨</span><b>My cards</b><small>{nextLook ? `${nextLook.name} at ${nextLook.stars} ⭐ (you have ${stars})` : 'You have every look!'}</small></button>
          </div>
          {today.unlimited ? <p className="cuttle-today">{UNLIMITED_LABEL}</p> : next !== null && next >= 3 && left !== null && left > 0 && <p className="cuttle-today">{left === 1 ? '1 new rival' : `${left} new rivals`} today</p>}
        </section>
        <ol className="cuttle-seas">
          {SEAS.map((sea, i) => {
            const picture = seaPicture(i, true);
            return (
              <li key={sea.id} className={`cuttle-sea cuttle-sea--${sea.id}`} style={picture ? { backgroundImage: `linear-gradient(90deg, rgb(4 40 60 / 74%), rgb(4 40 60 / 30%) 85%), url("${picture}")` } : undefined}>
                <h2>{sea.name}</h2>
                <p>{sea.about}</p>
                <div className="cuttle-sea__who">
                  {RIVALS.map((r, n) => ({ r, n })).filter((x) => x.r.sea === i).map(({ r, n }) => {
                    const o = openRival(save, n, today);
                    const can = o === 'open' || o === 'beaten';
                    return (
                      <button key={r.name} type="button" className={`cuttle-rival cuttle-rival--${o}`} disabled={!can} onClick={() => goRival(n)} aria-label={`${r.name}${can ? '' : o === 'tomorrow' ? ', tomorrow' : ', locked'}`}>
                        <Face rival={n} size={58} /><b>{r.name}</b>
                        {can ? <Stars got={save.stars[n] ?? 0} /> : <small>{o === 'tomorrow' ? 'Tomorrow' : '🔒'}</small>}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      {panel === 'goals' && <Goals tallies={loaded.tallies} onClose={() => setPanel(null)} onGuide={() => setPanel('guide')} />}
      {panel === 'looks' && <Looks save={save} onPick={(look) => { if (soundOn) playCue('pick'); keeper.current?.put((s) => ({ ...s, look })); }} onClose={() => setPanel(null)} />}
      {panel === 'guide' && <Guide onDone={() => { setPanel(null); if (!save.guided) keeper.current?.put((s) => ({ ...s, guided: true })); }} />}
      {panel === 'friends' && (
        <>
          <DuoFriends key={String(easy)} game="cuttle" setup={{ kind: 'friend', easy }} onClose={() => { setPanel(null); if (openFriends) navigate('/cuttle', { replace: true }); }} />
          <div className="cuttle-pick" role="group" aria-label="Pick a pack of cards">
            <button type="button" className="cuttle-chip" aria-pressed={easy} onClick={() => setEasy(true)}>Easy pack: numbers, J, Q, K</button>
            <button type="button" className="cuttle-chip" aria-pressed={!easy} onClick={() => setEasy(false)}>Whole pack: every trick</button>
          </div>
        </>
      )}
    </div>
  );
}

function RivalEnd({ e, rival, won, save, today, onAgain, onNext, onLeave }: {
  e: MatchEnd; rival: number; won: Won; save: CuttleSave; today: Today; onAgain: () => void; onNext: (r: number) => void; onLeave: () => void;
}) {
  const r = RIVALS[rival];
  const next = nextRival(save);
  const more = e.won === 'me' && next !== null && openRival(save, next, today) === 'open' ? next : null;
  const goals = [[1, `Beat ${r.name}`], [2, `Keep them under ${LOW_STAR} points`], [4, `Win in ${r.turns} turns or fewer`]] as const;
  return (
    <section className="cuttle-panelcard" role="dialog" aria-labelledby="cuttle-end">
      <Face rival={rival} size={76} />
      <h2 id="cuttle-end">{e.won === 'me' ? `You beat ${r.name}!` : e.won === 'draw' ? 'A draw!' : `${r.name} wins this one.`}</h2>
      <p>{endWords(e, r.name)}{e.won === 'them' && ` ${r.name} will be a little easier next time.`}</p>
      <Stars got={won.stars} big />
      <ul className="cuttle-ticks">{goals.map(([b, words]) => <li key={b} className={won.stars & b ? 'on' : undefined}>{won.stars & b ? '★' : '☆'} {words}{won.fresh & b ? <b> New!</b> : null}</li>)}</ul>
      {won.looks.length > 0 && <p className="cuttle-prize">🎁 New look: <b>{won.looks.join(', ')}</b></p>}
      <div className="cuttle-row">
        <button type="button" className="cuttle-btn" onClick={onLeave}>Map</button>
        <button type="button" className={`cuttle-btn${more === null ? ' cuttle-btn--main' : ''}`} onClick={onAgain}>Play again</button>
        {more !== null && <button type="button" className="cuttle-btn cuttle-btn--main" onClick={() => onNext(more)}>Next: {RIVALS[more].name}</button>}
      </div>
    </section>
  );
}

/** Between dives: a right answer after a win gives back a breath of air. */
function DiveEnd({ e, at, dive, best, name, duo, onAir, onGo, onLeave }: {
  e: MatchEnd; at: number; dive: Dive | null; best: boolean; name: string; duo: DuoMatchState; onAir: () => void; onGo: (d: Dive) => void; onLeave: () => void;
}) {
  const [ask, setAsk] = useState<'offer' | 'asking' | 'done'>('offer');
  const down = e.won === 'me';
  const offer = down && ask === 'offer' && !!dive && dive.air < MOST_AIR;
  if (ask === 'asking') {
    return <DuoQuestion duo={duo} game="cuttle" activity="air" title="Take a breath!" note="A right answer gives you one more breath of air." reward="+1 breath!" onDone={(r) => { if (r?.correct) onAir(); setAsk('done'); }} />;
  }
  return (
    <section className="cuttle-panelcard" role="dialog" aria-labelledby="cuttle-end">
      <span className="cuttle-panelcard__big" aria-hidden="true">🤿</span>
      <h2 id="cuttle-end">{down ? `${at * METRES} metres down!` : dive ? `${e.won === 'draw' ? 'A draw!' : `${name} wins that one.`}` : 'Out of air. Up you come!'}</h2>
      <p>{endWords(e, name)} {!dive && at > 1 ? `You got down to ${(at - 1) * METRES} metres.` : ''}{best ? <b>That’s your deepest ever!</b> : null}</p>
      {dive && <p>Air left: <Air n={dive.air} /></p>}
      {offer && <button type="button" className="cuttle-gold" onClick={() => setAsk('asking')}><span aria-hidden="true">🫧</span> One more breath!</button>}
      <div className="cuttle-row">
        <button type="button" className="cuttle-btn" onClick={onLeave}>Map</button>
        {dive
          ? <button type="button" className={`cuttle-btn${offer ? ' cuttle-btn--small' : ' cuttle-btn--main'}`} onClick={() => onGo(dive)}>{down ? 'Go deeper' : 'Try again'}</button>
          : <button type="button" className="cuttle-btn cuttle-btn--main" onClick={() => onGo(NEW_DIVE)}>New dive</button>}
      </div>
    </section>
  );
}

function Looks({ save, onPick, onClose }: { save: CuttleSave; onPick: (l: MyLook) => void; onClose: () => void }) {
  return (
    <div className="cuttle-cover" onClick={onClose}>
      <section className="cuttle-panelcard cuttle-panelcard--wide" role="dialog" aria-modal="true" aria-labelledby="cuttle-looks" onClick={(e) => e.stopPropagation()}>
        <h2 id="cuttle-looks">My cards</h2>
        <p>You have <b>{save.total} ⭐</b>. Stars from rivals win new looks.</p>
        <h3>Card backs</h3>
        <div className="cuttle-looks">
          {BACKS.map((l, i) => (
            <button key={l.id} type="button" className="cuttle-look" aria-pressed={save.look.back === i} disabled={!owns(save, l)} onClick={() => onPick({ ...save.look, back: i })}>
              <span className="cuttle-look__card"><CardBack back={i} /></span><b>{l.name}</b>{!owns(save, l) && <small>{l.stars} ⭐</small>}
            </button>
          ))}
        </div>
        <h3>Tables</h3>
        <div className="cuttle-looks">
          {TABLES.map((l, i) => (
            <button key={l.id} type="button" className="cuttle-look" aria-pressed={save.look.table === i} disabled={!owns(save, l)} onClick={() => onPick({ ...save.look, table: i })}>
              <span className="cuttle-look__table" style={{ background: `radial-gradient(${l.a}, ${l.b})` }} aria-hidden="true" /><b>{l.name}</b>{!owns(save, l) && <small>{l.stars} ⭐</small>}
            </button>
          ))}
        </div>
        <div className="cuttle-row"><button type="button" className="cuttle-btn cuttle-btn--main" onClick={onClose} ref={calmFocus}>Done</button></div>
      </section>
    </div>
  );
}

function Guide({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const card = GUIDE[n];
  const last = n === GUIDE.length - 1;
  return (
    <div className="cuttle-cover">
      <section className="cuttle-panelcard" role="dialog" aria-modal="true" aria-labelledby="cuttle-guide">
        <span className="cuttle-panelcard__big" aria-hidden="true">{card.emoji}</span>
        <h2 id="cuttle-guide">{card.title}</h2>
        <p>{card.say}</p>
        <p className="cuttle-dots" aria-hidden="true">{GUIDE.map((g, i) => <i key={g.title} className={i === n ? 'on' : undefined} />)}</p>
        <div className="cuttle-row">
          <button type="button" className="cuttle-say" onClick={() => speak(card.say, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          {!last && <button type="button" className="cuttle-btn" onClick={onDone}>Skip</button>}
          <button type="button" className="cuttle-btn cuttle-btn--main" autoFocus key={n} onClick={() => (last ? onDone() : setN(n + 1))}>{last ? GUIDE_DONE : 'Next'}</button>
        </div>
      </section>
    </div>
  );
}
