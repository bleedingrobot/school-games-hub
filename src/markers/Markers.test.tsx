import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { LADDER } from '../../shared/maths/ladder';
import type { FactRow } from '../../shared/report/markerEvidence';
import { setTeacherSubject } from '../teacher/teacherSubject';
import { MarkerReportView } from './MarkerReportView';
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
  expect(within(tables).getByText('Evidence towards: strong on 1 of 12 steps')).toBeInTheDocument();
  expect(within(tables).getByText(/18 of 18 facts secure · 54 answers, 100% right · last 20 Nov/)).toBeInTheDocument();
  // The assessment column sits beside the game evidence, in its own words.
  expect(await within(tables).findByText('Some evidence towards')).toBeInTheDocument();
  expect(within(within(own).getByRole('article', { name: 'Y4.5' })).getByText('Not assessed')).toBeInTheDocument();
  expect(within(within(own).getByRole('article', { name: 'Y4.5' })).getByText('No evidence yet')).toBeInTheDocument();
  expect(within(within(own).getByRole('article', { name: 'Y4.12' })).getByText('No step counts as direct evidence')).toBeInTheDocument();
  // Other years are left off until the box is ticked, and then show only where there is evidence.
  expect(screen.queryByRole('region', { name: 'Year 5' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Show other years' }));
  expect(within(screen.getByRole('region', { name: 'Year 5' })).getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Print' })).toBeInTheDocument();
});

it('shows reading and writing in their own words, with the spelling tests beside the level', async () => {
  setTeacherSubject('literacy');
  const secure = (skill: string): FactRow[] => Array.from({ length: 8 }, (_, i) => [`lit:${skill}:t${i}`, 3, 3, 2, '2026-12-20']);
  data.fetchSchoolPupils.mockResolvedValue([{ id: 'p1', name: 'Speedy Otter 27', realName: 'sam.t', year: 5, classes: ['Room 12'] }]);
  data.fetchMarkerReport.mockResolvedValue([
    { id: 'p1', name: 'Speedy Otter 27', realName: 'sam.t', year: 5, yearBy: null, classes: ['Room 12'], facts: [], literacy: [...secure('evidence-y5'), ...secure('y-to-i')], spelling: { tests: 4, words: 48, right: 41, last: '2026-12-18' } },
  ]);
  render(
    <MemoryRouter initialEntries={['/?pupil=p1']}>
      <ProgressMarkers />
    </MemoryRouter>,
  );
  // On the Literacy side the page opens on reading.
  const reading = await screen.findByRole('region', { name: 'Own year, reading' });
  expect(within(within(reading).getByRole('article', { name: 'Y5.2' })).getByText('Practice towards: secure on 1 of 3 skills')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Writing' }));
  const writing = screen.getByRole('region', { name: 'Own year, writing' });
  const spelling = within(writing).getByRole('article', { name: /^spell most words they use/ });
  expect(within(spelling).getByText('41 of 48 words right over 4 tests · last 18 Dec')).toBeInTheDocument();
  expect(within(spelling).getByText('Not tried yet', { selector: '.mk-marker__sum' })).toBeInTheDocument();
  expect(within(within(writing).getByRole('article', { name: /^write legibly/ })).getByText('Look at their writing')).toBeInTheDocument();
  expect(writing.textContent).not.toMatch(/W\.Y5/);
  await userEvent.click(screen.getByRole('button', { name: 'All' }));
  expect(screen.getAllByRole('region', { name: /^Own year/ })).toHaveLength(3);
  setTeacherSubject('maths');
});

it('leaves the assessment column off when no marker on the page has a result', () => {
  const pupil = { id: 'p1', name: 'Speedy Otter 27', realName: null, year: 5, yearBy: null, classes: [], facts: [] };
  const cell = { level: 'some', label: 'Some evidence towards', title: 'Year 5 check', when: '2026-12-01T00:00:00Z', parts: [] };
  const { rerender } = render(<MarkerReportView pupil={pupil} subjects={['maths']} assessments={{}} />);
  expect(screen.queryByText(/Assessment/)).not.toBeInTheDocument();
  // A result only on another year's marker, which isn't showing.
  rerender(<MarkerReportView pupil={pupil} subjects={['maths']} assessments={{ 'MA.Y4.3': cell }} />);
  expect(screen.queryByText(/Assessment/)).not.toBeInTheDocument();
  rerender(<MarkerReportView pupil={pupil} subjects={['maths']} assessments={{ 'MA.Y5.2': cell }} />);
  expect(screen.getAllByText('Not assessed').length).toBeGreaterThan(0);
  expect(screen.getByText(/The Assessment column is/)).toBeInTheDocument();
});
