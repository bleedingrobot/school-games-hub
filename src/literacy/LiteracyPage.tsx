/** The literacy home page (`/literacy`) and its games. Teachers only until literacy is switched on (switch.ts). */
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { ActivityCard } from '../components/GameCard';
import { LiteracyLadder } from './LiteracyLadder';
import { SubjectBar } from './SubjectHome';
import { saveSubject } from './subject';
import { literacyOpenTo } from './switch';
import { useSubjectSaved } from './useSubjectSaved';
import { WordWizards } from './word-wizards/WordWizards';
import './literacy.css';

/** Each game is only downloaded when it is opened. */
const WordBattle = lazy(() => import('./word-battle/WordBattle').then((m) => ({ default: m.WordBattle })));
const WordFactory = lazy(() => import('./word-factory/WordFactory').then((m) => ({ default: m.WordFactory })));
const MegaMech = lazy(() => import('./mega-mech/MegaMech').then((m) => ({ default: m.MegaMech })));

export default function LiteracyPage() {
  const { profile } = useAuth();
  if (!profile) return null;
  if (!literacyOpenTo(profile.role)) return <Navigate to="/" replace />;
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <Routes>
        <Route index element={<LiteracyHome me={profile.id} teacher={profile.role === 'teacher'} />} />
        <Route path="word-wizards" element={<WordWizards />} />
        <Route path="word-battle" element={<WordBattle />} />
        <Route path="word-factory" element={<WordFactory />} />
        <Route path="mega-mech" element={<MegaMech />} />
        <Route path="*" element={<Navigate to="/literacy" replace />} />
      </Routes>
    </Suspense>
  );
}

/** The games that ask literacy questions once Literacy is picked (their server functions use supabase/functions/_shared/subject.ts). */
const LADDER_GAMES: { id: string; name: string; tagline: string; colours: [string, string] }[] = [
  { id: 'bite', name: 'Bite', tagline: 'Munch the sweets and grow, before something munches you', colours: ['#ff5d8f', '#2a1610'] },
  { id: 'boat', name: 'Paper Boat', tagline: 'Sail the rainy street and catch the lanterns', colours: ['#ffb347', '#0d1830'] },
  { id: 'neonjump', name: 'Neon Jump', tagline: 'Jump a neon robot through ten circuit worlds', colours: ['#ff3fd8', '#3ef0ff'] },
];

function LiteracyHome({ me, teacher }: { me: string; teacher: boolean }) {
  const navigate = useNavigate();
  const { saved, failed, retry } = useSubjectSaved('literacy');
  return (
    <div className="activities-page">
      <SubjectBar
        now="literacy"
        onPick={(subject) => {
          saveSubject(me, subject);
          void navigate('/');
        }}
      />
      <h1 className="page-title">Literacy</h1>
      {teacher && <p>This is a try-out. Only teachers can see Literacy. Bite, Paper Boat and Neon Jump ask questions from the literacy ladder and save how you go. Word Wizards, Word Battle, Word Factory and Mega Mech don’t save to accounts yet.</p>}
      {failed && (
        <p role="alert">
          We couldn’t switch the games to literacy. <button type="button" className="button" onClick={retry}>Try again</button>
        </p>
      )}
      <div className="game-grid">
        <ActivityCard
          id="word-wizards"
          name="Word Wizards"
          tagline="Hear it, build it, spell it, and light up the valley"
          to="/literacy/word-wizards"
          colours={['#312e81', '#b45309']}
        />
        <ActivityCard
          id="word-battle"
          name="Word Battle"
          tagline="Make words to blast monsters, and spell the bosses away"
          to="/literacy/word-battle"
          colours={['#7e3ff2', '#c81e2c']}
        />
        <ActivityCard
          id="word-factory"
          name="Word Factory"
          tagline="Build words from parts, before the Jam Monster gums up the works"
          to="/literacy/word-factory"
          colours={['#c76b3c', '#2f4b8f']}
        />
        <ActivityCard
          id="mega-mech"
          name="Mega Mech"
          tagline="Build sentences, and a giant robot does what they say"
          to="/literacy/mega-mech"
          colours={['#c0392b', '#37307a']}
        />
        {teacher && (
          <ActivityCard id="spelling" name="Weekly spelling" tagline="Set a week of words, open the test and see how it went" to="/teacher/spelling" colours={['#0f766e', '#4338ca']} />
        )}
        {saved && LADDER_GAMES.map((g) => <ActivityCard key={g.id} {...g} to={`/${g.id}`} />)}
      </div>
      <LiteracyLadder />
    </div>
  );
}
