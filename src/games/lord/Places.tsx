import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ARMOURS, CLASSES, EXP_TO_CHALLENGE, LOOKS, MAX_LEVEL, WEAPONS, expNeeded, masterFor,
} from '../../../shared/lord/data';
import {
  buyGear, canChallengeMaster, canFaceDragon, healCost, healPrice, heroAttack, heroDefence, kindnessDiscount, shopPrice,
} from '../../../shared/lord/engine';
import { INTEREST_EVERY, NUMBER_GUESS_TRIES, interestDue } from '../../../shared/lord/maths';
import { QuestionModal } from '../../maths/QuestionModal';
import { endOf, factOr } from '../../maths/shownQuestion';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import type { LordAction, LordReply, LordState, Stats } from '../../../shared/lord/server';
import type { Hero, HeroClass } from '../../../shared/lord/types';
import type { Asked, AskOptions } from './useAsk';
import { ArmourSprite, HeroSprite, Icon, MonsterSprite, WeaponSprite } from './Sprite';
import { ICON_TILES } from './tileMap';
import { BARD_SONGS, dayHash } from './text';
import { Portrait } from './Stage';
import { Bar, BigStage } from './Fight';
import { Purse } from './Purse';
import { shortcutsOn } from './shortcuts';
import { CenturyLock } from '../../century/unlocks';
import { RUNG_KNIGHT, rungKnightWorn, setRungKnightWorn, useRungKnightOpen } from './rungKnight';
import { lookThumb, type PersonId, type SceneId } from './art';
import type { MomentId } from '../../../shared/lord/maths';

export type Ask = (moment: MomentId, options: AskOptions) => Promise<Asked>;
export type Reply = Extract<LordReply, { ok: true }>;

export interface PlaceProps {
  state: LordState;
  hero: Hero;
  /** Sends one request to the server and waits. Null if it was turned down or could not be sent (the pupil has been told). */
  act: (action: LordAction) => Promise<Reply | null>;
  ask: Ask;
  say: (note: string) => void;
  /** The last thing `say` said (or why the server said no), shown at the top of the place so the pupil sees it there. */
  note?: string;
  back: () => void;
  /** A request is on its way: buttons wait. */
  busy: boolean;
}

/**
 * One place in the village, on its big painting like the fights, the arena and the bank (James, 18 Nov 2026: every
 * screen as big and immersive as it can be). The painting fills the screen; the person who works there stands in it;
 * the name and the purse sit along the top; what you can read sits on a parchment card on the painting; and the
 * buttons sit in a row along the bottom. `figure` stands someone else on the painting (a master, your hero), on the
 * side the person would stand. `more` is the end of a long title, left off on phones.
 */
export function Place({ title, more, children, back, tile, scene = 'village', person, note, bar, figure, className = '', cardClass = '' }: {
  title: string; more?: string; children?: ReactNode; back: () => void; tile?: keyof typeof ICON_TILES; scene?: SceneId; person?: PersonId; note?: string;
  bar?: ReactNode; figure?: ReactNode; className?: string; cardClass?: string;
}) {
  return (
    <BigStage scene={scene} label={title + (more ?? '')} className={`lord-bigplace${person || figure ? ' has-figure' : ''} ${className}`}>
      <div className="lord-big__top">
        <h2 className="lord-big__heading">
          {tile && <Icon name={tile} scale={2} />} <span>{title}{more && <span className="lord-sign__long">{more}</span>}</span>
        </h2>
        <Purse />
      </div>
      {person && <Portrait who={person} />}
      {figure && <div className="lord-bigplace__figure">{figure}</div>}
      <div className="lord-bigplace__middle">
        {children && <div className={`lord-panel lord-bigplace__card ${cardClass}`}>{children}</div>}
        {note && <p className="lord-big__note" role="status" key={note}>{note}</p>}
      </div>
      <div className="lord-big__bar">
        {bar}
        <button type="button" className="lord-btn lord-btn--glass lord-btn--big" autoFocus={!bar} onClick={back}><kbd>Esc</kbd> Back to the village</button>
      </div>
    </BigStage>
  );
}

