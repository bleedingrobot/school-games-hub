/**
 * The Valor Party preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=valor npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { ValorGame } from '../../src/games/valor/ValorGame';
import { trialBackend } from '../../src/games/valor/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'valor-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <ValorGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
