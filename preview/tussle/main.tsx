/**
 * The Tower Tussle preview: the whole game with no sign-in. The shared server rules run in this page (src/duo/trial.ts) and the
 * pretend pupil is kept in this browser.
 *
 *   PREVIEW=tussle npx vite --config vite.game-preview.config.ts
 *
 * Two real browsers: `npm run duo:rooms`, then open ?seat=0#/tussle?match=1 in one and ?seat=1#/tussle?match=1 in the
 * other (add &rooms=http://localhost:8788 for the slow pipe, &land=3 for another land). ?restart starts afresh,
 * and ?rivals=12 starts with that many rivals beaten.
 */
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import { TussleGame } from '../../src/games/tussle/TussleGame';
import { matchInAddress } from '../../src/duo/useDuoMatch';
import { SoundProvider } from '../../src/sound';
import { trialDuo } from '../../src/duo/trial';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = matchInAddress();
const seat = params.get('seat') === '1' ? 1 : 0;
const trial = trialDuo('tussle', {
  storageKey: `tussle-preview-${seat}`, seat, match: match ?? undefined, setup: { kind: 'friend', land: Number(params.get('land')) || 0 },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart') && !match) trial.restart();
const beaten = Number(params.get('rivals')) || 0;
if (beaten) {
  const now = await trial.backend.load();
  await trial.backend.save(now.version, { ...now.stash, guided: true, stars: Object.fromEntries(Array.from({ length: beaten }, (_, i) => [i, [7, 3, 1, 5][i % 4]])) });
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <SoundProvider>
    <HashRouter>
      <TussleGame backend={trial.backend} trial />
    </HashRouter>
  </SoundProvider>,
);
