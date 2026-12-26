/**
 * The subject picked after signing in, kept for this visit only (this browser tab) and for this person only. The games' server
 * is told separately (useSubjectSaved.ts).
 */
import { useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../auth/AuthContext';
import { fetchLiteracyOpen } from '../data/literacy';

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

const OPEN_KEY = 'sgh-literacy-open:';
const openNow = new Map<string, boolean>();

function readOpen(me: string): boolean {
  try {
    return openNow.get(me) ?? localStorage.getItem(OPEN_KEY + me) === '1';
  } catch {
    return false;
  }
}

/** The home page's answer says whether this student's class has literacy open; the device remembers it for the next visit. */
export function noteLiteracyOpen(me: string, open: boolean): void {
  const same = readOpen(me) === open;
  if (same && openNow.has(me)) return;
  openNow.set(me, open);
  if (same) return void watchers.forEach((changed) => changed());
  try {
    if (open) localStorage.setItem(OPEN_KEY + me, '1');
    else localStorage.removeItem(OPEN_KEY + me);
  } catch {
    // Storage blocked: it holds until the page is reloaded.
  }
  watchers.forEach((changed) => changed());
}

/**
 * May this person use literacy? Teachers always; a student once a school admin has opened it to their class (the teacher area's
 * Literacy tab). The database checks it again for every question, so this only decides what the page shows.
 */
export function useLiteracyOpen(): boolean {
  const { profile } = useAuth();
  const me = profile?.id;
  const student = useSyncExternalStore(watch, () => !!me && readOpen(me));
  return !!me && (profile.role === 'teacher' || student);
}

/**
 * Do we know yet whether literacy is open to this person? The home page's answer says so. A page opened straight from a link
 * (a QR code, a bookmark, a reload) asks once instead; without an answer, what the device remembers stands.
 */
export function useLiteracyKnown(): boolean {
  const { profile } = useAuth();
  const me = profile?.id;
  const teacher = profile?.role === 'teacher';
  const known = useSyncExternalStore(watch, () => !me || teacher || openNow.has(me));
  useEffect(() => {
    if (!me || known) return;
    fetchLiteracyOpen().then(
      (open) => openNow.has(me) || noteLiteracyOpen(me, open),
      () => openNow.has(me) || noteLiteracyOpen(me, readOpen(me)),
    );
  }, [me, known]);
  return known;
}

/** The subject any page is for: maths unless this person may use literacy and picked it. */
export function useSubject(): Subject {
  const open = useLiteracyOpen();
  const picked = usePickedSubject();
  return picked === 'literacy' && open ? 'literacy' : 'maths';
}
