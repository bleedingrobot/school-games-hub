/**
 * The Word Eater, a daily activity with a student's own words. He has gobbled them: first find the letters he bit out of each word,
 * then spell it from memory to win it back. Every right answer hits him, so he is always beaten in the end. No timer.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { hiddenPart } from '../../shared/spelling/decoys';
import { slipLine } from '../../shared/spelling/marks';
import { MuteButton } from '../components/MuteButton';
import { playSound, type GameSound } from '../games/sounds';
import { useKeepAwake } from '../lib/keepAwake';
import { artFor, Beast } from '../literacy/word-battle/Beast';
import { matches, rightParts, shuffled, spellingTip } from '../literacy/word-wizards/rules';
import { useSound } from '../sound';
import type { PracticeWord } from './data';
import { LetterKeys, Typed } from './LetterKeys';
import { hush } from './say';
import './wordEater.css';

interface Round {
  kind: 'bite' | 'spell';
  word: PracticeWord;
}
const SET = 3;
/** Three words with a bite out of them, then those three from memory, and so on. */
export function roundsFor(words: PracticeWord[]): Round[] {
  const out: Round[] = [];
  for (let from = 0; from < words.length; from += SET) {
    const set = words.slice(from, from + SET);
    for (const word of set) if (word.parts.length > 1 && hiddenPart(word.parts)) out.push({ kind: 'bite', word });
    for (const word of set) out.push({ kind: 'spell', word });
  }
  return out;
}

interface Props {
  words: PracticeWord[];
  say: (w: PracticeWord) => void;
  back: { to: string; label: string };
  onSpelled: (w: PracticeWord) => void;
  onDone: () => void;
}
export function WordEater(props: Props) {
  useKeepAwake();
  const [game, setGame] = useState(0);
  useEffect(() => hush, []);
  return <Game key={game} {...props} onAgain={() => setGame(game + 1)} />;
}

function Game({ words, say, back, onSpelled, onDone, onAgain }: Props & { onAgain: () => void }) {
  const { soundOn } = useSound();
  const sound = useCallback((name: GameSound) => { if (soundOn) playSound(name); }, [soundOn]);
  const rounds = useMemo(() => roundsFor(words), [words]);
  const [started, setStarted] = useState(false);
  const [at, setAt] = useState(0);
  const [stars, setStars] = useState(0);
  const [mood, setMood] = useState<'' | 'hit' | 'laugh'>('');
  const left = rounds.length - at;
  const round = rounds[at];

  const won = (firstGo: boolean) => {
    sound('item');
    setMood('hit');
    if (firstGo) setStars((n) => n + 1);
  };
  const missed = () => {
    sound('end');
    setMood('laugh');
  };
  const next = () => {
    hush();
    setMood('');
    if (round.kind === 'spell') onSpelled(round.word);
    if (left === 1) {
      onDone();
      sound('win');
    }
    setAt(at + 1);
  };

  const land = artFor('land-storm');
  return (
    <div className="we" style={{ '--we-land': land ? `url("${land}")` : 'none' } as CSSProperties}>
      <header className="we-top">
        <Link className="sp-link" to={back.to}>← Spelling</Link>
        <strong className="we-stars"><span aria-hidden="true">⭐</span> {stars}<span className="we-hidden"> right first go</span></strong>
        <MuteButton />
      </header>
      <div className={`we-scene${mood ? ` we-scene--${mood}` : ''}${left === 0 ? ' we-scene--beaten' : started && round.kind === 'spell' ? ' we-scene--small' : ''}`} aria-hidden="true">
        <div key={`${at}${mood}`} className="we-beast" style={{ '--we-size': 0.72 + (0.28 * left) / rounds.length } as CSSProperties}><Beast id="word-eater" className="we-picture" /></div>
      </div>
      <progress className="we-power" max={rounds.length} value={left - (mood === 'hit' ? 1 : 0)} aria-label="The Word Eater’s power" />
      <main className="we-main">
        {!started ? (
          <Card title="The Word Eater has your words!">
            <p>He took a bite out of every one. Find the missing letters, then spell each word to win it back.</p>
            <button type="button" className="sp-go" autoFocus onClick={() => setStarted(true)}>Start</button>
          </Card>
        ) : !round ? (
          <Card title="You won back every word!">
            <p><strong>{stars} of {rounds.length}</strong> right on the first go.</p>
            <ul className="sp-words">{words.map((w) => <li key={w.word}>{w.word}</li>)}</ul>
            <div className="we-row">
              <Link className="sp-go" to={back.to}>{back.label}</Link>
              <button type="button" className="sp-go sp-go--plain" onClick={onAgain}>Play again</button>
            </div>
          </Card>
        ) : round.kind === 'bite' ? (
          <Bite key={at} word={round.word} say={say} onRight={won} onWrong={missed} onNext={next} />
        ) : (
          <Spell key={at} word={round.word} say={say} onRight={won} onWrong={missed} onNext={next} />
        )}
      </main>
    </div>
  );
}

