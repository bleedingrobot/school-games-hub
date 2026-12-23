/**
 * The Progress tab: every pupil's step in every Foundational game that is on for the class, and Quick looks. Loads the same cached
 * class data as the Foundational grid; the cell rules are in ./state.ts.
 */
import { HideRealNamesBox, useMyHideRealNames } from '../Students';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { nzDay } from '../../../shared/maths/leitner';
import { STAGES } from '../../../shared/subitising/config';
import { foundationalClass, GAME_IDS, type FoundationalClass, type FoundationalGameId } from '../../data/foundational';
import { fetchCenturyWeek, type CenturyWeek } from '../../data/centuryTeacher';
import { FriendlyError } from '../../data/profile';
import { useTeacherClass } from '../TeacherClass';
import { GAMES, QUICK_LOOKS_ID, QUICK_LOOKS_NAME } from '../foundational/config';
import { enabledGames } from '../foundational/alerts';
import { ProgressTable, type ProgressColumn, type ProgressRow } from './ProgressTable';
import { boardGames, LadderBoard } from './LadderBoard';
import { GAMES as HUB_GAMES } from '../../games/registry';
import type { GameDefinition, Loaded, ProgressCell } from '../../games/types';
import { cellState, otherCellState, quickCellState } from './state';
import { AwayPanel } from './AwayPanel';
import { FactsCheckPanel } from './FactsCheckPanel';
import { HelpPanel } from './HelpPanel';
import './progress.css';

export default function Progress() {
  const { current } = useTeacherClass();
  return (
    <div className="classes progress">
      {current && (
        <p className="teacher__classes-link">
          Each pupil’s step or level in every game. For maths skills, <Link to={`/teacher/${current.id}/maths/skills`}>see the Skill map</Link>.
        </p>
      )}
      {current && <Panel key={current.id} classId={current.id} name={current.name} />}
      {current && <FactsCheckPanel key={`check-${current.id}`} classId={current.id} />}
      {current && <HelpPanel key={`help-${current.id}`} classId={current.id} />}
      {current && <AwayPanel key={`away-${current.id}`} classId={current.id} />}
    </div>
  );
}

/** Rows and columns from the class data and the games that are on. Exported for tests. */
export function buildTable(
  data: FoundationalClass,
  on: readonly FoundationalGameId[],
  today: string,
  others: readonly OtherGameColumn[] = [],
): { columns: ProgressColumn[]; rows: ProgressRow[] } {
  const columns: ProgressColumn[] = GAME_IDS.filter((g) => on.includes(g)).map((g) => ({ id: g, name: GAMES[g].name, steps: GAMES[g].order.length }));
  const hasQuick = [...data.pupils.values()].some((p) => p.quickLooks);
  if (hasQuick) columns.push({ id: QUICK_LOOKS_ID, name: QUICK_LOOKS_NAME, steps: STAGES.length });
  // The other games come last, in a group of their own.
  for (const o of others) columns.push({ id: o.id, name: o.name, steps: o.cells.values().next().value?.of ?? 0, note: o.note });
  const otherById = new Map(others.map((o) => [o.id, o]));
  const rows = data.map.students.map((s) => {
    const p = data.pupils.get(s.id);
    const cells: ProgressRow['cells'] = {};
    for (const c of columns) cells[c.id] = otherById.has(c.id) ? otherCellState(otherById.get(c.id)?.cells.get(s.id), today) : c.id === QUICK_LOOKS_ID ? quickCellState(p?.quickLooks, today) : cellState(c.id as FoundationalGameId, p?.games[c.id as FoundationalGameId], today, s.facts);
    return { id: s.id, name: s.name, realName: s.realName, cells };
  });
  return { columns, rows };
}

/** One "Other games" column: a game that has `teacher.progressColumns` and is on for the class, with its pupils' numbers. */
export interface OtherGameColumn {
  id: string;
  name: string;
  note: string;
  cells: Map<string, ProgressCell>;
}

const alwaysOn = (): Loaded<boolean> => ({ value: true, failed: false });

/** The games that can add a column. Read from the registry once; a new game joins by naming `progressColumns`. */
export const columnGames = (games: readonly GameDefinition[]): GameDefinition[] => games.filter((g) => g.teacher?.progressColumns);

/**
 * Draws nothing. Asks one game for its numbers and whether it is on for the class (its own switch hook, or always on), and
 * passes them up, or null while loading or when it is off. A game's hooks are only called here, so only when the tab is open.
 */
