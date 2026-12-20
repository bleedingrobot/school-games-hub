/**
 * The Menagerie preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's tallies are kept in this browser.
 * Run it: PREVIEW=menagerie npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { MenagerieGame } from '../../src/games/menagerie/MenagerieGame';
import { trialBackend } from '../../src/games/menagerie/trial';
import '../../src/styles.css';

const trial = trialBackend({ storageKey: 'menagerie-preview' });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <MenagerieGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
