import { useEffect, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { HallWindow } from '../achievements/HallWindow';
import { AvatarImage } from '../avatar/AvatarImage';
import { RankBadge } from '../components/Progress';
import type { TrophyShelf } from '../data/trophies';
import { HeroTitleLine } from '../quests/HeroTitles';
import { FavouriteTrophies, useTrophyShelves } from '../trophies/FavouriteTrophies';
import { HallOfFame } from '../trophies/HallOfFame';
import { fetchStarsBoard, type StarsRow } from '../data/gemKeep';
import { fetchAlienBoard, fetchMonstersBoard, type AlienBoardRow, type MonstersRow } from '../data/monsters';
import { fetchGoblinStormBoard, type GoblinStormRow } from '../data/goblinstorm';
import { fetchPotionBoard, fetchPotionStonesBoard, type PotionBoardRow, type PotionStonesRow } from '../data/potionBoard';
import { fetchNeonJumpBoard, type NeonJumpBoardRow } from '../data/neonjumpBoard';
import { fetchIronBoard, IRON_BOARD_TRACKS, lapWords, type IronBoardRow } from '../data/ironBoard';
import { coinWords, rateWords } from '../../shared/potion/engine';
import { useClassSwitches } from '../data/classSwitches';
import { fetchLeaderboard, type Board, type BoardRow } from '../data/progress';
import { GAMES, gameLabel, WORD_GAME_LIST } from '../games/registry';
import { useLiteracyOpen } from '../literacy/subject';
import {
  bestWords,
  fetchAchievementsBoard,
  fetchAchievementsByGame,
  fetchGameBests,
  fetchGameBoard,
  fetchHardWorkers,
  fetchTrophiesBoard,
  fetchTrophiesOf,
  type AchievementsRow,
  type TheirTrophy,
  type TrophiesRow,
  type BoardScope,
  type GameAchievements,
  type GameBestRow,
  type GameBests,
  type GameBoardRow,
  type HardWorkerRow,
  type GameMeasure,
  type HardWorkers,
} from '../data/boards';
import { isRanked } from '../games/types';
import { fetchClasses, type ClassSummary } from '../data/classes';
import { TrophyArt } from '../trophies/TrophyArt';
import { trophyPlace } from '../trophies/cabinet';

export const BOARDS: { id: Board; label: string; about: string; minGames: number; howToJoin: string }[] = [
  {
    id: 'week',
    label: 'This week',
    about: 'Points earned since Monday. Everyone starts again each week!',
    minGames: 3,
    howToJoin: 'games this week',
  },
  {
    id: 'all-time',
    label: 'All time',
    about: 'The best players against friends, by badge.',
    minGames: 5,
    howToJoin: 'games against friends',
  },
  {
    id: 'improved',
    label: 'Most improved',
    about: 'Who climbed the most this week by playing friends.',
    minGames: 3,
    howToJoin: 'games against friends this week',
  },
];

const MEDALS = ['🥇', '🥈', '🥉'];

/** The Hall of fame's tab (profile card P10; ?board=hall opens it, as the home page's New trophies strip does). */
const HALL_TAB = 'hall';

/** Games with a leaderboard: the ranked ones, and Gem Keep (most stars). */
const BOARD_GAMES = GAMES.filter((g) => isRanked(g) || g.id === 'gem-keep' || g.id === 'monsters');

/** What to tell a student who isn't on the board yet. */
export function notOnBoardText(board: Board, gamesPlayed: number): string {
  const info = BOARDS.find((b) => b.id === board)!;
  const more = info.minGames - gamesPlayed;
  if (board === 'improved' && more <= 0) return 'You’re not on this board yet: win a few more games against friends to climb!';
  return `You’re not on this board yet. Play ${more} more ${more === 1 ? info.howToJoin.replace('games', 'game') : info.howToJoin} to join it!`;
}

/** The four tabs (leaderboard plan L2). Achievements opens first: it is the board that matters most. */
const TABS = [
  { id: 'achievements', label: '🏅 Achievements' },
  { id: 'trophies', label: '🏆 Trophies' },
  { id: 'effort', label: '💪 Hard workers' },
  { id: 'games', label: '🎮 Game boards' },
  { id: HALL_TAB, label: '🏛️ Hall of fame' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const SCOPES: { id: BoardScope; label: string }[] = [
  { id: 'school', label: 'Whole school' },
  { id: 'year', label: 'My year' },
  { id: 'class', label: 'My class' },
];

function readTab(raw: string | null): Tab {
  return TABS.some((t) => t.id === raw) ? (raw as Tab) : 'achievements';
}

export function Leaderboard() {
  const [params, setParams] = useSearchParams();
  const tab = readTab(params.get('board'));
  const { profile } = useAuth();
  const pupil = profile?.role !== 'teacher';
  const [scope, setScope] = useState<BoardScope>('school');
  const [teacherScope, setTeacherScope] = useState<BoardScope>('school');
  const boardScope = pupil ? scope : teacherScope;
  const scopeRow = pupil ? (
    <fieldset className="choice-group">
      <legend>Who</legend>
      <div className="choice-group__chips">
        {SCOPES.map((s) => (
          <label key={s.id} className="chip">
            <input type="radio" name="board-scope" checked={scope === s.id} onChange={() => setScope(s.id)} />
            <span>{s.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  ) : (
    <TeacherScope scope={teacherScope} onPick={setTeacherScope} />
  );
  const pick = (id: Tab) => setParams(id === 'achievements' ? {} : { board: id }, { replace: true });
  return (
    <HallWindow
      title="Leaderboard"
      page="leaderboard"
      action={
        <Link to="/points" className="ah-btn ah-btn--gold">
          <span aria-hidden="true">❓</span> How points work
        </Link>
      }
    >
    <div className="leaderboard hp-body">
      <div className="panel leaderboard__panel">
        <div className="leaderboard__tabs" role="tablist" aria-label="Boards">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? 'leaderboard__tab is-on' : 'leaderboard__tab'}
              onClick={() => pick(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {(tab === 'achievements' || tab === 'effort' || tab === 'trophies') && scopeRow}
        {tab === 'achievements' ? (
          <AchievementsBoard scope={boardScope} />
        ) : tab === 'trophies' ? (
          <TrophiesBoard scope={boardScope} />
        ) : tab === 'effort' ? (
          <HardWorkersBoard scope={boardScope} />
        ) : tab === HALL_TAB ? (
          <HallOfFame />
        ) : (
          <GameBoards scope={boardScope} scopeRow={scopeRow} />
        )}
      </div>
    </div>
    </HallWindow>
  );
}

/** Games with nothing to rank (none today). */
const NO_BOARD = new Set<string>([]);
const SWITCHED = GAMES.filter((g) => g.teacherSwitch).map((g) => g.id);

/**
 * A board for every game (James, 13 Nov 2026). Chess and Checkers (points and rank), Gem Keep (stars) and Maths Monsters keep
 * their own boards; every other game ranks its best scores (public.game_measures), and achievements in that game, then games
 * finished. No board ranks maths.
 */
function GameBoards({ scope, scopeRow }: { scope: BoardScope; scopeRow: ReactNode }) {
  const { profile } = useAuth();
  const teacher = profile?.role === 'teacher';
  const switchedOn = useClassSwitches(SWITCHED);
  const words = useLiteracyOpen();
  const boardGames = [
    ...GAMES.filter((g) => !NO_BOARD.has(g.id) && (!g.teacherSwitch || teacher || (switchedOn?.has(g.id) ?? false))),
    ...(words ? WORD_GAME_LIST : []),
  ];
  const [game, setGame] = useState(GAMES[0].id);
  const special = BOARD_GAMES.some((g) => g.id === game);
  return (
    <>
      <label className="board-filter__pick board-filter__game">
        <span>Game</span>
        <select value={game} onChange={(e) => setGame(e.target.value)}>
          {boardGames.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      {!special && scopeRow}
      {game === 'gem-keep' ? (
        <StarsBoard />
      ) : game === 'monsters' ? (
        <MonstersBoard scope={scope} scopeRow={scopeRow} />
      ) : game === 'goblinstorm' ? (
        <GoblinStormBoard scope={scope} />
      ) : game === 'potion' ? (
        <PotionBoard scope={scope} />
      ) : game === 'neonjump' ? (
        <NeonJumpBoard scope={scope} />
      ) : game === 'iron' ? (
        <IronBoard scope={scope} />
      ) : special ? (
        <RankedBoard game={game} />
      ) : (
        <OneGameBoard key={game} game={game} scope={scope} />
      )}
    </>
  );
}

/** The chip for the achievements board, beside a game's best scores. */
const ACHIEVEMENTS = 'achievements';

/**
 * One game's boards (James, 21 Dec 2026): its best scores (longest run, most points, fastest time…: whatever the game has in
 * public.game_measures) and its achievements. A game with no measures shows achievements alone, as does any game while the best
 * scores can't be loaded.
 */
function OneGameBoard({ game, scope }: { game: string; scope: BoardScope }) {
  const [pick, setPick] = useState<string | null>(null);
  const [bests, setBests] = useState<GameBests | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    if (pick === ACHIEVEMENTS) return;
    let current = true;
    setState('loading');
    fetchGameBests(game, pick, scope).then(
      (b) => {
        if (!current) return;
        setBests(b);
        setState('ready');
      },
      () => current && setState('failed'),
    );
    return () => {
      current = false;
    };
  }, [game, pick, scope]);

  const measures = bests?.measures ?? [];
  if (!bests && state === 'loading') return <p className="panel__empty">Loading…</p>;
  if (measures.length === 0) return <AchievementsInGame game={game} scope={scope} />;
  const on = pick ?? measures[0].id;
  const measure = measures.find((m) => m.id === on);
  return (
    <>
      <fieldset className="choice-group">
        <legend>What</legend>
        <div className="choice-group__chips">
          {[...measures, { id: ACHIEVEMENTS, emoji: '🏅', label: 'Achievements' }].map((m) => (
            <label key={m.id} className="chip">
              <input type="radio" name="game-measure" checked={on === m.id} onChange={() => setPick(m.id)} />
              <span>
                {m.emoji} {m.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {!measure ? (
        <AchievementsInGame game={game} scope={scope} />
      ) : (
        <>
          <p className="leaderboard__about">{measure.about}</p>
          {state === 'failed' ? (
            <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
          ) : state === 'loading' ? (
            <p className="panel__empty">Loading…</p>
          ) : (
            <BestsList game={game} scope={scope} rows={bests!.rows} measure={measure} />
          )}
        </>
      )}
    </>
  );
}

function BestsList({ game, scope, rows, measure }: { game: string; scope: BoardScope; rows: GameBestRow[]; measure: GameMeasure }) {
  const { profile } = useAuth();
  const name = gameLabel(game) ?? 'this game';
  const top = rows.slice(0, 10);
  const meBelow = rows.slice(10).find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const line = (row: GameBestRow) => (
    <li key={row.name} className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelves[row.name]} />
      </span>
      <span className="board-list__points">
        {measure.emoji} {bestWords(row.value, measure)}
      </span>
    </li>
  );
  return (
    <>
      {top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, 'a score here')}</p>
      ) : (
        <ol className="board-list" aria-label={`${name}: ${measure.label} leaderboard`}>
          {top.map(line)}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              {line(meBelow)}
            </>
          )}
        </ol>
      )}
      {top.length > 0 && !rows.some((r) => r.is_me) && profile?.role !== 'teacher' && (
        <p className="leaderboard__me-off">Play {name} to get on this board!</p>
      )}
    </>
  );
}

/** Achievements in one game, then goes finished: all time or this week. */
function AchievementsInGame({ game, scope }: { game: string; scope: BoardScope }) {
  const [board, setBoard] = useState<'all-time' | 'week'>('all-time');
  const [rows, setRows] = useState<GameBoardRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const { profile } = useAuth();
  const pupil = profile?.role !== 'teacher';

  useEffect(() => {
    let current = true;
    setRows(null);
    setFailed(false);
    fetchGameBoard(game, board, scope).then(
      (r) => current && setRows(r),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [game, board, scope]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const line = (row: GameBoardRow) => (
    <li key={row.name} className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelves[row.name]} />
      </span>
      <span className="board-list__points">
        🏅 {board === 'week' ? row.week : row.count}
        {row.games > 0 && <small className="board-list__sub">{row.games === 1 ? '1 game' : `${row.games} games`}</small>}
      </span>
    </li>
  );
  const name = gameLabel(game) ?? 'this game';

  return (
    <>
      <fieldset className="choice-group">
        <legend>When</legend>
        <div className="choice-group__chips">
          <label className="chip">
            <input type="radio" name="game-board" checked={board === 'all-time'} onChange={() => setBoard('all-time')} />
            <span>All time</span>
          </label>
          <label className="chip">
            <input type="radio" name="game-board" checked={board === 'week'} onChange={() => setBoard('week')} />
            <span>This week</span>
          </label>
        </div>
      </fieldset>
      <p className="leaderboard__about">
        {board === 'week' ? `Achievements earned in ${name} since Monday, then games finished.` : `Achievements earned in ${name}, then games finished.`}
      </p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, board === 'week' ? `played ${name} this week` : `played ${name}`)}</p>
      ) : (
        <ol className="board-list" aria-label={`${name} leaderboard`}>
          {top.map(line)}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              {line(meBelow)}
            </>
          )}
        </ol>
      )}
      {rows && !failed && !me && pupil && <p className="leaderboard__me-off">Play {name} and earn an achievement to get on this board!</p>}
    </>
  );
}

/** Year levels a teacher can pick (Year 0 is a new entrant). */
const YEARS = Array.from({ length: 9 }, (_, n) => n);

/** Teachers have no class or year of their own: they pick one of the school's classes, or a year, to filter by. */
function TeacherScope({ scope, onPick }: { scope: BoardScope; onPick: (s: BoardScope) => void }) {
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  useEffect(() => {
    let current = true;
    fetchClasses().then(
      (c) => current && setClasses(c.filter((k) => !k.archived)),
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, []);
  return (
    <fieldset className="choice-group board-filter">
      <legend>Who</legend>
      <div className="choice-group__chips">
        <label className="chip">
          <input type="radio" name="board-scope" checked={scope === 'school'} onChange={() => onPick('school')} />
          <span>Whole school</span>
        </label>
        <label className="board-filter__pick">
          <span>Year</span>
          <select
            value={scope.startsWith('year:') ? scope.slice(5) : ''}
            onChange={(e) => onPick(e.target.value === '' ? 'school' : (`year:${Number(e.target.value)}` as BoardScope))}
          >
            <option value="">Any</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
        </label>
        <label className="board-filter__pick">
          <span>Class</span>
          <select
            value={scope.startsWith('class:') ? scope.slice(6) : ''}
            onChange={(e) => onPick(e.target.value === '' ? 'school' : (`class:${e.target.value}` as BoardScope))}
          >
            <option value="">Any</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </fieldset>
  );
}

/** What to say when a scoped board is empty. */
function emptyText(scope: BoardScope, what: string): string {
  if (scope.startsWith('class:')) return `Nobody in that class has ${what} yet.`;
  if (scope.startsWith('year:')) return `Nobody in that year has ${what} yet.`;
  if (scope === 'class') return `Nobody in your class has ${what} yet. It could be you!`;
  if (scope === 'year') return `Nobody in your year has ${what} yet, or we don’t know your year yet.`;
  return `Nobody has ${what} yet. It could be you!`;
}

/** Most achievements: every one held, or the ones earned this week. Never a maths result. */
function AchievementsBoard({ scope }: { scope: BoardScope }) {
  const [board, setBoard] = useState<'all-time' | 'week'>('all-time');
  const [rows, setRows] = useState<AchievementsRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const { profile } = useAuth();
  const pupil = profile?.role !== 'teacher';

  useEffect(() => {
    let current = true;
    setRows(null);
    setFailed(false);
    fetchAchievementsBoard(board, scope).then(
      (r) => current && setRows(r),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [board, scope]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const line = (row: AchievementsRow) => (
    <AchievementsLine
      key={row.name}
      row={row}
      board={board}
      shelf={shelves[row.name]}
      open={open === row.name}
      onToggle={() => setOpen((was) => (was === row.name ? null : row.name))}
    />
  );

  return (
    <>
      <fieldset className="choice-group">
        <legend>When</legend>
        <div className="choice-group__chips">
          <label className="chip">
            <input type="radio" name="ach-board" checked={board === 'all-time'} onChange={() => setBoard('all-time')} />
            <span>All time</span>
          </label>
          <label className="chip">
            <input type="radio" name="ach-board" checked={board === 'week'} onChange={() => setBoard('week')} />
            <span>This week</span>
          </label>
        </div>
      </fieldset>
      <p className="leaderboard__about">
        {board === 'week'
          ? 'Achievements earned since Monday. Everyone starts again each week!'
          : 'Every achievement you have earned, in every game. Tap a name to see where they came from.'}
      </p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, board === 'week' ? 'earned an achievement this week' : 'an achievement')}</p>
      ) : (
        <ol className="board-list" aria-label={board === 'week' ? 'Achievements this week leaderboard' : 'Most achievements leaderboard'}>
          {top.map(line)}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              {line(meBelow)}
            </>
          )}
        </ol>
      )}
      {rows && !failed && !me && pupil && <MeOffHint board={board} />}
      <p className="leaderboard__note">💪 = played on 4 or 5 school days this week.</p>
    </>
  );
}

