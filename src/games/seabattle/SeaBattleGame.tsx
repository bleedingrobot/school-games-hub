/**
 * Sea Battle (docs/SEABATTLE-PLAN.md): the chart of captains, the Long Voyage, friends, looks and goals round one battle at a
 * time (Battle.tsx). Two pupils play on their own devices through the shared match room (docs/game-guide/12-two-player-live.md).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { BALLS, CAPTAINS, CREWS, MOST_HELP, PAINTS, SEAS, VOYAGE_FLEET, type Look } from '../../../shared/seabattle/config';
import type { Setup } from '../../../shared/seabattle/duo';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import type { DuoBackend, LoadReply } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useMatchInAddress, type DuoMatchState } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import { Battle, fleetLook, type BattleEnd, type Rival } from './Battle';
import { Face } from './Face';
import { calmFocus, Goals } from './Goals';
import { Keeper, newToday, nextCaptain, openCaptain, owns, prizeOf, readSave, type SeaSave, type Today } from './save';
import { playCue } from './sound';
import { FRIEND_ABOUT, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER, VOYAGE_ABOUT } from './words';
import './seabattle.css';

const seaPictures = import.meta.glob<string>('./art/seas/*.webp', { eager: true, import: 'default', query: '?url' });
const seaPicture = (id: string): string | undefined => seaPictures[`./art/seas/${id}-800.webp`] ?? seaPictures[`./art/seas/${id}.webp`];

/** Crews met on the Long Voyage, one after another. */
const CREWS_AT_SEA = [['The Ducklings', '🐥'], ['The Splashy Seals', '🦭'], ['The Crab Gang', '🦀'], ['The Noisy Gulls', '🐦'], ['The Otter Lot', '🦦'], ['The Puffer Pals', '🐡'], ['The Jolly Frogs', '🐸'], ['The Lobster Band', '🦞'], ['The Penguin Patrol', '🐧'], ['The Shark School', '🦈']] as const;

