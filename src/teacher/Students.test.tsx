import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { teacherRoutes } from '../App';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import type { ClassSummary } from '../data/classes';
import type { Person } from '../data/teacher';

const data = vi.hoisted(() => ({
  fetchClasses: vi.fn(),
  moveStudent: vi.fn(),
  fetchClassOverview: vi.fn(),
  fetchStudentCard: vi.fn(),
  fetchPeople: vi.fn(),
  fetchPersonDetail: vi.fn(),
  deletePerson: vi.fn(),
  fetchStudentLadder: vi.fn(),
  fetchStudentYears: vi.fn(),
  setStudentYear: vi.fn(),
  fetchLadderCaps: vi.fn(),
  setLadderCap: vi.fn(),
  fetchTrainingExcused: vi.fn(),
  setTrainingExcused: vi.fn(),
  /** Each game's own student panel, and its one-line summary (see the registry mock below). */
  panelShown: vi.fn(),
  summary: vi.fn(),
}));
vi.mock('../data/classes', async (original) => ({
  ...(await original<typeof import('../data/classes')>()),
  fetchClasses: data.fetchClasses,
  fetchWarpRequests: vi.fn(async () => []),
  moveStudent: data.moveStudent,
}));
vi.mock('../data/classOverview', async (original) => ({
  ...(await original<typeof import('../data/classOverview')>()),
  fetchClassOverview: data.fetchClassOverview,
  fetchStudentCard: data.fetchStudentCard,
}));
vi.mock('../data/teacher', async (original) => ({
  ...(await original<typeof import('../data/teacher')>()),
  fetchPeople: data.fetchPeople,
  fetchPersonDetail: data.fetchPersonDetail,
  deletePerson: data.deletePerson,
}));
vi.mock('../data/years', async (original) => ({
  ...(await original<typeof import('../data/years')>()),
  fetchStudentYears: data.fetchStudentYears,
  setStudentYear: data.setStudentYear,
  fetchLadderCaps: data.fetchLadderCaps,
  setLadderCap: data.setLadderCap,
  fetchTrainingExcused: data.fetchTrainingExcused,
  setTrainingExcused: data.setTrainingExcused,
}));
vi.mock('../data/skillMap', async (original) => ({
  ...(await original<typeof import('../data/skillMap')>()),
  fetchStudentLadder: data.fetchStudentLadder,
}));
// The games with a student panel get a stand-in panel and summary, so a test can see when each one is asked for. No game's
// season resets here: they belong to other tests.
vi.mock('../games/registry', async (original) => {
  const real = await original<typeof import('../games/registry')>();
  const { createElement } = await import('react');
  return {
    ...real,
    ALL_GAMES: real.ALL_GAMES.map((game) => ({
      ...game,
      SeasonPanels: undefined,
      ...(game.teacher?.StudentPanel && {
        teacher: {
          ...game.teacher,
          StudentPanel: ({ student }: { student: string }) => {
            data.panelShown(game.id, student);
            return createElement('p', null, `${game.name} panel for ${student}`);
          },
          studentSummary: (student: string) => data.summary(game.id, student),
        },
      }),
    })),
  };
});

const room = (id: string, name: string): ClassSummary => ({
  id, name, school_year: 2026, year_level: 5, archived: false, warp_code: 'KM4TP', warp_mode: 'on', members: 3, teaching: true, groups: 0, waiting: 0,
});
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

/** Room 12: Brave Kiwi 7 was on today, Lucky Tui 12 three days ago, Calm Fox 9 never. */
const room12 = [
  {
    id: 's1', name: 'Brave Kiwi 7', realName: 'jane.smith', lastActive: daysAgo(0), shown: 20, skipped: 2,
    today: [{ game: 'dragon-maths', shown: 12 }, { game: 'clan-quest', shown: 3 }, { game: 'bad', shown: 0 }, 'junk'],
    focus: { source: 'teacher-class', skills: ['facts-10'], ladder: { on: true, placed: 'done', placement: 'tables-6-9', furthest: 'tables-6-9' } },
  },
  {
    id: 's2', name: 'Lucky Tui 12', realName: 'tom.brown', hidden: true, lastActive: daysAgo(3), shown: 0, skipped: 0,
    focus: { source: 'student', skills: ['facts-10'], ladder: { on: true, placed: 'skipped' } },
  },
  { id: 's3', name: 'Calm Fox 9', lastActive: null, shown: 5, skipped: 5, focus: { source: 'auto', ladder: { on: false } } },
];
const room14 = [{ id: 's9', name: 'Zippy Meerkat 79', realName: 'zara.lee', shown: 1 }];

