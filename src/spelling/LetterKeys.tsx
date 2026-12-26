/**
 * Our own letter keys, not a text box: an iPad's own keyboard would offer the finished word above its keys, and a browser would
 * underline a wrong one. A laptop's keyboard types too. The keys are the same for every word, so they never give one away.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './letterKeys.css';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
export const LONGEST = 34;
const LONG: Record<string, string> = { a: 'ā', e: 'ē', i: 'ī', o: 'ō', u: 'ū', A: 'Ā', E: 'Ē', I: 'Ī', O: 'Ō', U: 'Ū' };
const SHORT = Object.fromEntries(Object.entries(LONG).map(([s, l]) => [l, s]));

/** Puts a macron on the last vowel typed, or takes it off again. */
export function withMacron(typed: string): string {
  const last = typed.slice(-1);
  const swap = LONG[last] ?? SHORT[last];
  return swap ? typed.slice(0, -1) + swap : typed;
}

export function LetterKeys({ typed, onType, onEnter, enter, disabled = false }: { typed: string; onType: (next: string) => void; onEnter: () => void; enter: string; disabled?: boolean }) {
  const [capital, setCapital] = useState(false);
  const add = (letter: string) => {
    if (typed.length < LONGEST) onType(typed + (capital ? letter.toUpperCase() : letter));
    setCapital(false);
  };
  const keys = useRef({ typed, onType, onEnter, disabled });
  keys.current = { typed, onType, onEnter, disabled };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keys.current;
      if (e.ctrlKey || e.metaKey || k.disabled) return;
      const button = e.target instanceof Element ? e.target.closest('button, a') : null;
      const letter = e.key === '’' || e.key === '`' ? "'" : e.key;
      if (/^[a-zāēīōū' -]$/i.test(letter)) {
        if (letter === ' ' && button && !button.classList.contains('lk-key')) return; // the space bar still presses a button that has the focus
        if (k.typed.length < LONGEST) k.onType(k.typed + letter);
      } else if (e.key === 'Backspace') k.onType(k.typed.slice(0, -1));
      else if (e.key === 'Enter' && !e.repeat && (!button || button.classList.contains('lk-key'))) k.onEnter();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const key = (letter: string, label?: string) => (
    <button
      key={letter}
      type="button"
      className="lk-key"
      disabled={disabled}
      style={{ '--lk-abc': letter.charCodeAt(0) } as CSSProperties}
      aria-label={label}
      onClick={() => add(letter)}
    >
      {capital ? letter.toUpperCase() : letter}
    </button>
  );
  return (
    <div className="lk" role="group" aria-label="Letters">
      {ROWS.map((row, r) => (
        <div className="lk-row" key={row}>
          {r === 2 && (
            <button type="button" className="lk-key lk-key--capital" aria-pressed={capital} aria-label="Capital letter" disabled={disabled} onClick={() => setCapital(!capital)}>⇧</button>
          )}
          {[...row].map((letter) => key(letter))}
          {r === 2 && <button type="button" className="lk-key lk-key--rub" disabled={disabled} onClick={() => onType(typed.slice(0, -1))} aria-label="Rub out the last letter">⌫</button>}
        </div>
      ))}
      <div className="lk-row lk-row--last">
        {key("'", 'Apostrophe')}
        {key('-', 'Hyphen')}
        <button type="button" className="lk-key lk-key--macron" disabled={disabled || withMacron(typed) === typed} onClick={() => onType(withMacron(typed))} aria-label="Macron on the last vowel">ā</button>
        <button type="button" className="lk-key lk-key--space" disabled={disabled} onClick={() => add(' ')}>space</button>
        <button type="button" className="lk-key lk-key--enter" disabled={disabled} onClick={onEnter}>{enter}</button>
      </div>
    </div>
  );
}

/** What has been typed, big. Read out letter by letter. */
export function Typed({ typed }: { typed: string }) {
  return (
    <p className="lk-typed" role="img" aria-label={typed ? `You have typed ${[...typed].map((c) => (c === ' ' ? 'space' : c)).join(' ')}` : 'Nothing typed yet'}>
      {typed}
      <span className="lk-caret" />
    </p>
  );
}
