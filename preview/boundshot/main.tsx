/**
 * The Boundshot preview: the whole game with no sign-in, on a pretend server in this page. Run it:
 *   PREVIEW=boundshot npx vite --config vite.game-preview.config.ts
 * For two real browsers also run `npm run duo:rooms`, then open ?match=1&seat=0 in one and ?match=1&seat=1 in the other
 * (docs/game-guide/12-two-player-live.md "Test it"). ?restart forgets the pretend pupil; ?stars=9 gives nine battles won.
 */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { trialDuo } from '../../src/duo/trial';
import { BoundshotGame } from '../../src/games/boundshot/BoundshotGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = Number(params.get('match')) || null;
const seat = params.get('seat') === '1' ? 1 : 0;
const trial = trialDuo('boundshot', { storageKey: match ? undefined : 'boundshot-preview', match: match ?? undefined, seat, rooms: match ? params.get('rooms') ?? 'http://localhost:8787' : undefined, setup: { mode: 'friend', place: params.has('place') ? Number(params.get('place')) : null } });
if (params.has('restart')) trial.restart();
const stars = Number(params.get('stars'));

async function start() {
  if (stars) {
    const { version } = await trial.backend.load();
    await trial.backend.save(version, { seen: true, stars: Object.fromEntries(Array.from({ length: stars }, (_, i) => [i, 1 + (i % 3)])) });
  }
  createRoot(document.getElementById('root') as HTMLElement).render(
    <MemoryRouter>
      <SoundProvider>
        <BoundshotGame backend={trial.backend} trial match={match} />
      </SoundProvider>
    </MemoryRouter>,
  );
}
void start();
