/** The player's own literacy ladder: every skill in order, ticked, being worked on, or still to come. */
import { useEffect, useState } from 'react';
import { literacyProgress, type LiteracyFact } from '../../shared/literacy/skills';
import { fetchMyLiteracy } from '../data/literacy';

export function LiteracyLadder() {
  const [facts, setFacts] = useState<LiteracyFact[] | 'failed' | null>(null);
  useEffect(() => {
    let live = true;
    fetchMyLiteracy().then(
      (f) => live && setFacts(f),
      () => live && setFacts('failed'),
    );
    return () => {
      live = false;
    };
  }, []);
  if (facts === null) return null;
  if (facts === 'failed') return <p className="lit-ladder__none">Your literacy ladder didn’t load. Open this page again to see it.</p>;
  const progress = literacyProgress(facts);
  const now = progress.find((p) => !p.done);
  return (
    <section className="lit-ladder" aria-labelledby="lit-ladder-title">
      <h2 id="lit-ladder-title">Your literacy ladder</h2>
      <ol>
        {progress.map((p) => (
          <li key={p.skill.id} data-state={p.done ? 'done' : p === now ? 'now' : undefined}>
            <span className="lit-ladder__mark" aria-hidden="true">{p.done ? '✓' : p === now ? '✏️' : '·'}</span>
            <span className="lit-ladder__name">{p.skill.label}</span>
            <span className="lit-ladder__how">{p.done ? 'Done' : p.started || p === now ? `${Math.min(p.secure, p.need)} of ${p.need}` : 'To come'}</span>
          </li>
        ))}
      </ol>
      <p className="lit-ladder__none">Get a kind of question right three times in a row and it counts. A skill ticks when enough kinds count.</p>
    </section>
  );
}
