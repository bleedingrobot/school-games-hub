import { useEffect, useState } from 'react';

/**
 * Which question of a break a pupil is on, for a match using shared/duo/break.ts. A question stays up until its feedback
 * has closed, so a wrong answer to the last one still shows the right answer (the break itself waits for that too).
 *
 * `key` names this break (a new one for each), and `answered` is how many the match says this pupil has answered: after a
 * reload in the middle of a break, those aren't asked again.
 */
export function useBreakQuestions(open: boolean, key: string, answered: number, each = 2) {
  const [asked, setAsked] = useState({ key: '', n: 0 });
  const n = asked.key === key ? asked.n : answered;
  useEffect(() => {
    if (open) setAsked((a) => (a.key === key ? a : { key, n: answered }));
    // Only when a break opens: `answered` goes up while its feedback is still showing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key]);
  return {
    asking: open && n < each,
    n,
    /** On to the next one, or (with a number) to that one: `each` when no more can be asked. */
    next: (to?: number) => setAsked({ key, n: to ?? n + 1 }),
  };
}
