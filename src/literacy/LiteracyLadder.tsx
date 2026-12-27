/** Literacy's box on the home page: the focus and a way to pick one (the same card as maths), then the player's own ladders. */
import { useEffect, useState } from 'react';
import { FocusCard, type CardFocus } from '../components/FocusCard';
import { focusIdOf } from '../../shared/literacy/show';
import { ladderOf, literacyProgress, LITERACY_LADDERS, type LiteracyFact } from '../../shared/literacy/skills';
import { fetchMyLiteracyLadder, saveMyLiteracyFocus, type MyLiteracyLadder } from '../data/literacy';
import './literacy.css';

/** In the card's words, where a skill has its focus id. */
const cardFocus = ({ focus, own, canChoose }: MyLiteracyLadder): CardFocus => ({
  source: focus?.source ?? 'auto',
  skills: (focus?.skills ?? []).map(focusIdOf),
  onlyThese: focus?.onlyThese ?? false,
  endsAt: focus?.endsAt ?? null,
  canChoose,
  own: own && { skills: own.skills.map(focusIdOf), onlyThese: own.onlyThese },
});

export function LiteracyLadder() {
  const [mine, setMine] = useState<MyLiteracyLadder | 'failed' | null>(null);
  useEffect(() => {
    let live = true;
    fetchMyLiteracyLadder().then(
      (got) => live && setMine(got),
      () => live && setMine('failed'),
    );
    return () => {
      live = false;
    };
  }, []);
  if (mine === null) return null;
  if (mine === 'failed') return <p className="lit-ladder__none">Your literacy ladders didn’t load. Open this page again to see them.</p>;
  return (
    <FocusCard
      subject="literacy"
      title="My literacy"
      focus={cardFocus(mine)}
      save={async (skills, onlyThese) => setMine(await saveMyLiteracyFocus(skills, onlyThese))}
      clear={async () => setMine(await saveMyLiteracyFocus([], false))}
    >
      <div className="lit-ladder lit-ladder--inside">
        <LadderLists facts={mine.facts} />
        <p className="lit-ladder__none">Get a kind of question right three times in a row and it counts. A skill ticks when enough kinds count.</p>
      </div>
    </FocusCard>
  );
}

/** One person's literacy ladders, each opening to its skills in order: ticked, being worked on, or still to come. Teachers see the same lists. */
export function LadderLists({ facts }: { facts: readonly LiteracyFact[] }) {
  const progress = literacyProgress(facts);
  return LITERACY_LADDERS.map(({ id, name }) => {
    const rungs = progress.filter((p) => ladderOf(p.skill) === id);
    if (!rungs.length) return null;
    const now = rungs.find((p) => !p.done);
    return (
      <details key={id} className="lit-ladder__one">
        <summary>
          <span className="lit-ladder__name">
            {name}
            <span className="lit-ladder__next">{now ? `Now: ${now.skill.label}` : 'All done'}</span>
          </span>
          <span className="lit-ladder__how">{`${rungs.filter((p) => p.done).length} of ${rungs.length}`}</span>
        </summary>
        <ol>
          {rungs.map((p) => (
            <li key={p.skill.id} data-state={p.done ? 'done' : p === now ? 'now' : undefined}>
              <span className="lit-ladder__mark" aria-hidden="true">{p.done ? '✓' : p === now ? '✏️' : '·'}</span>
              <span className="lit-ladder__name">{p.skill.label}</span>
              <span className="lit-ladder__how">{p.done ? 'Done' : p.started || p === now ? `${Math.min(p.secure, p.need)} of ${p.need}` : 'To come'}</span>
            </li>
          ))}
        </ol>
      </details>
    );
  });
}