/** Its heading takes the focus when it appears, so a screen reader and the keyboard start from the new round. */
function Card({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <section className="sp-card sp-card--mid we-card">
      <h1 className="we-title" tabIndex={-1} ref={ref}>{title}</h1>
      {children}
    </section>
  );
}
function Next({ onClick }: { onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <button type="button" className="sp-go" ref={ref} onClick={onClick}>Next</button>;
}
const Again = ({ onClick }: { onClick: () => void }) => <button type="button" className="sp-hear sp-hear--small" onClick={onClick}><span aria-hidden="true">🔊</span> Hear it again</button>;

interface RoundProps {
  word: PracticeWord;
  say: (w: PracticeWord) => void;
  onRight: (firstGo: boolean) => void;
  onWrong: () => void;
  onNext: () => void;
}
function Bite({ word, say, onRight, onWrong, onNext }: RoundProps) {
  useEffect(() => say(word), [word]);
  const hidden = hiddenPart(word.parts)!;
  const answer = word.parts[hidden.at];
  const choices = useMemo(() => shuffled([answer, ...hidden.wrong]), [word]);
  const [tried, setTried] = useState<string[]>([]);
  const done = tried.includes(answer);
  const pick = (c: string) => {
    if (c === answer) onRight(tried.length === 0);
    else onWrong();
    setTried([...tried, c]);
  };
  return (
    <Card title="Which letters did he bite out?">
      <p className="we-word">
        {word.parts.map((p, i) => (i !== hidden.at ? <span key={i}>{p}</span> : done ? <mark key={i}>{p}</mark> : <span key={i} className="we-bite" role="img" aria-label="missing letters" />))}
      </p>
      <p className="we-tip" role="status">{done ? 'Yes! That hit him.' : tried.length > 0 ? 'Not those ones. Listen again and pick another.' : ''}</p>
      {done ? (
        <Next onClick={onNext} />
      ) : (
        <>
          <div className="we-row" role="group" aria-label="Letters to pick from">
            {choices.map((c) => <button key={c} type="button" className="we-tile" disabled={tried.includes(c)} onClick={() => pick(c)}>{c}</button>)}
          </div>
          <Again onClick={() => say(word)} />
        </>
      )}
    </Card>
  );
}

/** From memory. The first slip shows which parts were right, the second shows the word to look at and copy. */
function Spell({ word, say, onRight, onWrong, onNext }: RoundProps) {
  useEffect(() => say(word), [word]);
  const [typed, setTyped] = useState('');
  const [slips, setSlips] = useState(0);
  const [right, setRight] = useState<boolean[] | null>(null);
  const [tip, setTip] = useState('');
  const [done, setDone] = useState(false);
  const check = () => {
    if (!typed.trim()) return;
    if (matches(word.word, typed)) {
      onRight(slips === 0);
      setDone(true);
      return;
    }
    const ok = rightParts(word.parts, word.word === word.word.toLowerCase() ? typed.trim().toLowerCase() : typed.trim());
    onWrong();
    setRight(ok);
    setTip(slipLine(word.word, typed) || spellingTip(word.parts, ok));
    setSlips(slips + 1);
    setTyped('');
  };
  if (done) {
    return (
      <Card title="You won it back!">
        <p className="we-word"><mark>{word.word}</mark></p>
        <Next onClick={onNext} />
      </Card>
    );
  }
  return (
    <Card title="Spell it to win it back">
      <Typed typed={typed} />
      <div className="we-tip" role="status">
        {slips > 1 ? <>The word is <strong>{word.word}</strong>. Look at it, then write it.</> : right && (
          <>
            {right.some((ok) => !ok) && <span className="we-parts">{word.parts.map((p, i) => <span key={i} className={right[i] ? undefined : 'is-gap'}>{right[i] ? p : <span aria-label="needs fixing">?</span>}</span>)}</span>}
            {tip}
          </>
        )}
      </div>
      <Again onClick={() => say(word)} />
      <LetterKeys typed={typed} onType={setTyped} onEnter={check} enter="Check" />
    </Card>
  );
}
