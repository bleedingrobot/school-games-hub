/**
 * Mega Mech: a giant robot does whatever your sentence says. Lay out who, did what, where, when and how cards in any order
 * that makes a proper sentence, and join two parts for a bigger hit. A try-out for teachers: it is kept on this device only.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { MuteButton } from '../../components/MuteButton';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { playSound, type GameSound } from '../../games/sounds';
import { useKeepAwake } from '../../lib/keepAwake';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { BLASTS, canStart, goodAnswers, OFFERS, WHY, writeBlast, type Answer, type Mark } from './blasts';
import { cardById, check, commaAfter, KIND_NAME, textsOf, written, type Card, type Kind } from './cards';
import {
  CITIES, cityOf, fireBlast, goOn, hintFor, hitOf, MAX_HP, monsterOf, MONSTERS, newGame, play, powerOf, readGame, retry, saveGame, swap, takeCard, WEAK_NAME, type Game, type Turn,
} from './engine';
import { artFor, Picture } from './Pictures';
import './megaMech.css';

type Sound = (name: GameSound) => void;
const ORDER: Kind[] = ['who', 'did', 'where', 'when', 'how', 'join'];

export function MegaMech() {
  useKeepAwake();
  const me = useAuth().profile?.id ?? '';
  const { soundOn } = useSound();
  const sound = useCallback<Sound>((name) => { if (soundOn) playSound(name); }, [soundOn]);
  const [saved, setSaved] = useState(() => readGame(me));
  const [game, setGame] = useState<Game | null>(null);
  useEffect(() => () => stopSpeaking(), []);
  const keep = useCallback((next: Game) => {
    setGame(next);
    setSaved(next);
    saveGame(me, next);
  }, [me]);
  const leave = () => {
    stopSpeaking();
    setGame(null);
  };
  const start = () => { sound('siren'); keep(newGame(Math.floor(Math.random() * 2 ** 31))); };

  if (!game) return <Shell city={0}><Home saved={saved} onNew={start} onCarryOn={() => saved && setGame(saved)} /></Shell>;
  return (
    <Shell city={cityOf(game.battle)} battle={game.battle} onHome={leave}>
      {game.phase === 'turn' && <Fight key={game.battle} game={game} sound={sound} soundOn={soundOn} onChange={keep} />}
      {game.phase === 'blast' && <MegaBlast key={game.turns} game={game} sound={sound} onDone={keep} />}
      {game.phase === 'card' && <NewCard game={game} onTake={(id) => { sound('chest'); keep(takeCard(game, id)); }} />}
      {game.phase === 'won' && <End game={game} won onMain={() => { sound('siren'); keep(goOn(game)); }} onHome={leave} />}
      {game.phase === 'lost' && <End game={game} onMain={() => { sound('siren'); keep(retry(game)); }} onHome={leave} />}
    </Shell>
  );
}

function Shell({ city, battle, onHome, children }: { city: number; battle?: number; onHome?: () => void; children: ReactNode }) {
  const scene = artFor(`city-${city}`);
  return (
    <div className={`mm mm--${city}`} style={scene ? ({ '--mm-scene': `url(${scene})` } as CSSProperties) : undefined}>
      <header className="mm-top">
        {onHome ? (
          <button type="button" className="mm-chip" onClick={onHome}><span aria-hidden="true">←</span> <span className="mm-chip__label">Base</span></button>
        ) : (
          <Link className="mm-chip" to="/literacy"><span aria-hidden="true">⌂</span> Hub</Link>
        )}
        {battle !== undefined && <p className="mm-where">{CITIES[city]}<span className="mm-where__more">, monster {battle + 1}{battle < MONSTERS.length ? ` of ${MONSTERS.length}` : ''}</span></p>}
        <span className="mm-top__right"><PhoneFullScreenButton className="mm-chip" /><MuteButton /></span>
      </header>
      {children}
    </div>
  );
}

function Home({ saved, onNew, onCarryOn }: { saved: Game | null; onNew: () => void; onCarryOn: () => void }) {
  const stats = saved?.stats;
  return (
    <main className="mm-middle">
      <h1 className="mm-title">Mega Mech</h1>
      <Picture id="mech" className="mm-home__pic" />
      <p className="mm-line">Your giant robot does whatever your sentence says. Build strong sentences to save three cities!</p>
      {saved && <button type="button" className="mm-btn mm-btn--gold mm-btn--big" onClick={onCarryOn}>Carry on: {saved.phase === 'won' ? 'you won!' : monsterOf(saved).name}</button>}
      <button type="button" className={`mm-btn${saved ? '' : ' mm-btn--gold mm-btn--big'}`} onClick={onNew}>{saved ? 'Start again from the beginning' : 'Launch the mech!'}</button>
      {stats && stats.bestHit > 0 && <p className="mm-line">Best hit, {stats.bestHit}: “{sentence(stats.best.split('|'))}”</p>}
      <p className="mm-small">Only kept on this device.</p>
    </main>
  );
}
const sentence = (ids: string[]) => {
  const cards = ids.map(cardById);
  const done = check(cards);
  return done.ok ? written(cards, done.shape) : '';
};

function Bar({ now, max, label, kind }: { now: number; max: number; label: string; kind: 'foe' | 'mech' }) {
  return (
    <div className={`mm-bar mm-bar--${kind}`} role="img" aria-label={`${label}: ${now} of ${max}`}>
      <span className="mm-bar__fill" style={{ width: `${(now / max) * 100}%` }} />
      <span className="mm-bar__text">{now} / {max}</span>
    </div>
  );
}

function Fight({ game, sound, soundOn, onChange }: { game: Game; sound: Sound; soundOn: boolean; onChange: (g: Game) => void }) {
  const [laid, setLaid] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [bad, setBad] = useState(-1);
  /** The turn being acted out: the sentence first, then the monster's go. */
  const [act, setAct] = useState<{ turn: Turn; text: string; step: 1 | 2 } | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const monster = monsterOf(game);
  const cards = laid.map(cardById);
  const texts = textsOf(cards);
  const done = check(cards);
  const power = done.ok ? powerOf(game, cards, done.shape) : null;
  const after = act?.turn.game;
  const foeHp = act ? Math.max(0, game.foeHp - act.turn.hit) : game.foeHp;
  const hp = act?.step === 2 && after ? game.hp - act.turn.hurt : game.hp;

  const run = (turn: Turn, text: string) => {
    setNote('');
    setBad(-1);
    setAct({ turn, text, step: text ? 1 : 2 });
    const read = Math.max(1700, text.length * 42);
    if (text) {
      sound(turn.hit >= 60 ? 'boom' : 'capture');
      if (soundOn) speak(text);
      timers.current.push(window.setTimeout(() => {
        setAct({ turn, text, step: 2 });
        if (turn.hurt) sound('knock');
      }, read));
    } else if (turn.hurt) sound('knock');
    timers.current.push(window.setTimeout(() => {
      setLaid([]);
      setAct(null);
      const { phase } = turn.game;
      if (phase === 'card' || phase === 'won') sound('win');
      if (phase === 'lost') sound('end');
      onChange(turn.game);
    }, (text ? read : 0) + 900));
  };
  const fire = () => {
    if (act) return;
    if (!done.ok) {
      sound('end');
      setNote(done.problem.say);
      setBad(done.problem.at);
      return;
    }
    run(play(game, laid), written(cards, done.shape));
  };
  const tap = (id: string) => {
    if (act) return;
    sound('tap');
    setNote('');
    setBad(-1);
    setLaid(laid.includes(id) ? laid.filter((x) => x !== id) : [...laid, id]);
  };

  return (
    <main className="mm-fight">
      <section className="mm-arena" aria-label="The fight">
        <div className="mm-side">
          <p className="mm-name">Your mech</p>
          <Bar now={hp} max={MAX_HP} label="Your mech’s power" kind="mech" />
          <span className={`mm-pic${act?.step === 1 && act.text ? ' mm-lunge' : ''}${act?.step === 2 && act.turn.hurt ? ' mm-shake' : ''}`}><Picture id="mech" /></span>
          {act?.step === 2 && act.turn.hurt > 0 && <span className="mm-pop mm-pop--hurt" aria-hidden="true">-{act.turn.hurt}</span>}
        </div>
        <div className="mm-side">
          <h1 className="mm-name">{monster.name}{monster.boss && <span className="mm-boss">Boss</span>}</h1>
          <Bar now={foeHp} max={game.foeMax} label={monster.name} kind="foe" />
          <span className={`mm-pic mm-pic--foe${act?.step === 1 && act.text ? ' mm-shake' : ''}${foeHp <= 0 ? ' mm-gone' : ''}${act?.step === 2 && act.turn.hurt ? ' mm-lunge-back' : ''}`}><Picture id={monster.id} /></span>
          {act?.step === 1 && act.turn.hit > 0 && <span className="mm-pop" aria-hidden="true">{act.turn.hit}</span>}
        </div>
      </section>
      <section className="mm-play" aria-label="Your sentence">
        <p className="mm-tip">Weak to <strong>{WEAK_NAME[monster.weak]}</strong>. Hits back for {hitOf(game)}.</p>
        <div className={`mm-strip${done.ok ? ' mm-strip--ok' : ''}`}>
          {act?.text ? (
            <p className="mm-said">{act.text}</p>
          ) : laid.length === 0 ? (
            <p className="mm-empty">Tap cards to build your sentence</p>
          ) : (
            cards.map((c, i) => (
              <button key={c.id} type="button" className={`mm-word mm-word--${c.kind}${i === bad ? ' mm-word--bad' : ''}`} onClick={() => tap(c.id)} aria-label={`${texts[i]}. Tap to take it out.`}>
                {i === 0 ? texts[0][0].toUpperCase() + texts[0].slice(1) : texts[i]}{done.ok && commaAfter(cards, done.shape, i) ? ',' : ''}{done.ok && i === cards.length - 1 ? '.' : ''}
              </button>
            ))
          )}
          {laid.length > 0 && !act && <button type="button" className="mm-btn mm-delete" onClick={() => tap(laid[laid.length - 1])}><span aria-hidden="true">⌫</span> Delete</button>}
        </div>
        <p className="mm-note" role="status">
          {act?.text ? act.turn.boosts.map((b) => <span key={b} className="mm-boost">{b}!</span>) : note || (power && <><strong>{power.total}</strong> power{power.boosts.map((b) => <span key={b} className="mm-boost">{b}</span>)}</>)}
        </p>
        <div className="mm-hand">
          {ORDER.map((kind) => {
            const mine = game.hand.map(cardById).filter((c) => c.kind === kind);
            return mine.length > 0 && (
              <div key={kind} className="mm-group" role="group" aria-label={KIND_NAME[kind]}>
                <span className={`mm-kind mm-kind--${kind}`}>{KIND_NAME[kind]}</span>
                {mine.map((c) => <HandCard key={c.id} card={c} on={laid.includes(c.id)} disabled={act !== null} onTap={() => tap(c.id)} />)}
              </div>
            );
          })}
        </div>
        <div className="mm-buttons">
          <button type="button" className="mm-btn" disabled={act !== null} onClick={() => { sound('swap'); setLaid([]); run(swap(game), ''); }}><span aria-hidden="true">🔀</span> New cards <small>{game.swaps ? `${game.swaps} free` : 'costs a turn'}</small></button>
          <button type="button" className="mm-btn" disabled={act !== null} onClick={() => { setLaid(hintFor(game)); setBad(-1); setNote('That’s a start. Can you make it stronger?'); }}><span aria-hidden="true">💡</span> Help</button>
          <button type="button" className="mm-btn mm-btn--fire" disabled={act !== null || laid.length === 0} onClick={fire}>FIRE!</button>
        </div>
      </section>
    </main>
  );
}

