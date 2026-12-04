import { expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { HelpPanel } from './HelpPanel';
import type { HelpCounts, HelpReport } from '../../data/helpUses';

const counts = (c: Partial<HelpCounts>): HelpCounts => ({ opened: 0, shown: 0, helped: 0, right: 0, next: 0, nextRight: 0, ...c });

const report: HelpReport = {
  pupils: [
    { id: 'a', name: 'Ana', realName: 'ana', questions: 20, topKeys: ['mul:7x8'],
      today: counts({ opened: 1, helped: 1, right: 1 }),
      week: counts({ opened: 4, shown: 1, helped: 4, right: 3, next: 4, nextRight: 2 }) },
    { id: 'b', name: 'Ben', realName: 'ben', questions: 8, topKeys: ['mul:8x7'],
      today: counts({}),
      week: counts({ opened: 6, shown: 6, helped: 6, right: 6, next: 5, nextRight: 1 }) },
  ],
  keys: [
    { key: 'mul:7x8', helped: 5, shown: 2, right: 4, pupils: ['a', 'b'] },
    { key: 'mul:8x7', helped: 5, shown: 5, right: 5, pupils: ['b'] },
  ],
};

it('shows Help me and Show me taps per pupil, flags heavy Show me use, and lists skills', async () => {
  render(<HelpPanel classId="c1" load={async () => report} />);
  expect(await screen.findByText('Ana')).toBeTruthy();
  expect(screen.getByText('2 of 4')).toBeTruthy(); // Ana's next one right
  expect(screen.getByRole('note').textContent).toMatch(/Ben/);
  expect(screen.getByRole('note').textContent).not.toMatch(/Ana/);
  const skills = screen.getAllByRole('table')[1];
  expect(skills.textContent).toMatch(/Times tables.*24 of 5/); // 2 pupils, 5 helped, 2 Show me
  // Today: only Ana helped.
  fireEvent.click(screen.getByRole('button', { name: 'Today' }));
  expect(screen.queryByText('Ben', { selector: 'th' })).toBeNull();
  expect(screen.getByText('Ana')).toBeTruthy();
  cleanup();

  render(<HelpPanel classId="c1" load={async () => ({ pupils: [], keys: [] })} />);
  expect(await screen.findByText('Nobody has used Help me in the last 7 days.')).toBeTruthy();
});
