/**
 * The Foundational skills grid (R7 plan, 3.1): one row for each pupil, one column for each idea, a mark and a colour in every
 * cell (the skill map's own four words, so the colour is never the only clue), and a small "! 3" button by the pupil's name that
 * opens, in words, what they are stuck on. It only draws the rows it is given; the page that loads them and mounts it is Stage 2 of R7.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { LEVELS } from '../../../shared/maths/skillMap';
import { IDEAS } from './ideas';
import type { PupilRow } from './flags';
import './foundational.css';

const LEVEL_KEYS = ['not-started', 'learning', 'secure', 'fluent'] as const;

export interface PickedCell {
  student: string;
  idea: string;
}

/** With `onPick`, every cell is a button that opens the facts behind it; without it the grid only shows. */
export function FoundationalGrid({
  rows,
  className,
  picked,
  onPick,
}: {
  rows: readonly PupilRow[];
  className: string;
  picked?: PickedCell | null;
  onPick?: (cell: PickedCell | null) => void;
}) {
  const [flagsFor, setFlagsFor] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const checkEnds = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 1);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);
  useEffect(() => {
    checkEnds();
    window.addEventListener('resize', checkEnds);
    return () => window.removeEventListener('resize', checkEnds);
  }, [checkEnds, rows]);
  const arrows = (who: string) =>
    (canLeft || canRight) && (
      <span className="fg__nudge">
        <button type="button" aria-label={`Scroll left (${who})`} title="Show the ideas to the left" disabled={!canLeft} onClick={() => nudge(-1)}>
          ◀
        </button>
        <button type="button" aria-label={`Scroll right (${who})`} title="Show more ideas to the right" disabled={!canRight} onClick={() => nudge(1)}>
          ▶
        </button>
      </span>
    );
  /** Move about three idea columns at a time, so the teacher never loses their place. */
  const nudge = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(150, Math.min(360, (el.clientWidth - 180) * 0.7));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  return (
    <div className="fg">
      <ul className="fg__legend" aria-label="Key">
        {LEVEL_KEYS.map((level) => (
          <li key={level}>
            <span className="fg__swatch" data-level={level} aria-hidden="true">
              {LEVELS[level].mark}
            </span>
            <span>{LEVELS[level].label}</span>
          </li>
        ))}
        <li>
          <span className="fg__part" aria-hidden="true">
            100 · 1000
          </span>
          <span>A box for each range: numbers to 100 and to 1000</span>
        </li>
      </ul>
      <div
        ref={scrollRef}
        onScroll={checkEnds}
        className="fg__scroll"
        role="region" aria-label={`Foundational skills for ${className}`} tabIndex={0}>
        <table className="fg__table">
          <caption className="sr-only">Foundational skills for {className}: one row for each student, one column for each idea.</caption>
          <thead>
            <tr>
              <th scope="col" className="fg__who">
                Student
              </th>
              {IDEAS.map((idea) => (
                <th key={idea.id} scope="col" className="fg__idea" title={idea.note}>
                  {idea.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row" className="fg__who">
                  <span className="fg__whohead">
                    <span className="fg__name">{row.name}</span>
                    {arrows(row.name)}
                  </span>
                  {row.realName && <span className="fg__real">{row.realName}</span>}
                  {row.flags.length > 0 && (
                    <button
                      type="button"
                      className="fg__flagbtn"
                      aria-expanded={flagsFor === row.id}
                      aria-label={`${row.flags.length} thing${row.flags.length === 1 ? '' : 's'} to check for ${row.name}`}
                      title="Press to see what this student may be stuck on"
                      data-quiet={row.flags.every((f) => f.quiet) || undefined}
                      onClick={() => setFlagsFor(flagsFor === row.id ? null : row.id)}
                    >
                      <span aria-hidden="true">! {row.flags.length} to check</span>
                    </button>
                  )}
                  {flagsFor === row.id && (
                    <ul className="fg__flaglist" aria-label={`Things to check for ${row.name}`}>
                      {row.flags.map((flag) => (
                        <li key={`${flag.kind}:${flag.track ?? ''}:${flag.reason}`} data-quiet={flag.quiet || undefined}>
                          <span className="fg__bang" aria-hidden="true">
                            !
                          </span>
                          <span>{flag.reason}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </th>
                {row.cells.map((cell) => (
                  <td key={cell.idea.id} className="fg__cell">
                    {(() => {
                      const here = picked?.student === row.id && picked.idea === cell.idea.id;
                      const marks = cell.parts.map((part, i) => (
                        <span key={i} className="fg__mark" data-level={part.level}>
                          <span aria-hidden="true">{LEVELS[part.level].mark}</span>
                          <span className="sr-only">
                            {row.name}, {cell.idea.label}
                            {part.label ? ` to ${part.label}` : ''}: {LEVELS[part.level].label}
                          </span>
                          {part.label && cell.parts.length > 1 && (
                            <span className="fg__part" aria-hidden="true">
                              {part.label}
                            </span>
                          )}
                        </span>
                      ));
                      return onPick ? (
                        <button
                          type="button"
                          className="fg__open"
                          aria-pressed={here}
                          data-picked={here || undefined}
                          onClick={() => onPick(here ? null : { student: row.id, idea: cell.idea.id })}
                        >
                          {marks}
                          <span className="sr-only">. Press to see the facts</span>
                        </button>
                      ) : (
                        marks
                      );
                    })()}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
