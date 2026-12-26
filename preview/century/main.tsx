/**
 * The Century Club preview: the whole page with no sign-in, on a pretend server in this page (src/century/trial.ts).
 * ?answered=95 starts the day at 95, to see the 100 moment. ?literacy=1 opens it on Literacy, with the switch. Run it: PREVIEW=century npx vite --config vite.game-preview.config.ts
 */
import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { makeLiteracySet } from '../../shared/century/literacySet';
import type { Subject } from '../../src/literacy/subject';
import CenturyPage from '../../src/century/CenturyPage';
import { trialBackend } from '../../src/century/trial';
import '../../src/styles.css';

const asked = new URLSearchParams(location.search);
const answered = Number(asked.get('answered') ?? 0) || 0;

function Preview() {
  const [now, pick] = useState<Subject>(asked.has('literacy') ? 'literacy' : 'maths');
  const backend = useMemo(() => trialBackend({ answered, ...(now === 'literacy' ? { literacySet: makeLiteracySet } : {}) }), [now]);
  return <CenturyPage backend={backend} subjects={asked.has('literacy') ? { now, ready: true, failed: false, retry: () => {}, pick } : undefined} />;
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <Preview />
    </SoundProvider>
  </StrictMode>,
);
