/**
 * The Gem Book (docs/plans/gem-keep-world2/PLAN.md, W.6): every colour and colour mix at every grade, filled in as the pupil
 * makes them. One row a gem kind, one box a grade; World 2's gems (purple, grades 6 and 7) show locked until it opens.
 */
import { useEffect } from 'react';
import { BOOK_KEYS, bookGem, needsWorld2 } from '../../../../shared/gem-keep/modes';
import { GEM } from '../../../../shared/gem-keep/config';
import { TEXT } from '../strings';
import { GemIcon } from './GemIcon';

/** The book's rows: each colour mix, with the grades it comes in. */
const ROWS = (() => {
  const rows = new Map<string, number[]>();
  for (const key of BOOK_KEYS) {
    const [mix] = key.split(':');
    rows.set(mix, [...(rows.get(mix) ?? []), bookGem(key).grade]);
  }
  return [...rows.entries()];
})();
const GRADES = Array.from({ length: GEM.maxGradeExtras }, (_, i) => i + 1);

export function GemBook({ book, world2, onClose }: { book: string[]; world2: boolean; onClose: () => void }) {
  const have = new Set(book);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="gk-tale-shelf gk-book" role="dialog" aria-modal="true" aria-label={TEXT.bookTitle}>
      <div className="gk-tale-shelf__box">
        <h2>📖 {TEXT.bookTitle}</h2>
        <p>{TEXT.bookIntro(book.length, BOOK_KEYS.length)}</p>
        <table className="gk-book__table">
          <thead>
            <tr>
              <th scope="col">{TEXT.bookGem}</th>
              {GRADES.map((g) => <th key={g} scope="col">{g}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([mix, grades]) => {
              const colours = bookGem(`${mix}:1`).colours;
              const name = TEXT.gemName(1, colours).replace(/^Grade 1 /, '');
              return (
                <tr key={mix}>
                  <th scope="row">{name}</th>
                  {GRADES.map((g) => {
                    const key = `${mix}:${g}`;
                    if (!grades.includes(g)) return <td key={g} className="gk-book__none" />;
                    const got = have.has(key);
                    const locked = !world2 && needsWorld2(key);
                    return (
                      <td key={g} data-got={got || undefined} title={got ? TEXT.gemName(g, colours) : locked ? TEXT.bookLocked : TEXT.bookMissing}>
                        {got ? <GemIcon colours={colours} grade={g} size={28} /> : <span aria-hidden="true">{locked ? '🔒' : '?'}</span>}
                        <span className="sr-only">{got ? TEXT.gemName(g, colours) : TEXT.bookMissing}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        <button type="button" className="button" data-key="esc" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
