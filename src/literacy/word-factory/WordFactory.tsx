/**
 * Word Factory: customers order a word by its meaning, and the pupil builds it from parts (un + break + able), then pulls
 * the lever for how it joins. Each shift ends with a word rush, and the last shift of each wing is a boss fight. A try-out
 * for teachers: the save is kept with the account too (wordSaves.ts).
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
import { wordSaved } from '../wordSaves';
import { artFor, CUSTOMERS, Picture } from './Pictures';
import {
  BOSS_HEARTS, buy, coinsFor, EMPTY, finishShift, isBoss, leversFor, MACHINES, markParts, needsLever, openShift, orderFor, ordersFor, readSave, rushCoins, rushOf, SHIFTS,
  STAGES, starsFor, whyJoin, wingOf, writeSave, type Order, type Parts, type Save,
} from './rules';
import { orderLine, PART_MEANS, rushWord, WINGS, wordLine, type Join } from './words';
import './wordFactory.css';

const CLIPS = `${import.meta.env.BASE_URL}voice/word-factory/`;
const say = (text: string, then?: () => void) => speak(text, CLIPS, then);
type Sound = (name: GameSound) => void;
const RUSH_SECONDS = 45;

export function WordFactory() {
  useKeepAwake();
  const me = useAuth().profile?.id ?? '';
  const { soundOn } = useSound();
  const sound = useCallback<Sound>((name) => { if (soundOn) playSound(name); }, [soundOn]);
  const [save, setSave] = useState(() => readSave(me));
  const [shift, setShift] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  useEffect(() => () => stopSpeaking(), []);
  /** Works from what is kept, which may have just been joined with another device's save. */
  const keep = (change: (old: Save) => Save, finished = false) => {
    const next = change(readSave(me));
    setSave(next);
    writeSave(me, next);
    wordSaved('word-factory', me, finished);
  };
  const leave = () => {
    stopSpeaking();
    setShift(null);
  };

  if (shift === null) {
    return (
      <Shell wing={0} coins={save.coins}>
        <Home
          save={save}
          onOpen={(n) => { sound('flash'); setRun((r) => r + 1); setShift(n); }}
          onBuy={(id) => { sound('chest'); keep((old) => buy(old, id)); }}
        />
      </Shell>
    );
  }
  return (
    <Shell wing={Math.floor(shift / STAGES)} coins={save.coins} onHome={leave}>
      <Shift
        key={run}
        shift={shift}
        save={save}
        sound={sound}
        onDone={(done) => keep((old) => finishShift(old, shift, done), true)}
        onAgain={() => setRun((r) => r + 1)}
        onNext={shift + 1 < SHIFTS ? () => { setShift(shift + 1); setRun((r) => r + 1); } : undefined}
        onHome={leave}
      />
    </Shell>
  );
}

function Shell({ wing, coins, onHome, children }: { wing: number; coins: number; onHome?: () => void; children: ReactNode }) {
  const scene = artFor(`wing-${wing}`);
  return (
    <div className={`wf wf--${wing}`} style={scene ? ({ '--wf-scene': `url(${scene})` } as CSSProperties) : undefined}>
      <header className="wf-top">
        {onHome ? (
          <button type="button" className="wf-chip" onClick={onHome}><span aria-hidden="true">←</span> <span className="wf-chip__label">Factory</span></button>
        ) : (
          <Link className="wf-chip" to="/"><span aria-hidden="true">⌂</span> Hub</Link>
        )}
        <span className="wf-coins"><span aria-hidden="true">🪙</span> {coins}<span className="sr-only"> coins</span></span>
        <span className="wf-top__right"><PhoneFullScreenButton className="wf-chip" /><MuteButton /></span>
      </header>
      {children}
    </div>
  );
}

function Stars({ n }: { n: number }) {
  return <span className="wf-stars" role="img" aria-label={`${n} of 3 stars`}>{[1, 2, 3].map((i) => <span key={i} className={i <= n ? 'wf-star wf-star--on' : 'wf-star'}>★</span>)}</span>;
}