const starCount = (s: number) => [1, 2, 4].filter((b) => s & b).length;
function Stars({ got, big }: { got: number; big?: boolean }) {
  return <span className={`seab-stars${big ? ' seab-stars--big' : ''}`} role="img" aria-label={`${starCount(got)} of 3 stars`}>{[1, 2, 4].map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>;
}

type Playing = { setup: Setup; rival: Rival };

const captainBattle = (captain: number, save: SeaSave): Playing => ({
  setup: { kind: 'captain', captain, help: Math.min(MOST_HELP, save.losses[captain] ?? 0) },
  rival: { name: CAPTAINS[captain].name, captain, look: { paint: PAINTS[(captain * 3 + 1) % PAINTS.length], crew: CAPTAINS[captain].emoji, ball: BALLS[(captain * 5 + 2) % BALLS.length] } },
});
const voyageBattle = (leg: number, boats: number[]): Playing => {
  const [name, emoji] = CREWS_AT_SEA[(leg - 1) % CREWS_AT_SEA.length];
  return { setup: { kind: 'voyage', leg, boats }, rival: { name, emoji, look: { paint: PAINTS[(leg * 2 + 1) % PAINTS.length], crew: emoji, ball: BALLS[leg % BALLS.length] } } };
};

export function SeaBattleGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const match = useMatchInAddress();
  const navigate = useNavigate();
  const search = new URLSearchParams(useLocation().search);
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [problem, setProblem] = useState('');
  const [save, setSave] = useState<SeaSave | null>(null);
  const keeper = useRef<Keeper | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [panel, setPanel] = useState<'friends' | 'goals' | 'looks' | 'guide' | null>(null);
  const [friendSea, setFriendSea] = useState(0);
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
      if (!keeper.current) setProblem(e instanceof Error ? e.message : 'Sea Battle couldn’t open.');
    }
  }, [backend]);
  useEffect(() => { void load(); }, [load]);
  const openFriends = search.get('open') === 'friends';
  useEffect(() => { if (openFriends && loaded?.friends) setPanel('friends'); }, [openFriends, loaded?.friends]);
  // A friend's match opened while something else is on: go to it.
  useEffect(() => { if (match !== null) { setPlaying(null); setPanel(null); } }, [match]);

  const today: Today = useMemo(() => ({ date: loaded?.today ?? '', unlimited: !!loaded?.unlimited, double: !!loaded?.double }), [loaded]);
  /** What the last battle won, for the end card. */
  const [won, setWon] = useState<{ stars: number; fresh: number; prize: string | null; leg: number }>({ stars: 0, fresh: 0, prize: null, leg: 0 });

  const onEnd = (e: BattleEnd) => {
    const k = keeper.current;
    if (!k) return;
    const setup = playing?.setup;
    k.put((s) => {
      const next: SeaSave = { ...s, sunk: s.sunk + e.sunk, streak: Math.max(s.streak, e.streak) };
      if (setup?.kind === 'captain') {
        const c = setup.captain;
        if (e.won === 'me') {
          const got = 1 | (e.left.length >= 2 ? 2 : 0) | (e.volleys <= CAPTAINS[c].volleys ? 4 : 0);
          const had = s.stars[c] ?? 0;
          next.stars = { ...s.stars, [c]: had | got };
          next.losses = { ...s.losses, [c]: 0 };
          if (!(had & 1) && c >= 3) next.day = { date: today.date, n: (s.day.date === today.date ? s.day.n : 0) + 1 };
          setWon({ stars: had | got, fresh: got & ~had, prize: had & 1 ? null : (prizeOf(c)?.name ?? null), leg: 0 });
        } else {
          if (e.won === 'them') next.losses = { ...s.losses, [c]: Math.min(MOST_HELP, (s.losses[c] ?? 0) + 1) };
          setWon({ stars: s.stars[c] ?? 0, fresh: 0, prize: null, leg: 0 });
        }
      } else if (setup?.kind === 'voyage') {
        const past = e.won === 'them' ? setup.leg - 1 : setup.leg;
        next.voyage = Math.max(s.voyage, past);
        next.leg = e.won === 'them' || !e.left.length ? null : { leg: setup.leg + 1, boats: e.left };
        setWon({ stars: 0, fresh: past > s.voyage ? 1 : 0, prize: null, leg: past });
      }
      return next;
    });
  };
  const leave = () => {
    setPlaying(null);
    if (match !== null) navigate('/seabattle', { replace: true });
    void load();
  };

  if (problem || !loaded || !save) {
    return (
      <div className="seab-window seab-window--mid">
        <div className="seab-card">
          <h2>🚢 Sea Battle</h2>
          <p role="status">{problem || OPENING}</p>
          <div className="seab-row"><a className="seab-btn" href="#/">⌂ Hub</a>{problem && <button type="button" className="seab-btn seab-btn--main" onClick={() => void load()}>Try again</button>}</div>
        </div>
      </div>
    );
  }
  if (!loaded.enabled) {
    return <div className="seab-window seab-window--mid"><div className="seab-card"><h2>🚢 Sea Battle</h2><p>Your teacher has turned this game off for now.</p><a className="seab-btn seab-btn--main" href="#/">⌂ Hub</a></div></div>;
  }

  if (match !== null) {
    return <div className="seab-window"><Battle key={`m${match}`} backend={backend} match={match} setup={null} rival={null} look={save.look} onEnd={onEnd} onLeave={leave} /></div>;
  }
  if (playing) {
    return (
      <div className="seab-window">
        <Battle
          backend={backend} match={null} setup={playing.setup} rival={playing.rival} look={save.look} onEnd={onEnd} onLeave={leave} tips={save.beaten === 0}
          end={(e, again, duo) => playing.setup.kind === 'captain'
            ? <CaptainEnd e={e} captain={playing.setup.captain} won={won} save={save} today={today} onAgain={() => {
              const next = captainBattle((playing.setup as { captain: number }).captain, save);
              // An easier captain after a loss is a new match; the same one is just another round.
              if (JSON.stringify(next.setup) === JSON.stringify(playing.setup)) again();
              else setPlaying(next);
            }} onNext={(c) => setPlaying(captainBattle(c, save))} onLeave={leave} />
            : <VoyageEnd key={won.leg} e={e} leg={won.leg} best={won.fresh > 0} duo={duo}
              onSail={(boats) => { keeper.current?.put((s) => ({ ...s, leg: { leg: won.leg + 1, boats } })); setPlaying(voyageBattle(won.leg + 1, boats)); }}
              onRestart={() => setPlaying(voyageBattle(1, [...VOYAGE_FLEET]))} onLeave={leave} />}
        />
      </div>
    );
  }

  const next = nextCaptain(save);
  const state = next === null ? null : openCaptain(save, next, today);
  const left = newToday(save, today);
  const hero = next !== null && state === 'open' ? next : null;
  return (
    <div className="seab-window">
      <div className="seab-menu">
        <header className="seab-menu__top">
          <a className="seab-chip" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          <h1>Sea Battle</h1>
          <span className="seab-menu__btns">
            <button type="button" className="seab-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
            <PhoneFullScreenButton className="seab-chip" />
            <button type="button" className="seab-chip" onClick={() => setPanel('goals')}>🏅 Goals</button>
          </span>
        </header>
        <section className="seab-hero">
          {hero !== null ? (
            <button type="button" className="seab-hero__go" onClick={() => setPlaying(captainBattle(hero, save))}>
              <Face captain={hero} size={92} />
              <span><small>Next captain</small><b>{CAPTAINS[hero].name}</b><em>“{CAPTAINS[hero].hello}”</em></span>
              <strong>Play ▶</strong>
            </button>
          ) : (
            <div className="seab-hero__rest">
              <span aria-hidden="true">{next === null ? '👑' : '🌙'}</span>
              <p><b>{next === null ? 'You beat every captain!' : `Captain ${CAPTAINS[next].name} arrives tomorrow.`}</b> {next === null ? 'Can you get every star?' : 'Today: win more stars, sail the Long Voyage or play a friend.'}</p>
            </div>
          )}
          <div className="seab-modes">
            {(loaded.friends || trial) && <button type="button" className="seab-mode seab-mode--friend" onClick={() => setPanel('friends')}><span aria-hidden="true">🤝</span><b>Play a friend</b><small>{FRIEND_ABOUT}</small></button>}
            <button type="button" className="seab-mode" onClick={() => setPlaying(save.leg ? voyageBattle(save.leg.leg, save.leg.boats) : voyageBattle(1, [...VOYAGE_FLEET]))}><span aria-hidden="true">🧭</span><b>{save.leg ? `Long Voyage: crew ${save.leg.leg}` : 'Long Voyage'}</b><small>{save.voyage ? `Your best: ${save.voyage} ${save.voyage === 1 ? 'crew' : 'crews'}` : VOYAGE_ABOUT}</small></button>
            <button type="button" className="seab-mode" onClick={() => setPanel('looks')}><span aria-hidden="true">🎨</span><b>My boats</b><small>{[...PAINTS, ...CREWS, ...BALLS].filter((l) => owns(save, l)).length} of {PAINTS.length + CREWS.length + BALLS.length} looks</small></button>
          </div>
          {today.unlimited ? <p className="seab-today">{UNLIMITED_LABEL}</p> : next !== null && next >= 3 && left !== null && left > 0 && <p className="seab-today">{left === 1 ? '1 new captain' : `${left} new captains`} today</p>}
        </section>
        <ol className="seab-seas">
          {SEAS.map((sea, i) => {
            const crew = CAPTAINS.map((c, n) => ({ c, n })).filter((x) => x.c.sea === i);
            const picture = seaPicture(sea.id);
            return (
              <li key={sea.id} className={`seab-sea seab-sea--${sea.id}`} style={picture ? { backgroundImage: `linear-gradient(90deg, rgb(4 30 60 / 62%), rgb(4 30 60 / 12%) 70%), url("${picture}")` } : undefined}>
                <h2>{sea.name}</h2>
                <p>{sea.about}</p>
                <div className="seab-sea__crew">
                  {crew.map(({ c, n }) => {
                    const o = openCaptain(save, n, today);
                    const can = o === 'open' || o === 'beaten';
                    return (
                      <button key={c.name} type="button" className={`seab-captain seab-captain--${o}`} disabled={!can} onClick={() => setPlaying(captainBattle(n, save))} aria-label={`Captain ${c.name}${can ? '' : o === 'tomorrow' ? ', tomorrow' : ', locked'}`}>
                        <Face captain={n} size={58} /><b>{c.name}</b>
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
      {panel === 'looks' && <Looks save={save} onPick={(look) => { if (soundOn) playCue('place'); keeper.current?.put((s) => ({ ...s, look })); }} onClose={() => setPanel(null)} />}
      {panel === 'guide' && <Guide onDone={() => { setPanel(null); if (!save.guided) keeper.current?.put((s) => ({ ...s, guided: true })); }} />}
      {panel === 'friends' && (
        <>
          <DuoFriends key={friendSea} game="seabattle" setup={{ kind: 'friend', sea: friendSea }} onClose={() => { setPanel(null); if (openFriends) navigate('/seabattle', { replace: true }); }} />
          <div className="seab-pick" role="group" aria-label="Pick a sea">
            {SEAS.map((s, i) => <button key={s.id} type="button" className="seab-chip" aria-pressed={i === friendSea} onClick={() => setFriendSea(i)}>{s.name}</button>)}
          </div>
        </>
      )}
    </div>
  );
}

function CaptainEnd({ e, captain, won, save, today, onAgain, onNext, onLeave }: {
  e: BattleEnd; captain: number; won: { stars: number; fresh: number; prize: string | null }; save: SeaSave; today: Today;
  onAgain: () => void; onNext: (c: number) => void; onLeave: () => void;
}) {
  const c = CAPTAINS[captain];
  const next = nextCaptain(save);
  const more = e.won === 'me' && next !== null && openCaptain(save, next, today) === 'open' ? next : null;
  const goals = [[1, `Beat ${c.name}`], [2, 'Two boats still afloat'], [4, `Win in ${c.volleys} throws or fewer`]] as const;
  return (
    <section className="seab-card" role="dialog" aria-labelledby="seab-end">
      <Face captain={captain} size={84} />
      <h2 id="seab-end">{e.won === 'me' ? `You beat ${c.name}!` : e.won === 'draw' ? 'A draw!' : `${c.name} wins this one.`}</h2>
      {e.won !== 'me' && <p>{e.won === 'draw' ? 'Both fleets sank in the same throw. So close!' : `You sank ${e.sunk} ${e.sunk === 1 ? 'boat' : 'boats'}. ${c.name} will be a little easier next time.`}</p>}
      <Stars got={won.stars} big />
      <ul className="seab-ticks">{goals.map(([b, words]) => <li key={b} className={won.stars & b ? 'on' : undefined}>{won.stars & b ? '★' : '☆'} {words}{won.fresh & b ? <b> New!</b> : null}</li>)}</ul>
      {won.prize && <p className="seab-prize">🎁 New look: <b>{won.prize}</b></p>}
      <div className="seab-row">
        <button type="button" className="seab-btn" onClick={onLeave}>Chart</button>
        <button type="button" className={`seab-btn${more === null ? ' seab-btn--main' : ''}`} onClick={onAgain}>Play again</button>
        {more !== null && <button type="button" className="seab-btn seab-btn--main" onClick={() => onNext(more)}>Next: {CAPTAINS[more].name}</button>}
      </div>
    </section>
  );
}

/** Between crews on the Long Voyage: a right answer brings one sunk boat back. */
function VoyageEnd({ e, leg, best, duo, onSail, onRestart, onLeave }: {
  e: BattleEnd; leg: number; best: boolean; duo: DuoMatchState; onSail: (boats: number[]) => void; onRestart: () => void; onLeave: () => void;
}) {
  const [boats, setBoats] = useState(e.left);
  const [ask, setAsk] = useState<'offer' | 'asking' | 'done'>('offer');
  const gone = [...VOYAGE_FLEET];
  for (const b of e.left) gone.splice(gone.indexOf(b), 1);
  const on = e.won !== 'them';
  const offer = on && gone.length > 0 && ask !== 'done';
  if (ask === 'asking') {
    return <DuoQuestion duo={duo} game="seabattle" activity="mend" title="Bring a boat back!" note={`A right answer floats your boat of ${gone[0]} again.`} reward="Back afloat!" onDone={(r) => { if (r?.correct) setBoats([...boats, gone[0]].sort((a, b) => b - a)); setAsk('done'); }} />;
  }
  return (
    <section className="seab-card" role="dialog" aria-labelledby="seab-end">
      <span className="seab-card__big" aria-hidden="true">🧭</span>
      <h2 id="seab-end">{on ? `Crew ${leg} beaten!` : 'The voyage is over.'}</h2>
      <p>{on ? '' : leg ? `You beat ${leg} ${leg === 1 ? 'crew' : 'crews'}. ` : 'The first crew got you. '}{best ? <b>That’s your best ever!</b> : null}</p>
      {on && <p className="seab-boats">Your boats: {boats.length ? boats.map((n, i) => <i key={i} style={{ width: n * 13 }} />) : 'none left'}</p>}
      {offer && <button type="button" className="seab-gold" onClick={() => setAsk('asking')}><span aria-hidden="true">🛟</span> Bring a boat back!</button>}
      <div className="seab-row">
        <button type="button" className="seab-btn" onClick={onLeave}>Chart</button>
        {on && boats.length > 0 && <button type="button" className={`seab-btn${offer ? ' seab-btn--small' : ' seab-btn--main'}`} onClick={() => onSail(boats)}>Sail on</button>}
        {!on || (!boats.length && !offer) ? <button type="button" className="seab-btn seab-btn--main" onClick={onRestart}>New voyage</button> : null}
      </div>
    </section>
  );
}

function Looks({ save, onPick, onClose }: { save: SeaSave; onPick: (l: SeaSave['look']) => void; onClose: () => void }) {
  const row = (title: string, key: 'paint' | 'crew' | 'ball', list: readonly Look[], show: (i: number) => React.ReactNode) => (
    <>
      <h3>{title}</h3>
      <div className="seab-looks">
        {list.map((l, i) => {
          const mine = owns(save, l);
          return (
            <button key={l.name} type="button" className="seab-look" aria-pressed={save.look[key] === i} disabled={!mine} onClick={() => onPick({ ...save.look, [key]: i })}>
              {show(i)}<b>{l.name}</b>{!mine && <small>Beat {CAPTAINS[l.win as number].name}</small>}
            </button>
          );
        })}
      </div>
    </>
  );
  return (
    <div className="seab-cover" onClick={onClose}>
      <section className="seab-card seab-card--wide" role="dialog" aria-modal="true" aria-labelledby="seab-looks" onClick={(e) => e.stopPropagation()}>
        <h2 id="seab-looks">My boats</h2>
        {row('Paint', 'paint', PAINTS, (i) => (
          <svg viewBox="0 0 80 44" width="80" height="44" aria-hidden="true"><path d="M4 24 H76 Q72 40 58 40 H18 Q8 40 4 24 Z" fill={PAINTS[i].hull} /><path d="M7 32 H73 L70 36 H10 Z" fill={PAINTS[i].trim} /><rect x="24" y="12" width="28" height="12" rx="2" fill="#fff" /><rect x="34" y="2" width="9" height="11" fill={PAINTS[i].hull} /><rect x="34" y="4" width="9" height="3" fill={PAINTS[i].trim} /></svg>
        ))}
        {row('Crew', 'crew', CREWS, (i) => <span className="seab-look__emoji" aria-hidden="true">{fleetLook({ paint: 0, crew: i, ball: 0 }).crew}</span>)}
        {row('Splash ball', 'ball', BALLS, (i) => <span className="seab-look__ball" aria-hidden="true" style={{ background: `radial-gradient(circle at 34% 30%, ${BALLS[i].spot} 0 18%, ${BALLS[i].colour} 20%)` }} />)}
        <div className="seab-row"><button type="button" className="seab-btn seab-btn--main" onClick={onClose} ref={calmFocus}>Done</button></div>
      </section>
    </div>
  );
}

function Guide({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const card = GUIDE[n];
  const last = n === GUIDE.length - 1;
  return (
    <div className="seab-cover">
      <section className="seab-card" role="dialog" aria-modal="true" aria-labelledby="seab-guide">
        <span className="seab-card__big" aria-hidden="true">{card.emoji}</span>
        <h2 id="seab-guide">{card.title}</h2>
        <p>{card.say}</p>
        <p className="seab-dots" aria-hidden="true">{GUIDE.map((g, i) => <i key={g.title} className={i === n ? 'on' : undefined} />)}</p>
        <div className="seab-row">
          <button type="button" className="seab-say" onClick={() => speak(card.say, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          {!last && <button type="button" className="seab-btn" onClick={onDone}>Skip</button>}
          <button type="button" className="seab-btn seab-btn--main" autoFocus key={n} onClick={() => (last ? onDone() : setN(n + 1))}>{last ? GUIDE_DONE : 'Next'}</button>
        </div>
      </section>
    </div>
  );
}
