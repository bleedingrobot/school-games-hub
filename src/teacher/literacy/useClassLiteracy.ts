import { useCallback, useEffect, useState } from 'react';
import { fetchClassLiteracy, type ClassLiteracy } from '../../data/literacy';
import { FriendlyError } from '../../data/profile';
import { clearShortCache, shortCache } from '../shortCache';

export const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');

/** A class's literacy, shared by the panels on one page. */
export function useClassLiteracy(classId: string): { data: ClassLiteracy | null; failed: string | null; reload: () => void } {
  const [data, setData] = useState<ClassLiteracy | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let live = true;
    shortCache(`literacy:${classId}`, () => fetchClassLiteracy(classId)).then(
      (got) => {
        if (!live) return;
        setData(got);
        setFailed(null);
      },
      (error) => live && setFailed(errorText(error)),
    );
    return () => {
      live = false;
    };
  }, [classId, tries]);
  const reload = useCallback(() => {
    clearShortCache();
    setTries((n) => n + 1);
  }, []);
  return { data, failed, reload };
}
