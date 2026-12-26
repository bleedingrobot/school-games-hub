/** A word game's own page (`/word-battle`), and the old `/literacy` addresses, which now open the home page with Literacy picked. */
import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, useLocation } from 'react-router';
import { AchievementPop } from '../achievements/AchievementPop';
import { useAuth } from '../auth/AuthContext';
import { useAutoFullScreen } from '../components/phoneFullScreen';
import { useTouchScreen } from '../components/PhoneKit';
import { noteOpened } from '../data/homeLayout';
import { useKeepAwake } from '../lib/keepAwake';
import { GameGate } from '../training/TrainFirst';
import { TrophyWonLine } from '../trophies/TrophyWonLine';
import { WORD_GAMES } from './games';
import { saveSubject, useLiteracyKnown, useLiteracyOpen } from './subject';
import { openWordSave, sendWordSave, useWordNews } from './wordSaves';

const PAGES = WORD_GAMES.map((g) => ({ id: g.id, Play: lazy(g.load) }));

function WordGamePage({ id, Play }: (typeof PAGES)[number]) {
  const { profile } = useAuth();
  const me = profile?.id;
  const open = useLiteracyOpen();
  const known = useLiteracyKnown();
  useKeepAwake();
  useAutoFullScreen();
  useTouchScreen();
  useEffect(() => {
    if (!me || !open) return;
    // A link straight to a word game counts as picking Literacy, so Home goes back to the right games.
    saveSubject(me, 'literacy');
    void noteOpened(me, id);
  }, [me, id, open]);
  // Their save first, from whichever device they last played on. After 4 seconds without it, the game opens with this device's.
  const [ready, setReady] = useState(false);
  const news = useWordNews();
  useEffect(() => {
    if (!me || !open) return;
    const go = () => setReady(true);
    const late = setTimeout(go, 4000);
    void openWordSave(id, me).then(go, go);
    const away = () => document.visibilityState === 'hidden' && sendWordSave();
    document.addEventListener('visibilitychange', away);
    return () => {
      clearTimeout(late);
      document.removeEventListener('visibilitychange', away);
      sendWordSave();
    };
  }, [me, id, open]);
  if (!profile) return null;
  if (!open) return known ? <Navigate to="/" replace /> : <p className="loading" role="status">Loading…</p>;
  return (
    <GameGate bothSubjects>
      <Suspense fallback={<p className="loading" role="status">Loading…</p>}>
        {ready ? <Play /> : <p className="loading" role="status">Loading…</p>}
        <AchievementPop games={[id]} watch={news} />
        <TrophyWonLine games={[id]} watch={news} />
      </Suspense>
    </GameGate>
  );
}

function OldLiteracyAddress() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const open = useLiteracyOpen();
  const known = useLiteracyKnown();
  const me = open && profile ? profile.id : null;
  useEffect(() => {
    if (me) saveSubject(me, 'literacy');
  }, [me]);
  const game = WORD_GAMES.find((g) => pathname === `/literacy/${g.id}`);
  if (!open && !known) return <p className="loading" role="status">Loading…</p>;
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
