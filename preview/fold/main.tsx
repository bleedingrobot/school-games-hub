/**
 * The Fold preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's save is kept in this browser.
 * Run it: PREVIEW=fold npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { FoldGame } from '../../src/games/fold/FoldGame';
import { trialBackend } from '../../src/games/fold/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'fold-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <FoldGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