const kiwiCard = {
  id: 's1', name: 'Brave Kiwi 7', realName: 'jane.smith', role: 'student', hidden: false, classes: [{ id: 'c12', name: 'Room 12' }],
  focus: room12[0].focus, week: { shown: 20, skipped: 2 },
};

const people: Person[] = [
  { id: 't1', display_name: 'Wise Owl 1', real_name: 'mr.owl', avatar: {}, role: 'teacher', hidden: false, bot_games: 0, friend_games: 0, points: 0, last_played: null, joined: '2026-10-01T00:00:00Z' },
  { id: 's9', display_name: 'Zippy Meerkat 79', real_name: 'zara.lee', avatar: {}, role: 'student', hidden: false, bot_games: 2, friend_games: 1, points: 9, last_played: null, joined: '2026-10-01T00:00:00Z' },
];

const teacher: AuthState = {
  status: 'signed-in',
  profile: { id: 't1', display_name: 'Wise Owl 1', avatar: {}, role: 'teacher' },
  message: null,
  signIn: vi.fn(async () => {}),
  signOut: vi.fn(async () => {}),
  refreshProfile: vi.fn(async () => {}),
};

/** Where the router is now, so a test can see the address after a click. */
function Where() {
  const { pathname, search } = useLocation();
  return <output aria-label="address">{pathname + search}</output>;
}

function show(url: string, auth: AuthState = teacher) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>{teacherRoutes()}</Routes>
        <Where />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

const address = () => screen.getByRole('status', { name: 'address' }).textContent;
const roster = (name = 'Room 12') => screen.findByRole('table', { name: new RegExp(`^Students in ${name}`) });
/** The student names down the roster, in order. */
const order = (table: HTMLElement) => within(table).getAllByRole('rowheader').map((h) => h.textContent?.replace('Hidden', ''));
// A Year cell reads as the picked year, not every option in its list.
const cells = (table: HTMLElement, name: string) =>
  within(within(table).getByRole('row', { name: new RegExp(name) }))
    .getAllByRole('cell')
    .map((c) => {
      const pick = c.querySelector('select');
      return pick ? pick.selectedOptions[0]?.textContent : c.textContent;
    });

beforeEach(async () => {
  sessionStorage.clear();
  for (const fn of Object.values(data)) fn.mockReset();
  const { parseOverview, parseStudentCard } = await vi.importActual<typeof import('../data/classOverview')>('../data/classOverview');
  data.fetchClasses.mockResolvedValue([room('c12', 'Room 12'), room('c14', 'Room 14')]);
  data.fetchClassOverview.mockImplementation(async (id: string) => parseOverview({ students: id === 'c12' ? room12 : room14 }));
  data.fetchStudentCard.mockImplementation(async (id: string) => parseStudentCard(id === 's1' ? kiwiCard : { id, name: 'Zippy Meerkat 79', role: 'student', classes: [{ id: 'c14', name: 'Room 14' }] })!);
  data.fetchPeople.mockResolvedValue(people);
  data.fetchPersonDetail.mockResolvedValue({ points: 50, level: 2, games: [], recent: [] });
  data.deletePerson.mockResolvedValue(undefined);
  data.moveStudent.mockResolvedValue(undefined);
  data.fetchStudentYears.mockResolvedValue({ s1: { year: 4, by: 'pupil' } });
  data.setStudentYear.mockResolvedValue(undefined);
  data.fetchLadderCaps.mockResolvedValue(new Set(['s2']));
  data.setLadderCap.mockResolvedValue(undefined);
  data.fetchTrainingExcused.mockResolvedValue(new Set(['s3']));
  data.setTrainingExcused.mockResolvedValue(undefined);
  data.fetchStudentLadder.mockResolvedValue({ on: true, placed: 'done', placement: 'tables-6-9', furthest: 'tables-6-9' });
  // Maths Monsters hasn't been played; every other game has.
  data.summary.mockImplementation(async (game: string) => (game === 'monsters' ? null : `${game} so far`));
});