function MeOffHint({ board }: { board: 'all-time' | 'week' }) {
  return (
    <p className="leaderboard__me-off">
      {board === 'week' ? 'Earn an achievement this week to get on this board!' : 'Earn your first achievement to get on this board!'}
    </p>
  );
}

function AchievementsLine({
  row,
  board,
  shelf,
  open,
  onToggle,
}: {
  row: AchievementsRow;
  board: 'all-time' | 'week';
  shelf?: TrophyShelf;
  open: boolean;
  onToggle: () => void;
}) {
  const score = board === 'week' ? row.week : row.count;
  return (
    <li className={row.is_me ? 'is-me board-list__row--open' : 'board-list__row--open'} value={row.place}>
      <button type="button" className="board-list__tap" aria-expanded={open} onClick={onToggle}>
        <span className="board-list__place" aria-label={`Place ${row.place}`}>
          {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
        </span>
        <AvatarImage avatar={row.avatar} size={40} />
        <span className="board-list__name">
          {row.name}
          {row.is_me && <span className="board-list__you"> (you)</span>}
          <HeroTitleLine avatar={row.avatar} />
          {row.hard && (
            <span className="board-list__hard" title="Played on 4 or 5 school days this week" aria-label="Played on 4 or 5 school days this week">
              {' '}
              💪
            </span>
          )}
          <FavouriteTrophies shelf={shelf} />
        </span>
        <span className="board-list__points">
          🏅 {score}
          {board === 'all-time' && row.week > 0 && <small className="board-list__sub">+{row.week} this week</small>}
        </span>
      </button>
      {open && <AchievementsByGame player={row.name} />}
    </li>
  );
}

function AchievementsByGame({ player }: { player: string }) {
  const [games, setGames] = useState<GameAchievements[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    fetchAchievementsByGame(player).then(
      (g) => current && setGames(g),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [player]);
  if (failed) return <p className="board-list__more">We couldn’t load those just now.</p>;
  if (!games) return <p className="board-list__more">Loading…</p>;
  return (
    <ul className="board-list__more board-games">
      {games.map((g) => (
        <li key={g.game}>
          <strong>{gameLabel(g.game) ?? g.game}</strong> <span className="board-games__n">🏅 {g.count}</span>
          <span className="board-games__names">{g.names.join(' · ')}</span>
        </li>
      ))}
    </ul>
  );
}

/** Most trophies: different trophies held (then wins), all time or this hub season. */
function TrophiesBoard({ scope }: { scope: BoardScope }) {
  const [board, setBoard] = useState<'all-time' | 'season'>('all-time');
  const [rows, setRows] = useState<TrophiesRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const { profile } = useAuth();
  const pupil = profile?.role !== 'teacher';

  useEffect(() => {
    let current = true;
    setRows(null);
    setFailed(false);
    fetchTrophiesBoard(board, scope).then(
      (r) => current && setRows(r),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [board, scope]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const line = (row: TrophiesRow) => (
    <TrophiesLine
      key={row.name}
      row={row}
      board={board}
      open={open === row.name}
      onToggle={() => setOpen((was) => (was === row.name ? null : row.name))}
    />
  );

  return (
    <>
      <fieldset className="choice-group">
        <legend>When</legend>
        <div className="choice-group__chips">
          <label className="chip">
            <input type="radio" name="trophy-board" checked={board === 'all-time'} onChange={() => setBoard('all-time')} />
            <span>All time</span>
          </label>
          <label className="chip">
            <input type="radio" name="trophy-board" checked={board === 'season'} onChange={() => setBoard('season')} />
            <span>This season</span>
          </label>
        </div>
      </fieldset>
      <p className="leaderboard__about">
        {board === 'season'
          ? 'Different trophies won this season. Tap a name to see them!'
          : 'Every different trophy in their cabinet. Tap a name to see them!'}
      </p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, board === 'season' ? 'won a trophy this season' : 'won a trophy')}</p>
      ) : (
        <ol className="board-list" aria-label={board === 'season' ? 'Trophies this season leaderboard' : 'Most trophies leaderboard'}>
          {top.map(line)}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              {line(meBelow)}
            </>
          )}
        </ol>
      )}
      {rows && !failed && !me && pupil && (
        <p className="leaderboard__me-off">Win a trophy with a big feat in a game to get on this board!</p>
      )}
    </>
  );
}

