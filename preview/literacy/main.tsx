/** The literacy games as a teacher sees them, with a made-up teacher and no server: /#/literacy/word-battle and so on. */
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AuthContext, type AuthState } from '../../src/auth/AuthContext';
import LiteracyPage from '../../src/literacy/LiteracyPage';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const auth = { status: 'signed-in', profile: { id: 'preview-teacher', display_name: 'Calm Fox', avatar: {}, role: 'teacher' }, message: null } as unknown as AuthState;

createRoot(document.getElementById('root')!).render(
  <AuthContext.Provider value={auth}>
    <SoundProvider>
      <HashRouter>
        <Routes>
          <Route path="literacy/*" element={<LiteracyPage />} />
          <Route path="*" element={<Navigate to="/literacy" replace />} />
        </Routes>
      </HashRouter>
    </SoundProvider>
  </AuthContext.Provider>,
);
