/**
 * The Carrot Heist preview: the whole game with no sign-in, on the shared rules in this page.
 *   PREVIEW=heist npx vite --config vite.game-preview.config.ts      (?restart: start again · ?all: every garden open)
 * Two real browsers: docs/game-guide/12-two-player-live.md "Test it", then ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (&lv=7, &rooms=http://localhost:8788).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { emptyTallies } from '../../shared/duo/server';
import { LEVELS } from '../../shared/heist/levels';
import { trialDuo } from '../../src/duo/trial';
import { HeistGame } from '../../src/games/heist/HeistGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const trial = trialDuo('heist', {
  storageKey: match ? undefined : 'heist-preview', match, seat: params.get('seat') === '1' ? 1 : 0, setup: { lv: Number(params.get('lv') ?? 1) },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart')) trial.restart();
if (params.has('all')) trial.data.players['pupil-0|heist'] = { stash: { stars: LEVELS.map(() => 1), guided: true }, version: 1, tallies: emptyTallies() };

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <HeistGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
// scripts/heist-play.mjs reads the answers here.
if (params.has('debug')) (window as unknown as { __trial?: unknown }).__trial = trial;
