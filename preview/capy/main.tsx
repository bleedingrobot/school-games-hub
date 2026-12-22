/**
 * The Capy Duel preview: the whole game with no sign-in, on the shared rules in this page.
 *   PREVIEW=capy npx vite --config vite.game-preview.config.ts      (?restart: start again · ?debug: window.__capy)
 * Two real browsers: docs/game-guide/12-two-player-live.md "Test it", then ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (&island=ice, &rooms=http://localhost:8788).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { trialDuo } from '../../src/duo/trial';
import { CapyGame } from '../../src/games/capy/CapyGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const trial = trialDuo('capy', {
  storageKey: match ? undefined : 'capy-preview', match, seat: params.get('seat') === '1' ? 1 : 0, setup: { island: params.get('island') ?? 'meadow' },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <CapyGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
