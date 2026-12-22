/**
 * Maze Duel with no sign-in: the shared `duo` rules run in this page (src/duo/trial.ts).
 *
 *   PREVIEW=mazeduel npx vite --config vite.game-preview.config.ts
 *
 * Two real browsers: `npm run duo:rooms`, then ?match=1&seat=0 in one and ?match=1&seat=1 in the other (`&world=4` picks the
 * maze, `&rooms=http://localhost:8788` goes through scripts/slow-wifi.mjs). `?new` starts again;
 * `?new&beaten=12` starts with that many rivals beaten.
 */
import { createRoot } from 'react-dom/client';
import { trialDuo } from '../../src/duo/trial';
import { MazeGame } from '../../src/games/mazeduel/MazeGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const seat = params.get('seat') === '1' ? 1 : 0;
const trial = trialDuo('mazeduel', {
  storageKey: `mazeduel-trial-${seat}`, seat, match, setup: { world: Number(params.get('world')) || 0 }, ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('new') && !match) trial.restart();

const beaten = Number(params.get('beaten')) || 0;
if (beaten && params.has('new')) await trial.backend.save(0, { met: true, stars: Object.fromEntries(Array.from({ length: beaten }, (_, i) => [i, 1])) });

createRoot(document.getElementById('root') as HTMLElement).render(<SoundProvider><MazeGame backend={trial.backend} trial /></SoundProvider>);
