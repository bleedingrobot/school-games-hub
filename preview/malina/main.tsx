/**
 * The Malina preview: the whole game with no sign-in, on the shared rules in this page.
 *   PREVIEW=malina npx vite --config vite.game-preview.config.ts      (?restart: start again · ?all: every battle open · ?debug)
 * Two real browsers: docs/game-guide/12-two-player-live.md "Test it", then ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (&lv=7, &rooms=http://localhost:8788).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { trialDuo } from '../../src/duo/trial';
import { MalinaGame } from '../../src/games/malina/MalinaGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const trial = trialDuo('malina', {
  storageKey: match ? undefined : 'malina-preview', match, seat: params.get('seat') === '1' ? 1 : 0, setup: { lv: Number(params.get('lv') ?? 1) },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart')) trial.restart();
if (params.has('debug')) (window as unknown as { __trial?: unknown }).__trial = trial;
if (params.has('all')) {
  const { version } = await trial.backend.load();
  await trial.backend.save(version, { stars: Array.from({ length: 30 }, () => 1), open: 30, guided: true, tool: Number(params.get('tool') ?? 0) });
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <MalinaGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
