/**
 * The Thrill Park preview: the whole game with no sign-in. It never talks to the school's server: the rules are the shared ones
 * (shared/thrill/server.ts) on in-memory services kept in this browser, so a reload carries on.
 * Run it: PREVIEW=thrill npx vite --config vite.game-preview.config.ts   (?fresh starts again as a new pupil)
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThrillGame } from '../../src/games/thrill/ThrillGame';
import { fromServer } from '../../src/games/thrill/backend';
import { SoundProvider } from '../../src/sound';
import { handleThrill } from '../../shared/thrill/server';
import { emptyData, memoryServices, type MemoryData } from '../../shared/thrill/memoryServices';
import '../../src/styles.css';

const KEY = 'thrill-preview';
if (new URLSearchParams(location.search).has('fresh')) localStorage.removeItem(KEY);
const kept = localStorage.getItem(KEY);
const data: MemoryData = kept ? (JSON.parse(kept) as MemoryData) : emptyData();
/** A big park can pass the browser's storage limit: the preview then just forgets it on reload. */
const keep = (d: MemoryData) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // too big to keep
  }
};
const services = memoryServices({ data, changed: keep });
const backend = fromServer(async (body) => {
  const r = await handleThrill(services, 'preview-pupil', body);
  keep(services.data);
  return { status: r.status, body: r.body as Record<string, unknown> };
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <ThrillGame backend={backend} />
    </SoundProvider>
  </StrictMode>,
);
