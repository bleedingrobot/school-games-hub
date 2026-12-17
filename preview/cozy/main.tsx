/**
 * The Cozy Island preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's island is kept in this browser.
 * Run it: PREVIEW=cozy npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { CozyGame } from '../../src/games/cozy/CozyGame';
import { trialBackend } from '../../src/games/cozy/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'cozy-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <CozyGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
