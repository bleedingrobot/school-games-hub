/**
 * The Falcon Flight preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared
 * ones (shared/falcon/server.ts), run by the trial backend in this page, and the pretend pupil is kept in this browser so a
 * reload carries on. Preview tools (not in the real game): open every wave, extra stars, maths on or off, skip to tomorrow,
 * start again.
 * Run it: PREVIEW=falcon npx vite --config vite.game-preview.config.ts
 * ?watch (or ?watch=3 for three times as fast): the rules' bot flies each wave by itself; crates still wait for an answer.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FalconGame } from '../../src/games/falcon/FalconGame';
import { trialBackend } from '../../src/games/falcon/trial';
import { GameMusic } from '../../src/games/GameMusic';
import { SoundProvider } from '../../src/sound';
import { botDecide } from '../../shared/falcon/bot';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend({ storageKey: 'falcon-preview' });

const watch = new URLSearchParams(location.search).get('watch');
const autopilot = watch === null ? null : { fly: botDecide, speed: Math.max(1, Math.min(8, Number(watch) || 1)) };
if (autopilot) trial.tools.clockSpeed(autopilot.speed);

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <FalconGame
        backend={trial.backend}
        autopilot={autopilot}
        extra={(h) => (
          <details className="ffp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.openAll(); h.reload(); }}>Open every wave</button>
            <button type="button" onClick={() => { trial.tools.richer(); h.reload(); }}>3,000 stars for the Hangar</button>
            <button type="button" onClick={() => { trial.tools.nextDay(); h.reload(); }}>Skip to tomorrow (one new wave opens a day)</button>
            <p>Maths is {trial.tools.maths() ? 'on' : 'off'}:</p>
            <button type="button" onClick={() => { trial.tools.setMaths(true); h.reload(); }}>Maths on</button>
            <button type="button" onClick={() => { trial.tools.setMaths(false); h.reload(); }}>Maths off</button>
            <p>
              <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
            </p>
          </details>
        )}
      />
      <GameMusic id="falcon" />
    </SoundProvider>
  </StrictMode>,
);
