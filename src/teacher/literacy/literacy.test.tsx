import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { focusIdOf } from '../../../shared/literacy/show';
import { LITERACY_SKILLS } from '../../../shared/literacy/skills';
import { teacherRoutes } from '../../App';
import { AuthContext, type AuthState } from '../../auth/AuthContext';
import type { ClassLiteracy } from '../../data/literacy';
import { LiteracyHelp } from '../MathsHelp';
import { setTeacherSubject } from '../teacherSubject';
import { LiteracyWeekLines } from './LiteracyWeekLines';

const [first, second] = LITERACY_SKILLS;
const data = vi.hoisted(() => ({ literacy: vi.fn(), openToClass: vi.fn(), focuses: vi.fn(), history: vi.fn(), setFocus: vi.fn(), detail: vi.fn() }));
vi.mock('../../data/literacy', () => ({ fetchClassLiteracy: data.literacy, openLiteracyToClass: data.openToClass }));
vi.mock('../../data/classes', async (original) => ({
  ...(await original<typeof import('../../data/classes')>()),
  fetchClasses: async () => [{ id: 'c1', name: 'Room 1', members: 3, teaching: true, archived: false, warp_code: 'KM4TP', warp_mode: 'on', school_year: 2026, year_level: 5, groups: 0, waiting: 0 }],
  fetchClassDetail: data.detail,
}));
vi.mock('../../data/focus', async (original) => ({ ...(await original<typeof import('../../data/focus')>()), fetchFocuses: data.focuses, setFocus: data.setFocus }));
vi.mock('../../data/skillMap', async (original) => ({ ...(await original<typeof import('../../data/skillMap')>()), fetchFocusHistory: data.history }));

const facts = (skill: string, secure: number, all = 8) =>
  Array.from({ length: all }, (_, i) => ({ key: `lit:${skill}:t${i}`, attempts: 3, correct: 2, avgMs: 0, box: i < secure ? 2 : 0, lastSeen: 1, quickDays: [] }));
const room = (): ClassLiteracy => ({
  open: false,
  mayOpen: true,
  students: [
    // Ticked the first skill this week, now on the second and getting it wrong.
    { id: 'a', name: 'Calm Fox', realName: null, facts: [...facts(first.id, 6), ...facts(second.id, 0)], secured: [`lit:${first.id}:t0`], week: [[`lit:${second.id}:t0`, 10, 3]] },
    { id: 'b', name: 'Bold Tui', realName: null, facts: [...facts(first.id, 8), ...facts(second.id, 1)], secured: [], week: [[`lit:${second.id}:t0`, 10, 9]] },
    { id: 'c', name: 'Kind Emu', realName: null, facts: [], secured: [], week: [] },
  ],
});
const batch = (id: string, skill: string) => ({
  batch: id, classId: 'c1', className: 'Room 1', scope: 'class', targets: [], skills: [skill], onlyThese: false, status: 'running',
  startsAt: '2026-12-01T00:00:00Z', endsAt: '2099-01-01T00:00:00Z', createdAt: '2026-12-01T00:00:00Z',
});

function show(path: string) {
  const auth = { status: 'signed-in', profile: { id: 't', display_name: 'Teacher', avatar: {}, role: 'teacher' }, message: null } as unknown as AuthState;
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}><Routes>{teacherRoutes()}</Routes></MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  setTeacherSubject('maths');
  data.literacy.mockImplementation(async () => room());
  data.openToClass.mockResolvedValue(undefined);
  data.focuses.mockResolvedValue([batch('m', 'tables-6'), batch('l', focusIdOf(first.id))]);
  data.history.mockResolvedValue([]);
  data.setFocus.mockResolvedValue(1);
  data.detail.mockResolvedValue({ groups: [], members: [{ id: 'a', name: 'Calm Fox', group: null }] });
});

it('shows a class’s literacy on the maths screens: the week, the map, a focus set from it, and the switch that opens it', async () => {
  const user = userEvent.setup();
  show('/teacher/c1/week');
  await user.click(await screen.findByRole('button', { name: 'Literacy' }));
  expect(await screen.findByRole('heading', { name: 'Room 1: this week in literacy' })).toBeInTheDocument();
  const part = (name: RegExp) => screen.getByRole('region', { name });
  expect(part(/Who ticked a skill/)).toHaveTextContent(`Calm Fox 1 skill${first.label}`);
  expect(part(/Who is stuck/)).toHaveTextContent('Calm Fox 30% right (3 of 10)');
  expect(part(/Who is stuck/)).toHaveTextContent('No literacy this week: Kind Emu');
  expect(part(/What to teach next/)).toHaveTextContent('Start with: Calm Fox');
  expect(screen.queryByRole('link', { name: 'Progress' })).not.toBeInTheDocument();

  await user.click(within(screen.getByRole('navigation', { name: 'Teacher pages' })).getByRole('link', { name: 'Literacy' }));
  await user.click(await screen.findByRole('link', { name: 'Skill map' }));
  const row = await screen.findByRole('row', { name: /Calm Fox/ });
  expect(row).toHaveTextContent(`${second.label}1 of`);
  await user.click(within(row).getByRole('link', { name: second.label }));
  // Only literacy's own focuses are listed, and the skill and the student are already ticked.
  expect(await screen.findByText(new RegExp(`: ${first.label}$`))).toBeInTheDocument();
  expect(screen.queryByText(/: ×6$/)).not.toBeInTheDocument();
  await user.click(await screen.findByRole('button', { name: 'Set focus' }));
  expect(data.setFocus).toHaveBeenCalledWith(expect.objectContaining({ scope: 'student', targets: ['a'], skills: [focusIdOf(second.id)] }));

  // Opening it to the class takes a second yes.
  await user.click(await screen.findByRole('button', { name: 'Open it to this class' }));
  expect(data.openToClass).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Yes, open it' }));
  expect(data.openToClass).toHaveBeenCalledWith('c1', true);

  // Today's two literacy parts: who needs help, and counts only (it may be on a projector).
  cleanup();
  render(<MemoryRouter><LiteracyHelp classId="c1" /><section aria-label="counts"><LiteracyWeekLines classId="c1" members={3} /></section></MemoryRouter>);
  expect(await screen.findByText('30% right (3 of 10)')).toBeInTheDocument();
  const counts = screen.getByRole('region', { name: 'counts' });
  expect(counts).toHaveTextContent('2 of 3 students answered literacy questions · 20 questions · 60% right');
  expect(counts).toHaveTextContent(`Hardest this week: ${second.label} (60%)`);
  expect(counts).not.toHaveTextContent('Calm Fox');
});
