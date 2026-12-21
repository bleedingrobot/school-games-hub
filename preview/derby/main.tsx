/**
 * The Demolition Derby preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=derby npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { DerbyGame } from '../../src/games/derby/DerbyGame';
import { trialBackend } from '../../src/games/derby/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'derby-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <DerbyGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
