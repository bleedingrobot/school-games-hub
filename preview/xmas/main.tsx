/**
 * The Christmas Spirit home card with a pretend answer, no sign-in. ?done=N finishes the first N challenges (5+ snows,
 * 10 is the Christmas Legend), ?school=N sets the school meter. Run it: PREVIEW=xmas npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { XMAS_CHALLENGES } from '../../shared/xmas/challenges';
import { XmasCard } from '../../src/xmas/XmasSpirit';
import '../../src/styles.css';

const q = new URLSearchParams(location.search);
const done = Number(q.get('done') ?? 3);
const school = Number(q.get('school') ?? 180);
try {
  localStorage.setItem('xmas-spirit-seen:preview', q.has('party') ? '0' : String(done));
} catch {
  // fine
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <MemoryRouter>
      <XmasCard
        me="preview"
        data={{
          today: '2026-12-04',
          school,
          legends: done >= 10 ? 1 : 0,
          challenges: XMAS_CHALLENGES.map((c, i) => ({ id: c.id, target: c.amount, count: i < done ? c.amount : i === done ? 1 : 0, done: i < done })),
        }}
      />
    </MemoryRouter>
  </StrictMode>,
);
