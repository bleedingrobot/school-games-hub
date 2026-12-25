/**
 * Word Wizards: hear a word, build it from its sounds, spell it from memory, then use it in a sentence. Each word spelled
 * and used lights a house, and the valley goes from night to morning. A try-out: one week of words, nothing is saved.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { MuteButton } from '../../components/MuteButton';
import { playSound, type GameSound } from '../../games/sounds';
import { useKeepAwake } from '../../lib/keepAwake';
import { useSound } from '../../sound';
import { canReadAloud, speak, stopSpeaking } from '../../speech';
import { choicesFor, rightParts, sessionSteps, spellingTip, tilesFor, withSecondGo, type Step } from './rules';
import { Valley } from './Valley';
import { PATTERN, RULE, WORDS, wordLine, type SpellingWord } from './words';
import './wordWizards.css';

const CLIPS = `${import.meta.env.BASE_URL}voice/word-wizards/`;
const say = (text: string, then?: () => void) => speak(text, CLIPS, then);
const sayWord = (w: SpellingWord) => say(wordLine(w), () => say(w.heard));

const STAGES = [
  { kind: 'hear', name: 'Hear' },
  { kind: 'build', name: 'Build' },
  { kind: 'spell', name: 'Spell' },
  { kind: 'use', name: 'Use' },
] as const;

export function WordWizards() {
  useKeepAwake();
  const [session, setSession] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  if (!started) return <Shell lit={0} morning={0}><Start onStart={() => { setStarted(true); say(RULE); }} /></Shell>;
  return <Session key={session} onAgain={() => setSession((n) => n + 1)} />;
}

function Shell({ lit, morning, step, children }: { lit: number; morning: number; step?: Step; children: ReactNode }) {
  return (
    <div className="wz" style={{ '--wz-morning': morning } as CSSProperties}>
      <Valley lit={lit} morning={morning} />
      <header className="wz-top">
        <Link className="wz-hub" to="/literacy"><span aria-hidden="true">⌂</span> Hub</Link>
        {step && (
          <ol className="wz-stages" aria-label="Steps">
            {STAGES.map((s) => (
              <li key={s.kind} className="wz-stage" aria-current={s.kind === step.kind ? 'step' : undefined}>{s.name}</li>
            ))}
          </ol>
        )}
        <MuteButton />
      </header>
      <div className="wz-stagearea">{children}</div>
    </div>
  );
}

/** A heading that takes the focus when it appears, so a screen reader and the keyboard start from the new step. */
function Heading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <h1 className="wz-title" tabIndex={-1} ref={ref}>{children}</h1>;
}

