/**
 * A first try or a test, one word at a time: hear the word, its sentence and the word again, as often as you like, then type it.
 * No timer, and no marks until the end. Each word saves before the next one opens, so a refresh carries on at the same word.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { slipLine } from '../../shared/spelling/marks';
import { useKeepAwake } from '../lib/keepAwake';
import { rightParts } from '../literacy/word-wizards/rules';
import { finishGo, saveWord, type Go, type GoWord } from './data';
import { LetterKeys, Typed } from './LetterKeys';
import { hush, loadAhead, sayInTest } from './say';

export function SpellingGo({ go: opened, onLeave }: { go: Go; onLeave: () => void }) {
  useKeepAwake();
  const [go, setGo] = useState(opened);
  const total = go.words.length;
  const firstLeft = go.words.findIndex((w) => w.typed === null);
  // Where they were: the first word with nothing saved. All of them saved: the last look before handing in.
  const [at, setAt] = useState(firstLeft < 0 ? total : firstLeft);
  const [started, setStarted] = useState(false);
  useEffect(() => hush, []);

  const finish = async () => setGo(await finishGo(go.id));
  const saved = (typed: string) => {
    setGo((g) => ({ ...g, words: g.words.map((w, i) => (i === at ? { ...w, typed } : w)) }));
    setAt(go.words.findIndex((w, i) => i !== at && w.typed === null) >= 0 ? nextBlank(go.words, at) : total);
  };

  if (go.done) return <Marks go={go} onLeave={onLeave} />;
  return (
    <div className="sp-full">
      <header className="sp-full__top">
        <button type="button" className="sp-link" onClick={onLeave}>Save and leave</button>
        <strong>{go.kind === 'test' ? 'Spelling test' : 'First try'}</strong>
        <span className="sp-count">{started && at < total ? `Word ${at + 1} of ${total}` : `${total} words`}</span>
      </header>
      <progress className="sp-bar" max={total} value={go.words.filter((w) => w.typed !== null).length} aria-label="Words done" />
      <main className="sp-full__main">
        {!started ? (
          <section className="sp-card sp-card--mid">
            <h1 className="sp-big">{go.kind === 'test' ? (at > 0 ? 'Ready to carry on?' : 'Ready for your test?') : at > 0 ? 'Ready to carry on?' : 'Your first try'}</h1>
            <p>Put your headphones on. You’ll hear each word, then a sentence with the word in it, then the word again. Listen as many times as you like.</p>
            <p>{go.kind === 'test' ? 'There’s no timer. You’ll see how you went at the end.' : 'There’s no timer. This only finds the words to practise.'}</p>
            <button type="button" className="sp-go" autoFocus onClick={() => setStarted(true)}>{at > 0 ? 'Carry on' : 'Start'}</button>
          </section>
        ) : at < total ? (
          <OneWord key={at} go={go.id} pos={at} word={go.words[at]} next={go.words[at + 1]} last={go.words.filter((w) => w.typed === null).length <= 1} onSaved={saved} onLeave={onLeave} />
        ) : (
          <HandIn words={go.words} test={go.kind === 'test'} onChange={setAt} onFinish={finish} />
        )}
      </main>
    </div>
  );
}

/** The next word with nothing saved after this one, going round to the start if need be. */
function nextBlank(words: GoWord[], at: number): number {
  for (let i = 1; i < words.length; i++) {
    const n = (at + i) % words.length;
    if (words[n].typed === null) return n;
  }
  return words.length;
}

function OneWord({ go, pos, word, next, last, onSaved, onLeave }: { go: number; pos: number; word: GoWord; next?: GoWord; last: boolean; onSaved: (typed: string) => void; onLeave: () => void }) {
  const [typed, setTyped] = useState(word.typed ?? '');
  const [saving, setSaving] = useState(false);
  const [bad, setBad] = useState('');
  const [quiet, setQuiet] = useState(false);
  const [sure, setSure] = useState(false);
  const [closed, setClosed] = useState(false);
  const play = useCallback(() => {
    setQuiet(false);
    sayInTest(word, () => setQuiet(true));
  }, [word]);
  // Said once when the word opens. (The ref keeps React's double run in development from saying it twice.)
  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    play();
    loadAhead(next);
  }, [play, next]);

  const save = async () => {
    if (saving || closed) return;
    if (!typed.trim() && !sure) {
      setSure(true);
      return;
    }
    setSaving(true);
    setBad('');
    try {
      const r = await saveWord(go, pos, typed.trim());
      if (r === 'ok') {
        hush();
        onSaved(typed.trim());
        return;
      }
      setClosed(true);
      setBad(r === 'done' ? 'You have already handed this one in.' : 'Your teacher has closed this. The words you did are saved.');
    } catch (e) {
      setBad((e as Error).message);
    }
    setSaving(false);
  };
  return (
    <section className="sp-word">
      <h1 className="sp-word__ask">Spell the word you hear</h1>
      <button type="button" className="sp-hear" onClick={play}><span aria-hidden="true">🔊</span> Hear it again</button>
      <Typed typed={typed} />
      <p className={`sp-word__say${bad || quiet ? ' sp-bad' : ''}`} role={bad || quiet ? 'alert' : 'status'}>
        {bad || (quiet ? 'The sound didn’t play. Check the internet, then tap Hear it again.' : sure && !typed.trim() ? 'Nothing typed yet. Have a go, or tap Skip to leave it blank.' : '')}
      </p>
      {closed ? (
        <button type="button" className="sp-go" onClick={onLeave}>Back to Spelling</button>
      ) : (
        <LetterKeys typed={typed} onType={setTyped} onEnter={() => void save()} disabled={saving} enter={saving ? 'Saving…' : sure && !typed.trim() ? 'Skip' : last ? 'Finish' : 'Next'} />
      )}
    </section>
  );
}

