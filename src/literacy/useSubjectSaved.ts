import { useCallback, useEffect, useState } from 'react';
import { saveMySubject } from '../data/literacy';
import type { Subject } from './subject';

/**
 * Tells the server which subject this page is for, so its games ask the right questions. `saved` is false until it knows. Coming
 * back to a page says it again, as another tab or device may have picked the other subject meanwhile.
 */
export function useSubjectSaved(subject: Subject | null): { saved: boolean; failed: boolean; retry: () => void } {
  const [state, setState] = useState<'saving' | 'saved' | 'failed'>('saving');
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!subject) return;
    let live = true;
    setState('saving');
    saveMySubject(subject).then(
      () => live && setState('saved'),
      () => live && setState('failed'),
    );
    return () => {
      live = false;
    };
  }, [subject, tries]);
  useEffect(() => {
    if (!subject) return;
    const again = () => {
      if (document.visibilityState === 'visible') void saveMySubject(subject).catch(() => {});
    };
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, [subject]);
  return { saved: state === 'saved', failed: state === 'failed', retry: useCallback(() => setTries((n) => n + 1), []) };
}
