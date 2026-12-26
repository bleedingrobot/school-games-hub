/**
 * The Neon Jump preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared
 * ones (shared/neonjump/server.ts), run by the trial backend in this page, and the pretend pupil is kept in this browser
 * so a reload carries on. Preview tools (not in the real game): open every level, extra bits, maths on or off, start again.
 * Run it: PREVIEW=neonjump npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { NeonJumpGame } from '../../src/games/neonjump/NeonJumpGame';
import { trialBackend } from '../../src/games/neonjump/trial';
import { GameMusic } from '../../src/games/GameMusic';
import { SoundProvider } from '../../src/sound';
import { BOT_RUNS } from '../../shared/neonjump/medals';
import { unpackInputs } from '../../shared/neonjump/bot';
import { literacyFocus } from '../../shared/literacy/pack';
import '../../src/styles.css';
import './preview.css';

// ?literacy asks from the literacy ladder (shared/literacy), as after picking Literacy on the hub.
const asks = new URLSearchParams(location.search).has('literacy') ? { maths: async () => ({ facts: [], focus: literacyFocus(), settings: {} }) } : undefined;
const trial = trialBackend({ storageKey: 'neonjump-preview', asks });

// ?watch (or ?watch=3 for three times as fast): the robot plays each level by itself (the bot's run that set the medals);
// stations and the boss pad still wait for an answer.
const watch = new URLSearchParams(location.search).get('watch');
const autoplay = watch === null ? undefined : (level: string, gentle: boolean) => {
  const masks = unpackInputs(BOT_RUNS[level]?.[gentle ? 'gentle' : trial.tools.maths() ? 'normal' : 'plain'] ?? '');
  return masks ? { masks, speed: Math.max(1, Math.min(8, Number(watch) || 1)) } : null;
};

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <NeonJumpGame
        backend={trial.backend}
        autoplay={autoplay}
        extra={(h) => (
          <details className="njp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.openAll(); h.reload(); }}>Open every level</button>
            <button type="button" onClick={() => { trial.tools.richer(); h.reload(); }}>2,000 bits and 5 gears for the Workshop</button>
            <button type="button" onClick={() => { trial.tools.nextDay(); h.reload(); }}>Skip to tomorrow (one new level opens a day)</button>
            <p>Maths is {trial.tools.maths() ? 'on' : 'off'}:</p>
            <button type="button" onClick={() => { trial.tools.setMaths(true); h.reload(); }}>Maths on</button>
            <button type="button" onClick={() => { trial.tools.setMaths(false); h.reload(); }}>Maths off</button>
            <p>
              <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
            </p>
          </details>
        )}
      />
      <GameMusic id="neonjump" />
    </SoundProvider>
  </StrictMode>,
);