function OtherColumnLoader({ game, classId, onCells }: { game: GameDefinition; classId: string; onCells: (id: string, cells: Map<string, ProgressCell> | null) => void }) {
  const useSwitch = game.teacher?.switch?.useValue ?? alwaysOn;
  const on = useSwitch(classId);
  const cells = game.teacher?.progressColumns?.useCells(classId) ?? null;
  const shown = on.value === true ? cells : null;
  useEffect(() => {
    onCells(game.id, shown);
  }, [game.id, shown, onCells]);
  return null;
}

export const SHOWS = ['stuck', 'nearly', 'top', 'quiet'] as const;
export type Show = (typeof SHOWS)[number];

const PILL_WORDS: Record<Show, (n: number) => string> = {
  stuck: (n) => `${n} stuck`,
  nearly: (n) => `${n} nearly ready to move up`,
  top: (n) => `${n} finished a game`,
  quiet: (n) => `${n} gone quiet`,
};

const hasState = (row: ProgressRow, show: Show, game: string | null) =>
  game ? row.cells[game]?.state === show : Object.values(row.cells).some((c) => c.state === show);

/** Pupils (not cells) with each state, over all games or just `game`. Exported for tests. */
export function showCounts(rows: readonly ProgressRow[], game: string | null): Record<Show, number> {
  return Object.fromEntries(SHOWS.map((s) => [s, rows.filter((r) => hasState(r, s, game)).length])) as Record<Show, number>;
}

/** Only the pupils with that state (in `game`, if given). No `show` keeps everyone. Exported for tests. */
export function filterRows(rows: ProgressRow[], show: Show | null, game: string | null): ProgressRow[] {
  return show ? rows.filter((r) => hasState(r, show, game)) : rows;
}

