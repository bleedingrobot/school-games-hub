/**
 * The Pulse Grid preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=pulsegrid npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { PulseGridGame } from '../../src/games/pulsegrid/PulseGridGame';
import { trialBackend } from '../../src/games/pulsegrid/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'pulsegrid-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <PulseGridGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
