/**
 * Five Lands (docs/LANDS-PLAN.md): the chart of wizards, the Wizard Tower, friends, decks and goals round one duel at a time
 * (Duel.tsx). Two pupils play on their own devices through the shared match room (docs/game-guide/12-two-player-live.md).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { CARDS, DECK_CARDS, HEARTS, LANDS, MOST_HEARTS, MOST_HELP, PROUD_HEARTS, TOWER_HEAL, TOWER_REST, towerFloor, WIZARDS } from '../../../shared/lands/config';
import type { Setup } from '../../../shared/lands/duo';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import type { DuoBackend, LoadReply } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useMatchInAddress, type DuoMatchState } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { CardFace, Face, landPicture } from './Cards';
import { DeckMaker } from './DeckMaker';
import { Duel, type DuelEnd } from './Duel';
import { Goals } from './Goals';
import { deckOf, Keeper, newToday, nextWizard, openWizard, owns, prizeOf, readSave, type LandsSave, type Today } from './save';
import { FRIEND_ABOUT, GUIDE, GUIDE_DONE, OPENING, TOWER_ABOUT, VOICE_FOLDER } from './words';
import './lands.css';

const starCount = (s: number) => [1, 2, 4].filter((b) => s & b).length;
function Stars({ got, big }: { got: number; big?: boolean }) {
  return <span className={`lands-stars${big ? ' lands-stars--big' : ''}`} role="img" aria-label={`${starCount(got)} of 3 stars`}>{[1, 2, 4].map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>;
}

type Playing = { setup: Setup; wizard: number; key: number };
let plays = 0;
const wizardDuel = (wizard: number, save: LandsSave): Playing => ({ setup: { kind: 'wizard', wizard, help: Math.min(MOST_HELP, save.losses[wizard] ?? 0), ...(wizard === 0 && save.beaten === 0 ? { guided: true as const } : {}) }, wizard, key: ++plays });
const towerDuel = (floor: number, hearts: number): Playing => ({ setup: { kind: 'tower', floor, hearts }, wizard: towerFloor(floor).wizard, key: ++plays });

export function LandsGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const match = useMatchInAddress();
  const navigate = useNavigate();
  const search = new URLSearchParams(useLocation().search);
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [problem, setProblem] = useState('');
  const [save, setSave] = useState<LandsSave | null>(null);
  const keeper = useRef<Keeper | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [panel, setPanel] = useState<'friends' | 'goals' | 'deck' | 'guide' | null>(null);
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
      if (!keeper.current) setProblem(e instanceof Error ? e.message : 'Five Lands couldn’t open.');
    }
  }, [backend]);
  useEffect(() => { void load(); }, [load]);
  const openFriends = search.get('open') === 'friends';
  useEffect(() => { if (openFriends && loaded?.friends) setPanel('friends'); }, [openFriends, loaded?.friends]);
  // A friend's match opened while something else is on: go to it.
  useEffect(() => { if (match !== null) { setPlaying(null); setPanel(null); } }, [match]);

  const today: Today = useMemo(() => ({ date: loaded?.today ?? '', unlimited: !!loaded?.unlimited, double: !!loaded?.double }), [loaded]);
  const deck = useMemo(() => (save ? deckOf(save) : null), [save]);
  // The deck stays as it was for a whole duel, even as a new card is won.
  const duelDeck = useRef(deck);
  if (!playing && match === null) duelDeck.current = deck;
  /** What the last duel won, for the end card. */
  const [won, setWon] = useState<{ stars: number; fresh: number; prize: number | null; best: boolean }>({ stars: 0, fresh: 0, prize: null, best: false });

  const onEnd = (e: DuelEnd) => {
    const k = keeper.current;
    if (!k) return;
    const setup = playing?.setup;
    const s = k.save;
    const next: LandsSave = { ...s, proud: e.won === 'me' ? Math.max(s.proud, Math.min(MOST_HEARTS, e.hearts)) : s.proud };
    if (setup?.kind === 'wizard') {
      const w = setup.wizard;
      const had = s.stars[w] ?? 0;
      if (e.won === 'me') {
        const got = 1 | (e.hearts >= PROUD_HEARTS ? 2 : 0) | (e.turns <= WIZARDS[w].turns ? 4 : 0);
        next.stars = { ...s.stars, [w]: had | got };
        next.losses = { ...s.losses, [w]: 0 };
        if (!(had & 1) && w >= 3) next.day = { date: today.date, n: (s.day.date === today.date ? s.day.n : 0) + 1 };
        const prize = prizeOf(w);
        setWon({ stars: had | got, fresh: got & ~had, prize: had & 1 || prize < 0 ? null : prize, best: false });
      } else {
        if (e.won === 'them') next.losses = { ...s.losses, [w]: Math.min(MOST_HELP, (s.losses[w] ?? 0) + 1) };
        setWon({ stars: had, fresh: 0, prize: null, best: false });
      }
    } else if (setup?.kind === 'tower') {
      const past = e.won === 'me' ? setup.floor : setup.floor - 1;
      next.floor = Math.max(s.floor, past);
      next.climb = e.won === 'me' ? { floor: setup.floor + 1, hearts: Math.min(MOST_HEARTS, e.hearts + TOWER_REST) } : null;
      setWon({ stars: 0, fresh: 0, prize: null, best: past > s.floor });
    }
    k.put(() => next);
  };
  const leave = () => {
    setPlaying(null);
    if (match !== null) navigate('/lands', { replace: true });
    void load();
  };

  if (problem || !loaded || !save || !deck) {
    return (
      <div className="lands-window lands-window--mid">
        <div className="lands-panel">
          <h2>🧙 Five Lands</h2>
          <p role="status">{problem || OPENING}</p>
          <div className="lands-btns"><a className="lands-btn" href="#/">⌂ Hub</a>{problem && <button type="button" className="lands-btn lands-btn--main" onClick={() => void load()}>Try again</button>}</div>
        </div>
      </div>
    );
  }
  if (!loaded.enabled) {
    return <div className="lands-window lands-window--mid"><div className="lands-panel"><h2>🧙 Five Lands</h2><p>Your teacher has turned this game off for now.</p><a className="lands-btn lands-btn--main" href="#/">⌂ Hub</a></div></div>;
  }

  if (match !== null) {
    return <div className="lands-window"><Duel key={`m${match}`} backend={backend} match={match} setup={null} wizard={null} deck={duelDeck.current ?? deck} onEnd={onEnd} onLeave={leave} /></div>;
  }
  if (playing) {
    return (
      <div className="lands-window">
        <Duel
          key={playing.key} backend={backend} match={null} setup={playing.setup} wizard={playing.wizard} deck={duelDeck.current ?? deck} onEnd={onEnd} onLeave={leave} tips={save.beaten < 2}
          end={(e, _again, duo) => playing.setup.kind === 'wizard'
            // Always a new match: the wizard may be easier now, and the deck may hold a new card.
            ? <WizardEnd e={e} wizard={playing.wizard} won={won} save={save} today={today} onPlay={(w) => { duelDeck.current = deck; setPlaying(wizardDuel(w, save)); }} onLeave={leave} />
            : <TowerEnd e={e} floor={(playing.setup as { floor: number }).floor} best={won.best} duo={duo}
              onClimb={(hearts) => { const floor = (playing.setup as { floor: number }).floor + 1; keeper.current?.put((s) => ({ ...s, climb: { floor, hearts } })); setPlaying(towerDuel(floor, hearts)); }}
              onHealed={(hearts) => keeper.current?.put((s) => (s.climb ? { ...s, climb: { ...s.climb, hearts } } : s))}
              onRestart={() => setPlaying(towerDuel(1, HEARTS))} onLeave={leave} />}
        />
      </div>
    );
  }

  const next = nextWizard(save);
  const state = next === null ? null : openWizard(save, next, today);
  const left = newToday(save, today);
  const hero = next !== null && state === 'open' ? next : null;
  const cards = CARDS.slice(0, DECK_CARDS).filter((_, i) => owns(save, i)).length;
  return (
    <div className="lands-window">
      <div className="lands-menu">
        <header className="lands-menu__top">
          <a className="lands-chip" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          <h1>Five Lands</h1>
          <span className="lands-menu__btns">
            <button type="button" className="lands-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
            <PhoneFullScreenButton className="lands-chip" />
            <button type="button" className="lands-chip" onClick={() => setPanel('goals')}>🏅 Goals</button>
          </span>
        </header>
        <section className="lands-hero">
          {hero !== null ? (
            <button type="button" className="lands-hero__go" onClick={() => setPlaying(wizardDuel(hero, save))}>
              <Face wizard={hero} size={96} />
              <span className="lands-hero__words"><small>Next wizard</small><b>{WIZARDS[hero].name}</b><em>“{WIZARDS[hero].hello}”</em></span>
              <strong>Duel ▶</strong>
            </button>
          ) : (
            <div className="lands-hero__rest">
              <span aria-hidden="true">{next === null ? '👑' : '🌙'}</span>
              <p><b>{next === null ? 'You beat every wizard!' : `${WIZARDS[next].name} arrives tomorrow.`}</b> {next === null ? 'Can you get every star?' : 'Today: win more stars, climb the Wizard Tower or duel a friend.'}</p>
            </div>
          )}
          <div className="lands-modes">
            {(loaded.friends || trial) && <button type="button" className="lands-mode lands-mode--friend" onClick={() => setPanel('friends')}><span aria-hidden="true">🤝</span><b>Duel a friend</b><small>{FRIEND_ABOUT}</small></button>}
            <button type="button" className="lands-mode" onClick={() => setPanel('deck')}><span aria-hidden="true">{save.lands.map((l) => LANDS[l].emoji).join('')}</span><b>My deck</b><small>{cards} of {DECK_CARDS} cards found</small></button>
            <button type="button" className="lands-mode" onClick={() => setPlaying(save.climb ? towerDuel(save.climb.floor, save.climb.hearts) : towerDuel(1, HEARTS))}><span aria-hidden="true">🗼</span><b>{save.climb ? `Wizard Tower: floor ${save.climb.floor}` : 'Wizard Tower'}</b><small>{save.climb ? `You have ${save.climb.hearts} hearts` : save.floor ? `Your best: floor ${save.floor}` : TOWER_ABOUT}</small></button>
          </div>
          {today.unlimited ? <p className="lands-today">{UNLIMITED_LABEL}</p> : next !== null && next >= 3 && left !== null && left > 0 && <p className="lands-today">{left === 1 ? '1 new wizard' : `${left} new wizards`} today</p>}
        </section>
        <ol className="lands-chart">
          {LANDS.map((land, i) => {
            const picture = landPicture(i, true);
            return (
              <li key={land.id} className="lands-place" style={{ backgroundColor: land.dark, ...(picture ? { backgroundImage: `linear-gradient(90deg, rgb(20 12 50 / 74%), rgb(20 12 50 / 30%) 90%), url("${picture}")` } : {}) }}>
                <h2>{land.emoji} {land.name}</h2>
                <p>{land.about}</p>
                <div className="lands-place__crew">
                  {WIZARDS.map((z, n) => ({ z, n })).filter((x) => x.z.land === i).map(({ z, n }) => {
                    const o = openWizard(save, n, today);
                    const can = o === 'open' || o === 'beaten';
                    return (
                      <button key={z.name} type="button" className={`lands-rival lands-rival--${o}`} disabled={!can} onClick={() => setPlaying(wizardDuel(n, save))} aria-label={`${z.name}${can ? '' : o === 'tomorrow' ? ', tomorrow' : ', locked'}`}>
                        <Face wizard={n} size={64} /><b>{z.name}</b>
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
      {panel === 'deck' && <DeckMaker save={save} change={(f) => keeper.current?.put(f)} onClose={() => setPanel(null)} />}
      {panel === 'guide' && <Guide cards={save.guided ? GUIDE : GUIDE.slice(0, 1)} onDone={() => { setPanel(null); if (!save.guided) { keeper.current?.put((s) => ({ ...s, guided: true })); setPlaying(wizardDuel(0, save)); } }} />}
      {panel === 'friends' && <DuoFriends game="lands" setup={{ kind: 'friend' }} onClose={() => { setPanel(null); if (openFriends) navigate('/lands', { replace: true }); }} />}
    </div>
  );
}

function WizardEnd({ e, wizard, won, save, today, onPlay, onLeave }: {
  e: DuelEnd; wizard: number; won: { stars: number; fresh: number; prize: number | null }; save: LandsSave; today: Today; onPlay: (w: number) => void; onLeave: () => void;
}) {
  const w = WIZARDS[wizard];
  const next = nextWizard(save);
  const more = e.won === 'me' && next !== null && openWizard(save, next, today) === 'open' ? next : null;
  const goals = [[1, `Beat ${w.name}`], [2, `Win with ${PROUD_HEARTS} hearts or more`], [4, `Win by turn ${w.turns}`]] as const;
  return (
    <section className="lands-panel" role="dialog" aria-labelledby="lands-end">
      {won.prize === null ? <Face wizard={wizard} size={88} /> : (
        <div className="lands-prize"><span className="lands-prize__card"><CardFace card={won.prize} words /></span><p>🎁 New card for your deck!</p></div>
      )}
      <h2 id="lands-end">{e.won === 'me' ? `You beat ${w.name}!` : e.won === 'draw' ? 'A draw!' : `${w.name} wins this one.`}</h2>
      {e.won !== 'me' && <p>{e.won === 'draw' ? 'So close!' : `You beat ${e.sent} ${e.sent === 1 ? 'creature' : 'creatures'}. ${w.name} will be a little easier next time.`}</p>}
      <Stars got={won.stars} big />
      <ul className="lands-ticks">{goals.map(([b, words]) => <li key={b} className={won.stars & b ? 'on' : undefined}>{won.stars & b ? '★' : '☆'} {words}{won.fresh & b ? <b> New!</b> : null}</li>)}</ul>
      <div className="lands-btns">
        <button type="button" className="lands-btn" onClick={onLeave}>Map</button>
        <button type="button" className={`lands-btn${more === null ? ' lands-btn--main' : ''}`} onClick={() => onPlay(wizard)}>Duel again</button>
        {more !== null && <button type="button" className="lands-btn lands-btn--main" onClick={() => onPlay(more)}>Next: {WIZARDS[more].name}</button>}
      </div>
    </section>
  );
}

/** Between floors of the Wizard Tower: a right answer wins hearts back. */
function TowerEnd({ e, floor, best, duo, onClimb, onHealed, onRestart, onLeave }: {
  e: DuelEnd; floor: number; best: boolean; duo: DuoMatchState; onClimb: (hearts: number) => void; onHealed: (hearts: number) => void; onRestart: () => void; onLeave: () => void;
}) {
  const on = e.won === 'me';
  const [hearts, setHearts] = useState(Math.min(MOST_HEARTS, e.hearts + TOWER_REST));
  const [ask, setAsk] = useState<'offer' | 'asking' | 'done'>('offer');
  const offer = on && hearts < MOST_HEARTS && ask !== 'done';
  if (ask === 'asking') {
    return <DuoQuestion duo={duo} game="lands" activity="heal" title="Win hearts back!" note={`A right answer wins ${TOWER_HEAL} hearts.`} reward={`+${TOWER_HEAL} hearts!`} onDone={(r) => {
      if (r?.correct) { const h = Math.min(MOST_HEARTS, hearts + TOWER_HEAL); setHearts(h); onHealed(h); }
      setAsk('done');
    }} />;
  }
  const past = on ? floor : floor - 1;
  return (
    <section className="lands-panel" role="dialog" aria-labelledby="lands-end">
      <span className="lands-panel__big" aria-hidden="true">🗼</span>
      <h2 id="lands-end">{on ? `Floor ${floor} climbed!` : 'Down you slide!'}</h2>
      <p>{on ? '' : past ? `You climbed ${past} ${past === 1 ? 'floor' : 'floors'}. ` : 'The first floor got you. '}{best ? <b>That’s your best ever!</b> : null}</p>
      {on && <p className="lands-tower-hearts">❤️ {hearts}</p>}
      {offer && <button type="button" className="lands-gold" onClick={() => setAsk('asking')}><span aria-hidden="true">💖</span> Win {TOWER_HEAL} hearts back!</button>}
      <div className="lands-btns">
        <button type="button" className={`lands-btn${offer ? ' lands-btn--small' : ''}`} onClick={onLeave}>Map</button>
        {on ? <button type="button" className={`lands-btn${offer ? ' lands-btn--small' : ' lands-btn--main'}`} onClick={() => onClimb(hearts)}>Climb on</button>
          : <button type="button" className="lands-btn lands-btn--main" onClick={onRestart}>Climb again</button>}
      </div>
    </section>
  );
}

function Guide({ cards, onDone }: { cards: typeof GUIDE; onDone: () => void }) {
  const [n, setN] = useState(0);
  const card = cards[n];
  const last = n === cards.length - 1;
  return (
    <div className="lands-cover">
      <section className="lands-panel" role="dialog" aria-modal="true" aria-labelledby="lands-guide">
        <span className="lands-panel__big" aria-hidden="true">{card.emoji}</span>
        <h2 id="lands-guide">{card.title}</h2>
        <p>{card.say}</p>
        {cards.length > 1 && <p className="lands-dots" aria-hidden="true">{cards.map((g, i) => <i key={g.title} className={i === n ? 'on' : undefined} />)}</p>}
        <div className="lands-btns">
          <button type="button" className="lands-say" onClick={() => speak(card.say, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          {!last && <button type="button" className="lands-btn" onClick={onDone}>Skip</button>}
          <button type="button" className="lands-btn lands-btn--main" autoFocus key={n} onClick={() => (last ? onDone() : setN(n + 1))}>{last ? GUIDE_DONE : 'Next'}</button>
        </div>
      </section>
    </div>
  );
}