function Panel({ classId, name }: { classId: string; name: string }) {
  const otherGames = useMemo(() => columnGames(HUB_GAMES), []);
  const [otherCells, setOtherCells] = useState<Record<string, Map<string, ProgressCell> | null>>({});
  const onCells = useCallback((id: string, cells: Map<string, ProgressCell> | null) => setOtherCells((c) => (c[id] === cells ? c : { ...c, [id]: cells })), []);
  const others = useMemo(
    () => otherGames.flatMap((g) => (otherCells[g.id] ? [{ id: g.id, name: g.name, note: g.teacher?.progressColumns?.note ?? '', cells: otherCells[g.id] as Map<string, ProgressCell> }] : [])),
    [otherGames, otherCells],
  );
  const [data, setData] = useState<{ data: FoundationalClass; on: FoundationalGameId[] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // Century Club's week is its own request, after the table is up, so a slow or failed read never holds the table back.
  const [century, setCentury] = useState<Record<string, CenturyWeek> | null>(null);
  useEffect(() => {
    let current = true;
    fetchCenturyWeek(classId).then(
      (w) => current && setCentury(w),
      () => current && setCentury(null),
    );
    return () => {
      current = false;
    };
  }, [classId]);

  useEffect(() => {
    let current = true;
    Promise.all([foundationalClass(classId), enabledGames(classId)]).then(
      ([d, on]) => current && setData({ data: d, on }),
      (error) => current && setFailed(error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.'),
    );
    return () => {
      current = false;
    };
  }, [classId]);

  const [params, setParams] = useSearchParams();
  const today = useMemo(() => nzDay(Date.now()), []);
  const [hideReal, setHideReal] = useMyHideRealNames();
  const table = useMemo(() => {
    if (!data) return null;
    const built = buildTable(data.data, data.on, today, others);
    // "Hide real names" (for a projector): taken out of the rows, so nothing below can show one.
    return hideReal ? { ...built, rows: built.rows.map((r) => ({ ...r, realName: null })) } : built;
  }, [data, today, others, hideReal]);
  const anyReal = useMemo(() => !!data?.data.map.students.some((s) => s.realName), [data]);
  const games = useMemo(() => (data ? boardGames(data.data, data.on) : []), [data]);
  const view = params.get('view') === 'board' ? 'board' : 'table';
  const game = games.find((g) => g.id === params.get('game'))?.id ?? games[0]?.id ?? '';
  const showParam = params.get('show');
  const show = SHOWS.find((s) => s === showParam) ?? null;
  const narrowedTo = show ? table?.columns.find((c) => c.id === params.get('game')) ?? null : null;
  const narrow = narrowedTo?.id ?? null;
  const counts = useMemo(() => (table ? showCounts(table.rows, narrow) : null), [table, narrow]);
  const rows = useMemo(() => (table ? filterRows(table.rows, show, narrow) : []), [table, show, narrow]);
  const boardData = useMemo(() => {
    if (!data || !show) return data?.data ?? null;
    const keep = new Set(rows.map((r) => r.id));
    return { ...data.data, map: { ...data.data.map, students: data.data.map.students.filter((s) => keep.has(s.id)) } };
  }, [data, show, rows]);
  // Other games nobody in the class has played are left out until asked for (there are over a hundred).
  const [every, setEvery] = useState(false);
  const unplayed = useMemo(
    () => new Set((table?.columns ?? []).filter((c) => c.note && table?.rows.every((r) => r.cells[c.id].state === 'none')).map((c) => c.id)),
    [table],
  );
  const columns = useMemo(() => (table?.columns ?? []).filter((c) => every || !unplayed.has(c.id)), [table, every, unplayed]);
  const setShow = (next: Show | null) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (next === null || next === show) {
        n.delete('show');
        if (view === 'table') n.delete('game');
      } else n.set('show', next);
      return n;
    }, { replace: true });
  const setView = (v: 'table' | 'board') =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (v === 'board') n.set('view', 'board');
      else {
        n.delete('view');
        n.delete('game');
      }
      return n;
    }, { replace: true });
  const pick = (id: string) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      n.set('view', 'board');
      n.set('game', id);
      return n;
    }, { replace: true });

  if (failed) {
    return (
      <section className="panel">
        <p role="alert" className="panel__empty">{failed}</p>
      </section>
    );
  }
  if (!table) {
    return (
      <section className="panel">
        <p className="panel__empty" role="status">Loading…</p>
      </section>
    );
  }
  return (
    <section className="panel" aria-labelledby="progress-title">
      {otherGames.map((g) => (
        <OtherColumnLoader key={g.id} game={g} classId={classId} onCells={onCells} />
      ))}
      <h2 id="progress-title" className="panel__title">
        {view === 'board' ? 'One game’s steps' : 'Every game’s steps'}
        <span className="panel__count">{show ? `${rows.length} of ${table.rows.length}` : table.rows.length} student{table.rows.length === 1 ? '' : 's'}</span>
      </h2>
      {counts && table.rows.length > 0 && table.columns.length > 0 && (
        <div className="progress__looks" role="group" aria-label="Who needs a look">
          {SHOWS.map((s) => (
            <button key={s} type="button" className="progress__look" data-show={s} data-none={counts[s] === 0 || undefined} aria-pressed={show === s} onClick={() => setShow(s)}>
              {PILL_WORDS[s](counts[s])}
            </button>
          ))}
          {narrowedTo && (
            <span className="progress__only">
              {narrowedTo.name} only.{' '}
              <button type="button" className="progress__sort" onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.delete('game'); return n; }, { replace: true })}>
                All games
              </button>
            </span>
          )}
        </div>
      )}
      {anyReal && <HideRealNamesBox hide={hideReal} onChange={setHideReal} />}
      <div className="progress__views" role="group" aria-label="View">
        <button type="button" className="progress__sort" aria-pressed={view === 'table'} onClick={() => setView('table')}>Every game</button>
        <button type="button" className="progress__sort" aria-pressed={view === 'board'} onClick={() => setView('board')}>One game</button>
      </div>
      {view === 'table' && unplayed.size > 0 && (
        <button type="button" className="progress__sort progress__every" aria-pressed={every} onClick={() => setEvery((v) => !v)}>
          {every ? 'Only games we’ve played' : `Show every game (${unplayed.size} more)`}
        </button>
      )}
      {table.rows.length === 0 ? (
        <p className="panel__empty">
          No students in this class yet. <Link to={`/teacher/${classId}/setup`}>Add some on Class set-up.</Link>
        </p>
      ) : table.columns.length === 0 ? (
        <p className="panel__empty">
          No Foundational games are switched on for {name}. <Link to={`/teacher/${classId}/games`}>Turn some on in Games.</Link>
        </p>
      ) : show && rows.length === 0 ? (
        <p className="panel__empty">Nobody in this class is like that right now.</p>
      ) : view === 'board' && data && boardData ? (
        <LadderBoard classId={classId} data={boardData} games={games} game={game} today={today} onPick={pick} />
      ) : (
        <ProgressTable classId={classId} columns={columns} rows={rows} century={century} />
      )}
    </section>
  );
}
