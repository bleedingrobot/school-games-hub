import { useKeepAwake } from '../lib/keepAwake';
import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { ComingSoon } from '../components/ComingSoon';
import type { GameDefinition } from '../games/types';
import { BOT_LEVELS, isBotLevel } from '../games/types';
import { GameGate } from '../training/TrainFirst';
import { NonMathsGate } from '../components/NonMathsGate';
import { GameMusic } from '../games/GameMusic';
import { useAutoFullScreen } from '../components/phoneFullScreen';
import { useAuth } from '../auth/AuthContext';
import { noteOpened } from '../data/homeLayout';
import { useTouchScreen } from '../components/PhoneKit';
import { asksLiteracy } from '../literacy/games';
import { MathsOnlyNote, SubjectGate } from '../literacy/SubjectGate';
import { SubjectWords } from '../literacy/SubjectWords';
import { useReleases } from '../releases/useReleases';
import '../literacy/literacy.css';

const EMOJI: Record<string, string> = { chess: '♟️', checkers: '🔴', space: '🚀', '101': '🃏' };

/**
 * Every game's page. In a class with Training before games on, a student who hasn't trained lately sees "Training first" instead;
 * in a class with the non-maths games off, a non-maths game says so. On a phone the first tap goes full screen, and keyboard
 * hints hide on touch screens (PhoneKit).
 */
export function GamePage({ game }: { game: GameDefinition }) {
  useKeepAwake();
  useAutoFullScreen();
  useTouchScreen();
  const both = asksLiteracy(game.id);
  // Not out yet for this school (Admin, Game releases): a bookmark or an old link gets the "coming soon" page.
  if (useReleases()?.heldGames.includes(game.id)) {
    return (
      <ComingSoon emoji="🎁" title={game.name}>
        <p>This game isn’t out yet. A new game comes out every week, so watch the top of your home page!</p>
        <p>Anything you did in it before is kept safe.</p>
      </ComingSoon>
    );
  }
  return (
    <NonMathsGate on={game.group === 'no-maths'}>
      <GameGate bothSubjects={both}>
        {!both && game.group !== 'no-maths' && <MathsOnlyNote />}
        {both ? <SubjectGate><GameScreen game={game} /></SubjectGate> : <GameScreen game={game} />}
        {both && <SubjectWords />}
        {(game.group === 'easy-maths' || game.group === 'complex-maths') && <GameMusic id={game.id} />}
      </GameGate>
    </NonMathsGate>
  );
}

function GameScreen({ game }: { game: GameDefinition }) {
  const [params] = useSearchParams();
  const requested = params.get('bot');
  const me = useAuth().profile?.id;
  // The home page's Carry on row (hub review 2, 24 Dec 2026).
  useEffect(() => {
    if (me) void noteOpened(me, game.id);
  }, [me, game.id]);
  const level = BOT_LEVELS.find((l) => l.id === (isBotLevel(requested) ? requested : 'easy'))!;

  if (game.Play) {
    return (
      <Suspense fallback={<p className="loading">Setting up the board…</p>}>
        <game.Play level={level.id} />
      </Suspense>
    );
  }

  return (
    <ComingSoon emoji={EMOJI[game.id] ?? '🎮'} title={game.name}>
      <p>
        You picked the <strong>{level.label}</strong> bot. Good choice!
      </p>
      <p>
        The {game.name.toLowerCase()} board is still being built. Check back soon.
      </p>
    </ComingSoon>
  );
}