// ---------------------------------------------------------------- the shop

export function Shop({ hero, act, ask, say, note, back, busy }: PlaceProps) {
  const [slot, setSlot] = useState<'weapon' | 'armour'>('weapon');
  const table = slot === 'weapon' ? WEAPONS : ARMOURS;
  const Sprite_ = slot === 'weapon' ? WeaponSprite : ArmourSprite;
  const stat = slot === 'weapon' ? 'strength' : 'defence';

  async function buy(index: number) {
    const check = buyGear(hero, slot, index);
    if (!check.ok) return say(check.reason);
    const asked = await ask('shop', {
      title: 'The shopkeeper’s question',
      note: `Answer right for 10% off the ${table[index].name}.`,
      closeLabel: 'No thanks, pay full price',
    });
    const reply = await act({ action: 'shop-buy', slot, index, proof: asked?.proof ?? null });
    if (!reply) return;
    const r = reply.result as { item: string; paid: number; refund: number; saved: number };
    say(`You bought the ${r.item} for ${r.paid} gold${r.refund ? ` (and sold your old one for ${r.refund})` : ''}${r.saved > 0 ? `. You saved ${r.saved} gold!` : '.'}`);
  }

  return (
    <Place
      title="The Blacksmith" more=" and Armourer" tile="sword" scene="shop" person="shop" note={note} back={back} cardClass="lord-bigplace__card--list"
      bar={(['weapon', 'armour'] as const).map((s) => (
        <button key={s} type="button" aria-pressed={slot === s} autoFocus={s === 'weapon'} className={`lord-btn lord-btn--big ${slot === s ? 'lord-btn--hot' : 'lord-btn--glass'}`} onClick={() => setSlot(s)}>
          {s === 'weapon' ? '⚔️ Weapons' : '🛡️ Armour'}
        </button>
      ))}
    >
      <p className="lord-lead">
        Your old gear sells back for half price. The best gear needs enough base {stat}: you get that by beating your masters.
        {kindnessDiscount(hero) > 0 && ` Your kindness gives ${Math.round(kindnessDiscount(hero) * 100)}% off.`}
      </p>
      <ul className="lord-shop" key={slot}>
        {table.map((item, i) => {
          if (i === 0) return null;
          const owned = hero[slot] === i;
          const worse = hero[slot] > i;
          const locked = (slot === 'weapon' ? hero.strength : hero.defence) < item.need;
          return (
            <li key={item.name} className={owned ? 'is-owned' : locked ? 'is-locked' : ''}>
              <Sprite_ index={i} />
              <span className="lord-shop__name">{item.name}</span>
              <span>+{item.power} {slot === 'weapon' ? 'strength' : 'defence'}</span>
              <span><Icon name="gold" scale={1} /> {shopPrice(hero, item.cost)}</span>
              {owned ? (
                <strong>You have this</strong>
              ) : worse ? (
                <span className="lord-soft">Worse than yours</span>
              ) : locked ? (
                <span className="lord-soft">Needs {item.need} {stat}</span>
              ) : (
                <button type="button" className="lord-btn" disabled={busy} onClick={() => void buy(i)}>
                  Buy
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Place>
  );
}

// ---------------------------------------------------------------- the healer

export function Healer({ hero, act, ask, say, note, back, busy }: PlaceProps) {
  const missing = hero.maxHp - hero.hp;
  const price = healPrice(hero.level);
  // The last heal, for the green burst and the number that floats up over the health bar.
  const [healed, setHealed] = useState<{ key: number; hp: number } | null>(null);
  useEffect(() => {
    if (!healed) return;
    const t = window.setTimeout(() => setHealed(null), 1600);
    return () => window.clearTimeout(t);
  }, [healed]);

  async function pay(hp: number) {
    const amount = Math.min(hp, missing);
    if (amount <= 0) return say('You are already in perfect health.');
    if (healCost(hero, 1) > hero.gold) return say('You cannot afford even one point of healing.');
    const asked = await ask('healer', {
      title: 'The healer’s bill',
      note: `${amount} health at ${price} gold each. Answer right for 10% off.`,
      closeLabel: 'No thanks, pay full price',
    });
    const reply = await act({ action: 'heal', hp: amount, proof: asked?.proof ?? null });
    if (!reply) return;
    const r = reply.result as { healed: number; paid: number; discount: number };
    say(`The healer mends ${r.healed} health for ${r.paid} gold${r.discount ? ` (10% off!)` : ''}.`);
    if (r.healed > 0) setHealed({ key: Date.now(), hp: r.healed });
  }

  // Enter or H = heal everything (Enter on a focused button still just presses that button).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || busy || missing <= 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input,select,textarea') || document.querySelector('.question')) return;
      const k = e.key.toLowerCase();
      if ((k === 'enter' && !target?.closest('button')) || (k === 'h' && shortcutsOn())) {
        e.preventDefault();
        void pay(missing);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <Place
      title="The Healer’s Hut" tile="heart" scene="healer" person="healer" note={note} back={back} className={`lord-healer${healed ? ' is-healing' : ''}`}
      bar={<>
        <button type="button" className="lord-btn lord-btn--hot lord-btn--big" autoFocus disabled={missing <= 0 || busy} onClick={() => void pay(missing)}>
          <kbd>H</kbd> Heal everything <small>{missing > 0 ? `${healCost(hero, missing)} gold` : 'you are well'}</small>
        </button>
        {missing > 10 && [10, 25].filter((n) => n < missing).map((n) => (
          <button key={n} type="button" className="lord-btn lord-btn--glass lord-btn--big" disabled={missing <= 0 || busy} onClick={() => void pay(n)}>
            Heal {Math.min(n, missing) || n} <small>{healCost(hero, Math.min(n, Math.max(missing, 1)))} gold</small>
          </button>
        ))}
      </>}
    >
      <div className="lord-healer__health">
        <Bar value={hero.hp} max={hero.maxHp} label="Your health" side="me" />
        {healed && <span className="lord-float lord-float--heal" key={healed.key}>+{healed.hp}</span>}
      </div>
      <p className="lord-lead">
        {missing > 0 ? <>Every point costs <strong>{price}</strong> gold.</> : <>You are in perfect health!</>} All your health comes back free tomorrow.
      </p>
      {hero.gold < healCost(hero, missing) && missing > 0 && <p className="lord-soft">You do not have enough for everything. The healer will heal as much as you can pay for.</p>}
      {healed && <span className="lord-healer__sparkles" key={`s${healed.key}`} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ '--i': i } as CSSProperties} />)}</span>}
    </Place>
  );
}

// ---------------------------------------------------------------- the bank

/** How many coins fly across when gold moves, and how long the flight lasts (ms). */
const FLIGHT_COINS = 12;
const FLIGHT_MS = 1400;

/**
 * The bank, on its big painting like the arena and the news (James, 18 Nov 2026: every screen as big and immersive as
 * it can be). Mr Penny stands at his counter; what you carry and what is in the vault sit on the painting as two big
 * glowing piles, and when gold moves the coins fly from one to the other. The buttons sit in a row along the bottom.
 */
export function Bank({ hero, state, act, say, note, back, busy }: PlaceProps) {
  const due = interestDue(hero.bank);
  const showInterest = hero.level >= 4;
  const canAskInterest = showInterest && hero.bank >= INTEREST_EVERY && !state.interestDone;
  // The banker's question, while it is on screen: one from the pupil's maths ladder or focus, made and marked by the server.
  const [question, setQuestion] = useState<{ id: number; shown: PublicQuestion } | null>(null);
  const outcome = useRef<{ interest: number; right: boolean; answer: number; bank: number } | null>(null);
  // Coins in flight: which way, and a key so a second press starts a fresh flight.
  const [flight, setFlight] = useState<{ key: number; to: 'vault' | 'pocket' } | null>(null);
  useEffect(() => {
    if (!flight) return;
    const t = window.setTimeout(() => setFlight(null), FLIGHT_MS + 400);
    return () => window.clearTimeout(t);
  }, [flight]);

  async function move(op: 'deposit' | 'withdraw', amount: number) {
    const reply = await act({ action: 'bank', op, amount });
    if (!reply) return;
    const moved = (reply.result as { moved: number }).moved;
    say(op === 'deposit' ? `You put ${moved} gold in the vault. It is safe there!` : `You take ${moved} gold out of the vault.`);
    if (moved > 0) setFlight({ key: Date.now(), to: op === 'deposit' ? 'vault' : 'pocket' });
  }

  async function interest() {
    if (!canAskInterest) return;
    const reply = await act({ action: 'bank', op: 'interest-ask' });
    const shown = (reply?.result as { question?: PublicQuestion } | undefined)?.question;
    if (shown) setQuestion({ id: Date.now(), shown });
  }

  function answered() {
    setQuestion(null);
    const r = outcome.current;
    outcome.current = null;
    if (!r) return;
    if (r.right) {
      say(`The banker adds ${r.interest} gold of interest. You now have ${r.bank + r.interest} gold saved. Well done!`);
      setFlight({ key: Date.now(), to: 'vault' });
    } else say(`Not quite, so the banker adds nothing today. Try again tomorrow!`);
  }

  const interestHelp = state.interestDone ? 'done for today'
    : hero.bank < INTEREST_EVERY ? `save ${INTEREST_EVERY} gold first`
    : `answer a question for +${due} gold`;

  return (
    <BigStage scene="bank" label="The Bank" className={`lord-bank${flight ? ` is-to-${flight.to}` : ''}`}>
      <div className="lord-big__top"><h2 className="lord-big__heading">The Bank</h2><Purse /></div>
      <Portrait who="bank" />
      <div className="lord-bank__middle">
        <p className="lord-bank__lead">Gold in the vault is safe. Lose a fight and you only lose the gold you carry.</p>
        <div className="lord-bank__piles">
          <div className="lord-bank__pile lord-bank__pile--pocket" key={`p${flight?.to === 'pocket' ? flight.key : ''}`}>
            <span className="lord-bank__label">You carry</span>
            <span className="lord-bank__num"><span aria-hidden="true" className="lord-bank__coin" />{hero.gold}</span>
          </div>
          <div className="lord-bank__lane" aria-hidden="true">
            <span className="lord-bank__arrow">{flight?.to === 'pocket' ? '◀' : '▶'}</span>
            {flight && (
              <span className="lord-bank__flight" key={flight.key}>
                {Array.from({ length: FLIGHT_COINS }, (_, i) => <span key={i} style={{ '--i': i } as CSSProperties} />)}
              </span>
            )}
          </div>
          <div className="lord-bank__pile lord-bank__pile--vault" key={`v${flight?.to === 'vault' ? flight.key : ''}`}>
            <span className="lord-bank__label">In the vault</span>
            <span className="lord-bank__num"><span aria-hidden="true" className="lord-bank__coin" />{hero.bank}</span>
          </div>
        </div>
        {showInterest && (
          <p className="lord-bank__interest">
            Once a day Mr Penny pays <strong>1 gold for every {INTEREST_EVERY}</strong> you save (5%), if you answer his maths question.
          </p>
        )}
        {note && <p className="lord-big__note" role="status" key={note}>{note}</p>}
      </div>
      <div className="lord-big__bar">
        <button type="button" className="lord-btn lord-btn--hot lord-btn--big" autoFocus disabled={hero.gold <= 0 || busy} onClick={() => void move('deposit', hero.gold)}>Deposit all<small>put it all in the vault</small></button>
        <button type="button" className="lord-btn lord-btn--glass lord-btn--big" disabled={hero.gold <= 1 || busy} onClick={() => void move('deposit', Math.floor(hero.gold / 2))}>Deposit half</button>
        <button type="button" className="lord-btn lord-btn--glass lord-btn--big" disabled={hero.bank <= 1 || busy} onClick={() => void move('withdraw', Math.floor(hero.bank / 2))}>Take out half</button>
        <button type="button" className="lord-btn lord-btn--glass lord-btn--big" disabled={hero.bank <= 0 || busy} onClick={() => void move('withdraw', hero.bank)}>Take out all</button>
        {showInterest && (
          <button type="button" className={`lord-btn lord-btn--big ${canAskInterest ? 'lord-btn--gold' : 'lord-btn--glass'}`} disabled={!canAskInterest || busy} onClick={interest}>
            Ask for interest<small>{interestHelp}</small>
          </button>
        )}
        <button type="button" className="lord-btn lord-btn--glass lord-btn--big" onClick={back}><kbd>Esc</kbd> Back to the village</button>
      </div>
      {question && (
        <QuestionModal
          key={question.id}
          question={{ ...question.shown, id: question.id }}
          title="The banker’s question"
          note={`Get it right and the banker adds your interest: ${due} gold.`}
          spot="bank"
          closeLabel="Not today"
          onClose={() => setQuestion(null)}
          onSubmit={async (given, ms) => {
            const bank = hero.bank;
            const reply = await act({ action: 'bank', op: 'interest', answer: given, ms });
            const r = reply?.result as { interest: number; right: boolean; answer: number } | undefined;
            if (!r) return { correct: false, boxBefore: 0, boxAfter: 0, fact: '' };
            outcome.current = { ...r, bank };
            const fact = factOr(question.shown, r.answer, question.shown.parts.join(' ').replace('?', String(r.answer)));
            return { ...endOf(r), correct: r.right, boxBefore: 0, boxAfter: 0, fact, answer: r.answer, reward: r.right ? `+${r.interest} gold` : undefined };
          }}
          onDone={answered}
        />
      )}
    </BigStage>
  );
}

// ---------------------------------------------------------------- the inn

export function Inn({ state, act, ask, say, note, back, busy, today }: PlaceProps & { today: string }) {
  const song = BARD_SONGS[dayHash(today) % BARD_SONGS.length];
  const [typed, setTyped] = useState('');
  const [guessNote, setGuessNote] = useState('');
  const guess = state.guess;
  const tries = guess?.tries ?? [];
  const playing = !!guess && !guess.done;

  async function riddle() {
    const asked = await ask('riddle', { title: 'The riddle of the day', note: 'A right answer earns gold.', closeLabel: 'Not today' });
    if (!asked) return;
    const reply = await act({ action: 'inn', game: 'riddle', proof: asked.proof });
    if (!reply) return;
    const r = reply.result as { gold: number; right: boolean };
    say(r.right ? `Right! The innkeeper hands you ${r.gold} gold.` : `Not quite, but the innkeeper gives you ${r.gold} gold for trying.`);
  }

  async function start() {
    setGuessNote('');
    await act({ action: 'inn', game: 'guess-start' });
  }

  async function makeGuess() {
    const n = Number(typed);
    if (!Number.isInteger(n) || n < 1 || n > 100) return setGuessNote('Pick a whole number from 1 to 100.');
    setTyped('');
    const reply = await act({ action: 'inn', game: 'guess', n });
    if (!reply) return;
    const r = reply.result as { hint: 'low' | 'high' | 'win'; tries: number; over: boolean; prize: number; secret?: number };
    if (r.hint === 'win') setGuessNote(`Got it in ${r.tries}! You win ${r.prize} gold.`);
    else if (r.over) setGuessNote(`Out of guesses. It was ${r.secret}. Here is ${r.prize} gold for trying. Tip: guess the middle each time and you will always get it in 7.`);
    else setGuessNote(r.hint === 'low' ? `${n} is too low.` : `${n} is too high.`);
  }

  return (
    <Place
      title="The Inn" tile="potion" scene="inn" person="inn" note={note} back={back}
      bar={(
        <button type="button" className={`lord-btn lord-btn--big ${state.riddleDone ? 'lord-btn--glass' : 'lord-btn--hot'}`} autoFocus disabled={state.riddleDone || busy} onClick={() => void riddle()}>
          🧩 Riddle of the day <small>{state.riddleDone ? 'done today' : 'a right answer earns gold'}</small>
        </button>
      )}
    >
      <blockquote className="lord-song"><Portrait who="bard" /><p>The bard sings:</p>{song.split(' / ').map((l) => <p key={l}>{l}</p>)}</blockquote>
      <div className="lord-card">
        <h3>Number guess</h3>
        {guess?.done ? (
          <>
            <p className="lord-soft">You have played today. Come back tomorrow!</p>
            {guessNote && <p aria-live="polite">{guessNote}</p>}
          </>
        ) : (
          <>
            <p>I am thinking of a number from 1 to 100. You get {NUMBER_GUESS_TRIES} guesses. (Try the middle first!)</p>
            {!guess && (
              <button type="button" className="lord-btn" disabled={busy} onClick={() => void start()}>Play</button>
            )}
            {playing && (
              <form onSubmit={(e) => { e.preventDefault(); void makeGuess(); }} className="lord-guess">
                <label>
                  Guess {tries.length + 1} of {NUMBER_GUESS_TRIES}{' '}
                  <input type="number" inputMode="numeric" min={1} max={100} value={typed} onChange={(e) => setTyped(e.target.value)} />
                </label>
                <button type="submit" className="lord-btn" disabled={busy}>Guess</button>
              </form>
            )}
            {guessNote && <p aria-live="polite">{guessNote}</p>}
            {tries.length > 0 && <p className="lord-soft">Your guesses: {tries.map((t) => `${t.n} (${t.hint === 'win' ? 'got it' : t.hint === 'low' ? 'too low' : 'too high'})`).join(', ')}</p>}
          </>
        )}
      </div>
    </Place>
  );
}

// ---------------------------------------------------------------- training grounds

export function Training({ hero, back, onChallenge, onDragon }: Pick<PlaceProps, 'hero' | 'back'> & { onChallenge: () => void; onDragon: () => void }) {
  const master = masterFor(hero.level);
  const check = canChallengeMaster(hero);
  const need = expNeeded(hero.level);
  const prev = hero.level > 1 ? EXP_TO_CHALLENGE[hero.level - 2] : 0;
  const share = Number.isFinite(need) ? Math.max(0, Math.min(1, (hero.exp - prev) / (need - prev))) : 1;

  return (
    <Place
      title="The Training Grounds" tile="shield" scene="training" back={back} className="lord-training"
      figure={master && <div className="lord-big__body lord-enter"><MonsterSprite monster={{ id: `master-${master.level}`, name: master.name, level: master.level }} scale={10} /></div>}
      bar={master ? (
        <button type="button" className="lord-btn lord-btn--hot lord-btn--big" autoFocus disabled={!check.ok} onClick={onChallenge}>
          ⚔️ Challenge {master.name} <small>3 questions first</small>
        </button>
      ) : canFaceDragon(hero) ? (
        <button type="button" className="lord-btn lord-btn--hot lord-btn--big" autoFocus onClick={onDragon}>🐉 Face the Red Dragon</button>
      ) : undefined}
    >
      {master ? (
        <>
          <h3>Your master: {master.name}</h3>
          <p>{master.intro}</p>
          <p className="lord-soft">Beat them to reach level {master.level}. You get stronger, and you are healed. Lose, and you only lose the try for today.</p>
          <div className="lord-bar" role="meter" aria-label="Experience towards your master" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
            <div className="lord-bar__fill" style={{ width: `${share * 100}%`, background: 'var(--lord-cyan)' }} />
            <span className="lord-bar__text">Experience: {hero.exp} / {need}</span>
          </div>
          {!check.ok && <p className="lord-soft">{check.reason}</p>}
        </>
      ) : (
        <p className="lord-lead">You have beaten every master. {canFaceDragon(hero) ? 'The Red Dragon waits in the mountains.' : 'Earn a little more experience to face the dragon.'}</p>
      )}
    </Place>
  );
}

// ---------------------------------------------------------------- hero page, news, class pick

/** The Century Club golden armour look: free, looks only, kept on this browser. */
function RungKnightToggle() {
  const open = useRungKnightOpen();
  const [on, setOn] = useState(rungKnightWorn);
  const worn = open && on;
  return (
    <p className="lord-soft">
      <label>
        <input type="checkbox" checked={worn} disabled={!open} onChange={(e) => { setOn(e.target.checked); setRungKnightWorn(e.target.checked); }} />
        {' '}Wear the golden Rung Knight armour (looks only, same strength)
      </label>
      {!open && <>{' '}<CenturyLock unlock={RUNG_KNIGHT} /></>}
    </p>
  );
}

export function HeroPage({ hero, stats, back, onLook }: { hero: Hero; stats?: Stats; back: () => void; onLook: () => void }) {
  const need = expNeeded(hero.level);
  return (
    <Place
      title="Your hero" scene="warriors" back={back} className="lord-heropage"
      figure={<div className="lord-big__body lord-enter"><HeroSprite own heroClass={hero.heroClass} look={hero.look} scale={8} /></div>}
      bar={<button type="button" className="lord-btn lord-btn--hot lord-btn--big" autoFocus onClick={onLook}>{hero.look ? 'Change my look' : 'Choose my look'}</button>}
    >
      <div className="lord-hero">
        <dl className="lord-stats">
          <div><dt>Class</dt><dd>{CLASSES[hero.heroClass].name}</dd></div>
          <div><dt>Level</dt><dd>{hero.level} / {MAX_LEVEL}</dd></div>
          <div><dt>Experience</dt><dd>{hero.exp}{Number.isFinite(need) ? ` (next master at ${need})` : ''}</dd></div>
          <div><dt>Health</dt><dd>{hero.hp} / {hero.maxHp}</dd></div>
          <div><dt>Attack</dt><dd>{heroAttack(hero)} ({hero.strength} + {WEAPONS[hero.weapon].power})</dd></div>
          <div><dt>Defence</dt><dd>{heroDefence(hero)} ({hero.defence} + {ARMOURS[hero.armour].power})</dd></div>
          <div><dt>Weapon</dt><dd><WeaponSprite index={hero.weapon} scale={2} /> {WEAPONS[hero.weapon].name}</dd></div>
          <div><dt>Armour</dt><dd><ArmourSprite index={hero.armour} scale={2} /> {ARMOURS[hero.armour].name}</dd></div>
          <div><dt>Gold</dt><dd>{hero.gold} carried, {hero.bank} banked</dd></div>
          <div><dt>Gems</dt><dd>{hero.gems}</dd></div>
          <div><dt>Kindness</dt><dd>{hero.kindness}</dd></div>
          <div><dt>Dragon stars</dt><dd>{hero.dragonKills > 0 ? '★'.repeat(Math.min(hero.dragonKills, 10)) : 'none yet'}</dd></div>
          <div><dt>Forest wins</dt><dd>{hero.forestWins}</dd></div>
          <div><dt>Masters beaten</dt><dd>{hero.masterWins}</dd></div>
        </dl>
      </div>
      <p className="lord-soft">{CLASSES[hero.heroClass].blurb}</p>
      <RungKnightToggle />
      {stats && (
        <>
          <h3>All your seasons</h3>
          <p className="lord-soft">
            {stats.forestWins} forest fights won, {stats.masterWins} masters beaten, {stats.arenaWins} arena fights won, {stats.riddles} riddles and puzzles solved, {stats.dragons} {stats.dragons === 1 ? 'dragon' : 'dragons'} beaten. Highest level: {stats.bestLevel}.
          </p>
        </>
      )}
    </Place>
  );
}

/** "knight-girl-05-2" → "Knight girl 5, painting 2", for screen readers. */
const lookName = (look: string) => {
  const [cls, kid, n, v] = look.split('-');
  return `${CLASSES[cls as HeroClass].name} ${kid} ${Number(n)}, painting ${v}`;
};

/** Every painted hero of one class, to pick the one you look like. The one you have now is marked. */
export function LookPick({ heroClass, current, onPick, busy }: { heroClass: HeroClass; current?: string; onPick: (look: string) => void; busy?: boolean }) {
  return (
    <div className="lord-looks" role="group" aria-label={`${CLASSES[heroClass].name} looks`}>
      {LOOKS[heroClass].map((look) => (
        <button
          key={look} type="button" className="lord-look" aria-pressed={look === current} aria-label={lookName(look)}
          disabled={busy} onClick={() => onPick(look)}
        >
          <img src={lookThumb(look)} alt="" loading="lazy" decoding="async" draggable={false} />
        </button>
      ))}
    </div>
  );
}

/** Changing your look, any time: from Your hero, or the village's nudge for heroes made before there were looks. */
export function LookPage({ hero, act, back, busy }: Pick<PlaceProps, 'hero' | 'act' | 'back' | 'busy'>) {
  return (
    <Place title="Choose your look" scene="village" back={back}>
      <p className="lord-lead">Pick the {CLASSES[hero.heroClass].name.toLowerCase()} you want to be. You can change it whenever you like. It changes how you look, nothing else.</p>
      <LookPick heroClass={hero.heroClass} current={hero.look} busy={busy} onPick={async (look) => (await act({ action: 'look', look })) && back()} />
    </Place>
  );
}

export function ClassPick({ onPick }: { onPick: (c: HeroClass, look: string) => void }) {
  const [chosen, setChosen] = useState<HeroClass | null>(null);
  if (chosen) {
    return (
      <BigStage scene="village" label="Choose your look" className="lord-bigplace lord-classpick">
        <div className="lord-big__top"><h2 className="lord-big__heading">Choose your look</h2></div>
        <div className="lord-bigplace__middle">
          <div className="lord-panel lord-bigplace__card lord-bigplace__card--wide">
            <p className="lord-lead">Which {CLASSES[chosen].name.toLowerCase()} are you? You can change your look later, on Your hero.</p>
            <LookPick heroClass={chosen} onPick={(look) => onPick(chosen, look)} />
          </div>
        </div>
        <div className="lord-big__bar">
          <button type="button" className="lord-btn lord-btn--glass lord-btn--big" onClick={() => setChosen(null)}>Pick a different class</button>
        </div>
      </BigStage>
    );
  }
  return (
    <BigStage scene="village" label="Choose your class" className="lord-bigplace lord-classpick">
      <div className="lord-big__title">
        <h2>Welcome, hero!</h2>
        <p>The Red Dragon has stolen the village’s treasure, its food and its light. Someone has to get them back. Pick the kind of hero you want to be. You can change next season.</p>
      </div>
      <div className="lord-bigplace__middle">
        <div className="lord-classes">
          {(Object.keys(CLASSES) as HeroClass[]).map((c) => (
            <button key={c} type="button" className="lord-class" onClick={() => setChosen(c)}>
              <HeroSprite heroClass={c} scale={8} />
              <strong>{CLASSES[c].name}</strong>
              <span>{CLASSES[c].blurb}</span>
            </button>
          ))}
        </div>
      </div>
    </BigStage>
  );
}
