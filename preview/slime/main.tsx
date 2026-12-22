/**
 * The Slime Tamer preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's save is kept in this browser.
 * Run it: PREVIEW=slime npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { SlimeGame } from '../../src/games/slime/SlimeGame';
import { trialBackend } from '../../src/games/slime/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'slime-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <SlimeGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
