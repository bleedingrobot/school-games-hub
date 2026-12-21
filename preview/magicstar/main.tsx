/**
 * The Magic Star Adventure preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=magicstar npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { MagicStarGame } from '../../src/games/magicstar/MagicStarGame';
import { trialBackend } from '../../src/games/magicstar/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'magicstar-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <MagicStarGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
