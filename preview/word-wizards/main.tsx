/**
 * The Word Wizards preview: the Maths or Literacy choice and the spelling try-out, with no sign-in and nothing sent anywhere.
 * Run it: PREVIEW=word-wizards npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router';
import { AuthContext, type AuthState } from '../../src/auth/AuthContext';
import { SubjectHome } from '../../src/literacy/SubjectHome';
import { literacyRoutes } from '../../src/literacy/WordGamePage';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const nothing = async () => undefined;
const teacher: AuthState = {
  status: 'signed-in',
  profile: { id: 'preview', display_name: 'Calm Fox', avatar: {}, role: 'teacher' },
  message: null,
  signIn: nothing,
  signOut: nothing,
  refreshProfile: nothing,
};

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <AuthContext.Provider value={teacher}>
        <HashRouter>
          <main data-hub-theme="tidy" style={{ minHeight: '100vh', padding: 20 }}>
            <Routes>
              <Route index element={<SubjectHome><p>The home page. <a href="#/word-wizards">Word Wizards</a></p></SubjectHome>} />
              {literacyRoutes()}
            </Routes>
          </main>
        </HashRouter>
      </AuthContext.Provider>
    </SoundProvider>
  </StrictMode>,
);