function TrophiesLine({
  row,
  board,
  open,
  onToggle,
}: {
  row: TrophiesRow;
  board: 'all-time' | 'season';
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li className={row.is_me ? 'is-me board-list__row--open' : 'board-list__row--open'} value={row.place}>
      <button type="button" className="board-list__tap" aria-expanded={open} onClick={onToggle}>
        <span className="board-list__place" aria-label={`Place ${row.place}`}>
          {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
        </span>
        <AvatarImage avatar={row.avatar} size={40} />
        <span className="board-list__name">
          {row.name}
          {row.is_me && <span className="board-list__you"> (you)</span>}
          <HeroTitleLine avatar={row.avatar} />
        </span>
        <span className="board-list__points">
          🏆 {board === 'season' ? row.season : row.count}
          {board === 'all-time' && row.wins > row.count && <small className="board-list__sub">{row.wins} wins</small>}
        </span>
      </button>
      {open && <TrophiesOf player={row.name} />}
    </li>
  );
}

function TrophiesOf({ player }: { player: string }) {
  const [trophies, setTrophies] = useState<TheirTrophy[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    fetchTrophiesOf(player).then(
      (t) => current && setTrophies(t),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [player]);
  if (failed) return <p className="board-list__more">We couldn’t load those just now.</p>;
  if (!trophies) return <p className="board-list__more">Loading…</p>;
  return (
    <ul className="board-list__more board-trophies">
      {trophies.map((t) => (
        <li key={t.trophy} title={t.how}>
          <TrophyArt id={t.trophy} game={t.game} kind={t.kind} tier={t.tier} size={48} />
          <span>
            <strong>{t.title}</strong>
            <span className="board-trophies__how">
              {trophyPlace(t.game)}
              {t.wins > 1 && ` · won ${t.wins} times`}
            </span>
            <span className="board-trophies__how">{t.how}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Effort: school days played (Monday to Friday, a finished game counts), then games finished. */
function HardWorkersBoard({ scope }: { scope: BoardScope }) {
  const [board, setBoard] = useState<'week' | 'season'>('week');
  const [data, setData] = useState<HardWorkers | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setData(null);
    setFailed(false);
    fetchHardWorkers(board, scope).then(
      (d) => current && setData(d),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [board, scope]);

  const rows = data?.rows ?? [];
  const top = rows.slice(0, 10);
  const meBelow = rows.slice(10).find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const most = board === 'week' ? 5 : null;

  return (
    <>
      {data && data.everyone.length > 0 && (
        <section className="hard-band" aria-labelledby="hard-band-title">
          <h2 id="hard-band-title">Played 4 or 5 school days this week 💪</h2>
          <ul className="hard-band__list">
            {data.everyone.map((p) => (
              <li key={p.name}>
                <AvatarImage avatar={p.avatar} size={28} />
                <span>{p.name}</span>
                {p.days >= 5 && <span className="hard-band__five" aria-label="every school day"> ⭐</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <fieldset className="choice-group">
        <legend>When</legend>
        <div className="choice-group__chips">
          <label className="chip">
            <input type="radio" name="hard-board" checked={board === 'week'} onChange={() => setBoard('week')} />
            <span>This week</span>
          </label>
          <label className="chip">
            <input type="radio" name="hard-board" checked={board === 'season'} onChange={() => setBoard('season')} />
            <span>This season</span>
          </label>
        </div>
      </fieldset>
      <p className="leaderboard__about">
        {board === 'week'
          ? 'School days this week you finished a game on. Turning up counts more than playing for hours!'
          : 'School days this season you finished a game on. 15 days wins the Season Regular trophy.'}
      </p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !data ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, board === 'week' ? 'played this week' : 'played this season')}</p>
      ) : (
        <ol className="board-list" aria-label={board === 'week' ? 'Hard workers this week leaderboard' : 'Hard workers this season leaderboard'}>
          {top.map((row) => (
            <HardLine key={row.name} row={row} most={most} shelf={shelves[row.name]} />
          ))}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              <HardLine row={meBelow} most={most} shelf={shelves[meBelow.name]} />
            </>
          )}
        </ol>
      )}
    </>
  );
}

function HardLine({ row, most, shelf }: { row: HardWorkerRow; most: number | null; shelf?: TrophyShelf }) {
  return (
    <li className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelf} />
      </span>
      <span className="board-list__points">
        {row.days} {row.days === 1 ? 'day' : 'days'}
        {most && row.days >= most ? ' ⭐' : ''}
        <small className="board-list__sub">
          {row.games} {row.games === 1 ? 'game' : 'games'}
        </small>
      </span>
    </li>
  );
}

function RankedBoard({ game }: { game: string }) {
  const [board, setBoard] = useState<Board>('week');
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setRows(null);
    setFailed(false);
    fetchLeaderboard(game, board)
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [game, board]);

  const info = BOARDS.find((b) => b.id === board)!;
  const placed = rows?.filter((r) => r.place !== null) ?? [];
  const top = placed.slice(0, 10);
  const meBelow = placed.slice(10).find((r) => r.is_me);
  const meOff = rows?.find((r) => r.is_me && r.place === null);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.display_name));

  return (
    <>
      <fieldset className="choice-group">
        <legend>Board</legend>
        <div className="choice-group__chips">
          {BOARDS.map((b) => (
            <label key={b.id} className="chip">
              <input type="radio" name="board-kind" checked={board === b.id} onChange={() => setBoard(b.id)} />
              <span>{b.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="leaderboard__about">{info.about}</p>

      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : (
        <>
          {top.length === 0 ? (
            <p className="panel__empty">Nobody is on this board yet. It could be you!</p>
          ) : (
            <ol className="board-list" aria-label={`${info.label} leaderboard`}>
              {top.map((row) => (
                <BoardLine key={row.display_name} row={row} board={board} shelf={shelves[row.display_name]} />
              ))}
              {meBelow && (
                <>
                  <li className="board-list__gap" aria-hidden="true">
                    ⋯
                  </li>
                  <BoardLine row={meBelow} board={board} shelf={shelves[meBelow.display_name]} />
                </>
              )}
            </ol>
          )}
          {meOff && <p className="leaderboard__me-off">{notOnBoardText(board, meOff.games)}</p>}
        </>
      )}
    </>
  );
}

/** Gem Keep: most stars across the campaign. Never how good anyone's maths is. */
function StarsBoard() {
  const [rows, setRows] = useState<StarsRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    fetchStarsBoard()
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, []);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.display_name));

  return (
    <>
      <p className="leaderboard__about">Most stars in Gem Keep. Your best stars on each level count, so replaying the same level won’t add more.</p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">Nobody has a star yet. It could be you!</p>
      ) : (
        <ol className="board-list" aria-label="Most stars leaderboard">
          {top.map((row) => (
            <StarsLine key={row.display_name} row={row} shelf={shelves[row.display_name]} />
          ))}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              <StarsLine row={meBelow} shelf={shelves[meBelow.display_name]} />
            </>
          )}
        </ol>
      )}
      {rows && !me && <p className="leaderboard__me-off">Win a level of Gem Keep to get on this board!</p>}
    </>
  );
}

