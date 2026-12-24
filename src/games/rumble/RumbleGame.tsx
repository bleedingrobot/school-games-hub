/**
 * Rumblewild (docs/RUMBLE-PLAN.md): the trail of rivals, the Wild Run, friends, my cards and goals round one battle at a time
 * (Match.tsx). Two pupils play on their own devices through the shared match room (docs/game-guide/12-two-player-live.md).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { CARDS, cardNumber, CREWS, type CrewId } from '../../../shared/rumble/cards';
import { HEARTS, LANDS, MOST_HELP, RIVALS, RIVALS_OPEN, RUN_MEND, RUN_REST, runLeg, STAR_HEARTS, TREASURE_MOST, TREASURES } from '../../../shared/rumble/config';
import type { Setup } from '../../../shared/rumble/duo';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import type { DuoBackend, LoadReply } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { DuoQuestion } from '../../duo/DuoQuestion';
import { useMatchInAddress, type DuoMatchState } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { CardFace, Face, landPicture } from './Cards';
import { Deck } from './Deck';
import { Goals } from './Goals';
import { Match, type Foe, type MatchEnd } from './Match';
import { cardsOwned, deckOf, hasCrew, Keeper, newToday, nextRival, openRival, readSave, withCard, type Run, type RumbleSave, type Today } from './save';
import { playCue, type Cue } from './sound';
import { FRIEND_ABOUT, GUIDE, GUIDE_DONE, OPENING, RUN_ABOUT, VOICE_FOLDER } from './words';
import './rumble.css';

const starCount = (s: number) => [1, 2, 4].filter((b) => s & b).length;
function Stars({ got, big }: { got: number; big?: boolean }) {
  return <span className={`rmb-stars${big ? ' rmb-stars--big' : ''}`} role="img" aria-label={`${starCount(got)} of 3 stars`}>{[1, 2, 4].map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>;
}
const isBoss = (rival: number) => rival % 5 === 4;

type Playing = { setup: Setup; foe: Foe };
const rivalBattle = (rival: number, save: RumbleSave): Playing => ({
  setup: { kind: 'rival', rival, help: Math.min(MOST_HELP, save.losses[rival] ?? 0) },
  foe: { name: RIVALS[rival].name, card: cardNumber(RIVALS[rival].face), boss: isBoss(rival), hello: RIVALS[rival].hello },
});
const freshRun = (crew: CrewId): Run => ({ leg: 1, hearts: HEARTS, most: HEARTS, treasures: {}, crew });
const runBattle = (run: Run): Playing => {
  const face = runLeg(run.leg).face;
  return { setup: { kind: 'run', leg: run.leg, hearts: run.hearts, most: run.most, treasures: run.treasures }, foe: { name: `Wild ${CARDS[face].name}`, card: face } };
};

interface Won { stars: number; fresh: number; first: boolean; leg: number; best: boolean }

export function RumbleGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const match = useMatchInAddress();
  const navigate = useNavigate();
  const search = new URLSearchParams(useLocation().search);
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [problem, setProblem] = useState('');
  const [save, setSave] = useState<RumbleSave | null>(null);
  const keeper = useRef<Keeper | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [round, setRound] = useState(0);
  const [panel, setPanel] = useState<'friends' | 'goals' | 'cards' | 'guide' | null>(null);
  const [friendLand, setFriendLand] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const cue = useCallback((c: Cue) => { if (soundOn) playCue(c); }, [soundOn]);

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
      if (!keeper.current) setProblem(e instanceof Error ? e.message : 'Rumblewild couldn’t open.');
    }
  }, [backend]);
  useEffect(() => { void load(); }, [load]);
  const openFriends = search.get('open') === 'friends';
  useEffect(() => { if (openFriends && loaded?.friends) setPanel('friends'); }, [openFriends, loaded?.friends]);
  // A friend's match opened while something else is on: go to it.
  useEffect(() => { if (match !== null) { setPlaying(null); setPanel(null); } }, [match]);

  const today: Today = useMemo(() => ({ date: loaded?.today ?? '', unlimited: !!loaded?.unlimited, double: !!loaded?.double }), [loaded]);
  const [won, setWon] = useState<Won>({ stars: 0, fresh: 0, first: false, leg: 0, best: false });

  // A Wild Run keeps the crew it began with; the same object while nothing changes, as Match starts afresh with a new one.
  const crew = playing?.setup.kind === 'run' && save?.run ? save.run.crew : save?.crew ?? 0;
  const deckKey = save ? JSON.stringify(deckOf(save, crew)) : '[]';
  const pick = useMemo(() => ({ crew, deck: JSON.parse(deckKey) as number[] }), [crew, deckKey]);

  const start = (p: Playing) => { setRound((n) => n + 1); setPlaying(p); };

  const onEnd = (e: MatchEnd) => {
    const k = keeper.current;
    if (!k) return;
    const setup = playing?.setup;
    k.put((s) => {
      const next: RumbleSave = { ...s, bonk: Math.max(s.bonk, Math.min(100, e.bonk)) };
      if (setup?.kind === 'rival') {
        const r = setup.rival;
        const had = s.stars[r] ?? 0;
        if (e.won) {
          const got = 1 | (e.hearts >= STAR_HEARTS ? 2 : 0) | (e.turns <= RIVALS[r].turns ? 4 : 0);
          next.stars = { ...s.stars, [r]: had | got };
          next.losses = { ...s.losses, [r]: 0 };
          if (!(had & 1) && r >= RIVALS_OPEN) next.day = { date: today.date, n: (s.day.date === today.date ? s.day.n : 0) + 1 };
          setWon({ stars: had | got, fresh: got & ~had, first: !(had & 1), leg: 0, best: false });
        } else {
          next.losses = { ...s.losses, [r]: Math.min(MOST_HELP, (s.losses[r] ?? 0) + 1) };
          setWon({ stars: had, fresh: 0, first: false, leg: 0, best: false });
        }
      } else if (setup?.kind === 'run') {
        const past = e.won ? setup.leg : setup.leg - 1;
        next.best = Math.max(s.best, past);
        // Kept at once, so closing the page after a win loses nothing (and after a loss gains nothing).
        next.run = e.won ? { leg: setup.leg + 1, hearts: Math.min(setup.most, e.hearts + RUN_REST), most: setup.most, treasures: setup.treasures, crew: s.run?.crew ?? s.crew } : null;
        setWon({ stars: 0, fresh: 0, first: false, leg: past, best: past > s.best });
      }
      return next;
    });
  };
  const leave = () => {
    setPlaying(null);
    if (match !== null) navigate('/rumble', { replace: true });
    void load();
  };
  const startRun = (r: Run) => { keeper.current?.put((s) => ({ ...s, run: r.leg > 1 ? r : { ...r } })); start(runBattle(r)); };

  if (problem || !loaded || !save) {
    return (
      <div className="rmb-window rmb-window--mid">
        <div className="rmb-panel">
          <h2>🃏 Rumblewild</h2>
          <p role="status">{problem || OPENING}</p>
          <div className="rmb-row"><a className="rmb-btn" href="#/">⌂ Hub</a>{problem && <button type="button" className="rmb-btn rmb-btn--main" onClick={() => void load()}>Try again</button>}</div>
        </div>
      </div>
    );
  }
  if (!loaded.enabled) {
    return <div className="rmb-window rmb-window--mid"><div className="rmb-panel"><h2>🃏 Rumblewild</h2><p>Your teacher has turned this game off for now.</p><a className="rmb-btn rmb-btn--main" href="#/">⌂ Hub</a></div></div>;
  }

  if (match !== null) {
    return <div className="rmb-window"><Match key={`m${match}`} backend={backend} match={match} setup={null} foe={null} pick={pick} onEnd={onEnd} onLeave={leave} /></div>;
  }
  if (playing) {
    return (
      <div className="rmb-window">
        <Match
          key={round} backend={backend} match={null} setup={playing.setup} foe={playing.foe} pick={pick} onEnd={onEnd} onLeave={leave} tips={save.beaten === 0} guided={save.beaten === 0 && playing.setup.kind === 'rival' && playing.setup.rival === 0}
          end={(e, _again, duo) => playing.setup.kind === 'rival'
            ? <RivalEnd e={e} rival={playing.setup.rival} won={won} save={save} today={today}
              onAdd={(card) => { cue('star'); keeper.current?.put((s) => { const c = CARDS[card].crew ?? s.crew; return { ...s, decks: { ...s.decks, [c]: withCard(deckOf(s, c), card) } }; }); }}
              onCrew={(c) => { cue('star'); keeper.current?.put((s) => ({ ...s, crew: c })); }}
              onAgain={() => start(rivalBattle((playing.setup as { rival: number }).rival, save))} onNext={(r) => start(rivalBattle(r, save))} onLeave={leave} />
            : <RunEnd e={e} won={won} run={save.run} duo={duo} cue={cue} onGo={startRun} onAgain={() => startRun(freshRun(save.crew))} onLeave={leave}
              onKeep={(r) => keeper.current?.put((s) => ({ ...s, run: r }))} />}
        />
      </div>
    );
  }
  if (panel === 'cards') {
    return <Deck save={save} cue={cue} onClose={() => setPanel(null)} onSave={(c, deck) => keeper.current?.put((s) => ({ ...s, decks: { ...s.decks, [c]: deck } }))} />;
  }

  const next = nextRival(save);
  const state = next === null ? null : openRival(save, next, today);
  const left = newToday(save, today);
  const hero = next !== null && state === 'open' ? next : null;
  return (
    <div className="rmb-window">
      <div className="rmb-menu">
        <header className="rmb-menu__top">
          <a className="rmb-chip" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          <h1>Rumblewild</h1>
          <span className="rmb-menu__btns">
            <button type="button" className="rmb-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
            <PhoneFullScreenButton className="rmb-chip" />
            <button type="button" className="rmb-chip" aria-label="Goals" onClick={() => setPanel('goals')}>🏅 <span className="rmb-wide">Goals</span></button>
          </span>
        </header>
        <section className="rmb-hero">
          {hero !== null ? (
            <button type="button" className="rmb-hero__go" onClick={() => start(rivalBattle(hero, save))}>
              <Face card={cardNumber(RIVALS[hero].face)} crew={RIVALS[hero].crew} size={104} boss={isBoss(hero)} />
              <span><small>Next rival</small><b>{RIVALS[hero].name}</b><em>“{RIVALS[hero].hello}”</em></span>
              <strong>Battle ▶</strong>
            </button>
          ) : (
            <div className="rmb-hero__rest">
              <span aria-hidden="true">{next === null ? '👑' : '🌙'}</span>
              <p><b>{next === null ? 'You beat every rival!' : `${RIVALS[next].name} arrives tomorrow.`}</b> {next === null ? 'Can you get every star?' : 'Today: win more stars, try the Wild Run or play a friend.'}</p>
            </div>
          )}
          <div className="rmb-crews" role="group" aria-label="Your crew">
            {CREWS.map((c, i) => (
              <button key={c.id} type="button" className="rmb-crew" aria-pressed={i === save.crew} disabled={!hasCrew(save, i)} style={{ '--crew': c.colour, '--crew-dark': c.dark } as React.CSSProperties} onClick={() => { cue('pick'); keeper.current?.put((s) => ({ ...s, crew: i as CrewId })); }}>
                <Face crew={i} size={56} /><b>{c.name}</b><small>{hasCrew(save, i) ? (i === save.crew ? 'Your crew' : 'Tap to pick') : `🔒 Beat ${RIVALS[RIVALS.findIndex((r) => 'crew' in r.prize && r.prize.crew === i)].name}`}</small>
              </button>
            ))}
          </div>
          <div className="rmb-modes">
            {(loaded.friends || trial) && <button type="button" className="rmb-mode rmb-mode--friend" onClick={() => setPanel('friends')}><span aria-hidden="true">🤝</span><b>Play a friend</b><small>{FRIEND_ABOUT}</small></button>}
            <button type="button" className="rmb-mode" onClick={() => (save.run ? start(runBattle(save.run)) : startRun(freshRun(save.crew)))}><span aria-hidden="true">🏞️</span><b>{save.run && save.run.leg > 1 ? `Wild Run: battle ${save.run.leg}` : 'Wild Run'}</b><small>{save.best ? `Your best: ${save.best} in a row` : RUN_ABOUT}</small></button>
            <button type="button" className="rmb-mode" onClick={() => setPanel('cards')}><span aria-hidden="true">🎴</span><b>My cards</b><small>{cardsOwned(save)} of {CARDS.filter((c) => !c.token).length} won</small></button>
          </div>
          {today.unlimited ? <p className="rmb-today">{UNLIMITED_LABEL}</p> : next !== null && next >= RIVALS_OPEN && left !== null && left > 0 && <p className="rmb-today">{left === 1 ? '1 new rival' : `${left} new rivals`} today</p>}
        </section>
        <ol className="rmb-lands">
          {LANDS.map((land, i) => {
            const picture = landPicture(land.id, true);
            return (
              <li key={land.id} className="rmb-land" data-land={land.id} style={picture ? { backgroundImage: `linear-gradient(rgb(30 14 52 / 62%), rgb(30 14 52 / 38%)), url("${picture}")` } : undefined}>
                <h2>{land.name}</h2>
                <p>{land.about}</p>
                <div className="rmb-land__rivals">
                  {RIVALS.map((r, n) => ({ r, n })).filter((x) => x.r.land === i).map(({ r, n }) => {
                    const o = openRival(save, n, today);
                    const can = o === 'open' || o === 'beaten';
                    return (
                      <button key={r.name} type="button" className={`rmb-rival rmb-rival--${o}`} disabled={!can} onClick={() => start(rivalBattle(n, save))} aria-label={`${r.name}${can ? '' : o === 'tomorrow' ? ', tomorrow' : ', locked'}`}>
                        <Face card={cardNumber(r.face)} crew={r.crew} size={62} boss={isBoss(n)} /><b>{r.name}</b>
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
      {panel === 'guide' && <Guide cards={save.guided ? GUIDE : GUIDE.slice(0, 1)} onDone={() => { setPanel(null); if (!save.guided) { keeper.current?.put((s) => ({ ...s, guided: true })); if (!save.beaten) start(rivalBattle(0, save)); } }} />}
      {panel === 'friends' && (
        <>
          <DuoFriends key={friendLand} game="rumble" setup={{ kind: 'friend', land: friendLand }} onClose={() => { setPanel(null); if (openFriends) navigate('/rumble', { replace: true }); }} />
          <div className="rmb-picklands" role="group" aria-label="Pick a land">
            {LANDS.map((l, i) => <button key={l.id} type="button" className="rmb-chip" aria-pressed={i === friendLand} onClick={() => setFriendLand(i)}>{l.name}</button>)}
          </div>
        </>
      )}
    </div>
  );
}

function RivalEnd({ e, rival, won, save, today, onAdd, onCrew, onAgain, onNext, onLeave }: {
  e: MatchEnd; rival: number; won: Won; save: RumbleSave; today: Today;
  onAdd: (card: number) => void; onCrew: (crew: CrewId) => void; onAgain: () => void; onNext: (rival: number) => void; onLeave: () => void;
}) {
  const r = RIVALS[rival];
  const [taken, setTaken] = useState(false);
  const next = nextRival(save);
  const more = e.won && next !== null && openRival(save, next, today) === 'open' ? next : null;
  const goals = [[1, `Beat ${r.name}`], [2, `Win with ${STAR_HEARTS} hearts left`], [4, `Win by turn ${r.turns}`]] as const;
  const card = 'card' in r.prize ? cardNumber(r.prize.card) : null;
  const newCrew = 'crew' in r.prize ? r.prize.crew : null;
  // A card for a crew that isn't the one being played still goes into that crew's cards.
  return (
    <section className="rmb-panel" role="dialog" aria-labelledby="rmb-end">
      {!(e.won && won.first) && <Face card={cardNumber(r.face)} crew={r.crew} size={84} boss={isBoss(rival)} />}
      <h2 id="rmb-end">{e.won ? `You beat ${r.name}!` : `${r.name} wins this one.`}</h2>
      {!e.won && <p>{r.name} will be a little easier next time.</p>}
      {e.won && won.first && card !== null && (
        <div className="rmb-prize">
          <p>You won a new card!</p>
          <span className="rmb-prize__card"><CardFace card={card} /></span>
          {taken ? <p><b>It’s in your {CREWS[CARDS[card].crew ?? save.crew].name} cards.</b></p> : <button type="button" className="rmb-btn rmb-btn--gold" onClick={() => { setTaken(true); onAdd(card); }}>Put 2 in my cards</button>}
        </div>
      )}
      {e.won && won.first && newCrew !== null && (
        <div className="rmb-prize">
          <p>A new crew joins you!</p>
          <Face crew={newCrew} size={110} />
          <p><b>{CREWS[newCrew].name}</b>: {CREWS[newCrew].about}</p>
          {taken || save.crew === newCrew ? <p><b>They’re your crew now.</b></p> : <button type="button" className="rmb-btn rmb-btn--gold" onClick={() => { setTaken(true); onCrew(newCrew); }}>Play as {CREWS[newCrew].champion.name}</button>}
        </div>
      )}
      <Stars got={won.stars} big />
      <ul className="rmb-ticks">{goals.map(([b, words]) => <li key={b} className={won.stars & b ? 'on' : undefined}>{won.stars & b ? '★' : '☆'} {words}{won.fresh & b ? <b> New!</b> : null}</li>)}</ul>
      <div className="rmb-row">
        <button type="button" className="rmb-btn" onClick={onLeave}>Trail</button>
        <button type="button" className={`rmb-btn${more === null ? ' rmb-btn--main' : ''}`} onClick={onAgain}>Play again</button>
        {more !== null && <button type="button" className="rmb-btn rmb-btn--main" onClick={() => onNext(more)}>Next: {RIVALS[more].name}</button>}
      </div>
    </section>
  );
}

/** Between battles on the Wild Run: a right answer mends hearts, then one treasure of three. */
function RunEnd({ e, won, run, duo, cue, onGo, onAgain, onLeave, onKeep }: {
  e: MatchEnd; won: Won; run: Run | null; duo: DuoMatchState; cue: (c: Cue) => void; onGo: (r: Run) => void; onAgain: () => void; onLeave: () => void; onKeep: (r: Run) => void;
}) {
  const [ask, setAsk] = useState<'offer' | 'asking' | 'done'>('offer');
  const [picked, setPicked] = useState<string | null>(null);
  const three = useMemo(() => {
    const can = TREASURES.filter((t) => (run?.treasures[t.id] ?? 0) < TREASURE_MOST);
    return can.map((t, i) => ({ t, at: ((i + 1) * 7 + won.leg * 11 + (run?.crew ?? 0) * 3) % 19 })).sort((a, b) => a.at - b.at).slice(0, 3).map((x) => x.t);
    // One choice for each battle won: the treasures are chosen from what it began with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won.leg]);
  if (ask === 'asking') {
    return <DuoQuestion duo={duo} game="rumble" activity="mend" title="Mend your champion!" note={`A right answer gives ${RUN_MEND} hearts back.`} reward={`${RUN_MEND} hearts back!`} onDone={(r) => { if (r?.correct && run) { cue('heal'); onKeep({ ...run, hearts: Math.min(run.most, run.hearts + RUN_MEND) }); } setAsk('done'); }} />;
  }
  if (!e.won || !run) {
    return (
      <section className="rmb-panel" role="dialog" aria-labelledby="rmb-end">
        <span className="rmb-panel__big" aria-hidden="true">🏞️</span>
        <h2 id="rmb-end">The run is over.</h2>
        <p>{won.leg ? `You beat ${won.leg} in a row!` : 'The first one got you.'} {won.best && won.leg > 0 && <b>That’s your best ever!</b>}</p>
        <div className="rmb-row"><button type="button" className="rmb-btn" onClick={onLeave}>Trail</button><button type="button" className="rmb-btn rmb-btn--main" onClick={onAgain}>New run</button></div>
      </section>
    );
  }
  const mend = Math.min(RUN_MEND, run.most - run.hearts);
  const offer = ask === 'offer' && mend > 0;
  const take = (id: string) => {
    setPicked(id);
    cue('star');
    const berry = id === 'berry' ? 3 : 0;
    onKeep({ ...run, treasures: { ...run.treasures, [id]: (run.treasures[id] ?? 0) + 1 }, most: run.most + berry, hearts: run.hearts + berry });
  };
  return (
    <section className="rmb-panel rmb-panel--wide" role="dialog" aria-labelledby="rmb-end">
      <h2 id="rmb-end">{won.leg} in a row!{won.best && <> <small>Your best ever!</small></>}</h2>
      <p>❤️ {run.hearts} of {run.most} hearts, after a rest.</p>
      {offer && <button type="button" className="double-offer" onClick={() => setAsk('asking')}><span aria-hidden="true">🍯</span> Get {mend} {mend === 1 ? 'heart' : 'hearts'} back!</button>}
      {three.length > 0 && <p><b>{picked ? 'Good pick!' : 'Pick a treasure:'}</b></p>}
      <div className="rmb-treasures">
        {three.map((t) => (
          <button key={t.id} type="button" className="rmb-treasure" aria-pressed={picked === t.id} disabled={picked !== null} onClick={() => take(t.id)}>
            <span aria-hidden="true">{t.emoji}</span><b>{t.name}</b><small>{t.words}</small>
          </button>
        ))}
      </div>
      <div className="rmb-row">
        <button type="button" className="rmb-btn" onClick={onLeave}>Rest here</button>
        <button type="button" className={`rmb-btn${offer ? ' rmb-btn--small' : ' rmb-btn--main'}`} disabled={!picked && three.length > 0} onClick={() => onGo(run)}>Battle {run.leg} ▶</button>
      </div>
    </section>
  );
}

function Guide({ cards, onDone }: { cards: typeof GUIDE; onDone: () => void }) {
  const [n, setN] = useState(0);
  const card = cards[n];
  const last = n === cards.length - 1;
  return (
    <div className="rmb-cover">
      <section className="rmb-panel" role="dialog" aria-modal="true" aria-labelledby="rmb-guide">
        <span className="rmb-panel__big" aria-hidden="true">{card.emoji}</span>
        <h2 id="rmb-guide">{card.title}</h2>
        <p>{card.say}</p>
        {cards.length > 1 && <p className="rmb-dots" aria-hidden="true">{cards.map((g, i) => <i key={g.title} className={i === n ? 'on' : undefined} />)}</p>}
        <div className="rmb-row">
          <button type="button" className="rmb-say" onClick={() => speak(card.say, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          {!last && <button type="button" className="rmb-btn" onClick={onDone}>Skip</button>}
          <button type="button" className="rmb-btn rmb-btn--main" autoFocus key={n} onClick={() => (last ? onDone() : setN(n + 1))}>{last ? GUIDE_DONE : 'Next'}</button>
        </div>
      </section>
    </div>
  );
}
