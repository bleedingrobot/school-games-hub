/**
 * Round every game that can ask both subjects: the game opens once the server knows the subject this page shows, however the
 * student got here (the home page, a link, a second tab). Without it a game could ask literacy under a page that says maths.
 * Nothing waits for anyone literacy isn't open to.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { useLiteracyKnown, useLiteracyOpen, useSubject } from './subject';
import { useSubjectSaved } from './useSubjectSaved';

export function SubjectGate({ children }: { children: ReactNode }) {
  useLiteracyKnown();
  const open = useLiteracyOpen();
  const subject = useSubject();
  const { saved, failed, retry } = useSubjectSaved(open ? subject : null);
  // A game already going is never closed.
  const [going, setGoing] = useState(false);
  useEffect(() => {
    if (saved) setGoing(true);
  }, [saved]);
  if (!open || saved || going) return children;
  if (!failed) return <p className="loading" role="status">Loading…</p>;
  return (
    <p className="loading" role="alert">
      We couldn’t get your {subject} questions ready. <button type="button" className="button" onClick={retry}>Try again</button>
    </p>
  );
}

/** On a game that only asks maths, while Literacy is picked (reached by a link or an invite: the home page doesn't show it). */
export function MathsOnlyNote() {
  if (useSubject() !== 'literacy') return null;
  return <p className="lit-maths-only" role="status">🧮 This game asks maths questions, not literacy.</p>;
}