/**
 * Maths Monsters: the monster book board, and the alien world's two (AW.10): most aliens in the book and first to land on
 * Planet Numora, with the usual who-filter. Never how good anyone's maths is.
 */
function MonstersBoard({ scope, scopeRow }: { scope: BoardScope; scopeRow: ReactNode }) {
  const [which, setWhich] = useState<'book' | 'aliens' | 'landed'>('book');
  return (
    <>
      <fieldset className="choice-group">
        <legend>Board</legend>
        <div className="choice-group__chips">
          {([['book', 'Monster book'], ['aliens', 'Most aliens'], ['landed', 'First to land']] as const).map(([id, label]) => (
            <label key={id} className="chip">
              <input type="radio" name="monsters-board" checked={which === id} onChange={() => setWhich(id)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {which === 'book' ? <MonsterBookBoard /> : <>{scopeRow}<AlienBoard scope={scope} which={which} /></>}
    </>
  );
}

/** "Most aliens" and "First to land" (migration 20261217124659_monsters_alien_rewards.sql). */
function AlienBoard({ scope, which }: { scope: BoardScope; which: 'aliens' | 'landed' }) {
  const [rows, setRows] = useState<AlienBoardRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    setRows(null);
    setFailed(false);
    fetchAlienBoard(scope, which)
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [scope, which]);
  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const line = (row: AlienBoardRow) => (
    <li key={row.name} className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelves[row.name]} />
      </span>
      <span className="board-list__points">
        {which === 'aliens' ? (
          <>👽 {row.aliens} {row.aliens === 1 ? 'alien' : 'aliens'}</>
        ) : (
          <>🚀 {row.landed_at ? new Date(row.landed_at).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'Pacific/Auckland' }) : ''}</>
        )}
      </span>
    </li>
  );
  return (
    <>
      <p className="leaderboard__about">
        {which === 'aliens' ? 'Most alien monsters in the monster book, caught or hatched on Planet Numora.' : 'The first trainers to finish the Earth world and land on Planet Numora.'}
      </p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, which === 'aliens' ? 'caught an alien' : 'landed on Planet Numora')}</p>
      ) : (
        <ol className="board-list" aria-label={which === 'aliens' ? 'Most aliens leaderboard' : 'First to land leaderboard'}>
          {top.map(line)}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              {line(meBelow)}
            </>
          )}
        </ol>
      )}
    </>
  );
}

