/**
 * The Moon Touchdown preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=moon npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { MoonGame } from '../../src/games/moon/MoonGame';
import { trialBackend } from '../../src/games/moon/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'moon-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <MoonGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
