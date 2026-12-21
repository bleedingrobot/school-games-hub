/**
 * The Whisker Trap preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=whisker npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { GameMusic } from '../../src/games/GameMusic';
import { WhiskerGame } from '../../src/games/whisker/WhiskerGame';
import { trialBackend } from '../../src/games/whisker/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'whisker-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <WhiskerGame backend={trial.backend} trial />
      <GameMusic id="whisker" />
    </SoundProvider>
  </StrictMode>,
);
