/**
 * The Century Club preview: the whole page with no sign-in, on a pretend server in this page (src/century/trial.ts).
 * ?answered=95 starts the day at 95, to see the 100 moment. Run it: PREVIEW=century npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import CenturyPage from '../../src/century/CenturyPage';
import { trialBackend } from '../../src/century/trial';
import '../../src/styles.css';

const answered = Number(new URLSearchParams(location.search).get('answered') ?? 0) || 0;

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <CenturyPage backend={trialBackend({ answered })} />
    </SoundProvider>
  </StrictMode>,
);