function HandCard({ card, on, disabled, onTap }: { card: Card; on: boolean; disabled: boolean; onTap: () => void }) {
  return (
    <button type="button" className={`mm-card mm-word--${card.kind}`} aria-pressed={on} disabled={disabled} onClick={onTap}>
      {card.text} <small aria-label={`${card.power} power`}>{card.power}</small>
    </button>
  );
}

/** Two short sentences and four joining words: put them together in any order that makes sense. */
function MegaBlast({ game, sound, onDone }: { game: Game; sound: Sound; onDone: (g: Game) => void }) {
  const blast = BLASTS[game.blast ?? 0];
  const [word, setWord] = useState('');
  const [answer, setAnswer] = useState<Omit<Answer, 'word'>>({ place: 'middle', first: 'a' });
  const [result, setResult] = useState<{ game: Game; mark: Mark; hit: number; text: string } | null>(null);
  const full: Answer = { word, ...answer };
  const place = answer.place === 'front' && canStart(word) ? 'front' : 'middle';
  const [one, two] = answer.first === 'a' ? [blast.a, blast.b] : [blast.b, blast.a];
  const fire = () => {
    const given: Answer = { ...full, place };
    const done = fireBlast(game, given);
    sound(done.mark === 'no' ? 'end' : 'ultra');
    setResult({ ...done, text: writeBlast(blast, given) });
    if (done.mark !== 'no') speak(writeBlast(blast, given));
  };
  const joiner = <span className={`mm-joiner${word ? '' : ' mm-joiner--empty'}`}>{word || '?'}</span>;
  return (
    <main className="mm-middle">
      <div className="mm-panel">
        <h1>{result ? (result.mark === 'no' ? 'Fizzle!' : `MEGA BLAST! ${result.hit}`) : 'Mega Blast is ready!'}</h1>
        {result ? (
          <>
            {result.mark === 'no' ? (
              <>
                <p>{WHY[blast.link]}</p>
                <p className="mm-said">{writeBlast(blast, goodAnswers(blast)[0])}</p>
                <p>You’ll see this one again.</p>
              </>
            ) : (
              <>
                <p className="mm-said">{result.text}</p>
                {result.mark === 'fine' && <p>That works. This way round is even clearer: {writeBlast(blast, goodAnswers(blast)[0])}</p>}
              </>
            )}
            <Go onClick={() => { stopSpeaking(); if (result.game.phase !== 'turn') sound('win'); onDone(result.game); }}>Go on</Go>
          </>
        ) : (
          <>
            <p>Join these two into one sentence that makes sense.</p>
            <div className="mm-blast">
              {place === 'front' && joiner}
              <span className="mm-part">{one}</span>
              {place === 'middle' && joiner}
              <span className="mm-part">{two}</span>
            </div>
            <div className="mm-row" role="group" aria-label="Joining words">
              {OFFERS[blast.link].map((w) => <button key={w} type="button" className="mm-card mm-word--join" aria-pressed={word === w} onClick={() => { sound('tap'); setWord(w); }}>{w}</button>)}
            </div>
            <div className="mm-row">
              <button type="button" className="mm-btn" onClick={() => { sound('swap'); setAnswer({ ...answer, first: answer.first === 'a' ? 'b' : 'a' }); }}><span aria-hidden="true">⇄</span> Swap the parts</button>
              <button type="button" className="mm-btn" disabled={!canStart(word)} onClick={() => { sound('swap'); setAnswer({ ...answer, place: place === 'front' ? 'middle' : 'front' }); }}>{place === 'front' ? 'Joining word in the middle' : 'Joining word at the start'}</button>
            </div>
            <button type="button" className="mm-btn mm-btn--fire mm-btn--big" disabled={!word} onClick={fire}>BLAST!</button>
          </>
        )}
      </div>
    </main>
  );
}

