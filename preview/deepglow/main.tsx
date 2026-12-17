/**
 * The Deepglow preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared ones
 * (shared/deepglow/server.ts), run by the trial backend in this page, and the pretend pupil is kept in this browser so a reload
 * carries on. Preview tools (not in the real game): open every floor, extra gems, maths on or off, skip to tomorrow, start again.
 * Run it: PREVIEW=deepglow npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DeepglowGame } from '../../src/games/deepglow/DeepglowGame';
import { trialBackend } from '../../src/games/deepglow/trial';
import { GameMusic } from '../../src/games/GameMusic';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend({ storageKey: 'deepglow-preview' });

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <DeepglowGame
        backend={trial.backend}
        extra={(h) => (
          <details className="dgp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.openAll(); h.reload(); }}>Open every floor</button>
            <button type="button" onClick={() => { trial.tools.richer(); h.reload(); }}>3,000 gems for the Smith</button>
            <button type="button" onClick={() => { trial.tools.nextDay(); h.reload(); }}>Skip to tomorrow (one new floor opens a day)</button>
            <p>Maths is {trial.tools.maths() ? 'on' : 'off'}:</p>
            <button type="button" onClick={() => { trial.tools.setMaths(true); h.reload(); }}>Maths on</button>
            <button type="button" onClick={() => { trial.tools.setMaths(false); h.reload(); }}>Maths off</button>
            <p>
              <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
            </p>
          </details>
        )}
      />
      <GameMusic id="deepglow" />
    </SoundProvider>
  </StrictMode>,
);