describe('the class roster', () => {
  it('shows only the class’s students, with their year, questions, skips, ladder and focus, and changes a year', async () => {
    show('/teacher/c12/students');
    const table = await roster();
    expect(data.fetchClassOverview).toHaveBeenCalledWith('c12');
    expect(data.fetchClassOverview).not.toHaveBeenCalledWith('c14');
    expect(order(table)).toEqual(['Brave Kiwi 7', 'Calm Fox 9', 'Lucky Tui 12']);
    expect(screen.queryByText('Zippy Meerkat 79')).not.toBeInTheDocument();
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent?.replace(/[▲▼↕]/g, '').trim())).toEqual([
      'Student', 'Real name', 'Last active', 'Today: games (questions)', 'Questions (7 days)', 'Skipped', 'Maths ladder', 'Maths focus', 'Year',
    ]);
    expect(cells(table, 'Brave Kiwi 7')).toEqual(['jane.smith', 'Today', 'Dragon Maths 12Clan Quest 3', '20', '10%', '×6', 'Class: Number facts to 10', 'Year 4']);
    expect(cells(table, 'Calm Fox 9')).toEqual(['–', 'Not yet', '–', '5', '100%', 'No warm-up yet', 'None', 'Not set']);
    const tui = cells(table, 'Lucky Tui 12');
    expect(tui.slice(3, 7)).toEqual(['0', '–', 'Warm-up skipped', 'Own: Number facts to 10']);
    expect(within(table).getByRole('row', { name: /Lucky Tui 12/ })).toHaveTextContent('Hidden');
    expect(within(table).getByRole('link', { name: /Brave Kiwi 7/ })).toHaveAttribute('href', '/teacher/c12/students/s1');
    expect(within(table).getByRole('link', { name: '×6' })).toHaveAttribute('href', '/teacher/c12/maths/skills?pupil=s1');
    expect(screen.getByRole('button', { name: 'Room 12' })).toHaveAttribute('aria-pressed', 'true');
    // The teacher changes or clears a student's year.
    const user = userEvent.setup();
    await user.selectOptions(within(table).getByRole('combobox', { name: 'Year for Calm Fox 9' }), '5');
    expect(data.setStudentYear).toHaveBeenCalledWith('s3', 5);
    expect(await screen.findByText('Calm Fox 9 is now in Year 5.')).toBeInTheDocument();
    await user.selectOptions(within(table).getByRole('combobox', { name: 'Year for Brave Kiwi 7' }), '');
    expect(data.setStudentYear).toHaveBeenCalledWith('s1', null);
    expect(await screen.findByText('Brave Kiwi 7 will be asked their year next time they sign in.')).toBeInTheDocument();
    // "Stop at Year 6": Lucky Tui is ticked already; the teacher ticks Brave Kiwi and un-ticks Lucky Tui.
    expect(within(table).getByRole('checkbox', { name: 'Stop Lucky Tui 12 at Year 6' })).toBeChecked();
    await user.click(within(table).getByRole('checkbox', { name: 'Stop Brave Kiwi 7 at Year 6' }));
    expect(data.setLadderCap).toHaveBeenCalledWith('s1', true);
    expect(await screen.findByText('Brave Kiwi 7 stops at Year 6: no Year 7 or 8 maths on their path.')).toBeInTheDocument();
    await user.click(within(table).getByRole('checkbox', { name: 'Stop Lucky Tui 12 at Year 6' }));
    expect(data.setLadderCap).toHaveBeenCalledWith('s2', false);
    // "No Training": Calm Fox is excused already; the teacher excuses Brave Kiwi.
    expect(within(table).getByRole('checkbox', { name: 'Excuse Calm Fox 9 from Training' })).toBeChecked();
    await user.click(within(table).getByRole('checkbox', { name: 'Excuse Brave Kiwi 7 from Training' }));
    expect(data.setTrainingExcused).toHaveBeenCalledWith('s1', true);
    expect(await screen.findByText('Brave Kiwi 7 doesn’t have to do Training before the games.')).toBeInTheDocument();
  });

});

describe('a student’s page', () => {
  async function openKiwi() {
    const user = userEvent.setup();
    show('/teacher/c12/students');
    await user.click(within(await roster()).getByRole('link', { name: /Brave Kiwi 7/ }));
    await screen.findByText(/^50 points/);
    expect(address()).toBe('/teacher/c12/students/s1');
    return user;
  }

  it('moves a student to another class I teach', async () => {
    const user = await openKiwi();
    const manage = screen.getByRole('region', { name: 'Manage' });
    const select = within(manage).getByRole('combobox', { name: 'Move to another class' });
    expect([...select.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['Choose a class…', 'Room 14']);
    const move = within(manage).getByRole('button', { name: 'Move' });
    expect(move).toBeDisabled();
    await user.selectOptions(select, 'c14');
    await user.click(move);
    expect(data.moveStudent).toHaveBeenCalledWith('s1', 'c14');
    expect(await within(manage).findByText('Brave Kiwi 7 is now in Room 14.')).toBeInTheDocument();
    // The class sizes in the header are asked for again.
    await waitFor(() => expect(data.fetchClasses).toHaveBeenCalledTimes(2));
  });

});