/** The button that moves on takes the focus, so Enter works. */
function Go({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <button type="button" ref={ref} className="mm-btn mm-btn--gold mm-btn--big" onClick={onClick}>{children}</button>;
}

function NewCard({ game, onTake }: { game: Game; onTake: (id: string | null) => void }) {
  return (
    <main className="mm-middle">
      <h1 className="mm-title">{monsterOf(game).name} is gone!</h1>
      <p className="mm-line">Pick a new card to keep.</p>
      <div className="mm-offers">
        {game.offers.map((id) => {
          const card = cardById(id);
          return (
            <button key={id} type="button" className={`mm-offer mm-word--${card.kind}`} onClick={() => onTake(id)}>
              <span className={`mm-kind mm-kind--${card.kind}`}>{KIND_NAME[card.kind]}</span>
              <strong>{card.text}</strong>
              <span>{card.power} power</span>
            </button>
          );
        })}
      </div>
      {game.offers.length === 0 && <button type="button" className="mm-btn mm-btn--gold mm-btn--big" onClick={() => onTake(null)}>You have every card. Go on!</button>}
      <p className="mm-line">Next: {monsterOf({ ...game, battle: game.battle + 1 }).name}. {monsterOf({ ...game, battle: game.battle + 1 }).line}</p>
    </main>
  );
}

function End({ game, won = false, onMain, onHome }: { game: Game; won?: boolean; onMain: () => void; onHome: () => void }) {
  const { stats } = game;
  return (
    <main className="mm-middle">
      <div className="mm-panel">
        <h1>{won ? 'You saved the galaxy!' : `${monsterOf(game).name} knocked you over`}</h1>
        <Picture id={won ? 'mech' : monsterOf(game).id} className="mm-panel__pic" />
        {!won && <p>Your mech is fixed and you keep every card. {stats.shapes.length < 6 ? 'Try adding where, when and how, or joining two parts.' : 'Look for its weak spot!'}</p>}
        <p><strong>{stats.sentences}</strong> sentences, <strong>{stats.shapes.length}</strong> different shapes, <strong>{stats.blasts}</strong> Mega Blasts.</p>
        {stats.best && <p>Best hit, {stats.bestHit}: “{sentence(stats.best.split('|'))}”</p>}
        <button type="button" className="mm-btn mm-btn--gold mm-btn--big" onClick={onMain}>{won ? 'Bigger monsters!' : 'Try again'}</button>
        <button type="button" className="mm-btn" onClick={onHome}>Back to base</button>
      </div>
    </main>
  );
}
