/**
 * The keyboard for a maths question box (QuestionModal, PracticalAsk), wherever the keyboard focus is: the box doesn't need
 * a click before the student can type (James, 24 Nov 2026). Digits, Backspace and Enter type the answer; 1 to 9 pick a
 * choice; Escape closes when the box allows it.
 *
 * The keys are read on the window, before the game's own keys (capture), and a key the box uses doesn't reach the game
 * (no flapping the bird while typing 7). Only the newest open box listens, so two boxes on screen never both type.
 * Keys typed into a text box, select or editable area, and keys with Ctrl, Cmd or Alt, are left alone.
 */
import { useEffect, useRef, type RefObject } from 'react';

/** The open boxes, oldest first; only the last one listens. */
const open: symbol[] = [];

function typingInField(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
}

/**
 * Calls `onKey` for each key press meant for the box. `onKey` returns true when it used the key (then the key goes no
 * further). Enter on a button inside the box is left to press that button.
 */
export function useQuestionKeys(box: RefObject<HTMLElement | null>, onKey: (event: KeyboardEvent) => boolean) {
  const latest = useRef(onKey);
  latest.current = onKey;
  useEffect(() => {
    const me = Symbol('question box');
    open.push(me);
    const listen = (e: KeyboardEvent) => {
      if (open[open.length - 1] !== me) return;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typingInField(e.target)) return;
      if (e.key === 'Enter' && e.target instanceof HTMLElement && e.target.closest('button') && box.current?.contains(e.target)) return;
      if (!latest.current(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', listen, true);
    return () => {
      window.removeEventListener('keydown', listen, true);
      const at = open.indexOf(me);
      if (at >= 0) open.splice(at, 1);
    };
  }, [box]);
}

/** The choice a number key picks (1 is the first), or undefined. */
export function choiceForKey<T>(key: string, choices: readonly T[] | undefined): T | undefined {
  return choices && /^[1-9]$/.test(key) ? choices[Number(key) - 1] : undefined;
}

/** A choice's text as typed: "12.5", "1 200" -> "1200". Null when it isn't a plain number (then 1-9 only pick by place). */
export function typedForm(label: string): string | null {
  const t = label.replace(/[\s  ,]/g, '');
  return /^-?\d+(\.\d+)?$/.test(t) ? t : null;
}

/**
 * Typing a number choice (James, 9 Dec 2026: typed 12.5 on a ruler question, the "1" picked choice 1, 2.5, and it was
 * marked wrong). When every choice is a plain number, digits and "." build what the pupil types: a choice whose number
 * is typed in full is picked once no other choice could still be meant. A single digit that starts no choice still picks
 * by place (1 is the first), as before.
 * Returns the buffer to keep, the index to pick now (if any), and the index to pick when the pupil pauses (if any).
 */
export function typeChoice(buffer: string, key: string, labels: readonly string[]): { buffer: string; pick?: number; onPause?: number } {
  const forms = labels.map(typedForm);
  const byPlace = buffer === '' && /^[1-9]$/.test(key) && Number(key) <= labels.length ? Number(key) - 1 : undefined;
  if (forms.some((f) => f === null)) return { buffer: '', pick: byPlace };
  const next = buffer + key;
  const could = forms.map((f, i) => (f!.startsWith(next) ? i : -1)).filter((i) => i >= 0);
  if (!could.length) return buffer === '' ? { buffer: '', pick: byPlace } : { buffer };
  const exact = forms.findIndex((f) => f === next);
  if (exact >= 0 && could.length === 1) return { buffer: '', pick: exact };
  // Still typing: on a pause, the choice typed in full, else a lone digit picks by place.
  return { buffer: next, onPause: exact >= 0 ? exact : next.length === 1 ? byPlace : undefined };
}
