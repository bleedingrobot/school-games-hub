/**
 * The subject picked after signing in, kept for this visit only (this browser tab) and for this person only. The games' server
 * is told separately (useSubjectSaved.ts).
 */
import { useSyncExternalStore } from 'react';
import { useAuth } from '../auth/AuthContext';
import { literacyOpenTo } from './switch';

export type Subject = 'maths' | 'literacy';

const KEY = 'sgh-subject';
const watchers = new Set<() => void>();
/** Where storage is blocked, the pick lasts until the page is reloaded. */
let unsaved = '';

export function readSubject(me: string): Subject | null {
  let saved = unsaved;
  try {
    saved = sessionStorage.getItem(KEY) ?? unsaved;
  } catch {
    // Storage blocked.
  }
  const [who, subject] = saved.split('|');
  return who === me && (subject === 'maths' || subject === 'literacy') ? subject : null;
}

export function saveSubject(me: string, subject: Subject): void {
  try {
    sessionStorage.setItem(KEY, `${me}|${subject}`);
  } catch {
    unsaved = `${me}|${subject}`;
  }
  watchers.forEach((changed) => changed());
}

const watch = (changed: () => void) => {
  watchers.add(changed);
  return () => void watchers.delete(changed);
};

/** What this person picked this visit, or null when they haven't been asked yet. */
export function usePickedSubject(): Subject | null {
  const me = useAuth().profile?.id;
  return useSyncExternalStore(watch, () => (me ? readSubject(me) : null));
}

/** The subject any page is for: maths unless this person may use literacy and picked it. */
export function useSubject(): Subject {
  const role = useAuth().profile?.role;
  const picked = usePickedSubject();
  return picked === 'literacy' && literacyOpenTo(role) ? 'literacy' : 'maths';
}