/** Maths Monsters: most monsters in the monster book (owned, not just seen). Never how good anyone's maths is. */
function MonsterBookBoard() {
  const [rows, setRows] = useState<MonstersRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    fetchMonstersBoard()
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, []);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.display_name));

  return (
    <>
      <p className="leaderboard__about">Most monsters collected in Maths Monsters. Every page of the monster book you have filled counts, including the earlier forms of monsters that grew.</p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">Nobody has started yet. It could be you!</p>
      ) : (
        <ol className="board-list" aria-label="Most monsters leaderboard">
          {top.map((row) => (
            <MonstersLine key={row.display_name} row={row} shelf={shelves[row.display_name]} />
          ))}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              <MonstersLine row={meBelow} shelf={shelves[meBelow.display_name]} />
            </>
          )}
        </ol>
      )}
      {rows && !me && <p className="leaderboard__me-off">Start a game of Maths Monsters to get on this board!</p>}
    </>
  );
}

/**
 * Potion Shop: coins a second (James, 29 Nov 2026), with the usual achievements board one tap away. Coins a second is
 * the shop's own measure, made by answering and buying well.
 */
function PotionBoard({ scope }: { scope: BoardScope }) {
  const [which, setWhich] = useState<'speed' | 'stones' | 'achievements'>('speed');
  const [rows, setRows] = useState<(PotionBoardRow | PotionStonesRow)[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (which === 'achievements') return;
    let current = true;
    setRows(null);
    setFailed(false);
    (which === 'speed' ? fetchPotionBoard(scope) : fetchPotionStonesBoard(scope))
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [scope, which]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const line = (row: PotionBoardRow | PotionStonesRow) => (
    <li key={row.name} className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelves[row.name]} />
      </span>
      <span className="board-list__points">
        {'speed' in row ? (
          <>
            🪙 {rateWords(row.speed)} a second
            <small className="board-list__sub">{coinWords(row.made)} made in all</small>
          </>
        ) : (
          <>
            🌙 {row.stones} {row.stones === 1 ? 'moonstone' : 'moonstones'}
            <small className="board-list__sub">{row.shops === 1 ? '1 new shop' : `${row.shops} new shops`}</small>
          </>
        )}
      </span>
    </li>
  );

  return (
    <>
      <fieldset className="choice-group">
        <legend>Board</legend>
        <div className="choice-group__chips">
          <label className="chip">
            <input type="radio" name="potion-board" checked={which === 'speed'} onChange={() => setWhich('speed')} />
            <span>Coins a second</span>
          </label>
          <label className="chip">
            <input type="radio" name="potion-board" checked={which === 'stones'} onChange={() => setWhich('stones')} />
            <span>Most moonstones</span>
          </label>
          <label className="chip">
            <input type="radio" name="potion-board" checked={which === 'achievements'} onChange={() => setWhich('achievements')} />
            <span>Achievements</span>
          </label>
        </div>
      </fieldset>
      {which === 'achievements' ? (
        <OneGameBoard game="potion" scope={scope} />
      ) : (
        <>
          <p className="leaderboard__about">
            {which === 'speed'
              ? 'The fastest potion shops: coins a second at full speed, then coins made in all.'
              : 'Most moonstones, won by opening new shops, then the most new shops.'}
          </p>
          {failed ? (
            <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
          ) : !rows ? (
            <p className="panel__empty">Loading…</p>
          ) : top.length === 0 ? (
            <p className="panel__empty">{emptyText(scope, which === 'speed' ? 'bought a potion-maker' : 'won a moonstone')}</p>
          ) : (
            <ol className="board-list" aria-label="Potion Shop leaderboard">
              {top.map(line)}
              {meBelow && (
                <>
                  <li className="board-list__gap" aria-hidden="true">
                    ⋯
                  </li>
                  {line(meBelow)}
                </>
              )}
            </ol>
          )}
          {rows && !me && (
            <p className="leaderboard__me-off">
              {which === 'speed' ? 'Buy a potion-maker in Potion Shop to get on this board!' : 'Open a new shop in Potion Shop to win moonstones and get on this board!'}
            </p>
          )}
        </>
      )}
    </>
  );
}

