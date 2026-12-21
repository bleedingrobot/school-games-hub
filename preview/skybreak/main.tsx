/**
 * The Skybreak Protocol preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=skybreak npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { SkybreakGame } from '../../src/games/skybreak/SkybreakGame';
import { trialBackend } from '../../src/games/skybreak/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'skybreak-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <SkybreakGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
