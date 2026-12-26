/** A word game's own page (`/word-battle`), and the old `/literacy` addresses, which now open the home page with Literacy picked. */
import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, useLocation } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { useAutoFullScreen } from '../components/phoneFullScreen';
import { useTouchScreen } from '../components/PhoneKit';
import { noteOpened } from '../data/homeLayout';
import { useKeepAwake } from '../lib/keepAwake';
import { GameGate } from '../training/TrainFirst';
import { WORD_GAMES } from './games';
import { saveSubject } from './subject';
import { literacyOpenTo } from './switch';

const PAGES = WORD_GAMES.map((g) => ({ id: g.id, Play: lazy(g.load) }));

function WordGamePage({ id, Play }: (typeof PAGES)[number]) {
  const { profile } = useAuth();
  const me = profile?.id;
  const open = literacyOpenTo(profile?.role);
  useKeepAwake();
  useAutoFullScreen();
  useTouchScreen();
  useEffect(() => {
    if (!me || !open) return;
    // A link straight to a word game counts as picking Literacy, so Home goes back to the right games.
    saveSubject(me, 'literacy');
    void noteOpened(me, id);
  }, [me, id, open]);
  if (!profile) return null;
  if (!open) return <Navigate to="/" replace />;
  return (
    <GameGate>
      <Suspense fallback={<p className="loading" role="status">Loading…</p>}>
        <Play />
      </Suspense>
    </GameGate>
  );
}

function OldLiteracyAddress() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const me = profile && literacyOpenTo(profile.role) ? profile.id : null;
  useEffect(() => {
    if (me) saveSubject(me, 'literacy');
  }, [me]);
  const game = WORD_GAMES.find((g) => pathname === `/literacy/${g.id}`);
  return <Navigate to={me && game ? `/${game.id}` : '/'} replace />;
}

export function literacyRoutes() {
  return (
    <>
      {PAGES.map((page) => (
        <Route key={page.id} path={page.id} element={<WordGamePage {...page} />} />
      ))}
      <Route path="literacy/*" element={<OldLiteracyAddress />} />
    </>
  );
}
