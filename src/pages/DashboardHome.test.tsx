import { act, cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Link, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import { busyPupil, sent, setWorld, type World } from './homePageFake';

/**
 * Server load S.2: the home page asks for everything in one request (my_home_page) and its cards take their parts from it.
 * Only the Supabase client is faked (homePageFake.ts); every page, card and data function is the real one.
 */
vi.mock('../lib/supabase', async () => (await import('./homePageFake')).fakeSupabase());

import { noteOpened } from '../data/homeLayout';
import { Dashboard } from './Dashboard';

// The cards say "Today", so the test must not run across midnight: pin the clock (Date only) to midday local time.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 9, 15, 12, 0, 0));
});
afterEach(() => vi.useRealTimers());

const signedIn = (role = 'student') =>
  ({ status: 'signed-in', profile: { id: 'me', display_name: 'Speedy Otter 27', avatar: {}, role }, message: null }) as unknown as AuthState;

/** Lets every request that the page starts (and the ones those start) go out, and the lazy cards load. */
async function settle() {
  for (let i = 0; i < 30; i++) await act(() => new Promise((r) => setTimeout(r, 5)));
}

async function show(world: World, role?: string, wait = true) {
  setWorld(world);
  render(
    <AuthContext.Provider value={signedIn(role)}>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/chess" element={<Link to="/">Back home</Link>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  if (wait) await settle();
}

// The home layout (folded sections, pinned games) is asked once while the site is open, not each time the page opens.
// The "online now" chip is a tiny count of its own, read every 30 seconds, and never holds the page up.
const asked = () => sent.filter((s) => s !== 'from app_settings' && s !== 'rpc my_home_layout' && s !== 'rpc hub_online_now');

describe('the home page in one request', () => {

  it('shows a busy pupil the same cards and numbers', async () => {
    // The side menu's All games (James, 20 Dec 2026), so every card is on the page.
    localStorage.setItem('home-layout:me', JSON.stringify({ collapsed: ['menu:all'], pinned: [] }));
    await show(busyPupil());
    // Profile card P6: no level any more; the trophy count and favourite three instead.
    expect(screen.getByText(/2 trophies/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Favourite trophies: Slayer’s Sword \(gold\)/ })).toBeInTheDocument();
    expect(screen.queryByText(/Level \d/)).not.toBeInTheDocument();
    expect(screen.getByText('60 points')).toBeInTheDocument();
    // Recent games: the newest 3 of every kind, with the points and the classmate's name (the rest are on the profile page).
    const recent = within(screen.getByRole('region', { name: 'Recent games' })).getAllByRole('listitem');
    expect(recent.map((li) => li.textContent)).toEqual([
      'WonChess vs Easy bot+3Today',
      'WonChess vs  Brave Kiwi 7+5Today',
      '1stWormholes & Black Holes with classmatesToday',
    ]);
    expect(screen.getByRole('link', { name: 'See more' })).toHaveAttribute('href', '/profile#stats');
    // The stats tables moved to the profile page.
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    // Games still going: one of each kind with classmates, two friend games and a link to the rest.
    const going = screen.getByRole('region', { name: 'Games still going' });
    // One line of chips (D4): the first 4 carry on, then '+2 more' goes to the lobby.
    expect(within(going).getByText('6 games still going:')).toBeInTheDocument();
    expect(within(going).getAllByRole('link', { name: /^Carry on/ })).toHaveLength(4);
    expect(within(going).getByRole('link', { name: /with Brave Kiwi 7$/ })).toHaveAttribute('href', expect.stringMatching(/^\/play\//));
    expect(within(going).getByRole('link', { name: /2 more games still going/ })).toHaveTextContent('+2 more');
    expect(screen.getByText('3 of 5 mine fights')).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    // The cards, from the same answer.
    expect(screen.getByRole('region', { name: 'Join your class' })).toBeInTheDocument();
    // My maths is a lazy card that mounts once the page below the hero appears (D5), so a busy CI runner can need longer.
    expect(await screen.findByRole('heading', { name: /My maths$/ }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/You can’t change it until it ends/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Show my path' })).not.toBeInTheDocument();
    // Christmas Spirit (December 2026 only) asks for its own small card once; everything else is the one home page answer.
    expect(asked().filter((r) => r !== 'rpc my_xmas' && r !== 'rpc my_holiday' && r !== 'rpc save_my_home_layout')).toEqual(['rpc my_home_page']);
    // One settings request still serves every switch on the page.
    expect(sent.filter((s) => s === 'from app_settings')).toHaveLength(1);
    // D5: until the answers are in, grey cards hold the space; then every card arrives at once, the same as last time.
    const games = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    const before = games();
    expect(before).toContain('Maths Monsters');
    expect(localStorage.getItem('home-cards:me')).toContain('monsters');
    cleanup();
    await show(busyPupil(), undefined, false);
    expect(screen.getByLabelText('Loading your games')).toBeInTheDocument();
    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    await settle();
    expect(games()).toEqual(before);
    // The compact page (James, 17 Dec 2026): the same games as small tiles that play in one tap, and no extras below.
    cleanup();
    localStorage.setItem('home-layout:me', JSON.stringify({ collapsed: ['view:compact', 'menu:all'], pinned: [] }));
    // Every quest sits in one Quests panel that folds like the game sections (James, 17 Dec 2026).
    const quester = busyPupil();
    quester.jobs.my_class_quests = [{ quest: { id: 'q1', kind: 'clans', startsOn: '2026-10-12', endsOn: '2026-10-18', daysNeeded: 5, rule: 'turns' }, today: '2026-10-15', days: ['2026-10-13'], won: false, classWon: 0, questsDone: 0 }];
    await show(quester);
    const quests = screen.getByRole('button', { name: /Quests/ });
    expect(document.getElementById('games-quests')).toContainElement(screen.getByRole('region', { name: /^Class quest: Clan Quest/ }));
    await act(() => quests.click());
    expect(quests).toHaveTextContent('1 quest');
    expect(localStorage.getItem('home-layout:me')).toContain('quests');
    expect(screen.getByRole('link', { name: /^Play Maths Monsters/ })).toHaveAttribute('href', '/monsters');
    expect(screen.queryByRole('region', { name: 'Recent games' })).not.toBeInTheDocument();
    expect(screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent)).not.toContain('Maths Monsters');
    expect(screen.getByRole('button', { name: /Full page/ })).toHaveAttribute('aria-pressed', 'true');
    // On a phone the games come before the quests, with a button that jumps down to them (full review, 23 Dec 2026).
    const after = (a: Element | null, b: Element | null) => !!(a!.compareDocumentPosition(b!) & Node.DOCUMENT_POSITION_FOLLOWING);
    const gamesNow = () => document.querySelector('.game-groups');
    expect(after(document.getElementById('home-quests'), gamesNow())).toBe(true);
    cleanup();
    vi.stubGlobal('matchMedia', (media: string) => ({ media, matches: media === '(max-width: 900px)', addEventListener() {}, removeEventListener() {} }));
    // A phone starts with small tiles and its extras still under them, and the last games opened come first of all.
    localStorage.setItem('home-layout:me', JSON.stringify({ collapsed: ['menu:all'], pinned: [] }));
    await noteOpened('me', 'chess');
    await noteOpened('me', 'monsters');
    await show(quester);
    const carryOn = screen.getByRole('region', { name: 'Carry on' });
    expect(within(carryOn).getAllByRole('link').map((a) => a.getAttribute('data-mini'))).toEqual(['monsters', 'chess']);
    expect(after(carryOn, gamesNow())).toBe(true);
    expect(screen.getByRole('button', { name: /Full page/ })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Recent games' })).toBeInTheDocument();
    expect(after(gamesNow(), document.getElementById('home-quests'))).toBe(true);
    expect(screen.getByRole('button', { name: /^1 quest$/ })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
