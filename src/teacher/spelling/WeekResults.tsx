/** How a week went: who has done it, what they typed, the words the class missed most, and marks a teacher can change. */
import { useCallback, useEffect, useState } from 'react';
import { changeMark, fetchResults, letAgain, type GoKind, type ResultGo, type SpellingStudent, type StudentResult, type TeacherWeek } from '../../spelling/data';
import { Fixed } from '../../spelling/SpellingGo';
import { LIST_NAME } from './SetWeek';
import { goOf, hardest, score } from './results';

/** While a test is open the page keeps itself up to date. */
const EVERY_MS = 30_000;

export function WeekResults({ week, students, nameOf }: { week: TeacherWeek; students: SpellingStudent[]; nameOf: (s: SpellingStudent) => string }) {
  const [results, setResults] = useState<StudentResult[] | null>(null);
  const [bad, setBad] = useState('');
  const [kind, setKind] = useState<GoKind>(week.stage === 'practice' && week.firstTry ? 'first' : 'test');
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(
    () =>
      fetchResults(week.id).then(
        (r) => {
          setResults(r);
          setBad('');
        },
        (e: Error) => setBad(e.message),
      ),
    [week.id],
  );
  useEffect(() => {
    void load();
    if (week.stage === 'closed') return;
    const t = window.setInterval(() => !document.hidden && void load(), EVERY_MS);
    return () => window.clearInterval(t);
  }, [load, week.stage]);

  const act = async (what: Promise<void>) => {
    try {
      await what;
      await load();
    } catch (e) {
      setBad((e as Error).message);
    }
  };
  if (!results) return bad ? <p className="tsp-bad" role="alert">{bad}</p> : <p role="status">Loading…</p>;
  const by = new Map(results.map((r) => [r.student, r]));
  const done = students.filter((s) => goOf(by.get(s.id), kind)?.done);
  const notDone = students.filter((s) => !goOf(by.get(s.id), kind)?.done);
  const hard = hardest(results, kind).slice(0, 8);
  return (
    <div className="tsp-results">
      {week.firstTry && (
        <div className="tsp-row" role="group" aria-label="Show">
          {(['first', 'test'] as const).map((k) => <button key={k} type="button" className={`button${k === kind ? ' button--primary' : ''}`} aria-pressed={k === kind} onClick={() => setKind(k)}>{k === 'first' ? 'First try' : 'Test'}</button>)}
        </div>
      )}
      {bad && <p className="tsp-bad" role="alert">{bad}</p>}
      <p><strong>{done.length} of {students.length}</strong> {students.length === 1 ? 'student has' : 'students have'} finished.{notDone.length > 0 && done.length > 0 && <> Not yet: {notDone.map(nameOf).join(', ')}.</>}</p>
      {hard.length > 0 && (
        <>
          <h3>Words to teach again</h3>
          <ul className="tsp-hard">
            {hard.map((h) => <li key={h.word}><strong>{h.word}</strong> missed by {h.missed} of {h.tried}{h.as.length > 0 && <span> ({h.as.join(', ')})</span>}</li>)}
          </ul>
        </>
      )}
      {done.length > 0 && (
        <ul className="tsp-people">
          {done.map((s) => {
            const r = by.get(s.id)!;
            const go = goOf(r, kind)!;
            const again = kind === 'test' ? goOf(r, 'test', true) : undefined;
            const missed = go.words.filter((w) => !w.right);
            const isOpen = open === s.id;
            return (
              <li key={s.id}>
                <button type="button" className="tsp-person" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.id)}>
                  <strong>{nameOf(s)}</strong>
                  <span className={`tsp-dot tsp-dot--${go.colour}`}>{LIST_NAME[go.colour]}</span>
                  <span className="tsp-score">{score(go)} of {go.words.length}{again?.done && `, then ${score(again)}`}</span>
                  <span className="tsp-missed">{missed.length === 0 ? 'All right' : missed.map((w) => w.word).join(', ')}</span>
                </button>
                {isOpen && (
                  <div className="tsp-open">
                    <Words go={go} onMark={(pos, right) => void act(changeMark(go.id, pos, right))} />
                    {again?.done && (
                      <>
                        <h4>Second go</h4>
                        <Words go={again} onMark={(pos, right) => void act(changeMark(again.id, pos, right))} />
                      </>
                    )}
                    {kind === 'test' && !again && <button type="button" className="button" onClick={() => void act(letAgain(week.id, s.id))}>Let them do it again</button>}
                    {again && !again.done && <p>They can do it again now. Both scores are kept.</p>}
                    {kind === 'first' && <p>Practised {r.practised} word{r.practised === 1 ? '' : 's'} so far.</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {kind === 'test' && week.practice && done.length > 0 && <p className="tsp-soft">This week gives evidence for {week.practice}. One test doesn’t show that a student has achieved it.</p>}
    </div>
  );
}

function Words({ go, onMark }: { go: ResultGo; onMark: (pos: number, right: boolean | null) => void }) {
  return (
    <ul className="tsp-words">
      {go.words.map((w, pos) => (
        <li key={w.word} className={w.right ? 'is-right' : undefined}>
          {w.right ? <span><span aria-hidden="true">✓ </span><strong>{w.word}</strong>{w.changed && <> (they wrote {w.typed || 'nothing'}, you marked it right)</>}</span> : <Fixed word={w.word} parts={w.parts} typed={w.typed ?? ''} who="They" />}
          {w.back && <span className="tsp-back">from an earlier week</span>}
          <button type="button" className="button" aria-label={w.changed ? `Put back the first mark for ${w.word}` : `Mark ${w.word} ${w.right ? 'wrong' : 'right'}`} onClick={() => onMark(pos, w.changed ? null : !w.right)}>{w.changed ? 'Undo' : w.right ? 'Mark wrong' : 'Mark right'}</button>
        </li>
      ))}
    </ul>
  );
}
