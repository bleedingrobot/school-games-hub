/**
 * What the hub's own address (`/`) shows: the one home page, for both subjects (docs/plans/literacy-in-hub/PLAN.md). Someone with
 * literacy open picks Maths or Literacy once per visit and can swap with the bar at the top; the pick only changes what the games
 * ask and which games show (`useSubject`). Everyone else gets the home page exactly as before (switch.ts).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import { saveSubject, usePickedSubject, type Subject } from './subject';
import { literacyOpenTo } from './switch';
import { useSubjectSaved } from './useSubjectSaved';
import './literacy.css';

const SUBJECTS: { id: Subject; name: string; emoji: string; line: string }[] = [
  { id: 'maths', name: 'Maths', emoji: '🧮', line: 'Number games, quests and training' },
  { id: 'literacy', name: 'Literacy', emoji: '📖', line: 'Spelling, reading and word games' },
];

export function SubjectHome({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const subject = usePickedSubject();
  const [swapped, setSwapped] = useState(false);
  const open = !!profile && literacyOpenTo(profile.role);
  const { saved, failed, retry } = useSubjectSaved(open ? subject : null);
  if (!open) return children;

  const pick = (next: Subject) => saveSubject(profile.id, next);
  if (subject === null) return <SubjectPicker onPick={pick} />;
  // The games wait until the server knows the subject, or they would ask the other one.
  const wait = !saved && (swapped || subject === 'literacy');
  return (
    <>
      <div className="lit-bar" role="group" aria-label="Subject">
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="lit-bar__pick"
            aria-pressed={s.id === subject}
            onClick={() => {
              if (s.id === subject) return;
              setSwapped(true);
              pick(s.id);
            }}
          >
            <span aria-hidden="true">{s.emoji}</span> {s.name}
          </button>
        ))}
      </div>
      {failed && (
        <p role="alert">
          We couldn’t switch the games to {subject}. <button type="button" className="button" onClick={retry}>Try again</button>
        </p>
      )}
      <div inert={wait} className={wait ? 'lit-home is-waiting' : 'lit-home'}>
        {children}
      </div>
    </>
  );
}

function SubjectPicker({ onPick }: { onPick: (subject: Subject) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="lit-pick">
      <h1 className="page-title" tabIndex={-1} ref={heading}>
        What would you like to do?
      </h1>
      <div className="lit-pick__choices">
        {SUBJECTS.map((s) => (
          <button key={s.id} type="button" className={`lit-pick__card lit-pick__card--${s.id}`} onClick={() => onPick(s.id)}>
            <span className="lit-pick__emoji" aria-hidden="true">{s.emoji}</span>
            <span className="lit-pick__name">{s.name}</span>
            <span className="lit-pick__line">{s.line}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