/** Neon Jump: the fastest robots (levels finished, then the total of their best times), with the achievements board one tap away. Times only. */
function NeonJumpBoard({ scope }: { scope: BoardScope }) {
  const [which, setWhich] = useState<'fast' | 'achievements'>('fast');
  const [rows, setRows] = useState<NeonJumpBoardRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (which !== 'fast') return;
    let current = true;
    setRows(null);
    setFailed(false);
    fetchNeonJumpBoard(scope)
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [scope, which]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const line = (row: NeonJumpBoardRow) => (
    <li key={row.name} className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelves[row.name]} />
      </span>
      <span className="board-list__points">
        🤖 {row.levels} {row.levels === 1 ? 'level' : 'levels'}
        <small className="board-list__sub">{row.seconds.toFixed(1)} s in all</small>
      </span>
    </li>
  );

  return (
    <>
      <fieldset className="choice-group">
        <legend>Board</legend>
        <div className="choice-group__chips">
          <label className="chip">
            <input type="radio" name="neonjump-board" checked={which === 'fast'} onChange={() => setWhich('fast')} />
            <span>Fastest robots</span>
          </label>
          <label className="chip">
            <input type="radio" name="neonjump-board" checked={which === 'achievements'} onChange={() => setWhich('achievements')} />
            <span>Achievements</span>
          </label>
        </div>
      </fieldset>
      {which === 'achievements' ? (
        <OneGameBoard game="neonjump" scope={scope} />
      ) : (
        <>
          <p className="leaderboard__about">The fastest robots: most levels finished, then the lowest total of best times.</p>
          {failed ? (
            <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
          ) : !rows ? (
            <p className="panel__empty">Loading…</p>
          ) : top.length === 0 ? (
            <p className="panel__empty">{emptyText(scope, 'finished a level')}</p>
          ) : (
            <ol className="board-list" aria-label="Neon Jump leaderboard">
              {top.map(line)}
              {meBelow && (
                <>
                  <li className="board-list__gap" aria-hidden="true">
                    ⋯
                  </li>
                  {line(meBelow)}
                </>
              )}
            </ol>
          )}
          {rows && !me && <p className="leaderboard__me-off">Finish a level in Neon Jump to get on this board!</p>}
        </>
      )}
    </>
  );
}

