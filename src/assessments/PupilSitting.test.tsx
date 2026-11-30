import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import * as data from './data';
import { PupilSitting } from './PupilSitting';

vi.mock('./data', () => ({
  fetchMine: vi.fn(),
  saveAnswer: vi.fn(async () => 'ok'),
  handIn: vi.fn(async () => 'ok'),
}));

// A made-up pupil (no real pupil data in tests).
const signedIn = { status: 'signed-in', profile: { id: 'p1', display_name: 'Speedy Otter 27', avatar: {}, role: 'student' }, message: null } as unknown as AuthState;

it('a pupil steps through typed, paper and pop-up choice parts, sees blanks, then the paper hand-in list', async () => {
  vi.mocked(data.fetchMine).mockResolvedValue({
    id: 7, assessment: 'y5', chosen: ['Y5.Q1a', 'Y5.Q13a', 'Y5.Q27a'], modes: {}, open: true, handedIn: false, atPart: null, answers: {},
  });
  const user = userEvent.setup();
  render(
    <AuthContext.Provider value={signedIn}>
      <MemoryRouter initialEntries={['/assessment/7']}>
        <Routes>
          <Route path="/assessment/:sitting" element={<PupilSitting />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  expect(await screen.findByText(/calculator/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Start' }));

  // Typed: it saves (no right or wrong shown).
  expect(screen.getByRole('heading', { name: 'Question 1(a)' })).toBeInTheDocument();
  await user.type(screen.getByRole('textbox'), '406250');
  await user.click(screen.getByRole('button', { name: 'Next →' }));
  expect(data.saveAnswer).toHaveBeenCalledWith(7, 'Y5.Q1a', { boxes: { n: '406250' } }, expect.anything());

  // Paper: the card, no answer box.
  expect(screen.getByText('Do this one on your paper sheet, Question 13(a).')).toBeInTheDocument();
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Next →' }));

  // Multiple choice: the pop-up card opens by itself; picking closes it.
  const card = await screen.findByRole('dialog');
  await user.click(within(card).getByRole('button', { name: /certain/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Finish →' }));

  // The check screen lists what is blank; then hand in, and the paper questions to hand to the teacher.
  expect(screen.getByRole('button', { name: 'Question 13(a)' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Hand in' }));
  expect(await screen.findByText('All handed in!')).toBeInTheDocument();
  expect(screen.getByRole('listitem')).toHaveTextContent('Question 13(a)');
  expect(data.handIn).toHaveBeenCalledWith(7);
});
