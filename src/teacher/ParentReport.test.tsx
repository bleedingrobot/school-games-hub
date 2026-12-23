import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it, vi } from 'vitest';
import { LADDER } from '../../shared/maths/ladder';
import { newStats } from '../../shared/maths/leitner';
import { NO_LADDER } from '../../shared/maths/place';
import type { MapStudent } from '../data/skillMap';

const data = vi.hoisted(() => ({ classFacts: vi.fn(), fetchAnsweredByPupil: vi.fn(), fetchClassFactsChecks: vi.fn() }));
vi.mock('../auth/AuthContext', () => ({ useAuth: () => ({ profile: { id: 't1' } }) }));
vi.mock('./TeacherClass', () => ({ useTeacherClass: () => ({ classId: 'c1', current: { id: 'c1', name: 'Room 12' }, ready: true }) }));
vi.mock('../data/foundational', async (original) => ({ ...(await original<typeof import('../data/foundational')>()), classFacts: data.classFacts }));
vi.mock('../data/questionLog', async (original) => ({ ...(await original<typeof import('../data/questionLog')>()), fetchAnsweredByPupil: data.fetchAnsweredByPupil }));
vi.mock('../data/factsCheck', async (original) => ({ ...(await original<typeof import('../data/factsCheck')>()), fetchClassFactsChecks: data.fetchClassFactsChecks }));

import ParentReport from './ParentReport';

it('says what a pupil can do, is on and does next, and never a made-up number', async () => {
  const [first, second, third] = LADDER.filter((s) => s.built && s.inAuto !== false);
  const pupil = (id: string, name: string, realName: string | null): MapStudent => ({
    id, name, realName, ladder: { ...NO_LADDER, on: true }, enabledTables: undefined, division: true,
    facts: first.keys.map((key) => ({ ...newStats(key), attempts: 4, correct: 4, box: 3, lastSeen: Date.now() })),
  });
  data.classFacts.mockResolvedValue({ students: [pupil('s1', 'Brave Kiwi 7', 'jane.smith-lee'), pupil('s2', 'Lucky Tui 12', 'x99')] });
  data.fetchAnsweredByPupil.mockRejectedValue(new Error('down'));
  data.fetchClassFactsChecks.mockResolvedValue([]);
  render(
    <MemoryRouter initialEntries={['/report']}>
      <Routes>
        <Route path="/report" element={<ParentReport />} />
      </Routes>
    </MemoryRouter>,
  );
  const [one, two] = await screen.findAllByRole('article');
  const part = (title: string) => within(one).getByRole('heading', { name: title }).parentElement!;
  // The login names the pupil only when it is plainly a first and last name.
  expect(within(one).getByRole('textbox', { name: /^Name on the report/ })).toHaveValue('Jane Smith-Lee');
  expect(within(two).getByRole('textbox', { name: /^Name on the report/ })).toHaveValue('Lucky Tui 12');
  expect(part('What I can do')).toHaveTextContent(first.label);
  expect(part('What I’m working on')).toHaveTextContent(second.label);
  expect(part('What comes next')).toHaveTextContent(third.label);
  expect(part('My practice')).toHaveTextContent('could not load');
  const print = vi.spyOn(window, 'print').mockImplementation(() => {});
  await userEvent.click(screen.getByRole('button', { name: 'Print all 2' }));
  expect(print).toHaveBeenCalled();
});
