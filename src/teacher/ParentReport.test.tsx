import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it, vi } from 'vitest';
import { LITERACY_SKILLS } from '../../shared/literacy/skills';
import { LADDER } from '../../shared/maths/ladder';
import { newStats } from '../../shared/maths/leitner';
import { NO_LADDER } from '../../shared/maths/place';
import type { MapStudent } from '../data/skillMap';

const data = vi.hoisted(() => ({ classFacts: vi.fn(), fetchAnsweredByPupil: vi.fn(), fetchClassFactsChecks: vi.fn(), fetchClassLiteracy: vi.fn() }));
vi.mock('../data/literacy', () => ({ fetchClassLiteracy: data.fetchClassLiteracy }));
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
  // One of them has done literacy too: a skill ticked, the next one started.
  const [ticked, started] = LITERACY_SKILLS;
  const done = (skill: string, n: number, box: number) => Array.from({ length: n }, (_, i) => ({ ...newStats(`lit:${skill}:t${i}`), attempts: 4, correct: 4, box, lastSeen: 1 }));
  data.fetchClassLiteracy.mockResolvedValue({ open: true, mayOpen: false, students: [
    { id: 's1', name: 'Brave Kiwi 7', realName: null, facts: [...done(ticked.id, 8, 2), ...done(started.id, 1, 0)], secured: [], week: [], month: 32 },
    { id: 's2', name: 'Lucky Tui 12', realName: null, facts: [], secured: [], week: [], month: 0 },
  ] });
  render(
    <MemoryRouter initialEntries={['/report']}>
      <Routes>
        <Route path="/report" element={<ParentReport />} />
      </Routes>
    </MemoryRouter>,
  );
  const [one, two] = await screen.findAllByRole('article');
  const maths = within(one).getByRole('group', { name: 'Maths' });
  const part = (title: string) => within(maths).getByRole('heading', { name: title }).parentElement!;
  // The login names the pupil only when it is plainly a first and last name.
  expect(within(one).getByRole('textbox', { name: /^Name on the report/ })).toHaveValue('Jane Smith-Lee');
  expect(within(two).getByRole('textbox', { name: /^Name on the report/ })).toHaveValue('Lucky Tui 12');
  expect(part('What I can do')).toHaveTextContent(first.label);
  expect(part('What I’m working on')).toHaveTextContent(second.label);
  expect(part('What comes next')).toHaveTextContent(third.label);
  expect(part('My practice')).toHaveTextContent('could not load');
  const literacy = within(one).getByRole('group', { name: 'Literacy' });
  expect(literacy).toHaveTextContent(ticked.label);
  expect(literacy).toHaveTextContent(`${started.label}`);
  expect(literacy).toHaveTextContent('I answered 32 literacy questions');
  expect(within(two).queryByRole('group', { name: 'Literacy' })).not.toBeInTheDocument();
  const print = vi.spyOn(window, 'print').mockImplementation(() => {});
  await userEvent.click(screen.getByRole('button', { name: 'Print all 2' }));
  expect(print).toHaveBeenCalled();
});
