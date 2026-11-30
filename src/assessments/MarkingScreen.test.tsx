import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import * as data from './data';
import { MarkingScreen } from './MarkingScreen';

vi.mock('./data', () => ({
  fetchReview: vi.fn(),
  recordAutoMarks: vi.fn(async () => {}),
  setTeacherMark: vi.fn(async () => {}),
}));

// Made-up pupils only.
it('marks by question and by child: the app’s marks, a flagged misconception, paper marks and an override', async () => {
  vi.mocked(data.fetchReview).mockResolvedValue({
    id: 9, assessment: 'y5', code: '1234', open: false, openedAt: '2026-12-01T00:00:00Z',
    chosen: ['Y5.Q4a', 'Y5.Q13a'], modes: {},
    pupils: [
      { id: 'p1', name: 'Speedy Otter 27', realName: 'aroha.t', handedInAt: '2026-12-01T00:30:00Z' },
      { id: 'p2', name: 'Brave Kea 4', realName: 'tama.w', handedInAt: null },
    ],
    answers: { p1: { 'Y5.Q4a': { boxes: { n: '7/16' } }, 'Y5.Q13a': { paper: true } }, p2: { 'Y5.Q4a': { boxes: { n: '7 / 8' } } } },
    marks: { p2: { 'Y5.Q13a': { auto: 'waiting', flags: [], mark: 'partly' } } },
  });
  const user = userEvent.setup();
  render(<MarkingScreen sitting={9} onBack={() => {}} />);

  // By question: 4(a) is marked by the app, with the misconception shown and kept.
  const aroha = (await screen.findByText('aroha.t')).closest('article')!;
  expect(within(aroha).getByText('Not yet', { selector: '.amark__final' })).toBeInTheDocument();
  expect(within(aroha).getByText(/adds the denominators/i)).toBeInTheDocument();
  const tama = screen.getByText('tama.w').closest('article')!;
  expect(within(tama).getByText('Correct', { selector: '.amark__final' })).toBeInTheDocument();
  expect(data.recordAutoMarks).toHaveBeenCalledWith(9, expect.arrayContaining([expect.objectContaining({ pupil: 'p1', part: 'Y5.Q4a', auto: 'not-yet' })]));

  // The teacher changes the app's mark, and can take it back.
  await user.click(within(aroha).getByRole('button', { name: 'Partly' }));
  expect(data.setTeacherMark).toHaveBeenLastCalledWith(9, 'p1', 'Y5.Q4a', 'partly');
  await user.click(within(aroha).getByRole('button', { name: /Use the app’s mark/ }));
  expect(data.setTeacherMark).toHaveBeenLastCalledWith(9, 'p1', 'Y5.Q4a', null);

  // By child: the paper part waits for the teacher (never wrong) until it's marked from the sheet.
  await user.click(screen.getByRole('tab', { name: 'By child' }));
  const paper = screen.getByText('Question 13(a)').closest('article')!;
  expect(within(paper).getByText('Waiting for teacher marking', { selector: '.amark__final' })).toBeInTheDocument();
  await user.click(within(paper).getByRole('button', { name: 'Correct' }));
  expect(data.setTeacherMark).toHaveBeenLastCalledWith(9, 'p1', 'Y5.Q13a', 'correct');
  expect(within(paper).getByText('Correct', { selector: '.amark__final' })).toBeInTheDocument();
});
