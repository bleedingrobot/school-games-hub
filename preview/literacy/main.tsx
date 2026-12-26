/** The literacy games as a teacher sees them, with a made-up teacher and no server: /#/word-battle and so on. */
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AuthContext, type AuthState } from '../../src/auth/AuthContext';
import { literacyRoutes } from '../../src/literacy/WordGamePage';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const auth = { status: 'signed-in', profile: { id: 'preview-teacher', display_name: 'Calm Fox', avatar: {}, role: 'teacher' }, message: null } as unknown as AuthState;

createRoot(document.getElementById('root')!).render(
  <AuthContext.Provider value={auth}>
    <SoundProvider>
      <HashRouter>
        <Routes>
          {literacyRoutes()}
          <Route path="*" element={<Navigate to="/word-battle" replace />} />
        </Routes>
      </HashRouter>
    </SoundProvider>
  </AuthContext.Provider>,
);