/** The big button that moves on. It takes the focus, so Enter works. */
function Next({ onClick, children = 'Next' }: { onClick: () => void; children?: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <button type="button" className="wz-go" ref={ref} onClick={onClick}>{children}</button>;
}

function HearButton({ word }: { word: SpellingWord }) {
  return (
    <button type="button" className="wz-hear" onClick={() => sayWord(word)}>
      <span aria-hidden="true">🔊</span> Hear it again
    </button>
  );
}

/** A word in its sounds, with the week's pattern picked out. `right` marks each part after a try. */
function Parts({ parts, right }: { parts: string[]; right?: boolean[] }) {
  return (
    <span className="wz-parts">
      {parts.map((part, i) => (
        <span key={i} className={`wz-part${part === PATTERN ? ' wz-part--team' : ''}${right && !right[i] ? ' wz-part--gap' : ''}`}>
          {right && !right[i] ? <span aria-label="needs fixing">?</span> : part}
        </span>
      ))}
    </span>
  );
}

function Start({ onStart }: { onStart: () => void }) {
  return (
    <section className="wz-card">
      <Heading>Word Wizards</Heading>
      <p className="wz-lead">The valley has gone dark. Every word you learn lights a house and brings the morning closer.</p>
      <p className="wz-rule"><span>This week:</span> <Parts parts={[PATTERN]} /> <span>as in n<strong>igh</strong>t</span></p>
      <p>{RULE}</p>
      {!canReadAloud() && <p className="wz-warn">This device can’t play the words out loud, so try another one.</p>}
      <button type="button" className="wz-go" onClick={onStart}>Start</button>
    </section>
  );
}

function Session({ onAgain }: { onAgain: () => void }) {
  const { soundOn } = useSound();
  const [steps, setSteps] = useState(() => sessionSteps(WORDS.length));
  const [at, setAt] = useState(0);
  const [needsPractice, setNeedsPractice] = useState<number[]>([]);
  const step = steps[at] as Step | undefined;
  const lit = steps.slice(0, at).filter((s) => s.kind === 'use').length;
  const morning = at / steps.length;

  const sound = useCallback((name: GameSound) => { if (soundOn) playSound(name); }, [soundOn]);
  const next = () => {
    stopSpeaking();
    setAt(at + 1);
    if (at + 1 === steps.length) sound('win');
  };

  if (!step) {
    return (
      <Shell lit={lit} morning={1}>
        <section className="wz-card">
          <Heading>Good morning, valley!</Heading>
          <p className="wz-lead">You spelled all {WORDS.length} words and lit every house.</p>
          <ul className="wz-words">
            {WORDS.map((w, i) => (
              <li key={w.word}>
                <Parts parts={w.parts} />
                {needsPractice.includes(i) && <span className="wz-note">Practise this one again</span>}
              </li>
            ))}
          </ul>
          <div className="wz-row">
            <button type="button" className="wz-go" onClick={onAgain}>Play again</button>
            <Link className="wz-plain" to="/literacy">Back to Literacy</Link>
          </div>
        </section>
      </Shell>
    );
  }

  const word = WORDS[step.word];
  return (
    <Shell lit={lit} morning={morning} step={step}>
      <section className="wz-card" key={at}>
        {step.kind === 'hear' && <Hear word={word} quiet={at === 0} onNext={next} />}
        {step.kind === 'build' && <Build word={word} sound={sound} onNext={next} />}
        {step.kind === 'spell' && (
          <Spell
            word={word}
            again={step.again === true}
            sound={sound}
            onLooked={() => {
              setNeedsPractice((list) => (list.includes(step.word) ? list : [...list, step.word]));
              setSteps((list) => withSecondGo(list, at));
            }}
            onNext={next}
          />
        )}
        {step.kind === 'use' && <Use word={word} at={step.word} sound={sound} onNext={next} />}
      </section>
    </Shell>
  );
}

/** Says the word once when a step opens. */
function useSayOnce(word: SpellingWord, on = true) {
  useEffect(() => { if (on) sayWord(word); }, [word, on]);
}

function Hear({ word, quiet, onNext }: { word: SpellingWord; quiet: boolean; onNext: () => void }) {
  useSayOnce(word, !quiet); // the very first word waits, so it doesn't talk over the rule
  return (
    <>
      <Heading>Meet the word</Heading>
      <p className="wz-big"><Parts parts={word.parts} /></p>
      <p className="wz-lead"><strong>{word.word}</strong>: {word.meaning}</p>
      <p>{word.heard}</p>
      <div className="wz-row">
        <button type="button" className="wz-hear" onClick={() => sayWord(word)}><span aria-hidden="true">🔊</span> Hear it</button>
        <button type="button" className="wz-go" onClick={onNext}>Build it</button>
      </div>
    </>
  );
}

interface PlayProps {
  word: SpellingWord;
  sound: (name: GameSound) => void;
  onNext: () => void;
}

function Build({ word, sound, onNext }: PlayProps) {
  useSayOnce(word);
  const tiles = useMemo(() => tilesFor(word), [word]);
  /** Which tile sits in each place. */
  const [placed, setPlaced] = useState<(number | null)[]>(() => word.parts.map(() => null));
  const [tries, setTries] = useState(0);
  const [tip, setTip] = useState('');
  const full = !placed.includes(null);
  const done = full && placed.every((t, i) => t !== null && tiles[t] === word.parts[i]);

  const put = (tile: number) => {
    const slot = placed.indexOf(null);
    if (slot < 0 || placed.includes(tile)) return;
    const now = placed.map((t, i) => (i === slot ? tile : t));
    setTip('');
    if (now.includes(null)) {
      sound('tap');
      setPlaced(now);
      return;
    }
    const ok = now.map((t, i) => t !== null && tiles[t] === word.parts[i]);
    if (ok.every(Boolean)) {
      sound('item');
      setPlaced(now);
      return;
    }
    // Keep what is right and hand the rest back.
    sound('end');
    const missedTeam = !ok[word.parts.indexOf(PATTERN)];
    setPlaced(now.map((t, i) => (ok[i] ? t : null)));
    setTries(tries + 1);
    setTip(missedTeam ? 'The long i sound is spelled i, g, h in this word.' : 'The right tiles stayed. Listen again and fix the rest.');
  };

  return (
    <>
      <Heading>Build the word you hear</Heading>
      <div className="wz-slots">
        {word.parts.map((part, i) => {
          const tile = placed[i];
          return tile === null ? (
            <span key={i} className="wz-slot" role="img" aria-label={`Empty place ${i + 1}`} />
          ) : (
            <button
              key={i}
              type="button"
              className={`wz-tile wz-tile--in${done && part === PATTERN ? ' wz-tile--team' : ''}`}
              disabled={done}
              aria-label={done ? part : `Take ${tiles[tile]} out`}
              onClick={() => setPlaced(placed.map((t, j) => (j === i ? null : t)))}
            >
              {tiles[tile]}
            </button>
          );
        })}
      </div>
      <p className="wz-tip" role="status">
        {done ? `Yes! That spells ${word.word}.` : tip}
        {!done && tries > 1 && <> The word is <strong>{word.word}</strong>.</>}
      </p>
      {done ? (
        <Next onClick={onNext} />
      ) : (
        <>
          <div className="wz-tiles" role="group" aria-label="Letter tiles">
            {tiles.map((t, i) => (
              <button key={i} type="button" className="wz-tile" disabled={placed.includes(i)} onClick={() => put(i)}>{t}</button>
            ))}
          </div>
          <HearButton word={word} />
        </>
      )}
    </>
  );
}

/**
 * Our own letter keys, not a text box: an iPad's own keyboard would offer the finished word above its keys. A laptop's
 * keyboard types too.
 */
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const LONGEST = 14;

function Spell({ word, again, sound, onLooked, onNext }: PlayProps & { again: boolean; onLooked: () => void }) {
  useSayOnce(word);
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [right, setRight] = useState<boolean[] | null>(null);
  const [tip, setTip] = useState('');
  const [stage, setStage] = useState<'type' | 'look' | 'done'>('type');

  const check = () => {
    if (!typed) return;
    if (typed === word.word) {
      sound('item');
      setStage('done');
      return;
    }
    sound('end');
    const ok = rightParts(word.parts, typed);
    setRight(ok);
    setTip(spellingTip(word.parts, ok, PATTERN));
    setTyped('');
    if (tries >= 1) {
      onLooked();
      setStage('look');
    }
    setTries(tries + 1);
  };
  const type = (letter: string) => setTyped((t) => (t.length < LONGEST ? t + letter : t));
  const rub = () => setTyped((t) => t.slice(0, -1));

  // The laptop's keyboard. The latest functions are kept in a ref so the listener is only added once.
  const keys = useRef({ check, type, rub });
  keys.current = { check, type, rub };
  useEffect(() => {
    if (stage !== 'type') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const button = e.target instanceof Element ? e.target.closest('button, a') : null;
      if (/^[a-z]$/i.test(e.key)) keys.current.type(e.key.toLowerCase());
      else if (e.key === 'Backspace') keys.current.rub();
      else if (e.key === 'Enter' && (!button || button.classList.contains('wz-key'))) keys.current.check();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage]);

  if (stage === 'look') {
    return (
      <>
        <Heading>Take a good look</Heading>
        <p className="wz-big"><Parts parts={word.parts} /></p>
        <p>Say each part. When you can see it in your mind, hide it and spell it.</p>
        <div className="wz-row">
          <HearButton word={word} />
          <button type="button" className="wz-go" onClick={() => { setRight(null); setTip(''); setTries(0); setStage('type'); sayWord(word); }}>Hide it and spell</button>
        </div>
      </>
    );
  }
  if (stage === 'done') {
    return (
      <>
        <Heading>You spelled it!</Heading>
        <p className="wz-big"><Parts parts={word.parts} /></p>
        <Next onClick={onNext} />
      </>
    );
  }
  return (
    <>
      <Heading>{again ? 'One more go at this word' : 'Spell the word you hear'}</Heading>
      <div className="wz-spellrow">
        <p className="wz-typed" role="img" aria-label={typed ? `You have typed ${[...typed].join(' ')}` : 'Nothing typed yet'}>{typed}<span className="wz-caret" /></p>
        <HearButton word={word} />
      </div>
      <div className="wz-help" role="status">
        {right?.some((ok) => !ok) && <Parts parts={word.parts} right={right} />}
        <span>{tip}</span>
      </div>
      <div className="wz-keys" role="group" aria-label="Letters">
        {KEY_ROWS.map((row, r) => (
          <div className="wz-keyrow" key={row}>
            {[...row].map((letter) => (
              <button key={letter} type="button" className="wz-key" style={{ '--wz-abc': letter.charCodeAt(0) } as CSSProperties} onClick={() => type(letter)}>{letter}</button>
            ))}
            {r === 2 && <button type="button" className="wz-key wz-key--rub" onClick={rub} aria-label="Rub out the last letter">⌫</button>}
            {r === 2 && <button type="button" className="wz-key wz-key--check" disabled={!typed} onClick={check}>Check</button>}
          </div>
        ))}
      </div>
    </>
  );
}

function Use({ word, at, sound, onNext }: PlayProps & { at: number }) {
  const choices = useMemo(() => choicesFor(WORDS, at), [at]);
  const [tried, setTried] = useState<string[]>([]);
  const done = tried.includes(word.word);
  const wrong = tried[tried.length - 1];
  const [before, after] = word.gap;
  return (
    <>
      <Heading>Which word fits?</Heading>
      <p className="wz-sentence">
        {before} <span className={`wz-gap${done ? ' wz-gap--done' : ''}`}>{done ? word.word : <span aria-label="missing word">?</span>}</span>
        {after === '.' ? '' : ' '}{after}
      </p>
      <p className="wz-tip" role="status">
        {done ? 'Yes! That makes sense.' : wrong ? `Read it with “${wrong}” in the gap. It doesn’t make sense, so try another.` : ''}
      </p>
      {done ? (
        <Next onClick={onNext}>Light a house</Next>
      ) : (
        <div className="wz-tiles" role="group" aria-label="Words">
          {choices.map((c) => (
            <button
              key={c}
              type="button"
              className="wz-tile wz-tile--word"
              disabled={tried.includes(c)}
              onClick={() => { sound(c === word.word ? 'item' : 'end'); setTried([...tried, c]); }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
