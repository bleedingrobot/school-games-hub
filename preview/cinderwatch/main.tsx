/**
 * The Cinderwatch preview: the whole game with no sign-in. It never talks to the school's server: the shared rules
 * (shared/cinderwatch/server.ts) run in this page with a pretend pupil kept in memory (a reload starts again).
 * Run it: PREVIEW=cinderwatch npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CinderwatchGame } from '../../src/games/cinderwatch/CinderwatchGame';
import { CinderwatchError, type CinderwatchServer } from '../../src/games/cinderwatch/backend';
import { SoundProvider } from '../../src/sound';
import { handleCinderwatch } from '../../shared/cinderwatch/server';
import { memoryServices } from '../../shared/cinderwatch/memoryServices';
import type { Progress } from '../../shared/cinderwatch/progress';
import '../../src/styles.css';

const services = memoryServices({ now: () => Date.now(), random: Math.random });
async function ask(body: Record<string, unknown>) {
  const r = await handleCinderwatch(services, 'preview-pupil', body);
  if (r.status === 200) return r.body;
  throw new CinderwatchError(String(r.body.error ?? 'That didn’t work.'), typeof r.body.code === 'string' ? r.body.code : undefined);
}
const trial: CinderwatchServer = {
  load: async () => (await ask({ type: 'load' })) as never,
  start: async (land) => (await ask({ type: 'start', land })) as never,
  answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as never,
  finish: async (seed, end) => {
    try {
      return (await ask({ type: 'finish', seed, ...end })) as never;
    } catch {
      return null;
    }
  },
  guideDone: async () => (await ask({ type: 'guide' })).progress as Progress,
};

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <CinderwatchGame server={trial} />
    </SoundProvider>
  </StrictMode>,
);
