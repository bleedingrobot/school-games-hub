import { Fragment, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { bonkersOn, bonkersQuest } from '../games/bonkers';
import { AvatarImage } from '../avatar/AvatarImage';
import { ClassWarpCard } from '../components/ClassWarpCard';
import { ActivityCard, GameCard } from '../components/GameCard';
import { CompactTile } from '../components/CompactTile';
import { nzDay } from '../../shared/monsters/world/battleCap';
import { spottedNote } from '../../shared/monsters/world/weather';
import { recentGamesFrom, RecentList, type RecentGame } from '../components/MyGames';
import { AchievementList, HeroPoints, nextAchievements, RankBadge } from '../components/Progress';
import { fetchMyHomePage, type HomePage, type TopGames } from '../data/homePage';
import type { FriendGame, PlayerCard } from '../data/multiplayer';
import type { MovesByGame } from '../data/movesLeft';
import type { MyProgress } from '../data/progress';
import type { SpaceGame } from '../data/spaceGames';
import type { SeatSummary } from '../data/cardGames';
import type { PowerGame } from '../data/powerGames';
import { findGame, GAMES, POWER_CLASH_ON, gameLabel } from '../games/registry';
import { trainingOn } from '../training/switch';
import { centuryOn } from '../century/switch';
import { centuryTagline, useMyCentury } from '../century/homeCard';
import { TrainingGateBanner } from '../training/TrainFirst';
import { useTrainingGate } from '../data/trainingGate';
import { refreshSettings } from '../data/classSettings';
import { FRESH_HOME_MS, forgetSettingsOlderThan } from '../data/settingsMemory';
import { useNonMathsGamesOpen } from '../data/nonMathsGames';
import { useHomeLayout } from '../data/homeLayout';
import { useNextParts } from '../data/nextParts';
import { isNewGame, newFromDay } from '../data/newGames';
import { asksForTwoPlayer, isTwoPlayer } from '../data/twoPlayer';
import { readRememberedCards, rememberCards, useClassSwitches } from '../data/classSwitches';
import { BOT_LEVELS, type BotLevel, type DashboardGroup, type GameDefinition, type GameKind } from '../games/types';
import { GAME_KINDS, kindOf } from '../games/kinds';
import { RecentTrophies } from '../trophies/RecentTrophies';
import { SeasonNote } from '../trophies/SeasonNote';
import { QuestBar } from '../quests/QuestBar';
import { XmasSpirit } from '../xmas/XmasSpirit';
import { HolidayQuest } from '../holidays/HolidayQuest';
import { ReleaseBanner } from '../releases/ReleaseBanner';
import { useReleases } from '../releases/useReleases';
import { hasNews, WhatsNew } from '../news/WhatsNew';
import { SpellingCard } from '../spelling/SpellingCard';
import { ClassLiveCard } from '../teacher/ClassLiveCard';
import { rememberedClass } from '../teacher/TeacherClass';
import { asksLiteracy, WORD_GAMES } from '../literacy/games';
import { noteLiteracyOpen, useSubject } from '../literacy/subject';
import { useOnlineNow } from '../data/onlineNow';

// The teacher pages and older tests still find these here.
export { cardRecentGame, friendRecentGame, powerRecentGame, spaceRecentGame, whenPlayed, type RecentGame } from '../components/MyGames';

// The maths box brings the whole maths ladder with it, so it loads on its own.
const MathsFocusCard = lazy(() => import('../components/MathsFocusCard'));
const MathsPathCard = lazy(() => import('../components/MathsPathCard'));
const LiteracyLadder = lazy(() => import('../literacy/LiteracyLadder').then((m) => ({ default: m.LiteracyLadder })));
const SetLessonCard = lazy(() => import('../components/SetLessonCard'));

/**
 * Where a card that isn't a registry game goes (Quick looks, dashboard plan D8): straight after the card `after`, or first in
 * its group while that card is hidden, or last.
 */
function placeAfter(tiles: Tile[], tile: Tile & { after?: string }): void {
  const after = tile.after ? tiles.findIndex((t) => t.id === tile.after) : -1;
  const first = tiles.findIndex((t) => t.group === tile.group);
  tiles.splice(after >= 0 ? after + 1 : first >= 0 ? first : tiles.length, 0, tile);
}

/**
 * The "My games" row at the top (dashboard plan D2, James 11 Nov 2026): pinned games, then the pupil's most played, in place of the
 * big Play button and the Pinned section. Set to false to go back to the old Pinned section and the Play button exactly as before
 * (James asked to keep that way back, 12 Nov 2026).
 */
const MY_GAMES_ON = true;

/**
 * The side menu home page (James, 20 Dec 2026, option D in docs/plans/home-side-menu/PLAN.md): a menu of game types down the side
 * (a row of tabs on phones) shows one type at a time, in place of every group one under the other. Set to false to go back to the
 * folding groups exactly as before.
 */
const SIDE_MENU_ON = true;

/** How many games My games fills up to with most-played games (pinned games always all show). */
const MY_GAMES_SHOWN = 4;

/** How many games Recent games shows here (the profile page shows more). */
const RECENT_SHOWN = 3;

/** How the dashboard groups its games, top to bottom. Each game says its group (`group` in its GameDefinition). */
const GAME_GROUPS: { title: string; group: DashboardGroup }[] = [
  // The early-years games, at the top (James, 4 Nov 2026). New early games join with `group: 'foundational'`.
  { title: 'Foundational skills', group: 'foundational' },
  { title: 'Non-maths games', group: 'no-maths' },
  { title: 'Easy maths games', group: 'easy-maths' },
  { title: 'Complex maths games', group: 'complex-maths' },
];

/**
 * The games whose cards show: every game in GAMES, less those whose teacher switch is off (or still loading, so a card
 * never flashes up), and less the non-maths games once the class's row says they are off (they are on unless a teacher
 * turned them off, so they show while it loads). Each game's switch hook is called on every render, in GAMES order, which
 * never changes while the page is open.
 */
const SWITCHED_GAMES = GAMES.filter((g) => g.teacherSwitch).map((g) => g.id);

/**
 * The games this class can see. Every teacher switch comes from one settings read, so the cards arrive together (dashboard plan
 * D5). While it loads, the games this device showed last time stand in, so a reload doesn't jump; with no memory, games with a
 * switch wait (as before, so nothing flashes up that the class can't play).
 */
function useShownGames(nonMathsOpen: boolean | null, remembered: string[] | undefined, teacher = false): { games: GameDefinition[]; on: Set<string> | null } {
  const on = useClassSwitches(SWITCHED_GAMES);
  const isOn = (id: string) => (on ? on.has(id) : (remembered?.includes(id) ?? false));
  // Class Showdown is reached through the Class Live card when both are on (James, 24 Nov 2026: one Class Live page).
  const games = GAMES.filter((game) => !game.noHomeCard && (!game.teacherSwitch || isOn(game.id)) && (nonMathsOpen !== false || game.group !== 'no-maths')
    && !(game.id === 'showdown' && GAMES.some((g) => g.id === 'classlive') && isOn('classlive')));
  // Smash Quest: a card for teachers only while its code switch is off, so James can test it (27 Nov 2026).
  return { games: teacher && !bonkersOn() ? [...games, bonkersQuest] : games, on };
}

/**
 * The student's real saved games, against bots and friends, from the home page's one request (my_home_page). It is asked every
 * time the page opens, so everything is up to date straight after a game. `homePage` is that request, for the cards to take their
 * parts from (null until it is sent).
 */
function useMyGames(me: string | undefined) {
  const [homePage, setHomePage] = useState<Promise<HomePage> | null>(null);
  const [recent, setRecent] = useState<RecentGame[] | null>(null);
  const [inProgress, setInProgress] = useState<{ game: FriendGame; opponent: PlayerCard | null }[]>([]);
  const [spaceGoing, setSpaceGoing] = useState<SpaceGame[]>([]);
  const [cardGoing, setCardGoing] = useState<SeatSummary[]>([]);
  const [powerGoing, setPowerGoing] = useState<PowerGame[]>([]);
  const [progress, setProgress] = useState<MyProgress | null>(null);
  // Daily moves left (Dragon Maths, Clan Quest) are only a nicety: no line on the card if they can't be read.
  const [moves, setMoves] = useState<MovesByGame>({});
  const [topGames, setTopGames] = useState<TopGames | null>(null);
  const [answer, setAnswer] = useState<HomePage | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!me) return;
    let current = true;
    const answer = fetchMyHomePage();
    setHomePage(answer);
    answer.then(
      (home) => {
        if (!current) return;
        setAnswer(home);
        noteLiteracyOpen(me, home.literacy);
        setProgress(home.progress);
        setMoves(home.moves);
        setTopGames(home.topGames);
        // Space and 101 games with classmates, and Power Clash with a classmate (nothing of it shows before it is switched on).
        setSpaceGoing(home.spaceOpen.filter((g) => g.status === 'playing'));
        setCardGoing(home.cardOpen.filter((g) => g.status === 'playing'));
        if (POWER_CLASH_ON) setPowerGoing(home.powerOpen.filter((g) => g.status === 'playing'));
        setRecent(recentGamesFrom(home, me).slice(0, RECENT_SHOWN));
        setInProgress(
          home.friendOpen
            .filter((g) => g.status === 'playing')
            .map((g) => {
              const opponentId = g.first_player === me ? g.second_player : g.first_player;
              return { game: g, opponent: (opponentId && home.players.get(opponentId)) || null };
            }),
        );
      },
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [me]);
  return { homePage, recent, inProgress, spaceGoing, cardGoing, powerGoing, progress, moves, topGames, answer, failed };
}

