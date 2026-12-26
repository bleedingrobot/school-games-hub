/**
 * The games' own words say "maths" ("One maths answer for a boost"), in about a thousand places. While Literacy is picked this
 * shows "literacy" there instead, on the screen and to a screen reader, so no game needs its words written twice. Names keep
 * theirs (Maths Monsters, Dragon Maths). Does nothing for maths.
 */
import { useEffect } from 'react';
import { useSubject } from './subject';

const LITERACY: Record<string, string> = { maths: 'literacy', Maths: 'Literacy', MATHS: 'LITERACY' };
export const literacyWords = (text: string): string =>
  text.replace(/(Dragon )?\b(maths|Maths|MATHS)\b( Monsters)?/g, (all, before, word: string, after) => (before || after ? all : LITERACY[word]));

const SAID = ['aria-label', 'title', 'alt', 'placeholder'];

function swap(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const now = node.nodeValue ?? '';
    const next = literacyWords(now);
    if (next !== now) node.nodeValue = next;
  } else if (node instanceof Element) {
    for (const name of SAID) {
      const now = node.getAttribute(name);
      const next = now && literacyWords(now);
      if (next && next !== now) node.setAttribute(name, next);
    }
    node.childNodes.forEach(swap);
  }
}

export function SubjectWords() {
  const literacy = useSubject() === 'literacy';
  useEffect(() => {
    if (!literacy) return;
    swap(document.body);
    const seen = new MutationObserver((changes) =>
      changes.forEach((c) => {
        if (c.type === 'childList') c.addedNodes.forEach(swap);
        else swap(c.target);
      }),
    );
    seen.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: SAID });
    return () => seen.disconnect();
  }, [literacy]);
  return null;
}
