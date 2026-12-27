/**
 * "My maths focus" on a student's home page (FocusCard.tsx). Loaded on its own so the maths code stays out of the home page's first
 * download. On the home page it takes its part of the page's one request (`homePage`, null while that is on its way); anywhere else
 * it asks for itself. Given the maths path (`path`), it becomes the home page's one "My maths" box, with the path under the focus.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { clearMyFocus, fetchMyFocus, saveMyFocus } from '../data/focus';
import { partOf, type HomePage } from '../data/homePage';
import { AUTO_FOCUS, hasFocus, parseFocus, type MathsFocus } from '../../shared/maths/focus';
import { FocusCard } from './FocusCard';

export default function MathsFocusCard({ homePage, path }: { homePage?: Promise<HomePage> | null; path?: ReactNode }) {
  const [focus, setFocus] = useState<MathsFocus | null>(null);

  useEffect(() => {
    if (homePage === null) return;
    let current = true;
    // Like fetchMyFocus: if it can't be read, the answer is auto.
    void partOf(homePage, 'focus', parseFocus, fetchMyFocus)
      .catch(() => AUTO_FOCUS)
      .then((f) => current && setFocus(f));
    return () => {
      current = false;
    };
  }, [homePage]);

  if (!focus) return null;
  // A focus with no skill the games can ask today is auto.
  const source = hasFocus(focus) ? focus.source : 'auto';
  return (
    <FocusCard
      subject="maths"
      title={path ? 'My maths' : 'My maths focus'}
      focus={{ ...(focus as MathsFocus), source }}
      save={async (skills, onlyThese) => setFocus(await saveMyFocus(skills, onlyThese))}
      clear={async () => setFocus(await clearMyFocus())}
    >
      {path}
    </FocusCard>
  );
}
