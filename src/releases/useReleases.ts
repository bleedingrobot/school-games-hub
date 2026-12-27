import { useEffect, useState } from 'react';
import { readSettings } from '../data/classSettings';
import { readReleases, type Releases } from '../data/gameReleases';

/** Which games are out, just out and coming for the signed-in person, or null (loading, or no rollout). No request of its own: it is in the settings row. */
export function useReleases(): Releases | null {
  const [releases, setReleases] = useState<Releases | null>(null);
  useEffect(() => {
    let current = true;
    readSettings(['releases']).then((row) => current && setReleases(readReleases(row)), () => {});
    return () => {
      current = false;
    };
  }, []);
  return releases;
}