function HandIn({ words, test, onChange, onFinish }: { words: GoWord[]; test: boolean; onChange: (at: number) => void; onFinish: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const go = async () => {
    setBusy(true);
    setBad('');
    try {
      await onFinish();
    } catch (e) {
      setBad((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section className="sp-card sp-card--mid">
      <h1 className="sp-big">Check your words</h1>
      <p>Tap a word to hear it again and change it. When you’re happy, {test ? 'hand in your test' : 'finish your first try'}.</p>
      <ol className="sp-check">
        {words.map((w, i) => (
          <li key={i}><button type="button" onClick={() => onChange(i)} disabled={busy} aria-label={`Word ${i + 1}: ${w.typed || 'left blank'}. Change it`}><span className="sp-check__n">{i + 1}</span> {w.typed || <em>left blank</em>}</button></li>
        ))}
      </ol>
      {bad && <p className="sp-bad" role="alert">{bad}</p>}
      <button type="button" className="sp-go" disabled={busy} onClick={() => void go()}>{busy ? 'One moment…' : test ? 'Hand in my test' : 'Finish'}</button>
    </section>
  );
}

function Marks({ go, onLeave }: { go: Go; onLeave: () => void }) {
  const right = go.words.filter((w) => w.right).length;
  const missed = go.words.filter((w) => !w.right);
  const wonBack = go.kind === 'test' ? go.words.filter((w) => w.back && w.right) : [];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="sp-full">
      <header className="sp-full__top">
        <button type="button" className="sp-link" onClick={onLeave}>← Back to Spelling</button>
      </header>
      <main className="sp-full__main">
        <section className="sp-card sp-card--mid">
          <h1 className="sp-big" tabIndex={-1} ref={heading}>You spelled {right} of {go.words.length}</h1>
          {wonBack.length > 0 && <p className="sp-win">★ You remembered {wonBack.map((w) => w.word).join(', ')} from before!</p>}
          <p>{missed.length === 0 ? 'Every word is right!' : go.kind === 'test' ? 'The words you missed come back in your next test, so you can win them back.' : 'Now you know which words to practise.'}</p>
          {missed.length > 0 && (
            <ul className="sp-marks">
              {missed.map((w) => (
                <li key={w.word}>
                  <Fixed word={w.word!} parts={w.parts ?? [w.word!]} typed={w.typed ?? ''} />
                  <button type="button" className="sp-hear sp-hear--small" aria-label={`Hear ${w.word}`} onClick={() => sayInTest(w)}><span aria-hidden="true">🔊</span></button>
                </li>
              ))}
            </ul>
          )}
          {right > 0 && (
            <>
              <h2 className="sp-card__title">Words you spelled right</h2>
              <ul className="sp-words">{go.words.filter((w) => w.right).map((w) => <li key={w.word}>{w.word}</li>)}</ul>
            </>
          )}
          <button type="button" className="sp-go" onClick={onLeave}>Done</button>
        </section>
      </main>
    </div>
  );
}

/** The word in its parts with only the wrong ones lit, and what was typed under it. */
export function Fixed({ word, parts, typed, who = 'You' }: { word: string; parts: string[]; typed: string; who?: 'You' | 'They' }) {
  const lower = word === word.toLowerCase();
  const ok = rightParts(parts, lower ? typed.toLowerCase() : typed);
  const line = slipLine(word, typed);
  const allThere = ok.every(Boolean);
  return (
    <div className="sp-fix">
      <span className="sp-fix__word" aria-label={word}>
        {parts.map((p, i) => <span key={i} aria-hidden="true" className={ok[i] ? undefined : 'sp-fix__lit'}>{p === ' ' ? '\u00a0' : p}</span>)}
      </span>
      {typed.trim() && <span className="sp-fix__typed">{who} wrote: {typed}</span>}
      {(line || (allThere && typed.trim())) && <span className="sp-fix__why">{line || 'All the right letters are there, with something extra.'}</span>}
    </div>
  );
}
