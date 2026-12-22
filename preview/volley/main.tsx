/**
 * The Blobby Beach Volley preview: the whole game with no sign-in; the pretend pupil's save is kept in this browser.
 *   PREVIEW=volley npx vite --config vite.game-preview.config.ts
 * Two real browsers: `npm run duo:rooms`, then ?match=1&seat=0 in one and ?match=1&seat=1 in the other (&rooms= for a slow pipe,
 * scripts/slow-wifi.mjs; &beach=0 to 3). ?restart forgets the save; ?all beats every rival and fills the purse.
 */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { RIVALS } from '../../shared/volley/config';
import { freshSave } from '../../shared/volley/save';
import { trialDuo } from '../../src/duo/trial';
import { VolleyGame } from '../../src/games/volley/VolleyGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || null;
const trial = trialDuo('volley', {
  storageKey: match ? undefined : 'volley-preview', match: match ?? undefined, seat: params.get('seat') === '1' ? 1 : 0, rooms: params.get('rooms') ?? 'http://localhost:8787',
  setup: { m: 'duo', b: Number(params.get('beach')) || 0 },
});
if (params.has('restart')) trial.restart();

async function open() {
  if (params.has('all')) {
    const had = await trial.backend.load();
    await trial.backend.save(had.version, { ...freshSave(), guided: true, shells: 5000, stars: RIVALS.map(() => 1) });
  }
  createRoot(document.getElementById('root') as HTMLElement).render(
    <MemoryRouter><SoundProvider>
      <VolleyGame backend={trial.backend} match={match} trial onLeaveMatch={() => location.assign('?')} />
    </SoundProvider></MemoryRouter>,
  );
}
void open();
