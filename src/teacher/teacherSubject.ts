/**
 * Which subject the teacher's class screens are showing: one switch in the class header, remembered on this computer. It only
 * changes what the teacher is looking at, never what their own games ask (that is src/literacy/subject.ts).
 */
import { useSyncExternalStore } from 'react';
import type { Subject } from '../literacy/subject';

export type { Subject };

const KEY = 'sgh-teacher-subject';
const watchers = new Set<() => void>();
let shown: Subject | null = null;

function read(): Subject {
  if (shown) return shown;
  try {
    return localStorage.getItem(KEY) === 'literacy' ? 'literacy' : 'maths';
  } catch {
    return 'maths';
  }
}

export function setTeacherSubject(subject: Subject): void {
  shown = subject;
  try {
    localStorage.setItem(KEY, subject);
  } catch {
    // Storage blocked: it holds until the page is reloaded.
  }
  watchers.forEach((changed) => changed());
}

const watch = (changed: () => void) => {
  watchers.add(changed);
  return () => void watchers.delete(changed);
};

export const useTeacherSubject = (): [Subject, (subject: Subject) => void] => [useSyncExternalStore(watch, read), setTeacherSubject];
