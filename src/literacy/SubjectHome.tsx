/**
 * What the hub's own address (`/`) shows. Someone with literacy open picks Maths or Literacy once per visit, and can swap
 * with the bar at the top of either home page. Everyone else gets the maths home page exactly as before (switch.ts).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { readSubject, saveSubject, type Subject } from './subject';
import { literacyOpenTo } from './switch';
import { useSubjectSaved } from './useSubjectSaved';
import './literacy.css';

const SUBJECTS: { id: Subject; name: string; emoji: string; line: string }[] = [
  { id: 'maths', name: 'Maths', emoji: '🧮', line: 'Number games, quests and training' },
  { id: 'literacy', name: 'Literacy', emoji: '📖', line: 'Spelling and word games' },
];

export function SubjectHome({ maths }: { maths: ReactNode }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(() => (profile ? readSubject(profile.id) : null));
  const open = !!profile && literacyOpenTo(profile.role);
  useSubjectSaved(open && subject === 'maths' ? 'maths' : null);
  if (!open) return maths;
  if (subject === 'literacy') return <Navigate to="/literacy" replace />;

  const pick = (next: Subject) => {
    saveSubject(profile.id, next);
    if (next === 'literacy') void navigate('/literacy');
    else setSubject(next);
  };
  if (subject === null) return <SubjectPicker onPick={pick} />;
  return (
    <>
      <SubjectBar now="maths" onPick={pick} />
      {maths}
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

/** Maths or Literacy, at the top of both home pages. */
export function SubjectBar({ now, onPick }: { now: Subject; onPick: (subject: Subject) => void }) {
  return (
    <div className="lit-bar" role="group" aria-label="Subject">
      {SUBJECTS.map((s) => (
        <button key={s.id} type="button" className="lit-bar__pick" aria-pressed={s.id === now} onClick={() => s.id !== now && onPick(s.id)}>
          <span aria-hidden="true">{s.emoji}</span> {s.name}
        </button>
      ))}
    </div>
  );
}
