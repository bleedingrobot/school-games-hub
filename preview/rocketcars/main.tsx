/**
 * The Rocket Cars preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=rocketcars npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { RocketCarsGame } from '../../src/games/rocketcars/RocketCarsGame';
import { trialBackend } from '../../src/games/rocketcars/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'rocketcars-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <RocketCarsGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
