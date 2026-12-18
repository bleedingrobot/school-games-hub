/**
 * The Hearthlight solo preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial
 * backend in this page, and the pretend pupil's save is kept in this browser.
 * Run it: PREVIEW=hearthlight npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { HearthlightGame } from '../../src/games/hearthlight/HearthlightGame';
import { trialBackend } from '../../src/games/hearthlight/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'hearthlight-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <HearthlightGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
