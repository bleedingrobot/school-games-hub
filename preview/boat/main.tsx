/**
 * The Paper Boat preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's stash is kept in this browser.
 * Run it: PREVIEW=boat npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { BoatGame } from '../../src/games/boat/BoatGame';
import { trialBackend } from '../../src/games/boat/trial';
import { literacyFocus } from '../../shared/literacy/pack';
import '../../src/styles.css';

// ?literacy asks from the literacy ladder (shared/literacy), as after picking Literacy on the hub.
const asks = new URLSearchParams(location.search).has('literacy') ? { maths: async () => ({ facts: [], focus: literacyFocus(), settings: {} }), literacy: async () => true } : undefined;
const trial = trialBackend({ storageKey: 'boat-preview', asks });
if (new URLSearchParams(location.search).has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <BoatGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
