/**
 * The Reel Bay preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared
 * ones (shared/reel/server.ts), run by the trial backend in this page, and the pretend pupil is kept in this browser so a
 * reload carries on. Preview tools (not in the real game): open every spot, extra coins, maths on or off, start again.
 * Run it: PREVIEW=reel npx vite --config vite.game-preview.config.ts
 * ?watch: the rules' bot casts and reels each fish by itself; bites still wait for an answer.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ReelGame } from '../../src/games/reel/ReelGame';
import { trialBackend } from '../../src/games/reel/trial';
import { GameMusic } from '../../src/games/GameMusic';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend({ storageKey: 'reel-preview' });
const watch = new URLSearchParams(location.search).has('watch');

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <ReelGame
        backend={trial.backend}
        autopilot={watch}
        extra={(h) => (
          <details className="rbp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.openAll(); h.reload(); }}>Open every spot and time</button>
            <button type="button" onClick={() => { trial.tools.richer(); h.reload(); }}>1,000 coins for the tackle shed</button>
            <p>Maths is {trial.tools.maths() ? 'on' : 'off'}:</p>
            <button type="button" onClick={() => { trial.tools.setMaths(true); h.reload(); }}>Maths on</button>
            <button type="button" onClick={() => { trial.tools.setMaths(false); h.reload(); }}>Maths off</button>
            <p>
              <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
            </p>
          </details>
        )}
      />
      <GameMusic id="reel" />
    </SoundProvider>
  </StrictMode>,
);
