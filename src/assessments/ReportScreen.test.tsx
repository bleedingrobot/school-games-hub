import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import * as data from './data';
import { ReportScreen } from './ReportScreen';

vi.mock('./data', () => ({ fetchReport: vi.fn() }));

// Made-up pupils only.
it('shows the class grid, grouped misconceptions and each child’s report, worded as evidence towards', async () => {
  vi.mocked(data.fetchReport).mockResolvedValue({
    id: 3, assessment: 'y5', openedAt: '2026-12-01T00:00:00Z', open: false, className: 'Room 12',
    chosen: ['Y5.Q3a', 'Y5.Q4a', 'Y5.Q13a'], modes: {},
    pupils: [
      { id: 'a', name: 'Speedy Otter 27', realName: 'aroha.t', handedInAt: '2026-12-01T01:00:00Z', classes: ['Room 12'] },
      { id: 't', name: 'Brave Kea 4', realName: 'tama.w', handedInAt: null, classes: ['Room 12'] },
    ],
    answers: { a: { 'Y5.Q3a': { boxes: { n: '8423' } }, 'Y5.Q4a': { boxes: { n: '7/16' } } }, t: { 'Y5.Q4a': { boxes: { n: '7/16' } } } },
    teacher: { a: { 'Y5.Q13a': 'correct' } },
  });
  const user = userEvent.setup();
  render(<ReportScreen sitting={3} onBack={() => {}} />);

  // Class grid: children down the side, markers across the top.
  const grid = (await screen.findAllByRole('table'))[0];
  const aroha = within(grid).getByRole('row', { name: /aroha\.t/ });
  expect(within(aroha).getAllByText(/Some|Strong|Not yet|Waiting/).map((e) => e.textContent)).toEqual(['Some', 'Strong']);
  expect(screen.getByText(/still waiting for teacher marking/)).toBeInTheDocument();

  // Misconceptions, grouped with the children's real names.
  await user.click(screen.getByRole('tab', { name: 'Misconceptions' }));
  expect(screen.getByText('2 children')).toBeInTheDocument();
  expect(screen.getByText('aroha.t, tama.w')).toBeInTheDocument();

  // One child: the real name big, evidence towards each marker, never "achieved".
  await user.click(screen.getByRole('tab', { name: 'Each child' }));
  await user.selectOptions(screen.getByRole('combobox', { name: 'Child' }), 'tama.w');
  expect(screen.getByRole('heading', { name: 'tama.w' })).toBeInTheDocument();
  expect(screen.getByText('Waiting for teacher marking', { selector: '.arep-level' })).toBeInTheDocument();
  expect(screen.getByText(/Not assessed this time:/)).toBeInTheDocument();
  expect(screen.queryByText(/achieved/i)).not.toBeInTheDocument();
});
