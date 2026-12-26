import { useCallback, useEffect, useState } from 'react';
import { saveMySubject } from '../data/literacy';
import type { Subject } from './subject';

/**
 * Tells the server which subject this home page is for, so the games opened from it ask the right questions. `saved` is false
 * until it knows: the literacy page holds its games back until then, as they would ask maths.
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
  return { saved: state === 'saved', failed: state === 'failed', retry: useCallback(() => setTries((n) => n + 1), []) };
}
