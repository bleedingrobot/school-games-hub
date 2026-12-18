/**
 * The Snack Hole preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's hole is kept in this browser.
 * Run it: PREVIEW=snack npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { SnackGame } from '../../src/games/snack/SnackGame';
import { trialBackend } from '../../src/games/snack/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'snack-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <SnackGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
