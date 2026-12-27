/**
 * While Literacy is picked, shows "literacy" where a game's own words say "maths" (words.ts), on the screen, to a screen reader and in
 * the read-aloud voice, so no game needs its words written twice. A question's own words are left alone (`data-own-words`). Does
 * nothing for maths.
 */
import { useEffect } from 'react';
import { setGameWords } from '../speech';
import { useSubject } from './subject';
import { literacyWords } from './words';

const SAID = ['aria-label', 'title', 'alt', 'placeholder'];

/** A game's own frame (public/<game>/) is a page of its own: it is found, and followed, like the hub's. */
function follow(root: Node, frames: (frame: HTMLIFrameElement) => void): () => void {
  /** Inside a question (`data-own-words`), only its title and note (`data-game-words`) are the game's. */
  const mine = (el: Element | null) => !el?.closest('[data-own-words], [data-game-words]')?.hasAttribute('data-own-words');
  const swap = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const now = node.nodeValue ?? '';
      const next = literacyWords(now);
      if (next !== now && mine(node.parentElement)) node.nodeValue = next;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (el.localName === 'script' || el.localName === 'style') return;
      for (const name of SAID) {
        const now = el.getAttribute(name);
        const next = now && literacyWords(now);
        if (next && next !== now && mine(el)) el.setAttribute(name, next);
      }
      if (el.localName === 'iframe') frames(el as HTMLIFrameElement);
      node.childNodes.forEach(swap);
    }
  };
  swap(root);
  const seen = new MutationObserver((changes) =>
    changes.forEach((c) => {
      if (c.type === 'childList') c.addedNodes.forEach(swap);
      else swap(c.target);
    }),
  );
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: SAID });
  return () => seen.disconnect();
}

export function SubjectWords() {
  const literacy = useSubject() === 'literacy';
  useEffect(() => {
    if (!literacy) return;
    const stops = new Set<() => void>([setGameWords(literacyWords)]);
    const known = new WeakSet<HTMLIFrameElement>();
    const frames = (frame: HTMLIFrameElement) => {
      if (known.has(frame)) return;
      known.add(frame);
      const start = () => {
        // Another site's page (a video) can't be read, and needs nothing.
        const body = frame.contentDocument?.body;
        if (body) stops.add(follow(body, frames));
      };
      frame.addEventListener('load', start);
      stops.add(() => frame.removeEventListener('load', start));
      start();
    };
    stops.add(follow(document.body, frames));
    return () => stops.forEach((stop) => stop());
  }, [literacy]);
  return null;
}
