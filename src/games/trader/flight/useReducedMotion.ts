import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';
const now = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;

/** True when the device asks for less motion. Parents can pass it (or their own setting) as `reducedMotion`. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(now);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(QUERY);
    const on = (): void => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}
