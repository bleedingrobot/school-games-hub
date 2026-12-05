/**
 * A holiday quest home card with a pretend answer, no sign-in. ?quest=matariki picks the quest (default new-year), ?done=N
 * finishes the first N challenges (all of them is the legend), ?school=N sets the school meter, ?party=1 shows the
 * celebration. Run it: PREVIEW=holidays npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { HOLIDAY_QUESTS, holidayQuest } from '../../shared/holidays/quests';
import { HolidayCard } from '../../src/holidays/HolidayQuest';
import '../../src/styles.css';

const q = new URLSearchParams(location.search);
const quest = holidayQuest(q.get('quest') ?? 'new-year') ?? HOLIDAY_QUESTS[0];
const done = Number(q.get('done') ?? 2);
const school = Number(q.get('school') ?? 100);
const w = quest.windows[2027];
try {
  localStorage.setItem(`holiday-seen:${quest.id}:2027:preview`, q.has('party') ? '0' : String(done));
} catch {
  // fine
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <MemoryRouter>
      <HolidayCard
        me="preview"
        quest={quest}
        data={{
          quest: quest.id,
          year: 2027,
          today: w.starts,
          ends: w.ends,
          school,
          legends: done >= quest.challenges.length ? 1 : 0,
          challenges: quest.challenges.map((c, i) => ({ id: c.id, target: c.amount, count: i < done ? c.amount : i === done ? 1 : 0, done: i < done })),
        }}
      />
    </MemoryRouter>
  </StrictMode>,
);