/** Text for matching a search: lower case, no macrons or accents (Tūī finds with "tui"), no apostrophes, single spaces. */
function plain(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/** A game still going: a chip that carries on (dashboard plan D4: all of them on one line, not a row each). */
interface Going {
  key: string;
  emoji: ReactNode;
  to: string;
  /** What the chip says: the game, or who it is against. */
  label: string;
  /** The words a screen reader hears. */
  name: string;
}
/** How many chips before "+N more". */
const GOING_SHOWN = 4;

/** A card on the home page and the group it sits in. */
interface Tile {
  id: string;
  /** For the A to Z order of All games. */
  name: string;
  group: DashboardGroup | undefined;
  /** Where the side menu lists it: a game type, Training (Training and Century Club), or the word games. */
  kind: GameKind | 'training' | 'words' | undefined;
  card: ReactNode;
  /** The same game as a small tile, for the compact page. */
  mini: ReactNode;
}

/**
 * One section of games: a heading that folds it away or opens it again, and what is in it. While it is folded the heading
 * says how many games are inside.
 */
function GameGroup({
  id,
  title,
  count,
  noun = 'game',
  collapsed,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  /** What the folded heading counts ("3 games", "2 quests"). */
  noun?: string;
  collapsed: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className={`game-group game-group--${id}${collapsed ? ' is-collapsed' : ''}`}>
      <h3 className="game-group__label">
        <button type="button" className="game-group__toggle" aria-expanded={!collapsed} aria-controls={`games-${id}`} onClick={onToggle}>
          <span className="game-group__name">
            {id === 'pinned' && <span aria-hidden="true">{title === 'Pinned' ? '📌 ' : '⭐ '}</span>}
            {title}
          </span>
          {collapsed && count !== undefined && count > 0 && (
            <span className="game-group__count">
              {count} {noun}{count === 1 ? '' : 's'}
            </span>
          )}
          <span className="game-group__line" aria-hidden="true" />
          <span className="game-group__chevron" aria-hidden="true">
            {collapsed ? 'Show' : 'Hide'}
          </span>
        </button>
      </h3>
      <div id={`games-${id}`} className="game-group__body" hidden={collapsed}>
        {children}
      </div>
    </div>
  );
}

/**
 * The pupil's home page. It reads the class settings fresh when it opens if the remembered row is more than 30 seconds old
 * (before any switch hook asks, so one request still serves every card), and again when the tab comes back into view after
 * that long (one request; the page restarts only if a value changed), so a game the teacher just turned on shows up without a reload. Other pages keep the 5-minute memory.
 */
export function Dashboard() {
  useState(() => forgetSettingsOlderThan(FRESH_HOME_MS));
  const [round, setRound] = useState(0);
  useEffect(() => {
    let hiddenAt: number | null = null;
    const onChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
      } else if (hiddenAt !== null && Date.now() - hiddenAt > FRESH_HOME_MS) {
        hiddenAt = null;
        // One fresh read; the page starts again (so every card shows it) only if a value really changed.
        void refreshSettings().then((changed) => changed && setRound((r) => r + 1), () => {});
      }
    };
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return <DashboardPage key={round} />;
}

function DashboardPage() {
  const { profile } = useAuth();
  const meId = profile?.id;
  const pupil = profile?.role !== 'teacher';
  const { homePage, recent, spaceGoing, progress, moves, topGames, answer, failed, ...going } = useMyGames(meId);
  // The cards wait for the home page's answer, or ask for themselves if there is nobody to ask it for.
  const cardsFrom = meId ? homePage : undefined;
  const myCentury = useMyCentury(cardsFrom);
  const pointsFor = new Map(progress?.recent.map((r) => [r.id, r.points]));
  const nonMathsOpen = useNonMathsGamesOpen();
  // What this device showed last time, so the page starts from the same cards and doesn't jump (dashboard plan D5).
  const [remembered] = useState(() => readRememberedCards(meId));
  const { games: classGames, on: switchesOn } = useShownGames(nonMathsOpen, remembered?.on, !pupil);
  // One home page for both subjects: Literacy only changes which games show (and what they ask) and which ladder is below them.
  const literacy = useSubject() === 'literacy';
  const shownGames = literacy ? classGames.filter((g) => g.group === 'no-maths' || asksLiteracy(g.id)) : classGames;
  // The daily Foundational games' "next part" chips: one request, only when one of them is showing.
  // Teachers get them too, for their own goes, so they see what the class sees (James, 5 Nov 2026).
  const nextParts = useNextParts(meId, shownGames.some((g) => g.nextPart));
  // D5: the page below the hero appears once, when the home page has answered and the teacher switches are in (or this device
  // remembers them), so cards don't pop in one by one and push each other down. Until then: grey cards the same size.
  const waiting = (!!meId && topGames === null && !failed) || (switchesOn === null && !remembered);
  const onKey = switchesOn ? [...switchesOn].sort().join(',') : null;
  useEffect(() => {
    if (onKey === null || !topGames) return;
    rememberCards(meId, { on: onKey ? onKey.split(',') : [], mine: topGames.mine, classGames: topGames.classGames });
  }, [meId, onKey, topGames]);
  // Chess and checkers, 101 and Power Clash games still going wait quietly while the non-maths games are off.
  const nonMathsShut = nonMathsOpen === false;
  const inProgress = nonMathsShut ? [] : going.inProgress;
  const cardGoing = nonMathsShut ? [] : going.cardGoing;
  const powerGoing = nonMathsShut ? [] : going.powerGoing;
  // Same order as before: one each of Power Clash, 101 and Wormholes with classmates, then chess and checkers with friends.
  const goingChips: Going[] = [
    ...powerGoing.slice(0, 1).map((g) => ({ key: g.id, emoji: '⚡', to: `/power-game/${g.id}`, label: 'Power Clash', name: `Carry on your ${gameLabel('power-clash') ?? 'Power Clash'} game` })),
    ...cardGoing.slice(0, 1).map((g) => ({ key: g.game, emoji: '🃏', to: `/card-game/${g.game}`, label: '101', name: 'Carry on your 101 game' })),
    ...spaceGoing.slice(0, 1).map((g) => {
      const name = findGame('space')?.name ?? 'Wormholes';
      return { key: g.id, emoji: '🚀', to: `/space-game/${g.id}`, label: 'Wormholes', name: `Carry on your ${name} game` };
    }),
    ...inProgress.map(({ game, opponent }) => {
      const who = opponent?.display_name ?? 'a classmate';
      const what = findGame(game.game)?.name.toLowerCase() ?? 'game';
      return { key: game.id, emoji: <AvatarImage avatar={opponent?.avatar} size={28} />, to: `/play/${game.id}`, label: who, name: `Carry on your ${what} game with ${who}` };
    }),
  ];
  const [levels, setLevels] = useState<Record<string, BotLevel>>({});
  const [featured, setFeatured] = useState(GAMES[0].id);
  const levelFor = (gameId: string) => levels[gameId] ?? 'easy';

  // The big Play button: a maths game while the class has the non-maths games off.
  const featuredGame =
    nonMathsOpen === false ? (shownGames.find((g) => g.Play) ?? GAMES[0]) : (findGame(featured) ?? GAMES[0]);
  const featuredLevel = BOT_LEVELS.find((l) => l.id === levelFor(featuredGame.id))!;
  // Training before games: the cards still open (to the "Training first" screen), but look resting until a session is done.
  const gate = useTrainingGate();
  const gamesLocked = trainingOn() && gate.ready && gate.locked;

  // Each person's own layout: folded-away sections and games pinned to the top (James, 4 Nov 2026).
  const { isCollapsed, toggleCollapsed, isPinned, togglePinned, layout, compact, bare, small: phone, setCompact, lastOpened, menu, setMenu } = useHomeLayout(meId);
  // The compact page (James, 17 Dec 2026): every game as a small tile, a slim top line, and the extras left to their own pages.
  const [xmasFound, setXmasFound] = useState(false);
  const [holidayFound, setHolidayFound] = useState(false);
  const questCount = (answer?.classQuests.length ?? 0) + Number(xmasFound) + Number(holidayFound);
  const show = (tile: Tile) => (compact ? tile.mini : tile.card);
  const grid = (extra = '') => (compact ? 'game-grid game-grid--compact' : `game-grid${extra}`);
  // Every card on the page, with the group it belongs in. A pinned card moves to Pinned, at the top.
  const tiles: Tile[] = shownGames
    .filter((game) => GAME_GROUPS.some((g) => g.group === game.group))
    .map((game) => ({
      id: game.id,
      name: game.name,
      group: game.group,
      kind: kindOf(game),
      card: (
        <GameCard
          key={game.id}
          game={game}
          level={levelFor(game.id)}
          moves={moves[game.id]}
          note={game.id === 'monsters' ? spottedNote(nzDay(Date.now())) : undefined}
          nextPartDone={nextParts[game.id]}
          onLevelChange={(level) => {
            setLevels((prev) => ({ ...prev, [game.id]: level }));
            setFeatured(game.id);
          }}
          pinned={isPinned(game.id)}
          onPinChange={() => togglePinned(game.id)}
        />
      ),
      mini: (
        <CompactTile
          key={game.id}
          id={game.id}
          name={game.name}
          to={game.noBots ? `/${game.id}` : `/${game.id}?bot=${levelFor(game.id)}`}
          colours={game.colours}
          Icon={game.Icon}
          dev={game.inDevelopment}
          done={moves[game.id]?.allDone}
        />
      ),
    }));
  // Quick looks is a training activity, but it sits with the foundational games (James, 4 Nov 2026), straight after Robin's
  // counting: seeing small numbers at a glance comes next (James, 10 Nov 2026).
  if (trainingOn() && !literacy)
    placeAfter(tiles, {
      id: 'quick-looks',
      name: 'Quick looks',
      group: 'foundational',
      kind: 'early',
      after: 'robin',
      card: (
        <ActivityCard
          key="quick-looks"
          id="quick-looks"
          name="Quick looks"
          tagline="Flash a picture, tap how many you saw"
          to="/training?quick=1"
          colours={['#4f9e45', '#8fcdf0']}
          pinned={isPinned('quick-looks')}
          onPinChange={() => togglePinned('quick-looks')}
        />
      ),
      mini: <CompactTile key="quick-looks" id="quick-looks" name="Quick looks" to="/training?quick=1" colours={['#4f9e45', '#8fcdf0']} />,
    });
  // Training's card, in the same look as the games (dashboard plan D1). It has its own section, but can be pinned like a game.
  const trainingTile: Tile | null = trainingOn() && !literacy
    ? {
        id: 'training',
        name: 'Multiplication and division training',
        group: undefined,
        kind: 'training',
        card: (
          <ActivityCard
            key="training"
            id="training"
            name="Multiplication and division training"
            tagline="A few minutes a day to build your facts"
            to="/training"
            colours={['#2f6fb5', '#7fc4e8']}
            pinned={isPinned('training')}
            onPinChange={() => togglePinned('training')}
          />
        ),
        mini: <CompactTile key="training" id="training" name="Training" to="/training" colours={['#2f6fb5', '#7fc4e8']} />,
      }
    : null;
  if (trainingTile) tiles.push(trainingTile);
  // Century Club's card, next to Training's (James, 3 Dec 2026: "just a card like a normal game"), while it is on for the class. Both subjects
  // fill the same daily 100.
  const centuryTile: Tile | null =
    centuryOn() && myCentury
      ? {
          id: 'century',
          name: 'Century Club',
          group: undefined,
          kind: 'training',
          card: (
            <ActivityCard
              key="century"
              id="century"
              name="Century Club"
              tagline={centuryTagline(myCentury)}
              to="/century"
              colours={['#f2a516', '#3b6fd8']}
              pinned={isPinned('century')}
              onPinChange={() => togglePinned('century')}
            />
          ),
          mini: <CompactTile key="century" id="century" name="Century Club" to="/century" colours={['#f2a516', '#3b6fd8']} />,
        }
      : null;
  if (centuryTile) tiles.push(centuryTile);
  if (literacy) {
    const spelling = { id: 'spelling', name: 'Weekly spelling', tagline: 'Set a week of words, open the test and see how it went', to: '/teacher/spelling', colours: ['#0f766e', '#4338ca'] as [string, string] };
    // Pupils have their own spelling card (SpellingCard), once their class has it.
    for (const { id, name, tagline, colours, to } of [...WORD_GAMES.map((g) => ({ ...g, to: `/${g.id}` })), ...(pupil ? [] : [spelling])])
      tiles.push({
        id,
        name,
        group: undefined,
        kind: 'words',
        card: <ActivityCard key={id} id={id} name={name} tagline={tagline} to={to} colours={colours} pinned={isPinned(id)} onPinChange={() => togglePinned(id)} />,
        mini: <CompactTile key={id} id={id} name={name} to={to} colours={colours} />,
      });
  }
  // In the order they were pinned (a pinned game the class can't see right now just waits).
  const pinnedTiles = layout.pinned.flatMap((id) => tiles.filter((t) => t.id === id));
  // My games: every pinned game, then the pupil's most played, up to MY_GAMES_SHOWN. A pupil with neither sees their class's most
  // played instead. A most-played game also stays in its own section; only pinned games move out of theirs.
  const fill = (ids: string[]) => ids.flatMap((id) => tiles.filter((t) => t.id === id && !isPinned(t.id)));
  // Until the home page answers, My games is what this device showed last time.
  const top = topGames ?? (remembered ? { mine: remembered.mine, classGames: remembered.classGames } : null);
  const played = fill(top?.mine ?? []);
  const popular = pinnedTiles.length === 0 && played.length === 0;
  const myTiles = [...pinnedTiles, ...(popular ? fill(top?.classGames ?? []) : played)].slice(0, Math.max(MY_GAMES_SHOWN, pinnedTiles.length));
  // Carry on: the last games they opened, at the very top (hub review 2, 24 Dec 2026: a pupil came back to a page with no game on
  // its first screen).
  const carryOn = lastOpened.flatMap((id) => tiles.filter((t) => t.id === id));
  const topTiles = MY_GAMES_ON ? myTiles : pinnedTiles;
  // The side menu: My games, each game type, Training, then All games A to Z. A type with no games for this class is left out.
  const menuItems = [
    { id: 'mine', emoji: '⭐', title: !MY_GAMES_ON ? 'Pinned' : popular ? 'Popular in your class' : 'My games', tiles: topTiles },
    // New: the brand-new games (src/data/newGames.ts), newest first; gone by itself once their tags run out (James, 22 Dec 2026).
    { id: 'new', emoji: '✨', title: 'New', tiles: tiles.filter((t) => isNewGame(t.id)).sort((a, b) => (newFromDay(b.id) ?? '').localeCompare(newFromDay(a.id) ?? '') || a.name.localeCompare(b.name)) },
    { id: 'words', emoji: '📚', title: 'Word games', tiles: tiles.filter((t) => t.kind === 'words') },
    ...GAME_KINDS.map((k) => ({ id: k.kind, emoji: k.emoji, title: k.title, tiles: tiles.filter((t) => t.kind === k.kind) })),
    { id: 'training', emoji: '🎯', title: 'Training', tiles: tiles.filter((t) => t.kind === 'training') },
    { id: 'all', emoji: '🎮', title: 'All games', tiles: [...tiles].sort((a, b) => a.name.localeCompare(b.name)) },
  ].filter((m) => m.tiles.length > 0);
  const chosen = menuItems.find((m) => m.id === menu) ?? menuItems[0];
  // Find a game (James, 20 Dec 2026): any game whose name (or type) has the words typed, from every type at once.
  const [search, setSearch] = useState('');
  const goingShown = phone ? 2 : GOING_SHOWN;
  const [newsClosed, setNewsClosed] = useState(false);
  const looking = plain(search);
  const found = looking
    ? [...tiles]
        // "new" also finds the brand-new games (James, 21 Dec 2026), and "2p" the two-player ones (23 Dec 2026).
        .filter((t) => (asksForTwoPlayer(looking) && isTwoPlayer(t.id)) || plain(`${t.name} ${GAME_KINDS.find((k) => k.kind === t.kind)?.title ?? (t.kind === 'words' ? 'Word games' : '')} ${isNewGame(t.id) ? 'new' : ''}`).includes(looking))
        .sort((a, b) => a.name.localeCompare(b.name))
    : null;
  // What sits above the games on a wide screen and under them on a phone.
  const today = nzDay(Date.now());
  const releases = useReleases();
  const canSee = (game: string) => tiles.some((t) => t.id === game);
  const newsWaiting = !!meId && !bare && !newsClosed && hasNews(meId, today, canSee);
  const extras = (
    <>
      {/* New games, pictures and achievements, for pupils (src/news/hubNews.ts). */}
      {meId && !bare && (
        <div id="home-news">
          <WhatsNew me={meId} today={today} canSee={canSee} onClose={() => setNewsClosed(true)} brief={!phone} />
        </div>
      )}

      {/* Every quest in one Quests panel that folds like the game sections, each pupil's choice kept (James, 17 Dec 2026).
          The seasonal cards ask the server themselves, so they sit in it always and say whether they found anything; the
          panel shows once there is a quest. */}
      <div id="home-quests" className="quests-panel" hidden={questCount === 0}>
        <GameGroup id="quests" title="⚔️ Quests" count={questCount} noun="quest" collapsed={isCollapsed('quests')} onToggle={() => toggleCollapsed('quests')}>
          {/* Christmas Spirit, December 2026: Years 4 to 6 and teachers (the server answers nothing for anyone else). */}
          {meId && <XmasSpirit me={meId} onFound={setXmasFound} />}
          {/* Holiday quests (one per NZ public holiday): asks the server only on a day inside a quest's window. */}
          {meId && <HolidayQuest me={meId} onFound={setHolidayFound} />}
          {/* The daily and weekly class quests. Teachers see their class's quest too, so they can play along. */}
          {answer?.classQuests.map((quest) => <QuestBar key={quest.quest.id} quest={quest} moves={answer.moves} />)}
        </GameGroup>
      </div>

      {!bare && answer?.recentTrophies && <RecentTrophies trophies={answer.recentTrophies} />}
    </>
  );
  const moreExtras = pupil && !bare && (
    <>
      <SeasonNote note={answer?.seasonNote} />
      <ClassWarpCard homePage={cardsFrom} answer={answer} />
      {pupil && answer?.spelling && <SpellingCard />}
      {!literacy && (
        <Suspense fallback={null}>
          <SetLessonCard homePage={cardsFrom} />
        </Suspense>
      )}
    </>
  );
  return (
    <div className={compact ? 'dashboard dashboard--compact' : 'dashboard'}>
      <section className="hero" aria-labelledby="hero-title">
        <Link to="/profile" className="hero__avatar" aria-label="Change my avatar">
          <AvatarImage avatar={profile?.avatar} size={compact ? 36 : 64} />
        </Link>
        <div className="hero__text">
          {!compact && <p className="hero__hello">Kia ora,</p>}
          <h1 id="hero-title">{profile?.display_name}</h1>
          {!compact && <OnlineNowChip enabled={profile?.role === 'student'} />}
          {progress && (
            <div className="hero__meta">
              <HeroPoints progress={progress} shelf={answer?.trophyShelf ?? undefined} />
              {progress.games.map((g) => (
                <RankBadge key={g.game} rank={g.rank.rank} game={g.game} />
              ))}
            </div>
          )}
        </div>
        <div className="hero__play">
          {!MY_GAMES_ON && (
            <Link className="button button--play hero__go" to={`/${featuredGame.id}?bot=${featuredLevel.id}`}>
              <span aria-hidden="true">▶</span> Play
            </Link>
          )}
          <button type="button" className="hero__view" onClick={() => setCompact(!compact)} aria-pressed={compact} title="You can change this in your profile too">
            <span aria-hidden="true">{compact ? '⊞' : '⊟'}</span> <span className="hero__word">{compact ? 'Full page' : 'Compact'}</span>
          </button>
          {pupil && (
            <Link className="hero__warp" to="/warp">
              <span aria-hidden="true">🌀</span> <span className="hero__word">Class Warp</span>
            </Link>
          )}
          {!MY_GAMES_ON && (
            <p className="hero__play-hint">
              {featuredGame.name} vs {featuredLevel.label} bot
            </p>
          )}
        </div>
      </section>

      {waiting ? (
        <div className="home-waiting" aria-busy="true" aria-label="Loading your games">
          {Array.from({ length: 6 }, (_, n) => (
            <div key={n} className="home-waiting__card" />
          ))}
        </div>
      ) : (
        <>

        {/* Teachers start Class Live from the main page too (James, 25 Nov 2026 NZ); 'mine' opens their first class. */}
        {!pupil && <ClassLiveCard classId={rememberedClass() ?? 'mine'} />}

        {/* The game that has just come out, and next week's (James, 28 Dec 2026). */}
        {releases && <ReleaseBanner now={releases.now} next={releases.next} today={today} suits={(id) => !literacy || asksLiteracy(id)} />}

        {carryOn.length > 0 && (
          <section className="carry-on" aria-labelledby="carry-on-title">
            <h2 id="carry-on-title" className="carry-on__title">
              Carry on
            </h2>
            <div className="carry-on__row">{carryOn.map((t) => t.mini)}</div>
          </section>
        )}

        {!phone && extras}

        <TrainingGateBanner />

        {!phone && moreExtras}

        {goingChips.length > 0 && (
          <section className="in-progress in-progress--chips" aria-label="Games still going">
            <span className="in-progress__label">
              {goingChips.length} game{goingChips.length === 1 ? '' : 's'} still going:
            </span>
            {goingChips.slice(0, goingShown).map((g) => (
              <Link key={g.key} to={g.to} className="going-chip" aria-label={g.name}>
                <span className="going-chip__emoji" aria-hidden="true">
                  {g.emoji}
                </span>
                {g.label}
              </Link>
            ))}
            {goingChips.length > goingShown && (
              <Link to="/lobby" className="going-chip going-chip--more" aria-label={`${goingChips.length - goingShown} more games still going: see them in the lobby`}>
                +{goingChips.length - goingShown} more
              </Link>
            )}
          </section>
        )}

        {/* On a phone the games come first (full review, 23 Dec 2026: the first card was over two screens down), so these jump to
            what now sits under them. */}
        {phone && (questCount > 0 || newsWaiting) && (
          <nav className="home-jumps" aria-label="Further down this page">
            {questCount > 0 && (
              <button type="button" className="going-chip" onClick={() => jumpTo('home-quests')}>
                <span aria-hidden="true">⚔️</span> {questCount} quest{questCount === 1 ? '' : 's'}
              </button>
            )}
            {newsWaiting && (
              <button type="button" className="going-chip" onClick={() => jumpTo('home-news')}>
                <span aria-hidden="true">✨</span> What’s new
              </button>
            )}
          </nav>
        )}

        <section className={gamesLocked ? 'game-groups game-groups--locked' : 'game-groups'} aria-labelledby="games-title">
          <h2 id="games-title" className="sr-only">
            Pick a game
          </h2>
          {SIDE_MENU_ON && chosen && (
            <div className="home-menu">
              <div className="home-menu__search" role="search">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="🔍 Find a game…"
                  aria-label="Find a game"
                  enterKeyHint="search"
                  autoComplete="off"
                />
                {search && (
                  <button type="button" className="home-menu__clear" onClick={() => setSearch('')} aria-label="Clear the search">
                    ✕
                  </button>
                )}
              </div>
              <nav className="home-menu__list" aria-label="Game types">
                {menuItems.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="home-menu__item"
                    aria-pressed={!found && m.id === chosen.id}
                    onClick={() => {
                      setSearch('');
                      setMenu(m.id);
                    }}
                  >
                    <span className="home-menu__emoji" aria-hidden="true">
                      {m.emoji}
                    </span>
                    <span className="home-menu__name">{m.title}</span>
                    <span className="home-menu__count" aria-label={`${m.tiles.length} game${m.tiles.length === 1 ? '' : 's'}`}>
                      {m.tiles.length}
                    </span>
                  </button>
                ))}
              </nav>
              {/* game-group--<id> keeps Training's look while the training gate rests the other cards (training/gate.css). */}
              {found ? (
                <div className="home-menu__panel game-group game-group--found">
                  <h2 className="home-menu__title" aria-live="polite">
                    {found.length === 0 ? `No game matches “${search.trim()}”` : `${found.length} game${found.length === 1 ? '' : 's'} for “${search.trim()}”`}
                  </h2>
                  {found.length > 0 && <div className={grid(' game-grid--menu')}>{found.map(show)}</div>}
                </div>
              ) : (
                <div className={`home-menu__panel game-group game-group--${chosen.id === 'training' ? 'training' : chosen.id}`}>
                  <h2 className="home-menu__title">
                    <span aria-hidden="true">{chosen.emoji} </span>
                    {chosen.title}
                  </h2>
                  <div className={grid(chosen.id === 'mine' && MY_GAMES_ON ? ' game-grid--mine' : ' game-grid--menu')}>{chosen.tiles.map(show)}</div>
                </div>
              )}
            </div>
          )}
          {!SIDE_MENU_ON && topTiles.length > 0 && (
            <GameGroup
              id="pinned"
              title={!MY_GAMES_ON ? 'Pinned' : popular ? 'Popular in your class' : 'My games'}
              count={topTiles.length}
              collapsed={isCollapsed('pinned')}
              onToggle={() => toggleCollapsed('pinned')}
            >
              <div className={grid(MY_GAMES_ON ? ' game-grid--mine' : '')}>{topTiles.map(show)}</div>
            </GameGroup>
          )}
          {!SIDE_MENU_ON && GAME_GROUPS.map((group) => {
            const groupTiles = tiles.filter((t) => t.group === group.group && !isPinned(t.id));
            // Training sits under the non-maths games, and stays when they are switched off.
            const training = group.group === 'no-maths' && (trainingOn() || !!centuryTile);
            // A group whose games are all pinned keeps its heading, so it is clear where they went.
            const hasGames = tiles.some((t) => t.group === group.group);
            if (!hasGames && !training) return null;
            return (
              <Fragment key={group.title}>
                {hasGames && (
                  <GameGroup
                    id={group.group}
                    title={group.title}
                    count={groupTiles.length}
                    collapsed={isCollapsed(group.group)}
                    onToggle={() => toggleCollapsed(group.group)}
                  >
                    {groupTiles.length > 0 ? (
                      <div className={grid()}>{groupTiles.map(show)}</div>
                    ) : (
                      <p className="game-group__empty">All pinned to the top.</p>
                    )}
                  </GameGroup>
                )}
                {/* Training has a line of its own, under the non-maths games. */}
                {training && (
                  <GameGroup id="training" title="Training" collapsed={isCollapsed('training')} onToggle={() => toggleCollapsed('training')}>
                    {[trainingTile, centuryTile].every((t) => !t || isPinned(t.id)) ? (
                      <p className="game-group__empty">Pinned to the top.</p>
                    ) : (
                      <div className={grid()}>{[trainingTile, centuryTile].map((t) => (t && !isPinned(t.id) ? show(t) : null))}</div>
                    )}
                  </GameGroup>
                )}
              </Fragment>
            );
          })}
        </section>

        {phone && extras}
        {phone && moreExtras}

        <nav className="quick-links" aria-label="More">
          <Link to="/lobby" className="quick-link">
            <span aria-hidden="true">🤝</span> <strong>Play a friend</strong> <span className="quick-link__note">Lobby or game code</span>
          </Link>
          <Link to="/leaderboard" className="quick-link">
            <span aria-hidden="true">🏅</span> <strong>Leaderboard</strong> <span className="quick-link__note">See the top players this week</span>
          </Link>
          <Link to="/profile#stats" className="quick-link">
            <span aria-hidden="true">📊</span> <strong>See my stats</strong>
          </Link>
          {bare && (
            <Link to="/achievements" className="quick-link">
              <span aria-hidden="true">🏆</span> <strong>Achievements</strong>
            </Link>
          )}
        </nav>

        {bare ? null : (
        <div className="panel-grid">
          <section className="panel" aria-labelledby="recent-title">
            <div className="panel__head">
              <h2 id="recent-title" className="panel__title">
                Recent games
              </h2>
              {recent && recent.length > 0 && (
                <Link to="/profile#stats" className="panel__link">
                  See more
                </Link>
              )}
            </div>
            {failed ? (
              <p className="panel__empty">We couldn’t load your games just now.</p>
            ) : !recent ? (
              <p className="panel__empty">Loading…</p>
            ) : recent.length === 0 ? (
              <p className="panel__empty">No games yet. Press Play to start your first one!</p>
            ) : (
              <RecentList games={recent} pointsFor={pointsFor} />
            )}
          </section>

          {/* Teachers get the focus box too, so the games they play can stick to the maths they pick (James, 18 Dec 2026). */}
          <Suspense fallback={null}>
            {literacy ? <LiteracyLadder /> : <MathsFocusCard homePage={cardsFrom} path={pupil ? <MathsPathCard homePage={cardsFrom} folded /> : undefined} />}
          </Suspense>

          <section className="panel" aria-labelledby="achievements-title">
            <h2 id="achievements-title" className="panel__title">
              Achievements
              {progress && (
                <span className="panel__count">
                  {progress.achievements.filter((a) => a.earnedAt).length} of {progress.achievements.length}
                </span>
              )}
            </h2>
            {progress ? (
              <>
                <AchievementList achievements={nextAchievements(progress.achievements)} showGame compact />
                <p className="panel__more">
                  <Link to="/achievements">See them all</Link>
                </p>
              </>
            ) : (
              <p className="panel__empty">Loading…</p>
            )}
          </section>
        </div>
        )}
        </>
      )}
    </div>
  );
}

/** "12 kids online now": everyone in the school with the hub open, counting me. Counts only. */
function OnlineNowChip({ enabled }: { enabled: boolean }) {
  const online = useOnlineNow(undefined, enabled);
  if (!online || online.school < 1) return null;
  return (
    <p className="hero__online" data-online-now>
      <span className="online-dot online-dot--on" aria-hidden="true" />
      {online.school} {online.school === 1 ? 'kid' : 'kids'} online now
    </p>
  );
}
