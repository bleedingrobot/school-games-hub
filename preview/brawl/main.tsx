/**
 * The Bolt Brawlers preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared
 * ones (shared/brawl/server.ts), run by the trial backend in this page, and the pretend pupil is kept in this browser so a
 * reload carries on. Preview tools (not in the real game): open every rival, extra bolts, maths on or off, skip to tomorrow,
 * start again.
 * Run it: PREVIEW=brawl npx vite --config vite.game-preview.config.ts
 * ?watch (or ?watch=3 for three times as fast): the rules' bot fights each rival by itself (its Supers count as not answered).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrawlGame } from '../../src/games/brawl/BrawlGame';
import { trialBackend } from '../../src/games/brawl/trial';
import { GameMusic } from '../../src/games/GameMusic';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend({ storageKey: 'brawl-preview' });

const watch = new URLSearchParams(location.search).get('watch');
const speed = watch === null ? 1 : Math.max(1, Math.min(8, Number(watch) || 1));
if (watch !== null) trial.tools.clockSpeed(speed);

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <BrawlGame
        backend={trial.backend}
        autopilot={watch !== null}
        speed={speed}
        extra={(h) => (
          <details className="bbp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.openAll(); h.reload(); }}>Open every rival</button>
            <button type="button" onClick={() => { trial.tools.richer(); h.reload(); }}>3,000 bolts for the Garage</button>
            <button type="button" onClick={() => { trial.tools.nextDay(); h.reload(); }}>Skip to tomorrow (one new rival opens a day)</button>
            <p>Maths is {trial.tools.maths() ? 'on' : 'off'}:</p>
            <button type="button" onClick={() => { trial.tools.setMaths(true); h.reload(); }}>Maths on</button>
            <button type="button" onClick={() => { trial.tools.setMaths(false); h.reload(); }}>Maths off</button>
            <p>
              <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
            </p>
          </details>
        )}
      />
      <GameMusic id="brawl" />
    </SoundProvider>
  </StrictMode>,
);
