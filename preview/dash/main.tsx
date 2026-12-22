/**
 * The Delivery Dash preview: the whole game with no sign-in, on the shared rules in this page.
 *   PREVIEW=dash npx vite --config vite.game-preview.config.ts      (?restart: start again · ?debug: window.__dash · ?rival=8 · ?quality=0)
 * Two real browsers: docs/game-guide/12-two-player-live.md "Test it", then ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (&place=sky, &rooms=http://localhost:8788).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RIVALS } from '../../shared/dash/config';
import { newSave } from '../../shared/dash/league';
import { emptyTallies } from '../../shared/duo/server';
import { trialDuo } from '../../src/duo/trial';
import { DashGame } from '../../src/games/dash/DashGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const trial = trialDuo('dash', {
  storageKey: match ? undefined : 'dash-preview', match, seat: params.get('seat') === '1' ? 1 : 0, setup: { place: params.get('place') ?? 'fair' },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart')) trial.restart();
// ?rival=8: the first seven already beaten.
const rival = Number(params.get('rival'));
if (rival > 1) {
  const stash = { ...newSave(), open: rival, stars: RIVALS.map((_, i) => (i < rival - 1 ? 1 : 0)), openDay: '2099-01-01' };
  trial.data.players['pupil-0|dash'] = { stash: stash as unknown as Record<string, unknown>, version: 1, tallies: emptyTallies() };
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <DashGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
