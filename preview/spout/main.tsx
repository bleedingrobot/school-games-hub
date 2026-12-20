/**
 * The Spout Town preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's hole is kept in this browser.
 * Run it: PREVIEW=spout npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { SpoutGame } from '../../src/games/spout/SpoutGame';
import { trialBackend } from '../../src/games/spout/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'spout-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <SpoutGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