/** Iron Thunder: the fastest Time Trial lap on each track (or the game's achievements). Never maths. */
function IronBoard({ scope }: { scope: BoardScope }) {
  const [which, setWhich] = useState<string>(IRON_BOARD_TRACKS[0].id);
  const [rows, setRows] = useState<IronBoardRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (which === 'achievements') return;
    let current = true;
    setRows(null);
    setFailed(false);
    fetchIronBoard(scope, which)
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [scope, which]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));
  const trackName = IRON_BOARD_TRACKS.find((t) => t.id === which)?.name ?? '';
  const line = (row: IronBoardRow) => (
    <li key={row.name} className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelves[row.name]} />
      </span>
      <span className="board-list__points">⏱️ {lapWords(row.lap)}</span>
    </li>
  );

  return (
    <>
      <fieldset className="choice-group">
        <legend>Board</legend>
        <div className="choice-group__chips">
          {IRON_BOARD_TRACKS.map((t) => (
            <label key={t.id} className="chip">
              <input type="radio" name="iron-board" checked={which === t.id} onChange={() => setWhich(t.id)} />
              <span>{t.name}</span>
            </label>
          ))}
          <label className="chip">
            <input type="radio" name="iron-board" checked={which === 'achievements'} onChange={() => setWhich('achievements')} />
            <span>Achievements</span>
          </label>
        </div>
      </fieldset>
      {which === 'achievements' ? (
        <OneGameBoard game="iron" scope={scope} />
      ) : (
        <>
          <p className="leaderboard__about">The fastest Time Trial lap on {trackName}.</p>
          {failed ? (
            <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
          ) : !rows ? (
            <p className="panel__empty">Loading…</p>
          ) : top.length === 0 ? (
            <p className="panel__empty">{emptyText(scope, `set a Time Trial lap on ${trackName}`)}</p>
          ) : (
            <ol className="board-list" aria-label={`Iron Thunder best laps on ${trackName}`}>
              {top.map(line)}
              {meBelow && (
                <>
                  <li className="board-list__gap" aria-hidden="true">
                    ⋯
                  </li>
                  {line(meBelow)}
                </>
              )}
            </ol>
          )}
          {rows && !me && <p className="leaderboard__me-off">Drive a Time Trial on {trackName} in Iron Thunder to get on this board!</p>}
        </>
      )}
    </>
  );
}

