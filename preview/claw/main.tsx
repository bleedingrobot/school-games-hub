/**
 * The Claw Machine preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's tallies are kept in this browser.
 * Run it: PREVIEW=claw npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { ClawGame } from '../../src/games/claw/ClawGame';
import { trialBackend } from '../../src/games/claw/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'claw-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <ClawGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
