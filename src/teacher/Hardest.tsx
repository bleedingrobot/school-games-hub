/**
 * The class's hardest questions from every game in one table (docs/TEACHER-VIEW-PLAN.md, section 4.4 and stage 5), on the Maths
 * tab, plus the three hardest for Today. Each game gives its own rows through `teacher.hardest`; this page only merges them.
 */
import { useEffect, useMemo, useState } from 'react';
import { ALL_GAMES } from '../games/registry';
import type { GameDefinition, HardestRow } from '../games/types';
import { useTeacherClass } from './TeacherClass';
import { HARDEST_MIN_PUPILS, HARDEST_UNDER_SHARE, standsOut } from './hardestRule';
import './hardest.css';

export interface MergedRow extends HardestRow {
  game: string;
  gameName: string;
}

export interface MergedHardest {
  rows: MergedRow[];
  /** Games whose rows couldn't be loaded, by name. */
  failed: string[];
}

const shareRight = (r: HardestRow) => (r.attempts > 0 ? r.correct / r.attempts : 1);

/**
 * These games read the pupils' one shared maths record, which every ladder question in any game goes into. So their rows are
 * not that game's own, and the same question came up to three times, once under each name.
 */
const SHARED_RECORD = new Set(['gem-keep', 'dragon-maths', 'monsters']);
const WHOLE_CLASS = 'gem-keep';

/** Only the questions that stand out (./hardestRule.ts), hardest first: the lowest share right, then the most often asked. */
export function mergeHardest(parts: { game: GameDefinition; rows: HardestRow[] }[]): MergedRow[] {
  const own: MergedRow[] = [];
  const shared = new Map<string, MergedRow>();
  // Gem Keep's rows are the whole class's shared record over the last 4 weeks, every kind of question (teacher_class_hardest).
  // The other two read the same record for all time, their own players only, so they are used only if that one didn't load.
  const wholeClass = parts.some((p) => p.game.id === WHOLE_CLASS);
  for (const { game, rows } of parts) {
    if (wholeClass && SHARED_RECORD.has(game.id) && game.id !== WHOLE_CLASS) continue;
    for (const r of rows.filter(standsOut)) {
      if (!SHARED_RECORD.has(game.id)) own.push({ ...r, game: game.id, gameName: game.name });
      // Dragon Maths counts only the pupils who play it, so the row with the most answers is the whole class's.
      else if ((shared.get(r.question)?.attempts ?? 0) < r.attempts) shared.set(r.question, { ...r, game: 'all-games', gameName: 'All games together' });
    }
  }
  return [...shared.values(), ...own]
    .sort((a, b) => shareRight(a) - shareRight(b) || b.attempts - a.attempts);
}

/** Every game's hardest questions for the class, merged. Null while loading. */
export function useHardest(classId: string, games: GameDefinition[] = ALL_GAMES): MergedHardest | null {
  const [result, setResult] = useState<MergedHardest | null>(null);
  useEffect(() => {
    let current = true;
    setResult(null);
    const withRows = games.filter((g) => g.teacher?.hardest);
    void Promise.allSettled(withRows.map((g) => g.teacher!.hardest!(classId))).then((settled) => {
      if (!current) return;
      const parts: { game: GameDefinition; rows: HardestRow[] }[] = [];
      const failed: string[] = [];
      settled.forEach((s, i) => {
        if (s.status === 'fulfilled') parts.push({ game: withRows[i], rows: s.value });
        else failed.push(withRows[i].name);
      });
      setResult({ rows: mergeHardest(parts), failed });
    });
    return () => {
      current = false;
    };
  }, [classId, games]);
  return result;
}

export const percentRight = (r: HardestRow) => (r.attempts > 0 ? `${Math.round((100 * r.correct) / r.attempts)}%` : '–');

/** /teacher/:classId/maths/hardest */
export function HardestQuestions({ games }: { games?: GameDefinition[] }) {
  const { classId, current } = useTeacherClass();
  if (!classId) return null;
  return <HardestTable key={classId} classId={classId} className={current?.name ?? 'this class'} games={games} />;
}

function HardestTable({ classId, className, games }: { classId: string; className: string; games?: GameDefinition[] }) {
  const merged = useHardest(classId, games);
  const [game, setGame] = useState('');
  const gamesShown = useMemo(() => {
    const seen = new Map<string, string>();
    for (const r of merged?.rows ?? []) seen.set(r.game, r.gameName);
    return [...seen];
  }, [merged]);
  const rows = merged?.rows.filter((r) => !game || r.game === game) ?? [];

  return (
    <section className="panel hardest" aria-labelledby="hardest-title">
      <h2 id="hardest-title" className="panel__title">
        Hardest questions in {className}
      </h2>
      <p>Questions this class most often gets wrong, hardest first. “All games together” is every maths question from the last 4 weeks.</p>
      {!merged ? (
        <p className="panel__empty">Loading…</p>
      ) : (
        <>
          {gamesShown.length > 1 && (
            <label className="hardest__filter">
              Game{' '}
              <select value={game} onChange={(e) => setGame(e.target.value)}>
                <option value="">Every game</option>
                {gamesShown.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {merged.rows.length === 0 ? (
            <p className="panel__empty">
              Nothing stands out right now. A question shows here once {HARDEST_MIN_PUPILS} or more students have tried it and under{' '}
              {HARDEST_UNDER_SHARE * 100}% of answers are right.
            </p>
          ) : (
            <div className="hardest__scroll" tabIndex={0} role="group" aria-label="Hardest questions">
              <table className="stats-table hardest__table">
                <caption className="sr-only">Hardest questions in {className}</caption>
                <thead>
                  <tr>
                    {/* UI review: the numbers sit next to the question; the topic is under the game. */}
                    <th scope="col">Question</th>
                    <th scope="col">Right</th>
                    <th scope="col">Asked</th>
                    <th scope="col">Students</th>
                    <th scope="col">Game</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={`${r.game}:${r.topic}:${r.question}:${i}`}>
                      <th scope="row">
                        {r.question}
                        {r.commonWrong && <span className="hardest__wrong"> Class often answers {r.commonWrong}</span>}
                      </th>
                      <td>{percentRight(r)}</td>
                      <td>{r.attempts}</td>
                      <td>{r.students}</td>
                      <td>
                        {r.gameName}
                        {r.topic && <span className="hardest__topic">{r.topic}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {merged.failed.length > 0 && (
            <p className="teacher__status" role="status">
              Couldn’t load {merged.failed.join(', ')}. Try again in a moment.
            </p>
          )}
        </>
      )}
    </section>
  );
}
