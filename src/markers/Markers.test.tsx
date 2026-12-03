import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { LADDER } from '../../shared/maths/ladder';
import type { FactRow } from '../../shared/report/markerEvidence';
import { ProgressMarkers } from './Markers';

const data = vi.hoisted(() => ({ fetchSchoolPupils: vi.fn(), fetchMarkerReport: vi.fn() }));
vi.mock('../data/markerReport', () => data);
// The maths assessment column and report list (stage 4): one made-up assessment result.
vi.mock('../assessments/markerColumn', () => ({
  loadAssessmentColumn: vi.fn(async () => ({ 'MA.Y4.3': { level: 'some', label: 'Some evidence towards', title: 'Year 4 check', when: '2026-12-01T00:00:00Z', parts: [{ label: 'Question 3(a)', mark: 'Correct' }] } })),
}));
vi.mock('../assessments/data', () => ({ fetchSchoolSittings: vi.fn(async () => []) }));
vi.mock('../teacher/TeacherClass', () => ({ useTeacherClass: () => ({ classId: 'class-1', ready: true }) }));

it('lets a teacher pick any pupil in the school and shows the evidence for each marker, and the markers with none', async () => {
  // A made-up pupil who knows the ×6 facts and nothing else.
  const facts: FactRow[] = LADDER.find((s) => s.id === 'tables-6')!.keys.map((k) => [k, 3, 3, 2, '2026-11-20']);
  data.fetchSchoolPupils.mockResolvedValue([
    { id: 'p1', name: 'Speedy Otter 27', realName: 'sam.t', year: 4, classes: ['Room 12'] },
    { id: 'p2', name: 'Brave Kiwi 3', realName: 'ria.m', year: 6, classes: ['Room 9'] },
  ]);
  data.fetchMarkerReport.mockResolvedValue([{ id: 'p1', name: 'Speedy Otter 27', realName: 'sam.t', year: 4, yearBy: 'pupil', classes: ['Room 12'], facts }]);
  render(
    <MemoryRouter>
      <ProgressMarkers />
    </MemoryRouter>,
  );
  await userEvent.selectOptions(await screen.findByLabelText('Pupil'), await screen.findByRole('option', { name: 'sam.t (Room 12)' }));
  expect(data.fetchMarkerReport).toHaveBeenCalledWith(['p1']);

  expect(await screen.findByRole('heading', { name: 'sam.t' })).toBeInTheDocument();
  expect(screen.getByText('Says Year 4')).toBeInTheDocument();
  const own = screen.getByRole('region', { name: 'Own year' });
  expect(within(own).getAllByRole('article')).toHaveLength(13);
  const tables = within(own).getByRole('article', { name: 'Y4.3' });
  expect(within(tables).getByText('Evidence towards: strong on 1 of 10 steps')).toBeInTheDocument();
  expect(within(tables).getByText(/18 of 18 facts secure · 54 answers, 100% right · last 20 Nov/)).toBeInTheDocument();
  // The assessment column sits beside the game evidence, in its own words.
  expect(await within(tables).findByText('Some evidence towards')).toBeInTheDocument();
  expect(within(within(own).getByRole('article', { name: 'Y4.5' })).getByText('Not assessed')).toBeInTheDocument();
  expect(within(within(own).getByRole('article', { name: 'Y4.5' })).getByText('No evidence yet')).toBeInTheDocument();
  expect(within(within(own).getByRole('article', { name: 'Y4.14' })).getByText('No step counts as direct evidence')).toBeInTheDocument();
  // Other years are left off until the box is ticked, and then show only where there is evidence.
  expect(screen.queryByRole('region', { name: 'Year 5' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Show other years' }));
  expect(within(screen.getByRole('region', { name: 'Year 5' })).getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Print' })).toBeInTheDocument();
});
