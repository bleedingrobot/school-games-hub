/**
 * The Boost Ball preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared ones
 * (shared/boostball/server.ts), run by the trial backend in this page, and the pretend pupil is kept in this browser.
 * Preview tools (not in the real game): skip the 3-minute check, extra coins, start again.
 * Run it: PREVIEW=boostball npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BoostBall } from '../../src/games/boostball/BoostBall';
import { trialBackend } from '../../src/games/boostball/trial';
import { GameMusic } from '../../src/games/GameMusic';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend('boostball-preview');

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <BoostBall
        backend={trial.backend}
        extra={(h) => (
          <details className="bb-ptools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => trial.tools.skipTime()}>Skip 10 minutes (so a short match can be saved)</button>
            <button type="button" onClick={() => { trial.tools.rich(); h.reload(); }}>1,000 coins for the Garage</button>
            <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
          </details>
        )}
      />
      <GameMusic id="boostball" />
    </SoundProvider>
  </StrictMode>,
);
