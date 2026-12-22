/**
 * The Egg Attack preview: the whole game with no sign-in, on the shared rules in this page.
 *   PREVIEW=egg npx vite --config vite.game-preview.config.ts      (?restart: start again · ?all: every nest open)
 * Two real browsers: docs/game-guide/12-two-player-live.md "Test it", then ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (&nest=7, &rooms=http://localhost:8788; -1 is the Egg Watch).
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { newSave } from '../../shared/egg/nests';
import { trialDuo } from '../../src/duo/trial';
import { EggGame } from '../../src/games/egg/EggGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || undefined;
const trial = trialDuo('egg', {
  storageKey: match ? undefined : 'egg-preview', match, seat: params.get('seat') === '1' ? 1 : 0, setup: { nest: Number(params.get('nest') ?? 0) },
  ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}),
});
if (params.has('restart')) trial.restart();
if (params.has('all')) {
  const s = newSave();
  const { version } = await trial.backend.load();
  await trial.backend.save(version, { ...s, stars: s.stars.map(() => 1), open: s.stars.length, guided: true });
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <EggGame backend={trial.backend} trial />
    </SoundProvider>
  </StrictMode>,
);
