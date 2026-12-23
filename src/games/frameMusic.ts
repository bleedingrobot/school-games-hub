/**
 * The 🎵 switch for a game that runs in its own frame with its Hub and Goals buttons inside it (the ports in public/):
 * the hub page adds one more button right after the game's Goals button, in the game's own button style, so it sits in
 * that row and never floats over the game. The frame is the same site, so the page can reach into it; the game's own
 * files are not touched. Only added when the game has a track (the same rule as <MusicButton>).
 */
import { useEffect, useRef, type RefObject } from 'react';
import { useMusicSwitch } from './GameMusic';

const MARK = 'data-hub-music';

/** A copy of `anchor` (its classes, and its insides when it is built from parts) that says Music. */
function musicCopy(anchor: Element): HTMLElement {
  const copy = anchor.cloneNode(anchor.childElementCount > 0) as HTMLElement;
  for (const a of ['id', 'data-action', 'data-id', 'data-key', 'title', 'hidden']) copy.removeAttribute(a);
  copy.setAttribute(MARK, '');
  copy.setAttribute('type', 'button');
  copy.setAttribute('aria-label', 'Music');
  const wordy = /[a-z]/i.test(anchor.textContent ?? '');
  const parts = copy.querySelectorAll('*');
  if (!parts.length) copy.textContent = wordy ? '🎵 Music' : '🎵';
  else {
    // Built from an icon and a word (Moon Touchdown's rail, Monster Skyway's round buttons): swap each for ours.
    const leaves = [...parts].filter((p) => p.childElementCount === 0 && (p.textContent ?? '').trim() !== '');
    const word = wordy ? leaves.pop() : undefined;
    if (word) word.textContent = 'Music';
    const icon = leaves[0] ?? copy.querySelector('svg')?.parentElement;
    if (icon) {
      icon.textContent = '🎵';
      // These two have dark buttons with white icons: the note is drawn white to match.
      (icon as HTMLElement).style.filter = 'brightness(0) invert(1)';
    }
  }
  return copy;
}

/** `after` picks the game's Goals button(s); `up` is true once the game in the frame has said it is ready. */
export function useFrameMusic(frame: RefObject<HTMLIFrameElement | null>, up: boolean, after: string) {
  const { has, playing, toggle } = useMusicSwitch();
  const tap = useRef(toggle);
  tap.current = toggle;
  useEffect(() => {
    const doc = up && has ? frame.current?.contentDocument : null;
    if (!doc?.body) return;
    const show = (b: HTMLElement) => {
      b.setAttribute('aria-pressed', String(playing));
      b.title = playing ? 'Music is on: tap to turn it off' : 'Music is off: tap to turn it on';
      b.style.textDecoration = playing ? '' : 'line-through';
      b.style.opacity = playing ? '' : '0.7';
    };
    const add = () => {
      doc.querySelectorAll(after).forEach((anchor) => {
        // In a list of buttons (Moon Touchdown's rail) the copy gets a list item of its own.
        const slot = anchor.parentElement?.tagName === 'LI' ? anchor.parentElement : anchor;
        const next = slot.nextElementSibling;
        if (next?.hasAttribute(MARK) || next?.querySelector(`[${MARK}]`)) return;
        const b = musicCopy(anchor);
        b.addEventListener('click', (e) => { e.stopPropagation(); tap.current(); });
        if (slot === anchor) slot.after(b);
        else {
          const li = slot.cloneNode(false) as Element;
          li.append(b);
          slot.after(li);
        }
        show(b);
      });
    };
    add();
    doc.querySelectorAll<HTMLElement>(`[${MARK}]`).forEach(show);
    // The games redraw their menus: put the button back whenever its Goals button is drawn again.
    const watch = new MutationObserver(add);
    watch.observe(doc.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [frame, up, has, playing, after]);
}
