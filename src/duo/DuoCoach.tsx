/**
 * The coach in a guided first match (Five Lands, Rumblewild, Tower Tussle): one short line at a time, about what is on the
 * table now. A line to read has a "Got it" button; a line to do goes when it has been done. Each game's own coach.ts picks the
 * line from what the pupil can see, and lights up the part of the screen named by `at`.
 */
import { useCallback, useState } from 'react';
import { speak } from '../speech';
import './duo.css';

export interface Lesson {
  id: string;
  say: string;
  /** Something to read: it stays until "Got it". */
  read?: boolean;
  /** Which part of the screen to light up (the game's own names). */
  at?: string;
}

/** What has been read in this match, and the button that says so. */
export function useCoach() {
  const [read, setRead] = useState<ReadonlySet<string>>(() => new Set());
  const gotIt = useCallback((id: string) => setRead((s) => new Set(s).add(id)), []);
  return { read, gotIt };
}

export function DuoCoach({ lesson, folder, onGotIt, className = '' }: { lesson: Lesson; folder: string; onGotIt: (id: string) => void; className?: string }) {
  return (
    <section className={`duo-coach ${className}`} aria-label="Coach" key={lesson.id}>
      <p role="status">{lesson.say}</p>
      <button type="button" className="duo-coach__say" onClick={() => speak(lesson.say, folder)} aria-label="Hear it">🔈</button>
      {lesson.read && <button type="button" className="duo-coach__ok" onClick={() => onGotIt(lesson.id)}>Got it</button>}
    </section>
  );
}