function Home({ save, onOpen, onBuy }: { save: Save; onOpen: (shift: number) => void; onBuy: (id: string) => void }) {
  const next = Array.from({ length: SHIFTS }, (_, i) => i).find((i) => !save.stars[i]);
  return (
    <main className="wf-home">
      <h1>Word Factory</h1>
      <p className="wf-line">Customers want words! Build them from parts, and don’t let the Jam Monster gum up the machine.</p>
      <button type="button" className="wf-btn wf-btn--gold wf-btn--big" onClick={() => onOpen(next ?? SHIFTS - 1)}>{next === undefined ? 'Play the last boss again' : `Start shift ${next + 1}`}</button>
      <div className="wf-wings">
        {WINGS.map((wing, w) => (
          <section key={wing.name} className="wf-wing">
            <h2>{wing.name}</h2>
            <div className="wf-shifts">
              {Array.from({ length: STAGES }, (_, i) => w * STAGES + i).map((n) => {
                const open = openShift(save, n);
                return (
                  <button key={n} type="button" className={`wf-shift${isBoss(n) ? ' wf-shift--boss' : ''}${n === next ? ' wf-shift--next' : ''}`} disabled={!open} onClick={() => onOpen(n)} aria-label={`Shift ${n + 1}${isBoss(n) ? ', boss' : ''}${open ? `, ${save.stars[n] ?? 0} of 3 stars` : ', locked'}`}>
                    <strong>{open ? (isBoss(n) ? 'Boss' : n + 1) : '🔒'}</strong>
                    <Stars n={save.stars[n] ?? 0} />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <h2 className="wf-h2">Machines</h2>
      <div className="wf-machines">
        {MACHINES.map((m) => {
          const have = save.machines.includes(m.id);
          return (
            <button key={m.id} type="button" className={`wf-machine${have ? ' wf-machine--have' : ''}`} disabled={have || save.coins < m.cost} onClick={() => onBuy(m.id)}>
              <span className="wf-machine__icon" aria-hidden="true">{m.icon}</span>
              <span><strong>{m.name}</strong><br />{m.line}</span>
              <span className="wf-price">{have ? '✓ Yours' : `🪙 ${m.cost}`}</span>
            </button>
          );
        })}
      </div>
      <p className="wf-small">The idea comes from <a href="https://github.com/pjgarmon1313/word-builder-lab" target="_blank" rel="noreferrer">Word Builder Lab</a> (MIT).</p>
    </main>
  );
}

type Phase = 'brief' | 'parts' | 'lever' | 'made' | 'shown' | 'rush' | 'done' | 'jammed';

function Shift({ shift, save, sound, onDone, onAgain, onNext, onHome }: {
  shift: number;
  save: Save;
  sound: Sound;
  onDone: (done: { misses: number; coins: number; rush: number; streak: number }) => void;
  onAgain: () => void;
  onNext?: () => void;
  onHome: () => void;
}) {
  const wing = wingOf(shift);
  const boss = isBoss(shift);
  const has = (id: string) => save.machines.includes(id);
  const [queue, setQueue] = useState<Order[]>(() => ordersFor(shift, Math.random, has('helper')));
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<Phase>('brief');
  const [parts, setParts] = useState<Parts>(EMPTY);
  const [tries, setTries] = useState(0);
  const [note, setNote] = useState('');
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [misses, setMisses] = useState(0);
  const [slips, setSlips] = useState(0);
  const [coins, setCoins] = useState(0);
  const [earned, setEarned] = useState(0);
  const [rushed, setRushed] = useState<string[]>([]);
  const [jolt, setJolt] = useState(0);
  /** In a boss fight, the meaning is shown when it is asked for. */
  const [clue, setClue] = useState(false);
  const order = queue[at];
  const word = order.word;
  const hearts = BOSS_HEARTS + (has('heart') ? 1 : 0) - misses;
  const customer = CUSTOMERS[(shift + at) % CUSTOMERS.length];
  const total = queue.length;
  const left = total - at - (phase === 'made' || phase === 'shown' ? 1 : 0);

  useEffect(() => {
    if (phase === 'parts' && !boss) say(orderLine(word));
  }, [phase, boss, word]);

  const missed = (why: string) => {
    sound('knock');
    setJolt((n) => n + 1);
    setNote(why);
    setStreak(0);
    setTries(tries + 1);
    if (tries > 0) {
      // Second miss: show the word, and it comes round again at the end.
      const oiled = has('oil') && slips === 0;
      setSlips(slips + 1);
      if (!oiled) setMisses(misses + 1);
      if (!order.again) setQueue([...queue, { ...orderFor(shift, word, Math.random, has('helper')), again: true }]);
      setPhase('shown');
      say(wordLine(word));
    }
  };
  const made = () => {
    // A word put right on the second try still counts, but a clean first try keeps the streak.
    const now = tries === 0 ? streak + 1 : 0;
    const pay = tries === 0 ? coinsFor(now - 1, save.machines) : 5;
    setStreak(now);
    setBest(Math.max(best, now));
    setCoins(coins + pay);
    setEarned(pay);
    setNote('');
    setPhase('made');
    sound(boss ? 'boom' : now >= 3 ? 'badge' : 'item');
    say(wordLine(word));
  };
  const stamp = () => {
    const marked = markParts(order, parts);
    if (marked === 'needs-more') {
      sound('end');
      setNote('Good so far, but it needs another part.');
    } else if (marked === 'other-word') {
      sound('end');
      setNote('That’s a real word, but it isn’t the one we need here.');
      setClue(true);
    } else if (marked === 'parts') {
      const wrong = parts.base !== word.base ? 'Start with the middle part. Which one fits the order?' : `You put ${(['prefix', 'suffix'] as const).filter((k) => parts[k] && parts[k] !== word[k]).map((k) => `${k === 'prefix' ? parts[k] : `-${parts[k]}`} (${PART_MEANS[parts[k]]})`).join(' and ')}. That’s not what the order says.`;
      missed(wrong);
      setParts({ prefix: parts.prefix === word.prefix ? parts.prefix : '', base: parts.base === word.base ? parts.base : '', suffix: parts.suffix === word.suffix ? parts.suffix : '' });
    } else if (needsLever(shift, word)) {
      sound('door');
      setNote('');
      setPhase('lever');
    } else made();
  };
  const pull = (join: Join) => {
    if (join === word.join) made();
    else missed(whyJoin(word));
  };
  const next = () => {
    stopSpeaking();
    setParts(EMPTY);
    setTries(0);
    setNote('');
    setClue(false);
    if (boss && hearts <= 0) {
      sound('end');
      setPhase('jammed');
    } else if (at + 1 < queue.length) {
      setAt(at + 1);
      setPhase('parts');
    } else {
      sound('win');
      setPhase('rush');
    }
  };

  if (phase === 'brief') {
    return (
      <main className="wf-middle">
        <div className="wf-card">
          <Picture id={boss ? 'jam-monster' : customer} className="wf-card__pic" />
          <h1>{boss ? 'The Jam Monster is here!' : `Shift ${shift + 1}: ${wing.name}`}</h1>
          <p>{boss ? `It has stuck itself to the machine. Fill the gap in each sentence to blast it off. You have ${hearts} hearts.` : wing.lesson}</p>
          <button type="button" className="wf-btn wf-btn--gold wf-btn--big" onClick={() => { stopSpeaking(); setPhase('parts'); }}>{boss ? 'Fight!' : 'Start the machine'}</button>
          {!boss && <button type="button" className="wf-btn" onClick={() => say(wing.lesson)}><span aria-hidden="true">🔊</span> Read it to me</button>}
        </div>
      </main>
    );
  }
  if (phase === 'jammed') {
    return (
      <main className="wf-middle">
        <div className="wf-card">
          <Picture id="jam-monster" className="wf-card__pic" />
          <h1>All jammed up!</h1>
          <p>The Jam Monster wins this time. You know more of its words now, so have another go.</p>
          <button type="button" className="wf-btn wf-btn--gold wf-btn--big" onClick={onAgain}>Try again</button>
          <button type="button" className="wf-btn" onClick={onHome}>Back to the factory</button>
        </div>
      </main>
    );
  }
  if (phase === 'rush') {
    return (
      <WordRush
        shift={shift}
        seconds={RUSH_SECONDS + (has('turbo') ? 15 : 0)}
        coinsEach={rushCoins(save.machines)}
        labels={has('labels')}
        sound={sound}
        onEnd={(words) => {
          const all = coins + words.length * rushCoins(save.machines);
          setCoins(all);
          setRushed(words);
          setPhase('done');
          sound('ultra');
          onDone({ misses, coins: all, rush: words.length, streak: best });
        }}
      />
    );
  }
  if (phase === 'done') {
    const stars = starsFor(misses);
    return (
      <main className="wf-middle">
        <div className="wf-card">
          {boss && <span className="wf-happy"><Picture id={CUSTOMERS[shift % CUSTOMERS.length]} className="wf-card__pic" /></span>}
          <h1>{boss ? 'Jam Monster blasted!' : 'Shift done!'}</h1>
          <p className="wf-bigstars"><Stars n={stars} /></p>
          <p className="wf-paid">🪙 {coins} coins</p>
          <p>Best streak: <strong>{best}</strong>. Rush words: <strong>{rushed.length}</strong> of {rushOf(shift).words.length}.</p>
          {onNext && <button type="button" className="wf-btn wf-btn--gold wf-btn--big" onClick={onNext}>Next shift</button>}
          <button type="button" className="wf-btn" onClick={onAgain}>Play this one again</button>
          <button type="button" className="wf-btn" onClick={onHome}>Back to the factory</button>
        </div>
      </main>
    );
  }

  const finished = phase === 'made' || phase === 'shown';
  const pick = (k: keyof Parts, part: string) => {
    sound('tap');
    setNote(parts[k] !== part && k !== 'base' ? `${k === 'suffix' ? `-${part}` : `${part}-`} means: ${PART_MEANS[part]}.` : '');
    setParts({ ...parts, [k]: parts[k] === part ? '' : part });
  };
  return (
    <main className="wf-floor">
      <section className="wf-order" aria-label="The order">
        <div className="wf-progress" role="img" aria-label={`${left} to go`}>
          {boss ? <span className="wf-boss-bar"><span style={{ width: `${(left / total) * 100}%` }} /></span> : queue.map((_, i) => <span key={i} className={`wf-pip${i < total - left ? ' wf-pip--done' : ''}`} />)}
        </div>
        <span key={`${at}-${phase === 'made'}`} className={`wf-customer${phase === 'made' ? (boss ? ' wf-hit' : ' wf-happy') : ' wf-arrive'}`}><Picture id={boss ? 'jam-monster' : customer} /></span>
        <div className="wf-bubble">
          {order.again && !finished && <span className="wf-again">You’ve seen this one!</span>}
          {boss ? (
            <p>{word.gap[0]} <span className={`wf-gap${finished ? ' wf-gap--full' : ''}`}>{finished ? word.word : '?'}</span>{/^[.,!?]/.test(word.gap[1]) ? '' : ' '}{word.gap[1]}</p>
          ) : (
            <p>I need a word that means: <strong>{word.meaning}</strong>.</p>
          )}
          {!boss && !finished && <button type="button" className="wf-hear" aria-label="Hear the order" onClick={() => say(orderLine(word))}>🔊</button>}
        </div>
        {boss && !finished && (clue ? <p className="wf-clue">It means: {word.meaning}.</p> : <button type="button" className="wf-chip" onClick={() => setClue(true)}>💡 What does it mean?</button>)}
        {boss && <p className="wf-hearts" role="img" aria-label={`${hearts} hearts left`}>{'❤️'.repeat(Math.max(0, hearts))}</p>}
        {streak >= 2 && <p className="wf-streak" key={streak}>Streak {streak}!</p>}
      </section>

      <section className="wf-work" aria-label="The machine">
        <div key={jolt} className={`wf-machinebox${jolt && phase !== 'made' ? ' wf-jolt' : ''}${phase === 'made' ? ' wf-stamped' : ''}`}>
          {finished ? (
            <p className="wf-made"><strong>{word.word}</strong></p>
          ) : (
            <div className="wf-slots">
              {(['prefix', 'base', 'suffix'] as const).map((k) => {
                const text = k === 'prefix' ? `${parts[k]}-` : k === 'suffix' ? `-${parts[k]}` : parts[k];
                if (!parts[k]) return <span key={k} className={`wf-slot wf-slot--${k}`}><span className="sr-only">empty</span></span>;
                if (phase !== 'parts') return <span key={k} className={`wf-slot wf-slot--${k} wf-slot--full`}>{text}</span>;
                return (
                  <button key={k} type="button" className={`wf-slot wf-slot--${k} wf-slot--full`} aria-label={`Take out ${text}`} onClick={() => pick(k, parts[k])}>
                    {text}<span className="wf-slot__x" aria-hidden="true">✕</span>
                  </button>
                );
              })}
            </div>
          )}
          <p className="wf-note" role="status">
            {phase === 'made' && `${boss ? 'Blasted it!' : 'Perfect!'} +${earned} coins`}
            {phase === 'shown' && (note || 'This is the word. It will come round again.')}
            {phase === 'lever' && (note || `How does ${word.prefix + word.base} join up with -${word.suffix}?`)}
            {phase === 'parts' && note}
          </p>
          {finished && word.suffix && word.join !== 'plain' && phase === 'made' && <p className="wf-why">{whyJoin(word)}</p>}
        </div>

        {phase === 'parts' && (
          <>
            <div className="wf-shelves">
              <Shelf kind="prefix" label="Front parts" parts={order.prefixes} on={parts.prefix} labels={has('labels')} onPick={(p) => pick('prefix', p)} />
              <Shelf kind="base" label="Middle parts" parts={order.bases} on={parts.base} onPick={(p) => pick('base', p)} />
              <Shelf kind="suffix" label="Back parts" parts={order.suffixes} on={parts.suffix} labels={has('labels')} onPick={(p) => pick('suffix', p)} />
            </div>
            <button type="button" className="wf-btn wf-btn--stamp wf-btn--big" disabled={!parts.base || (!parts.prefix && !parts.suffix)} onClick={stamp}>STAMP!</button>
          </>
        )}
        {phase === 'lever' && (
          <div className="wf-levers" role="group" aria-label="Pull a lever">
            {leversFor(word).map((l) => <button key={l.join} type="button" className="wf-lever" onClick={() => pull(l.join)}><span aria-hidden="true">🕹️</span> {l.name}</button>)}
          </div>
        )}
        {finished && <Go onClick={next}>{at + 1 < queue.length ? (boss ? 'Next blast' : 'Next customer') : 'Word rush!'}</Go>}
      </section>
    </main>
  );
}

/** The button that moves on takes the focus, so Enter works. */
function Go({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <button type="button" ref={ref} className="wf-btn wf-btn--gold wf-btn--big" onClick={onClick}>{children}</button>;
}

function Shelf({ kind, label, parts, on, labels = false, onPick }: { kind: keyof Parts; label: string; parts: string[]; on: string; labels?: boolean; onPick: (part: string) => void }) {
  if (!parts.length) return null;
  return (
    <div className={`wf-shelf wf-shelf--${kind}`} role="group" aria-label={label}>
      {parts.map((p) => (
        <button key={p} type="button" className={`wf-part wf-part--${kind}`} aria-pressed={on === p} onClick={() => onPick(p)}>
          {kind === 'prefix' ? `${p}-` : kind === 'suffix' ? `-${p}` : p}
          {labels && PART_MEANS[p] && <small>{PART_MEANS[p]}</small>}
        </button>
      ))}
    </div>
  );
}

function WordRush({ shift, seconds, coinsEach, labels, sound, onEnd }: { shift: number; seconds: number; coinsEach: number; labels: boolean; sound: Sound; onEnd: (words: string[]) => void }) {
  const rush = rushOf(shift);
  const [ready, setReady] = useState(false);
  const [left, setLeft] = useState(seconds);
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [found, setFound] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const word = rushWord(rush.base, prefix, suffix);
  const over = left <= 0 || found.length === rush.words.length;

  useEffect(() => {
    if (!ready || over) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [ready, over, left]);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (!over) return;
    const t = window.setTimeout(() => end.current(found), 900);
    return () => clearTimeout(t);
  }, [over, found]);

  const make = () => {
    if (over || !word) return;
    if (found.includes(word)) setNote(`You’ve made ${word}.`);
    else if (rush.words.includes(word)) {
      sound('item');
      setFound([word, ...found]);
      setNote(`${word}! +${coinsEach}`);
      setPrefix('');
      setSuffix('');
    } else {
      sound('end');
      setNote('Clunk! That’s not a word we sell.');
    }
  };

  if (!ready) {
    return (
      <main className="wf-middle">
        <div className="wf-card wf-card--gold">
          <h1>Word rush!</h1>
          <p>You have {seconds} seconds. Make as many real words as you can from</p>
          <p className="wf-made"><strong>{rush.base}</strong></p>
          <p>The machine does the joining. Each word is worth {coinsEach} coins.</p>
          <button type="button" className="wf-btn wf-btn--gold wf-btn--big" onClick={() => { sound('siren'); setReady(true); }}>GO!</button>
        </div>
      </main>
    );
  }
  return (
    <main className="wf-floor wf-floor--rush">
      <section className="wf-order" aria-label="Words you have made">
        <p className={`wf-clock${left <= 10 ? ' wf-clock--low' : ''}`} role="timer">{Math.max(0, left)}</p>
        <p className="wf-count">{found.length} of {rush.words.length}</p>
        <ul className="wf-crates">{found.map((w) => <li key={w}>{w}</li>)}</ul>
      </section>
      <section className="wf-work" aria-label="The machine">
        <div className="wf-machinebox">
          <p className="wf-made"><span className="wf-made__fix">{prefix && `${prefix}-`}</span><strong>{rush.base}</strong><span className="wf-made__fix wf-made__fix--end">{suffix && `-${suffix}`}</span></p>
          <p className="wf-note" role="status">{over ? 'Time! Counting the crates…' : note}</p>
        </div>
        <div className="wf-shelves">
          <Shelf kind="prefix" label="Front parts" parts={rush.prefixes} on={prefix} labels={labels} onPick={(p) => setPrefix(prefix === p ? '' : p)} />
          <Shelf kind="suffix" label="Back parts" parts={rush.suffixes} on={suffix} labels={labels} onPick={(p) => setSuffix(suffix === p ? '' : p)} />
        </div>
        <button type="button" className="wf-btn wf-btn--stamp wf-btn--big" disabled={!word || over} onClick={make}>STAMP!</button>
      </section>
    </main>
  );
}
