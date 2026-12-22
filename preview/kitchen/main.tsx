/**
 * The Kitchen Sync preview: the whole game with no sign-in, on the shared rules in this page.
 *   PREVIEW=kitchen npx vite --config vite.game-preview.config.ts      (?restart: start again · ?lv=7: that kitchen · ?lv=0: Dinner Rush)
 * Two real browsers: docs/game-guide/12-two-player-live.md "Test it", then ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (&lv=7, &rooms=http://localhost:8788).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { trialDuo } from '../../src/duo/trial';
import { KitchenGame } from '../../src/games/kitchen/KitchenGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const trial = trialDuo('kitchen', {
  storageKey: match ? undefined : 'kitchen-preview', match, seat: params.get('seat') === '1' ? 1 : 0, setup: { lv: Number(params.get('lv') ?? 1) },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart')) trial.restart();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <KitchenGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
