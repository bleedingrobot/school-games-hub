/**
 * The Harvest Hollow preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial
 * backend in this page, and the pretend pupil's farm is kept in this browser.
 * Run it: PREVIEW=hollow npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { HollowGame } from '../../src/games/hollow/HollowGame';
import { trialBackend } from '../../src/games/hollow/trial';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend({ storageKey: 'hollow-preview' });
const reload = () => window.location.reload();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <HollowGame
        backend={trial.backend}
        trial
        tools={(
          <details className="hhp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.addCoins(50000); reload(); }}>+50,000 coins</button>
            <button type="button" onClick={() => { trial.tools.fillBarn(); reload(); }}>Fill the barn</button>
            <button type="button" onClick={() => { trial.tools.levelUp(); reload(); }}>Level up</button>
            <button type="button" onClick={() => { trial.tools.restart(); reload(); }}>Start again as a new pupil</button>
          </details>
        )}
      />
    </SoundProvider>
  </StrictMode>,
);
