/** The literacy home page (`/literacy`) and its games. Teachers only until literacy is switched on (switch.ts). */
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { ActivityCard } from '../components/GameCard';
import { SubjectBar } from './SubjectHome';
import { saveSubject } from './subject';
import { literacyOpenTo } from './switch';
import { WordWizards } from './word-wizards/WordWizards';
import './literacy.css';

export default function LiteracyPage() {
  const { profile } = useAuth();
  if (!profile) return null;
  if (!literacyOpenTo(profile.role)) return <Navigate to="/" replace />;
  return (
    <Routes>
      <Route index element={<LiteracyHome me={profile.id} teacher={profile.role === 'teacher'} />} />
      <Route path="word-wizards" element={<WordWizards />} />
      <Route path="*" element={<Navigate to="/literacy" replace />} />
    </Routes>
  );
}

function LiteracyHome({ me, teacher }: { me: string; teacher: boolean }) {
  const navigate = useNavigate();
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
      {teacher && <p>This is a try-out. Only teachers can see Literacy, and nothing you do here is saved.</p>}
      <div className="game-grid">
        <ActivityCard
          id="word-wizards"
          name="Word Wizards"
          tagline="Hear it, build it, spell it, and light up the valley"
          to="/literacy/word-wizards"
          colours={['#312e81', '#b45309']}
        />
      </div>
    </div>
  );
}
