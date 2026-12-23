/**
 * The Booster Draft preview: the whole game with no sign-in. The shared server rules run in this page (src/duo/trial.ts,
 * shared/booster/server.ts) and the pretend pupil is kept in this browser.
 *
 *   PREVIEW=booster npx vite --config vite.game-preview.config.ts
 *
 * A class table with real browsers: `npm run duo:rooms`, then open ?seat=1, ?seat=2 … (up to 32) in each and tap Class draft;
 * ?teacher=1 is the teacher (add &rooms=http://localhost:8788 for the slow pipe). ?restart starts afresh, and ?tables=12 starts
 * with that many Tour tables cleared.
 */
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import { TOUR } from '../../shared/booster/config';
import { handleBooster, type BoosterServices } from '../../shared/booster/server';
import { TRIAL_SECRET, trialDuo } from '../../src/duo/trial';
import type { TableBackend } from '../../src/games/booster/backend';
import { BoosterGame } from '../../src/games/booster/BoosterGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const seat = Number(params.get('seat')) || 0;
const teacher = params.has('teacher');
const rooms = params.get('rooms') ?? 'http://localhost:8787';
const player = teacher ? 'teacher' : `pupil-${seat}`;
const NAMES = ['Ana', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hemi', 'Isla', 'Jack', 'Kiri', 'Leo', 'Mia', 'Nikau', 'Olive', 'Pip'];
const trial = trialDuo('booster', { storageKey: `booster-preview-${player}`, rooms });
if (params.has('restart')) trial.restart();
const cleared = Math.min(TOUR.length, Number(params.get('tables')) || 0);
if (cleared) {
  const now = await trial.backend.load();
  await trial.backend.save(now.version, { ...now.stash, guided: true, stars: Object.fromEntries(Array.from({ length: cleared }, (_, i) => [i, [7, 1, 3, 7][i % 4]])) });
}

// One pretend class. Its id is the room's name, so every browser meets at the same table.
const CLASS = params.get('class') ?? '00000000-0000-4000-8000-000000000001';
const counted = new Set<string>();
const services: BoosterServices = {
  now: () => Date.now(),
  secret: TRIAL_SECRET,
  rooms,
  settings: async () => ({ enabled: true, friends: true }),
  roomsFor: async () => ({ name: teacher ? 'Teacher' : `${NAMES[seat % NAMES.length]}${seat >= NAMES.length ? seat : ''}`, teacher, rooms: [{ id: CLASS, name: 'Room 1' }] }),
  peek: async (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null) as Promise<{ here: number; playing: boolean } | null>,
  finish: async (_, end) => {
    if (counted.has(end.key)) return false;
    counted.add(end.key);
    console.log('counted', JSON.stringify(end));
    return true;
  },
  progressChanged: async () => undefined,
};
async function ask<T>(body: Record<string, unknown>): Promise<T> {
  const r = await handleBooster(services, player, body);
  if (r.status !== 200) throw new Error(String(r.body.error));
  return r.body as T;
}
const backend: TableBackend = {
  duo: trial.backend,
  rooms: () => ask({ type: 'rooms' }),
  join: (room, watch) => ask({ type: 'join', room, watch }),
  finish: (end) => ask({ type: 'finish', end }),
};

createRoot(document.getElementById('root') as HTMLElement).render(
  <SoundProvider>
    <HashRouter>
      <BoosterGame backend={backend} />
    </HashRouter>
  </SoundProvider>,
);