/** Goblin Storm: bosses beaten, then the most monsters beaten in one run. Never maths. */
function GoblinStormBoard({ scope }: { scope: BoardScope }) {
  const [rows, setRows] = useState<GoblinStormRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setRows(null);
    setFailed(false);
    fetchGoblinStormBoard(scope)
      .then((r) => current && setRows(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [scope]);

  const top = rows?.slice(0, 10) ?? [];
  const meBelow = rows?.slice(10).find((r) => r.is_me);
  const me = rows?.find((r) => r.is_me);
  const shelves = useTrophyShelves([...top, meBelow].map((r) => r?.name));

  return (
    <>
      <p className="leaderboard__about">Most bosses beaten in Goblin Storm, then the most monsters beaten in one run.</p>
      {failed ? (
        <p className="panel__empty">We couldn’t load the leaderboard just now. Please try again soon.</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : top.length === 0 ? (
        <p className="panel__empty">{emptyText(scope, 'finished a run')}</p>
      ) : (
        <ol className="board-list" aria-label="Goblin Storm leaderboard">
          {top.map((row) => (
            <GoblinStormLine key={row.name} row={row} shelf={shelves[row.name]} />
          ))}
          {meBelow && (
            <>
              <li className="board-list__gap" aria-hidden="true">
                ⋯
              </li>
              <GoblinStormLine row={meBelow} shelf={shelves[meBelow.name]} />
            </>
          )}
        </ol>
      )}
      {rows && !me && <p className="leaderboard__me-off">Finish a run of Goblin Storm to get on this board!</p>}
    </>
  );
}

function GoblinStormLine({ row, shelf }: { row: GoblinStormRow; shelf?: TrophyShelf }) {
  return (
    <li className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelf} />
      </span>
      <span className="board-list__points">
        👑 {row.bosses} · 💥 {row.best}
      </span>
    </li>
  );
}

function MonstersLine({ row, shelf }: { row: MonstersRow; shelf?: TrophyShelf }) {
  return (
    <li className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.display_name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelf} />
      </span>
      <span className="board-list__points">🐾 {row.monsters}</span>
    </li>
  );
}

function StarsLine({ row, shelf }: { row: StarsRow; shelf?: TrophyShelf }) {
  return (
    <li className={row.is_me ? 'is-me' : undefined} value={row.place}>
      <span className="board-list__place" aria-label={`Place ${row.place}`}>
        {row.place <= 3 ? MEDALS[row.place - 1] : row.place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.display_name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelf} />
      </span>
      <span className="board-list__points">★ {row.stars}</span>
    </li>
  );
}

function BoardLine({ row, board, shelf }: { row: BoardRow; board: Board; shelf?: TrophyShelf }) {
  const place = row.place ?? 0;
  return (
    <li className={row.is_me ? 'is-me' : undefined} value={place}>
      <span className="board-list__place" aria-label={`Place ${place}`}>
        {place <= 3 ? MEDALS[place - 1] : place}
      </span>
      <AvatarImage avatar={row.avatar} size={40} />
      <span className="board-list__name">
        {row.display_name}
        {row.is_me && <span className="board-list__you"> (you)</span>}
        <HeroTitleLine avatar={row.avatar} />
        <FavouriteTrophies shelf={shelf} />
      </span>
      <RankBadge rank={row.rank} />
      {board === 'week' && <span className="board-list__points">{row.points} pts</span>}
    </li>
  );
}
