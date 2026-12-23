/**
 * The Echo Cave preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's save is kept in this browser.
 * Run it: PREVIEW=echo npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { EchoGame } from '../../src/games/echo/EchoGame';
import { trialBackend } from '../../src/games/echo/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'echo-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <EchoGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
