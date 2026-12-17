/**
 * The Tiny Town preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared ones
 * (shared/tinytown/server.ts) on in-memory services kept in this browser, so a reload carries on.
 * Run it: PREVIEW=tinytown npx vite --config vite.game-preview.config.ts   (?fresh starts again as a new pupil)
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TinyTownGame } from '../../src/games/tinytown/TinyTownGame';
import { fromServer } from '../../src/games/tinytown/backend';
import { SoundProvider } from '../../src/sound';
import { handleTinyTown } from '../../shared/tinytown/server';
import { emptyData, memoryServices, type MemoryData } from '../../shared/tinytown/memoryServices';
import '../../src/styles.css';

const KEY = 'tinytown-preview';
if (new URLSearchParams(location.search).has('fresh')) localStorage.removeItem(KEY);
const kept = localStorage.getItem(KEY);
const data: MemoryData = kept ? (JSON.parse(kept) as MemoryData) : emptyData();
const services = memoryServices({ data, changed: (d) => localStorage.setItem(KEY, JSON.stringify(d)) });
const backend = fromServer(async (body) => {
  const r = await handleTinyTown(services, 'preview-pupil', body);
  localStorage.setItem(KEY, JSON.stringify(services.data));
  return { status: r.status, body: r.body as Record<string, unknown> };
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <TinyTownGame backend={backend} />
    </SoundProvider>
  </StrictMode>,
);
